# Between the labels

The plan for the second pass on `flair`, written 13 Dec 2026 after a long look at all 256 pictures in the Better Images of AI library. It replaces the look of "The annotated print" (`the-hand-in-the-machine.md`), which Krishna found bland: no distinct personality, a scroll that doesn't feel good, colours that don't read.

## What the library taught me

1. **The picture owns the frame.** In the strongest pieces (Nadia Piet, Marcin Wilkowski, Hanna Barakat) the old engraving fills the page and the ground is a committed colour: lilac, violet, coral pink, lemon. There is no neutral margin. Ours was a cream document with postage-stamp plates.
2. **One ink makes it yours.** Piet prints a Victorian portrait entirely in coral on pink; Wilkowski prints Dürer in violet on lilac. A black scan stays a scan.
3. **The machine wears another century's colours.** Flat mint and yellow label tabs, pixel blocks eating a woodcut. The clash between 1687 and 2026 is the content. Ours used a polite dark green that blended into the print.
4. **The middle frames matter.** Piet's *Limits of Classification*: a fish becomes a woman over six frames; the machine labels only the two ends. Krishna's work is the frames in the middle, the calls a scorer can't honestly label and that used to pass quietly.

## The idea

A small art book, printed riso-style with **one drum of ink** (press violet) on **changing paper stocks**, with **a second pass for the machine** (mint and yellow tabs, pixel blocks) and **one red pencil** that belongs to Krishna. As you scroll, the paper itself changes under you, like turning to a new signature of the book.

## Palette

| Role | Day | Use |
|---|---|---|
| Ink (press violet) | `#29237f` | all type, every engraving, rules |
| Lilac paper | `#dcd6f7` | cover, contents, tools (the signature stock) |
| Newsprint | `#f2f0ea` | the trace, the desk, off hours, subpages (reading) |
| Pink paper | `#f5c7bc` | the pause; its plate prints in pencil red |
| Yellow paper | `#f2dc6b` | the blog and its press |
| Knockout | ink as ground, `#ece9ff` as print | Game of Life, the Pi |
| Back cover | pencil red flood, paper type | footer |
| Machine mint / yellow | `#8fe0b4` / `#f6d64a` | label tabs, boxes, pixel blocks; text on them is dark ink |
| Red pencil | `#dd3b26` (night `#ff7a5e`) | corrections, failures, the one thing to click |

Night: every paper turns to a deep violet-black, ink turns pale lilac; engravings print light on dark like a white-line block. Knockout spreads turn into lilac paper. No neon, no glow, no gradients.

## Type

Unchanged faces (Newsreader, Archivo, Plex) so the heading system stays one voice; what changes is that everything is printed in violet, the name is set much larger and **overprints** the plate (multiply by day, screen by night), and Plex only appears on the machine's tabs and data.

## Spreads, in order

1. **Cover, lilac.** The 1893 switch-room, full width of its plate and bleeding off the right edge. Opening: the machine's low-resolution reading resolves into the engraving (stepped pixel blocks, ~0.6s), then the scorer's tabs land one by one (`pass .98`, `pass .95`, ...). The far end of the room stays pixelated: where the machine read at low resolution. "Hi, I'm / Krishna." overprints the plate's left edge. Click the circled call: the red pencil strikes `pass`, writes *undetermined* (kept).
2. **Contents, lilac.** The four write-ups as a large contents page; each category is a mint machine tab.
3. **Game of Life, knockout.** Cells printed as paper squares on violet, the count huge in paper colour. Shorter pin.
4. **The trace, newsprint.** The long read stays calm; violet ink, red only on the false pass.
5. **Tools, lilac, over Hevelius's *Orion* (1687).** The embedding map's dots sit on a faint violet star chart, in the library's candy colours. A new plate.
6. **The pause, pink.** *Man aan bureau* printed in red on pink, bigger. The only plate the machine doesn't label; its caption says so.
7. **Blog, yellow.** The 1833 press in violet on yellow. Two machine tabs: the steam press `printer .99`, the man feeding it `printer .52`. Both are right.
8. **Desk and Off hours, newsprint.** Keyboards and the shelf on plain stock; their own colours carry them.
9. **The Pi, knockout.** Bradbury's fern printed in pale lilac behind the board.
10. **Back cover, red.** "Inference, Craft & *Autonomy.*" in paper colour, katakana kept.

## Scroll

- **The paper changes under you.** Each spread names its stock (`data-paper`). A small script watches which spread holds the middle of the screen and sets it on `<html>`; the ground and ink are registered custom properties, so they cross-fade over ~0.7s instead of cutting. Without JS, each spread paints its own paper.
- **Cheaper frames.** The fixed grain layer loses `mix-blend-mode` (it forced a full-viewport re-blend every scroll frame); the masthead loses `backdrop-filter`.
- **Plates resolve once** from the machine's blocky reading into the engraving when they first enter view. Reduced motion: shown at once.
- The Game of Life pin gets shorter, so the page doesn't stall on an empty band.

## Keep list (unchanged in content)

Every fact and figure; the click-the-failure signature; the trace; tools map; Game of Life; the hinge sentence; keyboards and the SINGULARITY space bar; shelf and medal; the Pi; the footer tagline, katakana, terminal commands and footer toys; captions with sources and licences.

## Build steps

1. Tokens: replace the paper/night token blocks and the "annotated print" layer in `style.css` with the paper stocks, registered properties and machine palette.
2. Templates: `data-paper` on every home spread; cover plate geometry (full image width) and machine marks restyled; pixel patch for the far end of the room; press tabs; Orion plate in the tools spread; hinge caption.
3. `paper.js`: stock switching plus plate resolve (one small file, no dependencies).
4. Restyle the set pieces against the new tokens: contents tabs, Life cells, tool-map hues, hinge, Pi, footer, masthead, grain.
5. Look at it: desktop 1440 and mobile 390, day and night, whole scroll; fix; run the unit and node tests.
6. Update `DESIGN.md` rules that this changes, `plates.md` with the Orion source, and `writefreely/custom.css` inks.

## Pass 2 (2026-12-13): the middle of the book

Krishna's verdict on pass 1: better, still needs major work. Read as a visitor, the cover is a poster and then the page turns back into a website. The work, which matters most, is the blandest part: three screens of small text on newsprint with none of the book's language. The best human line ("The team was laid off. I kept the platform running.") is an italic between two rules.

Moves:
1. **The work opens as a spread.** A new plate, the Hollerith electrical counting machines from *Scientific American*, 30 August 1890 (public domain; Internet Archive `scientific-american-1890-08-30`, cover page). It bleeds off the left edge, mirroring the cover, which bleeds right. The machine is sure of its dials and its stacks of cards; the schedule in her hand is the one thing it is unsure about. Plates renumber: switch-room 1, census 2, Orion 3, desk 4, press 5, fern 6.
2. **The machine labels the work too.** Span names in the trace (`career.run`, `evidence.recovery`, `team.handoff`, `finish_reason`) become mint tabs, the same voice as the cover's labels.
3. **The turn gets its own sheet.** The layoff line is set as a full-bleed red sheet inside the trace, huge italic, the person's colour. paper.js picks the deepest stock at mid-screen, so a sheet nested in a spread works.
4. **The hinge becomes a real spread**: the desk plate large and bleeding, the streamed sentence set large beside it, no void below.
5. **Dead air out**: below the contents, around the hinge, under the keyboard.
6. **Mobile keeps the plates big**: the cover and census plates crop to the part that carries the story instead of shrinking to a thumbnail.
