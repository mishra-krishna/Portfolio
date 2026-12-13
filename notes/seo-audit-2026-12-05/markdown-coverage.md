# Markdown coverage, 2026-12-05

## Inventory (71 sitemap URLs, full)

| Group | URLs | Markdown copy | Why |
|-------|------|---------------|-----|
| `/work/*` write-ups | 4 | Yes, `/work/<slug>.md` | Built from the same source as the HTML |
| Home | 1 | No; `/llms.txt` summarises it | Your 11-30 decision |
| `/resume/` | 1 | No | Hand-written HTML; a copy would drift (your 11-30 decision) |
| `/skills/` index, 6 folders, 58 tools | 65 | No | Your 11-30 decision |
| Blog (separate WriteFreely host) | n/a | Not in scope | Different system, has its own sitemap |

That's 4 of 71 URLs, so coverage is **partial on purpose**. It is not full-site coverage, and nothing should claim it is. The plugin's stricter profile (`/sitemap.md`, a copy of every page) doesn't apply because you decided against it on 11-30. Revisit only if you change that decision.

## Delivery checks (live, 2026-12-05)

- `/llms.txt` and the four `.md` files: 200, `text/markdown; charset=utf-8` (llms.txt is `text/plain; charset=utf-8`).
- sha256 of each live file matches `dist/`, so the live copies match the build.
- Every link in llms.txt points to a file that exists (enforced by `tests/test_site.py`, which passes).
- Pointer comments are present in robots.txt and sitemap.xml. Crawl rules and `<url>` entries are unchanged.

## Gaps

- Nothing ties a `.md` copy back to its HTML page (for example `<link rel="alternate" type="text/markdown">` on the HTML page). It's optional, and nothing documents an engine that uses it. No action.
- Owner: `build.py`, kept honest by `tests/test_site.py`.
