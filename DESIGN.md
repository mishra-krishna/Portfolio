---
name: Krishna Misra
description: Between the labels. One violet ink on changing paper stocks, the machine's marks in mint and lemon, the engineer's corrections in red pencil.
colors:
  press-violet: "#29237f"
  violet-knock-ink: "#ece9ff"
  red-pencil: "#d23620"
  red-pencil-night: "#ff7a5e"
  mint: "#8fe0b4"
  lemon: "#f6d64a"
  tab-ink: "#1d1960"
  stock-lilac: "#dcd6f7"
  stock-news: "#f2f0ea"
  stock-pink: "#f5c7bc"
  stock-yellow: "#f2dc6b"
  stock-lilac-night: "#211c4d"
  stock-news-night: "#14122b"
  stock-pink-night: "#2e1630"
  stock-yellow-night: "#24210f"
  night-ink: "#e3dfff"
  footer-red: "#c2291b"
  footer-type: "#fbf1ea"
  footer-red-night: "#a3261a"
typography:
  display-name:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(4rem, 8.6vw, 8rem)"
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: "-0.035em"
    fontVariation: "'opsz' 72"
  greeting:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.6rem, 2.6vw, 2.4rem)"
    fontWeight: 400
    lineHeight: 1
  section-head:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.6rem, 5vw, 4.6rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "'opsz' 72"
  footer-display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(3rem, 8.4vw, 8.6rem)"
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: "-0.035em"
    fontVariation: "'opsz' 72"
  thesis:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.4rem, 2.05vw, 1.95rem)"
    fontWeight: 400
    lineHeight: 1.22
    letterSpacing: "-0.012em"
    fontVariation: "'opsz' 36"
  correction:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "38px"
    fontWeight: 500
  body:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    letterSpacing: "0"
  caption:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.55
  machine-label:
    fontFamily: "'IBM Plex Mono', ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 500
    letterSpacing: "0.02em"
  data:
    fontFamily: "'IBM Plex Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  pill: "999px"
  dot: "50%"
  bar: "2px"
spacing:
  wrap: "min(1240px, 89%)"
  gutter: "max(5.5vw, calc(50vw - 620px))"
  plate-section: "clamp(3.5rem, 8vw, 7rem)"
  tap: "44px"
components:
  button-solid:
    backgroundColor: "{colors.red-pencil}"
    textColor: "{colors.stock-news}"
    rounded: "{rounded.pill}"
    padding: ".66rem 1.2rem"
  button-solid-hover:
    backgroundColor: "{colors.press-violet}"
    textColor: "{colors.stock-lilac}"
  button-rule:
    textColor: "{colors.press-violet}"
    rounded: "{rounded.pill}"
    padding: ".66rem 1.2rem"
  button-rule-hover:
    backgroundColor: "{colors.press-violet}"
    textColor: "{colors.stock-lilac}"
  cover-replay:
    textColor: "{colors.press-violet}"
    typography: "{typography.label}"
    height: "44px"
  machine-tag:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.tab-ink}"
    typography: "{typography.machine-label}"
  plate-caption:
    textColor: "{colors.press-violet}"
    typography: "{typography.caption}"
  footer:
    backgroundColor: "{colors.footer-red}"
    textColor: "{colors.footer-type}"
    typography: "{typography.footer-display}"
---

# Design System: Krishna Misra

## Overview

**Creative North Star: "Between the Labels"**

