# Site audit, 2026-12-05

## Charter

- **Goal:** the site gets found for the name query ("Krishna Misra" / "Mishra") and the work write-ups get read and quoted. Same goal as the 11-30 pass.
- **Scope:** `https://www.krishnamisra.com` (all 71 sitemap URLs, crawled in full), apex and http variants, `blog.krishnamisra.com` home plus one post. English only. Production only.
- **Evidence:** curl and a Python crawl with a browser User-Agent, 2026-12-05; local `dist/` build; `tests/test_site.py` (passes).
- **Not available:** Search Console, Bing Webmaster, analytics, server logs, backlink data. So nothing here says what is indexed, ranked or cited.
- **Owner:** Krishna (site and Cloudflare).

## Confirmed defects

| # | Finding | Evidence | Severity | Fix |
|---|---------|----------|----------|-----|
| D1 | `http://www.krishnamisra.com/` returns 200 over plain HTTP instead of a 301 to https. The canonical points to https, so search impact is small, but readers get an unencrypted page. Open since 12-01. | curl: `200 text/html`, no redirect | Important (security more than SEO) | Cloudflare → SSL/TLS → Edge Certificates → Always Use HTTPS (DEPLOY.md step 4.4). |
| D2 | The blog home has an empty meta description (`content=""`). Posts get auto-excerpts, so only the home page is affected. | blog home HTML | Minor | WriteFreely → Customize → Description. |

## Fixed since 11-30

- Apex `https://` and `http://` now 301 to `https://www.` (was the parking page).

## Checked, nothing to fix

- All 71 sitemap URLs: 200, self-canonical, one H1, `lang` set, og:image present, no `noindex`, no duplicate titles or descriptions, every `<img>` has alt.
- `/index.html` returns 200, but its canonical points to `/`. Fine.
- `/skills` 301s to `/skills/`. Custom 404 returns a real 404.
- robots.txt allows everything and names the sitemap. The blog's robots.txt is Cloudflare's content-signals preamble with **no rules**, so nothing is blocked there either.
- Person JSON-LD on home: name, jobTitle, worksFor, address, and sameAs for GitHub, LinkedIn, Mastodon and the blog.
- Internal links: every sitemap URL has 8 or more internal links pointing to it; the four write-ups are linked from home in plain HTML.

## Opportunities (supported, not defects)

| # | Opportunity | Why | Effort |
|---|-------------|-----|--------|
| O1 | Add `Article` JSON-LD to the four `/work/` pages: headline, datePublished, and `author: {"@id": "https://www.krishnamisra.com/#person"}`. | Ties each write-up to the Person entity that home already declares. Helps engines attribute the work to you. Not a ranking guarantee. | Small: one block in `templates/article.html`, fed from the front matter you already have. |
| O2 | Wrap the home Person in `ProfilePage` (`mainEntity` = the Person). | Google documents ProfilePage for pages about one person. | One-line change in the existing JSON-LD. |
| O3 | Shorten the redis-slots `<title>` (71 chars). | Search results will likely cut it off before "· Krishna Misra". | Front matter edit. |

## Unknowns (need data you don't have yet)

- **U1 Indexing of the 58 skill pages.** They are template pages of about 370 words, but roughly 88% of each page's text is unique to it (definition, where you used it, origin note). That's a reasonable bar, but whether Google indexes all 58 or treats some as thin only shows up in Search Console's Pages report.
- **U2 Search Console.** Not confirmed whether the sitemap was submitted (11-30 next step 2). If it was, the name-query baseline is due around 2026-12-28.
- **U3 AI answers.** No engine observations. The llms.txt and `.md` copies are delivered correctly, but that doesn't show any engine reads them.

## Priority

1. D1: one toggle in Cloudflare, can be undone the same way.
2. D2: one field in WriteFreely.
3. U2: confirm or do the Search Console submission. It unlocks U1.
4. O1 + O2 together, then O3. All need your approval and a deploy; none are urgent.
