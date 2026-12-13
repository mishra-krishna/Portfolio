---
name: Krishna Misra
description: A live signal, not a page. Black-cherry field, bone ink, one acid lime for loud things.
colors:
  cherry-ground: "#12040a"
  cherry-ground-alt: "#1b0710"
  cherry-surface: "#200913"
  cherry-surface-2: "#2b0c19"
  bone-ink: "#f6efe6"
  ash-dim: "#c4b3ad"
  cherry-line: "#3e1b26"
  cherry-line-strong: "#71505a"
  acid-lime: "#d7ff3c"
  apricot-mark: "#ffb08a"
  hot-coral: "#ff5a3c"
  bone-ground: "#f3ece2"
  bone-ground-alt: "#ebe1d3"
  bone-surface: "#f8f3ec"
  bone-surface-2: "#e6dbcc"
  cherry-ink: "#1a0610"
  bone-dim: "#5c474d"
  bone-line: "#d9cabd"
  bone-line-strong: "#a38f95"
  olive-accent: "#4a6400"
  rust-mark: "#a83f1c"
  brick-danger: "#c0261a"
  footer-olive-ink: "#3b3410"
typography:
  display-name:
    fontFamily: "Anybody, 'Arial Black', sans-serif"
    fontSize: "clamp(4.4rem, 19vw, 20rem)"
    fontWeight: 900
    lineHeight: 0.78
    letterSpacing: "-0.045em"
    fontVariation: "'wdth' 108"
  display-greeting:
    fontFamily: "Anybody, 'Arial Black', sans-serif"
    fontSize: "clamp(1.8rem, 3.4vw, 3.2rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 120"
  section-head:
    fontFamily: "Anybody, 'Arial Black', sans-serif"
    fontSize: "clamp(3rem, 7.4vw, 7.2rem)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Anybody, 'Arial Black', sans-serif"
    fontSize: "clamp(1.9rem, 3vw, 2.35rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 112"
  figure:
    fontFamily: "Anybody, 'Arial Black', sans-serif"
    fontSize: "clamp(1.9rem, 2.9vw, 3rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 105"
    fontFeature: "'tnum' 1"
  thesis:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "clamp(1.25rem, 2vw, 1.9rem)"
    fontWeight: 500
    lineHeight: 1.18
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 110"
  title:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "1.22rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0"
  mono-corner:
    fontFamily: "'Martian Mono', Hack, ui-monospace, monospace"
    fontSize: "0.72rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.2em"
  mono-data:
    fontFamily: "'Martian Mono', Hack, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  hairline: "1px"
  tag: "4px"
  pill: "999px"
  dot: "50%"
spacing:
  gutter-phone: "4vw"
  tap: "44px"
  section-y: "clamp(3rem, 5vw, 4.5rem)"
  cover-pad: "clamp(1.2rem, 2.4vw, 2.4rem)"
  content-max: "1240px"
components:
  button-solid:
    backgroundColor: "{colors.acid-lime}"
    textColor: "{colors.cherry-ground}"
    rounded: "{rounded.pill}"
    padding: "0.66rem 1.2rem"
  button-solid-hover:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.cherry-ground}"
  button-rule:
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.pill}"
    padding: "0.66rem 1.2rem"
  button-rule-hover:
    textColor: "{colors.acid-lime}"
  chip-tool:
    textColor: "{colors.bone-ink}"
    rounded: "{rounded.pill}"
    padding: "0.42rem 0.95rem"
  cover-replay:
    textColor: "{colors.acid-lime}"
    height: "44px"
  footer-band:
    backgroundColor: "{colors.acid-lime}"
    textColor: "{colors.cherry-ground}"
  footer-button:
    textColor: "{colors.cherry-ground}"
    rounded: "{rounded.pill}"
    padding: "0.42rem 0.95rem"
  title-card:
    backgroundColor: "{colors.cherry-ground}"
    textColor: "{colors.bone-ink}"
    typography: "{typography.section-head}"
  interlude-hinge:
    backgroundColor: "{colors.bone-ink}"
    textColor: "{colors.cherry-ground}"
