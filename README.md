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

[Editorial sourcebook](notes/sourcebook.md) · [Reuse catalog](notes/reuse-catalog.md).