A riso art book about the gap a classifier skips. It borrows from Better Images of AI (Nadia Piet's *Limits of Classification* most of all): old human pictures recoloured in one ink on a committed paper stock, and the machine shown only as its marks, loud and slightly wrong. The engineer is a proofreader with a red pencil who corrects the one call the machine got wrong.

The page is one ink, press violet, printed on a sequence of paper stocks that change under the reader as each spread reaches the middle of the screen (`site/assets/paper.js`). Plates arrive the way the machine sees them, in coarse blocks that resolve into the engraving, and then the labels land.

Rejected, and not to return: the "Annotated Print" (warm cream, black plates, polite green marks: judged bland 2026-12-13), the "Living signal" look (cherry-black, neon acid lime, Anybody), and every AI-default dark-mode-with-glow palette.

**Key Characteristics:**
- One ink (#29237f) on changing stocks: lilac, newsprint, pink, yellow and a full violet knockout.
- The machine's colours clash on purpose: mint label tabs and boxes (#8fe0b4), lemon for doubt (#f6d64a), with dark tab type (#1d1960).
- The person's colour is red pencil (#d23620) and the footer is a full red sheet.
- Six credited archival plates. The cover bleeds off the right edge, the census plate off the left, the desk plate stands full height on the hinge.
- Flat print: colour fields and hairlines, no lift, no glow, no blend modes.

## Colors

### Ink and pencil
- **Press Violet** (#29237f): every type and plate on light stocks. On the knockout it becomes the paper and the ink is #ece9ff.
- **Red Pencil** (#d23620; #c92e1a on pink, #c02c18 on yellow, #ff8a6b on violet, #ff7a5e at night): corrections, real failures, the one thing to click, focus outlines.

### The machine
- **Mint** (#8fe0b4): boxes, label tabs, category chips, the brightest pixel blocks. **Lemon** (#f6d64a): an unsure call, a corrected box, text selection. Tab text is #1d1960 on both.

### Paper stocks (`data-paper`)
| Stock | Day | Night | Where |
|---|---|---|---|
| lilac | #dcd6f7 | #211c4d | cover, contents, tools |
| news | #f2f0ea | #14122b | trace, keyboard, shelf |
| pink | #f5c7bc | #2e1630 | the hinge |
| yellow | #f2dc6b | #24210f | the blog and the press |
| knock | #29237f / ink #ece9ff | #2f2896 / ink #ece9ff | Life, the Pi |
| red | #c2291b / ink #fbf1ea, pencil lemon | #8f2216 / ink #fbe9e2 | the turn in the trace (a nested sheet) |
Footer: #c2291b red sheet with #fbf1ea type (#a3261a at night).

### Named Rules
**The Two Hands Rule.** Mint and lemon belong to the machine; red belongs to the person. A box or tab is mint (lemon when unsure or corrected); a strike, caret, circle or margin note is red pencil.

**The Stock Rule.** A spread names its paper with `data-paper`; it never sets its own colours. A sheet may nest inside a spread (the red turn in the trace); the deepest stock at mid-screen wins. `--bg`, `--ink` and `--pencil` are registered with `@property`, so with JS the stock moves onto `<html>` and cross-fades; without JS each spread prints its own.

**The Paper Card Rule.** At night an engraving never turns negative: a plate hangs on the dark wall as a print on its own day stock with violet ink. The two background plates (Orion, the fern) are the exception and stay faint light ink.

## Typography

**Display Font:** Newsreader (variable, roman and true italic; "Newsreader" from serif.woff2 and serif-italic.woff2), Georgia fallback. Every heading on the site uses it in one style: weight 500, optical size 72, tight tracking, balanced wrap. Italic is the human hand: corrections, asides, emphasis.
**Body Font:** Archivo (served as "Text" from text.woff2 and text-italic.woff2), Arial fallback. Body, labels, captions, navigation.
**Mono Font:** IBM Plex Mono (served as "Plex" from mono.woff2 and mono-500.woff2). Only for data, code and the machine's labels.

### Hierarchy
- **Display name** (500, clamp(4rem, 8.6vw, 8rem), 0.92, -0.035em): "Krishna." on the cover, full stop in red pencil.
- **Greeting** (italic 400, clamp(1.6rem, 2.6vw, 2.4rem), dim ink): "Hi, I'm".
- **Section head** (500, clamp(2.6rem, 5vw, 4.6rem), 1, -0.03em): every section and article head; article titles run to clamp(2.6rem, 5.4vw, 4.8rem).
- **Footer display** (500, clamp(3rem, 8.4vw, 8.6rem), 0.92): the closing line on the red sheet.
- **Thesis** (400, clamp(1.4rem, 2.05vw, 1.95rem), 1.22, opsz 36): the cover sentence; its emphasis is red italic.
- **Body** (400, 1rem, 1.6). **Label** (400, .875rem, sentence case, no tracking). **Caption** (400, .8125rem, 1.55).
- **Machine label** (Plex 500, 15px in plate units, .02em) inside green chips; **Data** (Plex .75rem) for meta and figures.

### Named Rules
**The One Voice Rule.** There is one heading style. A new section head uses `.section-head h2` as it is; scale changes only at the cover name and footer display.

**The Machine Speaks Mono Rule.** Plex appears only where a machine is talking: data, code, span names, label chips. Labels a person wrote are Archivo in sentence case.

## Layout

- Content column `.wrap`: min(1240px, 89%). Title cards go full bleed with a gutter of max(5.5vw, 50vw − 620px), 4vw on phones.
- The cover uses a two-column poster above 900px and stacks the introduction above the switch-room crop on smaller screens.
- The home page opens on lilac with the cover and selected work. The career trace follows on newsprint, starting with the census plate and including the red layoff sheet. Game of Life on violet leads into Tools on lilac, then the pink hinge, the yellow press and blog, the desk and shelf on newsprint, the Pi on violet, and the red back cover.
- Plate sections pad clamp(3.5rem, 8vw, 7rem) (hinge) or clamp(3.5rem, 6vw, 5.5rem) (Pi). The hinge is a 1fr / 1.5fr grid, one column under 900px.
- The sticky masthead uses solid paper. At 360–590px, the navigation fits on one row. Below 360px it wraps to two rows.
- Breakpoints observed: 590, 620, 760, 900, 920, 1500px. Under 760px or on coarse pointers every control gets a 44px target; inline links get it through padding with negative margin.

## Elevation & Depth

Flat print. Depth comes from paper tones, hairlines, flat plate fields, the off-register colour block behind each engraving, and the grain overlay (`body::after`, SVG feTurbulence at `--grain-alpha` .09 multiply on paper, .07 screen at night).

**Shadow Vocabulary**
- `0 0 0 3px var(--bg)`: ring separating trace markers from their bar.
- `0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent)` with a one-shot `ping`: the current dot on the tools map.
- Book-spine shading on the off-hours shelf (`inset 0 14px 0 -11px rgba(255,255,255,.22)`, mirrored, plus `6px 14px 26px rgba(0,0,0,.45)`): material simulation of books, not UI elevation.
- `0 18px 40px rgba(0,0,0,.3)`: the toast only.

**The No Lift Rule.** Cards and panels do not float. To separate something, change its ground or give it a hairline.

## Shapes

- **Pill** (999px): buttons, tabs, lab buttons.
- **Dot** (50%): map dots and the plate hit area.
- **Square** for Life cells, the timeline ticks and marker, and the grid along the edge of the scoring sheet.
- **Bar** for the red-pencil strike on the old verdict.
- Borders are 1px hairlines; `--line-strong` for outlined controls and section-head rules.
- Plates are rectangles with a flat colour block offset behind them (`--block-inset`, default 9% -3.5% -3% 14%), like a riso print slightly off register.

## Components

### Plate (signature)
A public-domain engraving processed by `scripts/ink_plate.py` into a one-ink mask and printed through `.plate-ink` (`--src`, `--ratio`, `--fit`, `--at`). Six ship: the 1893 switch-room (cover, bleeds right), the 1890 census counting machines (opens the work, bleeds left), Hevelius's 1687 *Orion* (faint behind the tools map), the man at his desk c. 1861 (hinge, full height, in red pencil), the 1833 press (blog), Bradbury's 1855 fern (behind the Pi). On phones the cover and census plates crop wider than the screen so the marked part stays big. `data-resolve` makes a plate arrive in stepped blocks (48, 26, 14, 7, 3px) before the engraving and its marks appear. Provenance in `notes/flair/plates.md`.

### Machine marks and red pencil
An SVG `.plate-marks` in the plate's own coordinates. Machine: `.mk-box` (solid 2.5px mint), `.mk-tag` (a mint tab sitting on the box, 20px Plex label in #1d1960; `.is-unsure` is lemon), `.mk-pixels` (the machine's low-resolution reading, generated by `scripts/pixel_patch.py`). Marks enter in `steps()`, never eased. Person: `.pencil` (red, round caps) and `.pencil-note` (Newsreader italic). The ring appears after the machine has read the room.

### The correction (signature interaction)
`.plate-hit` is a real button over the circled call, keyboard reachable. Clicking it, or "Check the circled call", adds `.is-corrected`: the pencil strikes the pass and writes "undetermined", the target box and tab turn lemon, and the caption changes to "Old scorers counted a missing verdict as a pass. Mine marks it undetermined."

### Plate caption
`.plate-cap`: a bold plate number, the title in Newsreader italic, then date, source and licence, and one line on what the machine did to it. Every plate has one.

### Buttons
Pill-shaped and quiet. **Solid** (`.btn-solid`): red-pencil ground, paper text, 700; hover turns to ink. **Rule** (`.btn-rule`, `.lab-btn`): transparent with a strong hairline; hover fills with ink. **Replay** (`.cover-replay`) uses ink text with a red-pencil underline that turns wavy on hover. The button is 44px tall. Focus everywhere: 2px solid red pencil, 3px offset (cream inside the footer).

### Title card, interludes, trace
Each case study opens with a Newsreader title card and a hatched rule. The same hatching frames the keyboard and closes the footer. The scoring sheet carries the cover correction into the trace with a struck-out verdict, a pencil annotation, and a link to the write-up. Mint tabs carry span names and the compact moments stay on the same grid. The layoff turn is a full-bleed red sheet with large italic type and a shorter, text-sized layout on phones. After the trace, scrolling advances Game of Life on violet. The grid pins on wide screens and flows with the page on phones. The pink hinge pairs Plate 4 in red pencil with the streamed sentence.

### Footer
One red sheet (#c2291b) printed in #fbf1ea: the footer display line, link columns, the "Instruments & Craft" toy row and the vault counter.

### Hidden layer
Kept, per PRODUCT.md: the 3D keyboard with its SINGULARITY space-bar egg and paper-world colourways (sapphire, miku, porcelain), the 3D Pi on the violet knockout, all footer toys (terminal, proportion grid, telemetry, ex-libris pass, vault counter), the hidden terminal commands, and the once-per-visit katakana beat on the name (Noto Serif CJK in red pencil, 900ms). These reward digging and never block a skimmer.

## Do's and Don'ts

### Do:
- **Do** use role tokens (`--bg`, `--ink`, `--dim`, `--accent`, `--live`, `--line`) so `paper` and `night` both follow; the theme is stored in localStorage under `atelier-theme`.
- **Do** keep humans in the pictures and show AI only as marks on them: mint boxes and Plex label tabs.
- **Do** credit every picture in a `.plate-cap` with title, date, source and licence, and record it in `notes/flair/plates.md`.
- **Do** process new engravings with `scripts/ink_plate.py` into a one-ink mask and print them through `.plate-ink`.
- **Do** keep red pencil for corrections, real failures, the one thing to click and focus.
- **Do** gate any looping animation on an active state class and on `prefers-reduced-motion: no-preference`.

### Don't:
- **Don't** use neon, glow, bloom or gradient text.
- **Don't** use AI-default palettes: dark mode with purple or teal glow, blue-to-violet gradients, acid lime.
- **Don't** use quirky display faces (Anybody, extreme width cuts) or a second heading style; headings are Newsreader.
- **Don't** use stock photos or AI-generated images; every picture is a credited public-domain or CC0 print.
- **Don't** draw AI as a brain, robot, glowing orb or circuit face.
- **Don't** put eyebrows or kickers above headings.
- **Don't** float cards with drop shadows or use hard offset shadows.
- **Don't** let faces synthesize italics (`font-synthesis-style:none`); Newsreader and Archivo ship real italics.
- **Don't** use em dashes in visible copy.