---

# Design System: Krishna Misra

## Overview

**Creative North Star: "Living Signal"**

The site is a live signal, not a page. The first viewport is a full-bleed 2D canvas of recorded calls drawn as ridgelines on a black-cherry field with film grain. One call stops dead and its verdict is missing; it burns acid lime, the visitor clicks it, and the real bug and the real fix replay (`verdict missing → pass`, struck, then `→ undetermined`). Everything after the hero borrows that grammar: quiet bone ink on cherry, and lime only where something is loud.

Structure comes from scale and width, not from serifs, rules or eyebrows. One variable display face (Anybody) does all the shouting and each section sets its own width and weight, so no two section heads share a template. Archivo carries reading; Martian Mono carries data and margin labels. Depth is flat: tonal grounds, hairlines, and one inverted band and one lime band as the only color fields.

This file describes what ships. The direction contract (`.impeccable/surfaces/templates-home-html.md`) called the hero field "WebGL"; the build draws it with Canvas 2D, and the build wins.

**Key Characteristics:**
- Two themes, `signal` (dark, default) and `bone` (light), swapped by `data-theme` on `<html>`.
- One accent, used only for loud things: the failing line, hover and focus, live state, and the closing footer band.
- Variable-width display type: the hero name's width follows the cursor; section heads are cut at different widths.
- Continuous motion lives only in the hero canvas; everything else moves only while a state is active.
- Every surface holds at 390px and respects `prefers-reduced-motion`.

## Colors

A black-cherry night with bone ink and a single incandescent lime; coral is kept for real failure verdicts. Components read roles (`--bg`, `--ink`, `--accent`, `--live`, `--danger`) so both themes follow automatically.

