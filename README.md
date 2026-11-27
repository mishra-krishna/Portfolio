# Krishna Misra’s portfolio

A static portfolio and Markdown blog. Python renders public HTML with Jinja, markdown-it-py and PyYAML. The Raspberry Pi only needs to serve files.

## Connected prototype

Open [the desktop and mobile review](prototype.html) from this workspace. Select the viewport and follow the links inside the frame. The offline review uses ordinary file navigation. The local HTTP preview also enables in-place phone transitions and browser history. To refresh the review after a change, run `python3 scripts/prototype.py`.

## Local preview

From the project root, install requirements if needed, build, then serve the public directory.

```sh
python3 -m pip install -r requirements.txt
python3 build.py
python3 -m http.server 8000 --directory dist --bind 127.0.0.1
```

Open <http://localhost:8000/>. The homepage, [Redis entry](http://localhost:8000/skills/redis/), [audit reconstruction](http://localhost:8000/work/unfinished-audit/), and [public résumé](http://localhost:8000/resume/) share the same navigation. The temporary keyboard photo is local at site/assets/desk.webp.

## Publish a post

Add a file such as `site/posts/a-note-from-the-pi.md`. Its filename becomes the URL slug.

```markdown
---
title: A note from the Pi
date: 2026-11-27
summary: What I learned serving a static site from my desk.
draft: true
---

Write the post here in Markdown.
```

Remove `draft: true` when ready and rebuild. Published posts appear in reverse date order at /blog/ and the latest three appear on the homepage. Build output is replaced as a set, including when a published post is withdrawn. To preview sample posts separately, pass `--posts PATH --output PATH` to build.py.

## Verify

```sh
python3 -m unittest discover -s tests
```

The publishing check builds a temporary sample archive, tests draft exclusion, removes a published post and checks every internal HTML link and fragment. The release test checks activation, preservation of the prior build and read access under a restrictive umask. With jsdom 21 available on the Node module path, run `node tests/phone.cjs` after building to check all search results, rapid navigation and focus restoration, and `node tests/trace.cjs` to check the work-trace figures.

The homepage work story lives in `site/trace.yaml`: each span has `YYYY-MM` dates, and a child must fall inside its parent or the build stops.

## Deploy to the Raspberry Pi

Point the existing web server document root to the release directory’s `current` symlink. A build machine with SSH access can deploy using the actual SSH alias and absolute release directory.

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
