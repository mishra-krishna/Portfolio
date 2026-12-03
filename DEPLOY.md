# Deploying to the Raspberry Pi

The portfolio is static files. The Pi 4B serves them with nginx on a localhost-only port, and Cloudflare Tunnel (`cloudflared`) carries `https://www.krishnamisra.com` to that port. The Pi opens no inbound ports and needs no TLS certificate, since Cloudflare terminates HTTPS and the tunnel is an outbound connection.

```
visitor ──HTTPS──▶ Cloudflare edge ──tunnel──▶ cloudflared (Pi) ──HTTP──▶ nginx 127.0.0.1:8081 ──▶ /srv/portfolio/current
```

`krishnamisra.com` (the apex) only redirects to www. The blog at `blog.krishnamisra.com` is separate and stays as it is.

As of 2026-12-01 (evening), www is live over HTTPS, but the apex still shows the registrar's parking page (`http://` apex returns 520) and `http://www` serves 200 instead of redirecting. Steps 4.3 and 4.4 fix those.

## 1. Prepare the Pi (once)

Use 64-bit Raspberry Pi OS (Bookworm or later). These steps assume `pi` is the SSH user who deploys. Use your actual user.

```sh
sudo apt update && sudo apt install -y nginx
sudo install -d -o pi -g pi /srv/portfolio      # release directory, owned by the deploy user
```

`flock` and `tar`, which the release script needs, come with the OS.

On the build machine, make sure `ssh pi@<pi-host> true` works without a password prompt (key auth). The deploy script runs SSH in batch mode and fails rather than prompting.

## 2. nginx site

Pick a free local port. WriteFreely defaults to 8080, so this uses 8081. Check with `ss -ltnp`.

`/etc/nginx/sites-available/portfolio`:

```nginx
server {
    listen 127.0.0.1:8081;            # only cloudflared reaches it
    server_name www.krishnamisra.com;
    root /srv/portfolio/current;      # symlink that each deploy switches atomically
    index index.html;
    absolute_redirect off;            # /resume → /resume/ must not leak :8081 into the Location header
    error_page 404 /404.html;
    error_page 403 =404 /404.html;    # folders without an index (/work/, /assets/) get the site's 404, not nginx's 403

    # build.py --pi ships .gz sidecars next to the text assets
    gzip_static on;
    gzip_vary on;
    gzip_proxied any;
    expires -1;                       # URLs are stable, not fingerprinted, so always revalidate

    # The hash is the one inline script (the theme switch in templates/base.html). Editing that line changes it:
    # recompute with the snippet under "Verify" below. Inline style="" attributes need 'unsafe-inline' for styles.
    # The per-request nonce is for Cloudflare: its bot-detection script is inline and differs on every response, so no hash
    # can cover it, but Cloudflare copies a header nonce onto the scripts it injects. The site's own scripts don't use it.
    set $csp "default-src 'self'; script-src 'self' 'sha256-crg9w8oAUVLdFcna0bJP6fmNl9M/kODJy4cBMe+Hlaw=' 'nonce-$request_id'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'";
    add_header Content-Security-Policy $csp always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;

    location / { try_files $uri $uri/ =404; }

    # Vendor scripts change only with a deliberate upgrade: let browsers keep them for a week
    location /assets/vendor/ {
        expires 7d;
        add_header Content-Security-Policy $csp always;   # add_header in a location drops the server-level ones
        add_header X-Content-Type-Options nosniff always;
    }

    # the blog's custom CSS loads these fonts from www
    location ~* \.woff2$ {
        expires 7d;
        add_header Access-Control-Allow-Origin https://blog.krishnamisra.com;
        add_header X-Content-Type-Options nosniff always;
    }

    # Markdown copies of the work write-ups, listed in /llms.txt
    location ~ \.md$ { types { } default_type text/markdown; charset utf-8; charset_types text/markdown; }
    location = /llms.txt { charset utf-8; }
}
```

```sh
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
nginx -V 2>&1 | grep -o with-http_gzip_static_module   # Debian's nginx includes it
sudo nginx -t && sudo systemctl reload nginx
```

Don't turn on `open_file_cache` for this server, because it can keep serving the old release for a while after `current` switches.

## 3. First deploy

From the project root on the build machine (Python 3 and `pip install -r requirements.txt`):

```sh
scripts/deploy-pi.sh pi@<pi-host> /srv/portfolio
```

It runs the unit tests, builds with `--pi` (Pi credit and gzip sidecars) into a temporary directory, and streams only the generated site over SSH. On the Pi, `scripts/activate-release.sh` unpacks it into `releases/<timestamp>-XXXXXX`, checks that the key pages exist, then repoints `current` atomically and records the old target as `previous`. A failed or partial upload never goes live.

Check it locally on the Pi before touching DNS:

```sh
curl -sI -H 'Host: www.krishnamisra.com' http://127.0.0.1:8081/ | head -1            # 200
curl -sI -H 'Accept-Encoding: gzip' http://127.0.0.1:8081/assets/style.css | grep -i content-encoding   # gzip
curl -sI http://127.0.0.1:8081/nope | head -1                                        # 404
curl -sI http://127.0.0.1:8081/resume | grep -i '^location'                          # /resume/ (no :8081)
curl -sI http://127.0.0.1:8081/work/ | head -1                                       # 404, not 403
curl -sI http://127.0.0.1:8081/ | grep -i content-security-policy                    # the CSP
# CSP hash of the inline theme script, after editing templates/base.html and rebuilding:
python3 -c "import re,hashlib,base64;s=open('dist/index.html').read();print(base64.b64encode(hashlib.sha256(re.search(r'<script>(.*?)</script>',s,re.S).group(1).encode()).digest()).decode())"
```

