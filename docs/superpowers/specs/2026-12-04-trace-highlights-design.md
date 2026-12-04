# Trace: highlights plus a fold

## Why
"How the work ran." is 6,730px on a 390px phone (about 8 screens, 40% of the homepage) and 4,500px on desktop.
It has 20 rows: five open with full paragraphs, and fourteen carry a big serif number. Everything competes, so nothing stands out.

## Goal
- Default view is short: each job shows its headline and its best 2–3 moments, one line each.
- Nothing is deleted. Every moment stays on the page, one tap away.
- Target: under 3,000px on a phone, under 2,500px on desktop (measured with all reveals shown).

## Non-goals
- No copy changes to trace.yaml beyond the flags below.
- The rest of the homepage is untouched (separate pass if wanted).
- The timeline axis, ↻ Replay, the laid-off turn and the finish row stay as they are.

## Anti-goals
- A moment that can't be reached, or a write-up "← Where this happened in the trace" link that lands on a closed fold.
- A toggle that reads as a gimmick. It's a plain text line in the site's existing `+` / `−` style.

## Approaches considered
1. Highlights only: cut the minor moments from the homepage. Shortest, but loses real work.
2. **Highlights plus a fold (chosen):** same short view, and the rest sit behind "+ N more at <company>".
3. Compact list: all 15 moments as slim closed rows. About half the height, still reads as a long list.

## Design
**Highlights** (the existing `feature: true` flag keeps meaning "shown by default"):
QwikGig: `evidence-recovery`, `false-pass`, `dashboard-average`. AuditSail: `library`, `bundle`.

**Every moment, highlighted or not, renders folded:** the time/name line, the headline as the fold's summary, and the readout number.
The body, the write-up link and the figure ("Try the quote matcher ↓") open on tap.
Highlights keep a somewhat larger number than the others, but no open paragraphs.

**Per-job fold:** after a job's highlights, one `<details class="trace-rest">` with the summary
"+ 9 more at QwikGig" / "+ 3 more at AuditSail" (the count comes from the data). It holds the non-highlighted moments in date order.
Open it and the summary reads "− fewer"; the moments appear in the same row style.

**Internships:** the two prologue cards keep their time line and headline. The headline drops to the moment size, the body folds behind it like a moment, and the Anagram readout stays inline and small.
They stay side by side on desktop and stack on a phone.

**Job heads** (QwikGig, AuditSail): unchanged, paragraph plus big number. They are the chapter anchors.

**Deep links:** `/#span-<id>` (from write-ups, and the cover's `#span-auditsail`) opens the moment's own fold and, if the moment sits in a job's "more" fold, that fold too.
`unfold()` in `site/assets/subpages.js` already handles the moment fold; it gains the outer one. `build-then-buy` (the redis-slots write-up) is the live case.

**Scroll marker:** moments inside a closed fold aren't observed as "being read"; that's fine, since the job head and the highlights still move the marker.

## Tests (tests/test_site.py, tests/trace.cjs)
- Update the fold counts: every moment is now a `trace-fold`; `is-feature` count still matches the flags.
- One `trace-rest` per job with non-highlighted moments, and its summary count matches the data.
- Every `span-<id>` still in the page (existing test).
- jsdom: setting `location.hash = '#span-build-then-buy'` opens both folds.
- Measure the section height on 390px and 1440px with Playwright after the build and record it.

## Left to the builder
Exact spacing and type sizes within the existing scale. Whether the "more" summary sits flush with the moment column or the headline column. Use whichever lines up on both widths.
