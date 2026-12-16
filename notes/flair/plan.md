# Plan: "The annotated print"

Built from `the-hand-in-the-machine.md`. Branch `flair`. Nothing is committed until Krishna has seen it in the browser.

## The idea in one line

Human pictures printed in ink, the machine's reading of them in thin boxes and labels, and the engineer's correction in red pencil. Paper, ink, red.

## What goes

- Neon lime, the cherry-black ground, Anybody, the cursor-stretched name, the per-section heading widths.
- The noisy waveform ridgelines in the hero.
- Roman-numeral eyebrows. Plate captions that say something true replace them.

## What stays

All content, facts and copy (apart from captions and credits), the gentle "Hi, I'm Krishna." opening, the click-the-failure signature, the trace, tools map, Game of Life, keyboards and SINGULARITY, the shelf, the Pi, the footer tagline, katakana, the hidden terminal commands and footer toys.

## 1. Inks, paper and type

**Paper theme (default).**

| Role | Ink |
|---|---|
| Paper | `#f2ebdd` |
| Paper, deeper | `#e9dfcb` |
| Ink | `#1f1c18` |
| Ink, soft | `#5b5347` |
| Rule | `#d6cab3` |
| Red pencil (accent, failures, corrections) | `#d4432b` |
| Sunflower | `#efc13c` |
| Bottle green | `#1f3b2c` |
| Peach | `#f2c9b2` |
| Lavender | `#c9bdef` |

**Night theme.** Ink-black paper `#1a1815`, cream ink `#eee4d1`, a brighter red pencil `#ee6a4e`. The same plates darken by a step.

**Type.**
- Headings and corrections: Newsreader, a book serif with a real italic and optical sizes. One heading style everywhere.
- Body: Archivo, already self-hosted.
- Labels: IBM Plex Mono, used sparingly and never as decoration.
- Anybody, Martian Mono and the per-section width rules are dropped.

**Grain.** One fixed SVG-noise layer over the page at low opacity, so nothing reads as a flat screen.

## 2. Archival plates

Five public-domain engravings from Wikimedia Commons, Library of Congress or Wellcome. Each is processed by a small script (`scripts/ink_plate.py`) into a one-ink alpha mask. CSS then prints each mask in any ink through `mask-image`, so one image works in both themes and in any colour. Every plate carries a museum-style caption with the title, year, medium and source, plus "Annotations: K.M." No stock photos and no AI-made pictures.

| Where | Picture | Printed in |
|---|---|---|
| Hero | Telephone exchange or switchboard operators, 1880s–1900s | ink on paper |
| Tools | engraved celestial or map texture, faint behind the chart | ink on lavender |
| Turn band | a reader or writer at a desk | ink on peach |
| Blog | a hand press or printing room | ink on paper, sunflower marks |
| Pi | a fern or root botanical plate | pale green on bottle green, white hand-drawn traces |

## 3. Hero: the proofreader

- Replace the ridgeline canvas with a collage:
  - the switchboard plate;
  - an SVG layer of thin machine marks (call waveforms along the cords, dashed boxes around the operators, each labelled `pass`);
  - one box circled in red pencil.
- Clicking the circled box (keyboard reachable) plays the replay with real proofreading marks:
  1. the pencil strikes `pass`;
  2. a caret appears;
  3. *undetermined* is written in red italic in the margin.
- The paths draw with stroke-dash animation and settle instantly under reduced motion.
- "Hi, I'm Krishna." stays large in Newsreader. The thesis and corner labels stay.

## 4. Sections

- **Headings:** one heading style, plus a plate caption line where a picture exists.
- **Work index:** set like a table of contents, with dotted leaders and page-style numbers.
- **Trace:** stays on paper. The MAX_TOKENS → pass row gets a hand-drawn red strike in place of the MissingNo glitch; the glitch moves to the hidden commands only.
- **Tools:** a lavender plate.
  - The chart reads as an old star chart: ink dots, region names in italic serif, faint engraved texture.
- **Turn band:** a peach plate with the reader engraving. It should read as a quiet pause.
- **Blog:** paper, with sunflower highlighter marks on the heading and links.
- **Desk and shelf:**
  - keyboards recoloured to three ink colourways (paper and tomato, bottle green and cream, lavender and ink);
  - book spines in the same inks.
- **Pi:** a bottle-green plate, with the board recoloured to bottle-green PCB and cream silkscreen. White hand-drawn traces wander out from the board.
- **Footer:** a solid red-pencil field with the tagline in cream.

## 5. Small pieces

Recolour, staying consistent with the new inks:
- terminal and ex-libris toys
- title cards
- interludes
- the reading-the-same-ad diagram
- `mark.svg`
- `og.png`
- `writefreely/custom.css`

## 6. Review

1. Run the impeccable finish reviewer with this document as the contract. Its rubric:
   - Does a person seem to have made this?
   - No neon, no glow.
   - One type system.
   - Every picture credited.
   - Not goofy.
   - Craft floor at 1440 and 390, in both themes.
2. Fix what it finds.
3. Krishna has the final say in the browser.

## Verification

- `python build.py --output /tmp/claude-1000/flair-dist`
- `python3 -m unittest discover -s tests`
- the Node tests
- browser checks: full page in both themes at 1440 and 390, interactions, overflow at 390, no console errors
- `impeccable detect` on the subpages
