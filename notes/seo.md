# SEO pass, 2026-11-30

Status: implemented locally. Live delivery is **blocked** until the domain fix in DEPLOY.md (step 4) is applied. `notes/` isn't published.

## Findings (evidence: curl, 2026-11-30)

| # | Finding | Severity | State |
|---|---------|----------|-------|
| 1 | `https://www.krishnamisra.com` (`SITE_URL`, every canonical and the sitemap) returns Cloudflare 525. Apex and `http://www` serve the registrar parking page: a JS redirect to `/lander`, with its own robots.txt (`LLM-Policy: /llms.txt`) and sitemap (`/lander`). | Critical | Runbook in DEPLOY.md. You apply it. |
| 2 | 65 of 72 sitemap URLs are `/skills/` pages, all with the same H1 and the homepage description. The "Generative AI" entry and its folder also had the same `<title>`. | Important | Fixed. Each page now has its own description and H1; folder pages are titled "… tools"; the phone keeps the H1 in sync. |
| 3 | No structured data. The name is spelled "Misra" while the handles say `mishra-krishna`. | Important | Fixed: a Person JSON-LD on home with `sameAs` for GitHub, LinkedIn, Mastodon and the blog. |
| 4 | The résumé used the default description. | Minor | Fixed. |
| 5 | The blog's meta description is empty (WriteFreely blog Description). | Minor | Runbook step 5. |

Favicon: `mark.svg` is square and Google accepts SVG favicons. No change.

## Decisions (yours)

- www stays canonical; the apex 301s to it.
- Skill pages: a unique description, and an H1 naming the tool.
- A minimal Markdown layer: `/llms.txt`, plus `/work/<slug>.md` copies of the four write-ups built from the same source as the HTML, and a pointer comment in robots.txt and sitemap.xml. No copies of the skill pages or the résumé (the résumé is hand-written HTML, so a copy would drift). Maintained by `build.py`; `tests/test_site.py` checks that the copies match their source.

## Queries

- Near term: the name query "Krishna Misra" (and the "Mishra" spelling) plus role combinations: "Krishna Misra AI engineer", "Krishna Misra AuditSail". Addressed by the entity markup and consistent titles.
- Long term, the head-term track: "LLM evaluation", "AI engineer Bengaluru", "call auditing AI". This needs more write-ups and blog posts that get cited or linked. No page changes now. There's no first-party data yet, so these are unmeasured hypotheses.

## Coverage screen (27 skills)

Done: seo (router), seo-technical, seo-sitemap, seo-schema, seo-page, seo-content (descriptions only, no copy rewrites), seo-architecture (65 skill pages linked from the phone index), seo-research (query families above, no SERP data), optimise-seo (local implementation), seo-action-plan (this note and the DEPLOY.md runbook).

Blocked until live, and until Search Console exists: seo-performance, ai-visibility-monitor, ai-search-research (no engine observations), seo-aeo and seo-geo formal audits (need a Research Pack), seo-authority (no backlink data).

Not applicable: seo-commerce, seo-local (no storefront), seo-video, seo-news-discover, seo-hreflang (English only), seo-programmatic (the skill pages are template-built, but from 58 hand-written entries), seo-competitor-pages, seo-images (few images and none meant to rank; alt text not audited this pass), seo-agentic (no tasks to complete), seo-audit (covered by this pass), seo-plan (covered by the action list).

## Next

1. Apply the DEPLOY.md runbook, then run its step 5 curl checks and record the results here.
2. Submit the sitemap in Search Console. After about four weeks, record a baseline for name-query impressions and clicks.

## Live re-check, 2026-12-01 (curl, browser User-Agent)

| Check | Result | State |
|-------|--------|-------|
| `https://www` home, robots.txt, sitemap.xml (71 URLs), llms.txt, `/work/*.md` (`text/markdown; charset=utf-8`), a skill page, 404 | All as built. Home title and canonical are correct. | Fixed (finding 1, www half). |
| Apex `https://` and `http://` | Still the parking page (JS redirect to `/lander`); `http://` apex returns 520. | Open: DEPLOY.md step 4.3. |
| `http://www` | 200, no redirect to HTTPS. The canonical still points to https. | Open: DEPLOY.md step 4.4 (Always Use HTTPS). |
| Cloudflare Email Obfuscation | Rewrote `@zimer@blog.krishnamisra.com` and `@Krishnamishra@mastodon.social` to "[email protected]" in the raw HTML that crawlers and no-JS readers get. | Fixed in templates with `<!--email_off-->`. Mailto links stay obfuscated on purpose. Needs a deploy. |
| Blog meta description | Still empty. | Open: finding 5. |
| `/favicon.ico` | 404. The page declares `/assets/mark.svg` as the icon, which is what Google reads. | No change. |

## Follow-up

2026-12-05 re-audit: [seo-audit-2026-12-05/index.md](seo-audit-2026-12-05/index.md).
