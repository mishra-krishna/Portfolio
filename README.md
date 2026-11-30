# Krishna Misra’s portfolio

A static portfolio, with writing on a separate WriteFreely blog. Python renders public HTML with Jinja, markdown-it-py and PyYAML. The Raspberry Pi only needs to serve files.

## Connected prototype

Open [the desktop and mobile review](prototype.html) from this workspace. Select the viewport and follow the links inside the frame. The offline review uses ordinary file navigation. The local HTTP preview also enables in-place phone transitions and browser history. To refresh the review after a change, run `python3 scripts/prototype.py`.

## Local preview

From the project root, install requirements if needed, build, then serve the public directory.

```sh
python3 -m pip install -r requirements.txt
python3 build.py
python3 -m http.server 8000 --directory dist --bind 127.0.0.1
```

Open <http://localhost:8000/>. The homepage, [Redis entry](http://localhost:8000/skills/redis/), [audit reconstruction](http://localhost:8000/work/unfinished-audit/), and [public résumé](http://localhost:8000/resume/) share the same navigation.

## Blog

Posts live on the WriteFreely blog, krishna.log, at <https://blog.krishnamisra.com/>. Write and publish there. Every build reads its RSS feed (`BLOG_URL` in build.py) and lists the latest three posts under Writing on the homepage, linking out to the blog. Nav and footer always link to the blog. If the feed can't be reached, the build continues with no Writing list and prints a warning, so rebuild after a new post goes up. To build offline, pass `--feed file:///path/to/feed.xml`.

To make the blog match the portfolio, paste [writefreely/custom.css](writefreely/custom.css) into the blog's **Customize → Custom CSS**. It loads the portfolio's fonts from www, so the portfolio server must allow that origin for font files (nginx):

```nginx
location ~* \.woff2$ { add_header Access-Control-Allow-Origin https://blog.krishnamisra.com; }
```

## Verify

```sh
python3 -m unittest discover -s tests
```

The publishing check builds from a sample RSS feed, checks post order, plain-text summaries and that only blog links are kept, builds again with the feed unreachable, and checks every internal HTML link and fragment. The release test checks activation, preservation of the prior build and read access under a restrictive umask. With jsdom 21 available on the Node module path, run `node tests/phone.cjs` after building to check all search results, rapid navigation and focus restoration, `node tests/trace.cjs` to check the work-trace figures, and `node tests/life.cjs` to check the Game of Life interlude.

The homepage work story lives in `site/trace.yaml`: each span has `YYYY-MM` dates, and a child must fall inside its parent or the build stops.

## Deploy to the Raspberry Pi

Point the existing web server document root to the release directory’s `current` symlink, and have it serve `404.html` for unknown paths (nginx: `error_page 404 /404.html;`). Canonical links, social previews and `sitemap.xml` use `SITE_URL` in `build.py` (`https://www.krishnamisra.com`). A build machine with SSH access can deploy using the actual SSH alias and absolute release directory.

```sh
scripts/deploy-pi.sh USER@HOST /srv/portfolio
```

The command tests and rebuilds in a temporary directory, includes the Pi credit, and transfers only the generated site. A new release directory is populated and checked before `current` changes. Existing releases are retained. The immediately preceding target is also recorded as `previous`.

`build.py --pi` includes a deterministic `.gz` copy of each text asset and the Life frame data when compression saves bytes. The originals and sidecars share a file modification time and switch together on release or rollback. To measure the extra allocated KiB in a release on the Pi, run `find -L current -type f -name '*.gz' -exec du -ck {} + | tail -1` from the release directory.

Inspect the portfolio’s active virtual host on the Pi before enabling sidecar serving. Keep its existing document root, font CORS header and custom 404 handler. The stable page and asset URLs need conditional revalidation on every visit.

- For nginx, inspect `nginx -T` and check `nginx -V` for `--with-http_gzip_static_module`. In the portfolio server block, use `gzip_static on;`, `gzip_vary on;`, `gzip_proxied any;` and `expires -1;`. Remove conflicting long-lived cache rules in child locations and validate with `nginx -t`. [nginx gzip_static documentation](https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html)
- For Caddy, inspect the running service’s active configuration. Add `precompressed gzip` inside its existing `file_server` block and use `header Cache-Control no-cache` on the site’s static responses. Validate the service’s Caddyfile with `caddy validate --config /path/to/Caddyfile`. [Caddy file_server documentation](https://caddyserver.com/docs/caddyfile/directives/file_server)

To roll back on the Pi, in the release directory, hold the same release lock and replace the current symlink atomically.

```sh
flock .portfolio-release.lock sh -eu -c '
  test -f previous/index.html
  links=$(mktemp -d .rollback-XXXXXX)
  ln -s "$(readlink previous)" "$links/current"
  mv -Tf "$links/current" current
  rmdir "$links"
'
```

### Domain and search setup

As of 2026-11-30, `https://www.krishnamisra.com` returns Cloudflare error 525, and the apex and plain `http://www` both serve the registrar's parking page. Search engines can't see the portfolio until this is fixed.

1. In Cloudflare DNS, delete the registrar's parking records for `@` and `www`. Point `www` at the Pi the same way `blog` reaches it (a Cloudflare Tunnel public hostname, or a proxied A record).
2. If you use an A record, install a Cloudflare Origin CA certificate in nginx on port 443 and set SSL/TLS to **Full (strict)**. That's what clears the 525.
3. For the apex, add a proxied placeholder record (`A @ 192.0.2.1`), plus a Redirect Rule: `krishnamisra.com/*` → `https://www.krishnamisra.com/${1}`, 301, preserve the query string.
4. In nginx, serve the Markdown copies as text, next to `error_page 404 /404.html;`:

   ```nginx
   location ~ \.md$ { types { } default_type text/markdown; charset utf-8; charset_types text/markdown; }
   location = /llms.txt { charset utf-8; }
   ```

5. In WriteFreely, fill in the blog's **Description**. Its meta description is empty right now.
6. Once www serves the portfolio, add a Search Console **Domain** property for `krishnamisra.com` and submit `https://www.krishnamisra.com/sitemap.xml`.

Check it with:

```sh
curl -sI https://www.krishnamisra.com/ | head -1                                         # 200
curl -sI https://krishnamisra.com/work/ | grep -i '^location'                            # https://www.krishnamisra.com/work/
curl -sI https://www.krishnamisra.com/work/redis-slots.md | grep -i content-type         # text/markdown; charset=utf-8
curl -sI https://www.krishnamisra.com/nope | head -1                                     # 404
```

Cloudflare's bot protection may reject curl's default User-Agent. If it does, pass a browser one with `-A`.

[Editorial sourcebook](notes/sourcebook.md) · [Reuse catalog](notes/reuse-catalog.md).
