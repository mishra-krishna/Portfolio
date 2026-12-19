# Krishna Misra’s portfolio

A static portfolio, with writing on a separate WriteFreely blog. Python renders public HTML with Jinja, markdown-it-py and PyYAML. The Raspberry Pi only needs to serve files.

## Connected prototype

Open [the desktop and mobile review](prototype.html) from this workspace. Select the viewport and follow the links inside the frame. The offline review uses ordinary file navigation. To refresh the review after a change, run `python3 scripts/prototype.py`.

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

The publishing check builds from a sample RSS feed, checks post order, plain-text summaries and that only blog links are kept, builds again with the feed unreachable, and checks every internal HTML link and fragment. The release test checks activation, preservation of the prior build and read access under a restrictive umask. With jsdom 21 available on the Node module path, run these after building: `node tests/trace.cjs` (work-trace figures), `node tests/life.cjs` (Game of Life interlude), `node tests/tool-map.cjs` (tool map), `node tests/hardware.cjs` (keyboard and Pi loaders), `node tests/audit-proof.cjs` (audit reconstruction) `node tests/press.cjs` (work tallies, case budget) and `node tests/films.cjs` (film loops in the name and footer words).

`site/tool-map.json` holds embedding positions for every tool in `site/skills.json`. Changing a tool's name or meaning makes the build stop until you rerun `scripts/embed_tools.py`, which needs its own venv (`pip install fastembed openTSNE contourpy`; see the script's header).

The PDF résumé is built by `python3 scripts/resume_pdf.py` (ReportLab) into `krishna-misra-resume.pdf` at the repo root. It is gitignored and never published, since the sent copy can carry a phone number. It is the long-form version of `/resume/`: when a title, date or count changes on the site, change it there too and rerun.

The homepage work story lives in `site/trace.yaml`: each span has `YYYY-MM` dates, and a child must fall inside its parent or the build stops.

## Deploy

The site runs on a Raspberry Pi 4B behind Cloudflare Tunnel at <https://www.krishnamisra.com>. Setup, deploys, rollback and troubleshooting are in [DEPLOY.md](DEPLOY.md). The short version is `scripts/deploy-pi.sh USER@HOST /srv/portfolio`.

[Editorial sourcebook](notes/sourcebook.md) · [Reuse catalog](notes/reuse-catalog.md).