## 4. Cloudflare Tunnel and DNS

1. In Cloudflare DNS, **delete the existing `www` record** (the old parking or A record). The tunnel can't create its CNAME while another record holds the name.
2. Route www through a tunnel. If the blog already reaches the Pi through a tunnel, add www to that one.

   **Dashboard-managed tunnel** (installed with `cloudflared service install <token>`): open Zero Trust → Networks → Tunnels → the Pi's tunnel → *Public Hostname* → *Add*:
   - Subdomain `www`, domain `krishnamisra.com`
   - Service `HTTP`, URL `localhost:8081`

   **Locally-managed tunnel** (`/etc/cloudflared/config.yml`): add the rule above the catch-all, then create the DNS record and restart:

   ```yaml
   ingress:
     - hostname: www.krishnamisra.com
       service: http://localhost:8081
     # ...existing blog rule...
     - service: http_status:404
   ```

   ```sh
   cloudflared tunnel ingress validate
   cloudflared tunnel route dns <tunnel-name> www.krishnamisra.com
   sudo systemctl restart cloudflared
   ```

   **No tunnel on the Pi yet:** install `cloudflared` from Cloudflare's apt repository (<https://pkg.cloudflare.com/>), create a tunnel in the Zero Trust dashboard, run the `sudo cloudflared service install <token>` command it shows, then add the public hostname as above.

3. Apex redirect. Replace the existing `@` record with a proxied placeholder, `A @ 192.0.2.1` (it is never contacted). Then add a Rules → Redirect Rule: when the hostname equals `krishnamisra.com`, redirect dynamically to `concat("https://www.krishnamisra.com", http.request.uri.path)` with 301 and *preserve query string* on. The "Redirect from root to WWW" template does the same.
4. SSL/TLS → Edge Certificates: turn on **Always Use HTTPS**.
5. Speed → Optimization: make sure **Rocket Loader is off**. It rewrites `<script>` tags and would interfere with the site's lazy script loading.

The SSL/TLS encryption mode doesn't matter for www, because tunnel traffic doesn't use the origin certificate. Leave it as the blog needs it.

## 5. Verify from outside

```sh
UA='Mozilla/5.0'   # Cloudflare's bot protection may reject curl's default User-Agent
curl -sI -A "$UA" https://www.krishnamisra.com/ | head -1                                    # 200
curl -sI -A "$UA" http://www.krishnamisra.com/ | grep -i '^location'                         # https://www.krishnamisra.com/
curl -sI -A "$UA" https://krishnamisra.com/resume/ | grep -i '^location'                     # https://www.krishnamisra.com/resume/
curl -sI -A "$UA" https://www.krishnamisra.com/work/redis-slots.md | grep -i content-type    # text/markdown; charset=utf-8
curl -sI -A "$UA" https://www.krishnamisra.com/nope | head -1                                # 404
curl -sI -A "$UA" -H 'Origin: https://blog.krishnamisra.com' https://www.krishnamisra.com/assets/sans.woff2 | grep -i access-control   # the blog origin
```

Then open the blog and confirm it renders in the portfolio fonts.

## 6. Search setup (once www is live)

- Add a Search Console **Domain** property for `krishnamisra.com` (verified with a DNS TXT record in Cloudflare) and submit `https://www.krishnamisra.com/sitemap.xml`.
- In WriteFreely, fill in the blog's **Description**, because its meta description is empty.

## Day to day

**Update the site**, including after a new blog post, since the homepage Writing list is read from the blog's RSS feed at build time:

```sh
scripts/deploy-pi.sh pi@<pi-host> /srv/portfolio
```

nginx needs no reload. Pages are served `no-cache`, so visitors see the new release on their next load.

**Roll back.** On the Pi, in `/srv/portfolio`, hold the release lock and swap `current` back to `previous`:

```sh
flock .portfolio-release.lock sh -eu -c '
  test -f previous/index.html
  links=$(mktemp -d .rollback-XXXXXX)
  ln -s "$(readlink previous)" "$links/current"
  mv -Tf "$links/current" current
  rmdir "$links"
'
```

**Prune old releases.** Each one is about 5 MB and none is deleted automatically. This keeps the newest five and never touches whatever `current` or `previous` points at:

```sh
cd /srv/portfolio && flock .portfolio-release.lock sh -eu -c '
  keep=" $(readlink current) $(readlink previous) "
  ls -1d releases/* | head -n -5 | while read -r r; do
    case "$keep" in *" $r "*) ;; *) rm -rf -- "$r" ;; esac
  done
'
```

**Measure the gzip sidecars' disk cost:** `find -L /srv/portfolio/current -type f -name '*.gz' -exec du -ck {} + | tail -1`.

## When something breaks

| Symptom | Likely cause |
|---|---|
| Cloudflare **1033** | `cloudflared` isn't running or connected: `systemctl status cloudflared`, `journalctl -u cloudflared -n 50` |
| Cloudflare **502** | The tunnel is up but nothing answers on `localhost:8081`: check `systemctl status nginx` and the port in the hostname/ingress rule |
| **525 / 520** still on www | `www` is still an A or parking record instead of the tunnel's CNAME (`<tunnel-id>.cfargotunnel.com`) |
| nginx **403** | Release not readable by `www-data`. The release script runs `chmod a+rX`, so check that `/srv/portfolio` itself is traversable (`chmod 755`) |
| Blog shows fallback fonts | Missing or wrong `Access-Control-Allow-Origin` on `.woff2` |
| Writing list empty after deploy | The build couldn't reach the blog feed (it prints a warning and continues). Redeploy once the blog is up |
| `deploy-pi.sh` exits 2 immediately | Host or path rejected by its argument check. Use `user@host` or an SSH alias, and an absolute path |