### Primary
- **Acid Lime** (#d7ff3c, `--accent` and `--live` in signal): the failing call, `.is-loud` "fail loudly" in the thesis, the period after the name, hover and focus rings, live indicators, the blown-up title-card line, `::selection`, and the footer field. In bone it becomes **Olive** (#4a6400) so it holds contrast on paper.
- **Hot Coral** (#ff5a3c, `--danger`; bone: **Brick** #c0261a): real failure verdicts only (`fail · disclosure missing`, the bug phase of the replay, `.trace-status.is-error`, the first frame of the MissingNo glitch).

### Secondary
- **Apricot Mark** (#ffb08a, `--mark`; bone: **Rust** #a83f1c): quiet annotation colour for marks and figures that need to be told apart from ink without being loud.

### Neutral
- **Cherry Ground** (#12040a, `--bg`) / **Bone Ground** (#f3ece2): page ground; Act I sits here.
- **Cherry Ground Alt** (#1b0710, `--bg-alt`) / #ebe1d3: Act II (desk, off hours, server) and the /skills/ page.
- **Cherry Surface** (#200913, #2b0c19, `--surface`, `--surface-2`) / #f8f3ec, #e6dbcc: panels and wells.
- **Bone Ink** (#f6efe6, `--ink`) / **Cherry Ink** (#1a0610): text, ridgelines, Life cells.
- **Ash Dim** (#c4b3ad, `--dim`) / #5c474d: secondary text, labels, inactive nav.
- **Lines** (#3e1b26 `--line`, #71505a `--line-strong`) / #d9cabd, #a38f95: hairline dividers and outlined controls.
- **Footer Olive Ink** (#3b3410): secondary text on the lime footer only.

`--on-accent` is the ground colour of each theme. Legacy names `--orange`, `--miku` and `--bronze` are aliases of `--accent`, `--live` and `--mark`; new rules use the role names.

### Named Rules
**The Loud Things Rule.** Lime marks something failing, focused, hovered or live, plus the one closing footer field. If an element is none of those, it is not lime.

**The Real Failure Rule.** Coral means a recorded verdict failed. Never use it for decoration, emphasis or error-styled flair.

**The Closing Field Rule.** The footer is a solid acid-lime band (#d7ff3c) with cherry ink (#12040a) in both themes; inside it, selection inverts to cherry with lime text and focus outlines turn cherry.

## Typography

**Display Font:** Anybody (`display.woff2`, width 50 to 150%, weight 100 to 900), fallback 'Arial Black'. Black, tight and wide at scale; its width axis is the system's main expressive tool.
**Body Font:** Archivo roman and real italic (`text.woff2`, `text-italic.woff2`, width 62 to 125%), fallback Arial.
**Label/Mono Font:** Martian Mono (`mono.woff2`, weight 100 to 800), fallback Hack, ui-monospace.

`html { font-synthesis-style:none }`: only Archivo has an italic, so display and mono never fake a slant. `em` inside headings is upright, inherits weight and turns lime.

### Hierarchy
- **Display name** (900, clamp(4.4rem, 19vw, 20rem), line-height .78, -.045em, width `var(--stretch, 108%)`): "Krishna." only. Phones: clamp(3.2rem, 19vw, 8rem).
- **Greeting** (300, clamp(1.8rem, 3.4vw, 3.2rem), width 120%): "Hi, I'm" above the name.
- **Section head** (900, clamp(3rem, 7.4vw, 7.2rem), line-height .86, -.045em, balanced). Each head sets its own cut:
  - Trace `.proof-intro h2`: width 145% (112% under 620px).
  - Tools `.skills-copy h2`: width 72%, -.02em, clamp(3.4rem, 8.6vw, 8.4rem).
  - Blog `#blog-title`: width 150%, weight 300, -.02em (100%, clamp(2.6rem, 13.5vw, 4rem) under 620px).
  - Desk `.kbd-header-row h2`: width 62%, uppercase, -.01em, clamp(3.4rem, 9vw, 9rem), line-height .82 (100%, clamp(2.8rem, 13.5vw, 4.6rem) under 620px).
  - Off hours `.monograph-spread h2`: width 58%, -.012em, clamp(3.6rem, 9.4vw, 9.4rem).
  - Server `.node-spread h2`: width 150%, weight 250, -.03em (118%, clamp(2.4rem, 12vw, 3.6rem) under 620px).
  - Footer `.foot-display`: 900, width 125%, clamp(3.4rem, 9.6vw, 10rem), line-height .84; its `em` is 300 at width 150% (phones: 95% / 118%, 12.2vw).
- **Job headline** (800, width 115%, clamp(2.4rem, 4.6vw, 4.4rem), -.035em): trace job heads.
- **Turn line** (300, width 128%, clamp(2.3rem, 5.4vw, 5.2rem), line-height .98): the trace's turning sentence.
- **Headline** (800, width 112%, clamp(1.9rem, 3vw, 2.35rem)): résumé sections, article `h2`, "Explore the tools", "Next".
- **Article title** (900, width 115%, clamp(2.5rem, 5.5vw, 5rem), -.045em); **title card** (900, width 112%, clamp(2rem, 5.2vw, 5.6rem)) with one blown-up line at width 88% in lime, sized to its character count.
- **Figure** (800, width 105%, tabular numerals, clamp(1.9rem, 2.9vw, 3rem)): trace measurements; chapter figures to clamp(2.6rem, 5vw, 5rem).
- **Index title** (800, clamp(1.7rem, 4.2vw, 3.9rem), width `var(--w, 112%)` widening to 135% on hover/focus).
- **Thesis** (Archivo 500, width 110%, clamp(1.25rem, 2vw, 1.9rem)): the hero's one sentence.
- **Title** (Archivo 500, 1.22rem/1.3): trace moments and folds.
- **Body** (Archivo 400, 1rem/1.6, measure 62ch on trace body).
- **Label** (Archivo 400, .875rem, no tracking, sentence case): `.sub-label`, `.foot-block h3`, `.foot-kicker`, spec terms. Labels are information, not decoration.
- **Mono corner** (Martian 500, .72rem, .2em tracking, uppercase, dim): the four hero corner labels and the visually hidden work-index label only.
- **Mono data** (Martian .75 to .85rem): trace span names and status, figcaptions, dates, index numbers and categories, terminal.

### Named Rules
**The Own Width Rule.** No two section heads share a width/weight cut. A new section picks a cut not already in the list above and adds it here.

**The 390px Rule.** Wide cuts narrow under 620px so every display line stays inside a 390px viewport.

## Layout

- Content column `.wrap`: min(1240px, 89%), 92% under 590px. Title cards and the hero go full bleed with a gutter of max(5.5vw, 50vw − 620px), 4vw on phones.
- Hero `.cover-stage`: two-column grid, 100svh minus the 70px masthead; corner labels top, thesis top right, greeting and name in the lower third, replay button bottom right. Collapses to one column under 760px.
- Sections pad clamp(3rem, 5vw, 4.5rem) vertically and divide with 1px `--line` borders. Act I (trace, Life, tools, blog) sits on `--bg`; Act II (desk, off hours, server) on `--bg-alt`, separated by the inverted hinge interlude.
- Masthead: sticky, 70px, translucent ground with 10px blur; on phones nav wraps to a second row.
- Chapter rail appears only at 1500px+; a floating "next chapter" pill only under 920px.
- Breakpoints observed: 360, 590, 620, 760, 920, 1100, 1500px.
- Touch: under 760px or on coarse pointers every control gets a 44px target; inline links get it via padding with negative margin so sentences don't reflow.

## Elevation & Depth

Flat. Depth comes from tonal grounds (`--bg` / `--bg-alt` / `--surface`), hairline borders, the film-grain overlay on the hero (SVG turbulence at 7% opacity, overlay blend), and the masthead blur.

**Shadow Vocabulary**
- `0 0 14px var(--bg), 0 0 4px var(--bg)` text-shadow: hero copy legible over the ridgelines.
- `0 0 0 .6rem color-mix(in srgb, var(--bg) 84%, transparent)`: phone-only halo behind the hero copy and replay button.
- `0 0 0 3px var(--bg)`: ring that separates trace markers from their bar.
- `0 0 0 4px color-mix(in srgb, var(--accent) 22%, transparent)` plus a one-shot `ping`: the current dot on the tools map.
- Book-spine shading (`inset 0 14px 0 -11px rgba(255,255,255,.22)`, mirrored, plus `6px 14px 26px rgba(0,0,0,.45)`) on the off-hours shelf spines, lime-tinted on hover: material simulation of physical books, not a UI elevation.

**The No Lift Rule.** Cards and panels do not float. If something needs separation, change its ground or give it a hairline.

## Shapes

- **Pill** (999px): buttons, tabs, tool chips, footer "Back to top", the phone chapter pill.
- **Square**: live indicators (7px lime squares), figure toggles, proof stamps.
- **Dot** (50%): Life cells, figure dots, map dots, trace markers.
- Small radii (1 to 4px) only on bars, map labels and family icons.
- Borders are 1px hairlines; `--line-strong` for outlined controls and section-head underlines.

## Components

### Buttons
Pill-shaped, quiet until touched.
- **Solid** (`.btn-solid`): lime ground, `--on-accent` text, 700; hover inverts to ink ground with page-colour text.
- **Rule** (`.btn-rule`, `.lab-btn`): transparent with `--line-strong` hairline; hover or `.is-playing` turns border and text lime.
- **Replay** (`.cover-replay`): borderless lime text, 44px tall, underline on hover. Replays the failure the same way clicking the bright line does.
- Focus everywhere: 2px solid accent outline, 3px offset (cherry inside the footer).

### Work index
A big, plain, numbered list one scroll below the hero: rows with a hairline top border, display title (800), mono number and uppercase category. Hover or focus widens the title to 135% and turns it lime; a lime arrow slides in (hidden on phones).

### Trace
The career told as a model trace: mono span names and status (`.is-error` coral, `.is-running` lime with a square live dot), display figures, folding job details behind 44px `summary` rows. The false-pass row (`#span-false-pass`, MAX_TOKENS → pass) glitches its "pass" in MissingNo style on hover.

### Title card
Full-bleed band on the page ground opening each case study: mono meta top right, display title, one blown-up line in lime sized by `--n` (its character count) so it fills but never leaves the content width.

### Interludes
- **Hinge**: inverted band (ink ground, page-colour type) that streams one sentence with a blinking caret, then fades in the follow-up line.
- **Life**: Conway's Game of Life on a 50×25 dot grid; scroll picks the generation inside a sticky 160vh section (static under reduced motion).

### Footer
The closing field. Lime band, cherry ink, the kept tagline "Inference, Craft & *Autonomy.*" at section-head scale, katakana name in tracked small type, four columns of links (two under 920px, one under 590px), the "Instruments & Craft" toy row (terminal, proportion grid, telemetry, ex-libris pass) and the vault counter.

### Hidden layer
Terminal and footer toys (`atelier-toys.js`), the 3D keyboard and Pi (`hardware-3d.js`, vertical swipes scroll the page on touch), the katakana beat on the name. These reward digging and never block a skimmer.

## Motion

- **Hero canvas** is the only continuous motion: ridgelines drift at 9px/s, pause when off screen or the tab is hidden, and do not drift under reduced motion (the replay still settles, instantly).
- **Name width follows the cursor** (72% to 116% across the viewport, .6s ease-out), pointer devices only and not under reduced motion. Once per visit, crossing the name swaps it to katakana in lime for 900ms.
- **Arrivals** (no-preference only): the name stretches in from 60% width over 1.3s; the canvas plate fades in over 1.6s; thesis words reveal in steps; title-card lines cut in by visibility steps 60ms apart.
- **Infinite animations exist only while a state is active**: the hinge caret blinks only while `.is-streaming`; lab wave bars pulse only while `.is-playing`.
- **MissingNo glitch**: two 0.5s stepped runs on hover of the false-pass row, motion users only.
- Easing: `cubic-bezier(.2,1,.3,1)` for width changes, `cubic-bezier(.22,1,.36,1)` for page view transitions (.45s circular reveal) and map/card swaps.
- Reduced motion: a global rule collapses durations to .001ms; smooth scrolling is enabled only under no-preference.

## Accessibility floor

- WCAG 2.1 AA contrast in both themes; the bone theme swaps lime for olive (#4a6400) and coral for brick (#c0261a) to hold it.
- Full keyboard access; visible 2px focus outlines; skip link; `aria-current` on nav and chapter rail.
- 44px touch targets on coarse pointers and under 760px.
- Forced colors: Life cells and map dots keep `CanvasText` instead of vanishing.
- Print: masthead, footer and toast hide; résumé links print their URLs.

## Do's and Don'ts

### Do:
- **Do** use role tokens (`--accent`, `--live`, `--danger`, `--ink`, `--dim`) so `signal` and `bone` both follow.
- **Do** reserve lime (#d7ff3c / olive #4a6400) for the failing line, hover, focus, live state and the footer field.
- **Do** give every new section head its own Anybody width/weight cut and a sub-620px fallback that fits 390px.
- **Do** gate any looping animation on an active state class and on `prefers-reduced-motion: no-preference`.
- **Do** keep labels in sentence-case Archivo (.875rem); keep mono for data.

### Don't:
- **Don't** put eyebrows or kickers above headings; structure comes from scale and width.
- **Don't** use em dashes in visible copy.
- **Don't** use Instrument Serif, Inter, or any serif display face.
- **Don't** introduce blue, violet or teal, or gradient text.
- **Don't** add continuous motion outside the hero canvas.
- **Don't** let faces synthesize italics; only Archivo has a real italic.
- **Don't** float cards with drop shadows or use hard offset shadows.
- **Don't** use coral for anything but a real failure verdict.
- **Don't** centre a name over a card grid; the hero is a field with the name set huge in its lower third.
