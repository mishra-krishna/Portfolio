# Ideas to make the portfolio unmistakably Krishna's

Compiled 2026-11-28 from three ideation passes: AI-native, visual identity and interests, and narrative and flow. Ranked by impact for effort. Every idea must stay true: no fabricated numbers. Facts and their limits live in `AUDITSAIL_CONTRIBUTIONS_CONTEXT.md`.

Effort: S = an hour or two, M = half a day, L = more.

| # | Idea | What the visitor gets | Where | Effort | Needs from Krishna |
|---|------|-----------------------|-------|--------|--------------------|
| 1 | **Quote resolver figure** | Step a cited quote through the real matching ladder: exact match, then ignoring punctuation, then fuzzy ≥85. The last case scores high but is rejected for a dropped "not", or because 39.9 became 9.39. | `evidence.recovery` span → `trace-figures/evidence-recovery.html` | M | — |
| 2 | **Ask where they're convinced** | `finish_reason: "stop"` becomes the contact moment: 2–3 mailto links with pre-filled subjects ("A pipeline like the call platform", "A model that quietly passes", "Just hello"). | `trace.html` | S | What you're open to (roles, contracts, chats) |
| 3 | **Solo chapter in the hero** | One plain line under the role: "15 services, 1 engineer." The most memorable fact moves out of a collapsed row. | cover | S | OK to show this prominently? |
| 4 | **Guard that actually splits and retries** | "With guard" animates what really ships: the batch splits in half, R3 is asked again alone, then it resolves or stays `undetermined`. | `audit-proof.html` + `subpages.js` | S | — |
| 5 | **Penalty sheet** | Tick violations and choose which share a quote. The score follows the real formula: −15/−10/−5/−2, decay for shared evidence, pass at 65. A struck-through "model confidence" row has no input. | `qwikgig` span figure | M | The middle decay values (only 1.0, 0.6, 0.5 … 0.1 are recorded) |
| 6 | **Show what isn't known** | Spans with no verified month get a faint hatched track instead of a blank one. Missing data is shown as missing, never guessed. | trace CSS | S | — |
| 7 | **Build-time claim check** | A test fails the build if a bold figure in `trace.yaml` or `work/*.md` isn't in the sourced allowlist. The footer states the real count it checked. | `tests/`, footer | S | — |
| 8 | **Case studies close the loop** | Each /work page links "back to where this happened" (`/#span-…`, which opens that row) and ends with a topic-specific email line. Link redis-slots from `build_then_buy`. | `article.html`, `trace.yaml`, small JS | M | — |
| 9 | **Real Pi readings, not a simulation** | "Simulate HTTP request" becomes this request: uptime, CPU temperature and last deploy, from a JSON file a cron job writes on the Pi. Delete the fake WebFinger payload on /blog/. | `#node`, `blog.html`, Pi cron | M | Install a cron job on the Pi |
| 10 | **The keyboard drafts the email** | After about 12 typed characters on the 3D board, a quiet "Send this to Krishna" opens a mailto with what they typed. | keyboard section | S–M | — |
| 11 | **Evangelion-grade title cards** | Case-study pages open on one static, tightly set roman title with hard ragged breaks and one word blown up. Ink only, no Eva colours or "EPISODE" label. | `/work/*` headers | M | — |
| 12 | **The barn wall as a diff** | The *Animal Farm* note shows the commandment being silently edited, styled as a diff, with red because it is a failure. Orwell's text, no illustration. | shelf note | S | — |
| 13 | **Tategaki rail** | クリシュナ・ミスラ runs vertically down the hero gutter on wide screens, like a Japanese magazine folio. It moves there from the footer. | cover | S | — |
| 14 | **Provenance in the margin** | Figures in case studies carry a quiet margin tag: `measured`, `attested`, `POC fixture` or `design target`. A short claims ledger closes each article. | `article.html` | M | — |
| 15 | **Usage column** | A thin trace column, as in a cost/latency trace view: `$0.17`, `22 calls`, `<4 min · $0.38`, `~0.1 ms` where measured, an em dash everywhere else. | trace | S | — |
| 16 | **Ledger figures** | Tabular numerals, faint column rules, and a double rule under final figures ($0.17 vs $1.27, 2.5M+, 10/10). | spec tables, case studies | S | — |
| 17 | **Medal legend as inscription** | Wide-tracked serif capitals on a circular path around the del Cavino medal, using the coin's real legend. | monograph specimen | S | The medal's actual Latin legend (from the Met record) |
| 18 | **Reorder for momentum, vary the pacing** | Hero → trace → tools (proof while they're judging) → keyboard → away from the keyboard → Pi → writing. Vary section layouts like a magazine instead of one repeated head. | `home.html`, nav | S–M | — |
| 19 | **Leaner footer, vault that pays off** | Drop the columns that repeat the page (keep the tagline and the clock). Finding all seven secrets unlocks something real: the ex-libris with a personal line, or the PDF. | `base.html` | S/M | — |
| 20 | **Résumé leads into the site** | Each role links to its trace span and case study, and an email line sits at the bottom. | `resume.html` | S | The résumé says "AI Developer": keep it, or match "Founding AI Engineer"? |
| 21 | **Fenced terminal** | Typing "ignore previous instructions" echoes the text inside a delimiter fence, then prints `treated as data`. No persona. It mirrors the real prompt-injection defence. | footer terminal | S | — |
| 22 | **Dex-format keyboard cards** | Each board's spec laid out like a Pokédex entry: number, name, category line, two measured stats, one flavour line. No Pokémon branding. | keyboard tabs | S | Real specs for the three boards (switches, travel, weight) |
| 23 | **Cyan means live, nowhere else** | Remove the decorative cyan (astrolabe rete, `is-miku` buttons) so the cyan dot carries meaning. | CSS | S | — |

## Rejected, and why
- **Replacing the footer tagline with a call to action:** Krishna asked to keep "Inference, Craft & *Autonomy.*"
- **A MAGI three-panel vote for the audit:** too costume. The hidden `magi` command is enough.
- **In-browser models, cost calculators, accuracy stats:** no honest data. Extrapolating from one fixture would be fabrication.

## Bugs found while ideating
- `/work/redis-slots/` isn't reachable from the homepage trace, and the hero's title map would raise an error if it were ever included.
- Some figures in the context file disagree (QwikGig start: Mar vs Aug 2025). Keep date-derived details off that span.

## Round 2: extravaganza (2026-11-28)

Big moments, each showing something true about the work. ✅ = built.

| # | Idea | What happens | Effort |
|---|------|--------------|--------|
| 24 ✅ | **Out of tokens** | A full-bleed inverted band. A huge serif sentence streams in token by token, stops mid-word ("ran out of tok"), and gets stamped `finish_reason: "MAX_TOKENS"`. Then: "Most scorers counted that as a pass. Mine marks it undetermined." | S |
| 25 ✅ | **1,250 → 22** | A pinned scroll set piece: 1,250 dots, one per model call, drain as you scroll while a giant counter runs down to 22. It ends on $1.27 → $0.17 and 10/10 agreement. | S |
| 26 🛠 | **Case-study title cards** | Each /work page opens on a full-viewport, Evangelion-grade typographic card: ragged breaks, one line blown up, the lines snapping in like cuts. No Eva colours. (Subagent building it.) | M |
| 27 | **Diarization ribbon** | Hovering the case-study timestamps (`02:14`) lights the matching speaker turn on a waveform ribbon that runs across the call-platform page. Evidence and audio, linked. | M |
| 28 ✅ | **Trace replay** | A ▶ on `career.run` replays the whole trace the way a trace viewer streams one: spans open in time order with a scrubbing playhead. Two years in eight seconds. | M |
| 29 ✅ | **The scoring sheet as a stamp** | When "With guard" lands on *Undetermined*, a stamp presses onto the sheet with a slight ink bleed, like a ledger stamp. One physical moment. | S |
| 30 | **Monograph spread** | The reading section becomes a true two-page magazine spread with a gutter shadow down the middle. Clicking a spine swings the book open in 3D to its margin note. | L |
| 31 | **Pi heartbeat** | The 3D Pi's ACT LED blinks at the real request rate from the Pi's own access log (via the cron JSON from idea 9). It's the only live data on the page. | M |
| 32 ✅ | **Footer night mode** | Between 00:00 and 05:00 IST the footer tagline quietly gains "still up" in the clock line. A Welcome to NHK nod that is also true of engineers. | S |
| 33 | **Name in kana on hover** | Hovering the giant hero name crossfades it to クリシュナ・ミスラ, set in the same scale. Once, then back. | S |
