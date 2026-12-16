---
version: 1
slug: "templates-home-html"
primary_target: "templates/home.html"
related_targets: ["templates/base.html"]
---

# Surface brief: home (and the shared site shell)

Scope: `/` plus the shell every page shares (`base.html`, `style.css`, subpages). Mode: Experience. Audience: engineers and hiring readers equally (PRODUCT.md).
Job: a warm, gentle hello that turns into the work as you scroll. The signature: click the failure.
Constraints: everything on PRODUCT.md's keep list. No new factual claims. Bold, never costume.

## Direction contract

Replaces "Living signal" (rejected by the owner on 2026-12-13 as goofy, neon and worse than the previous design). Source brief: `notes/flair/the-hand-in-the-machine.md`, written after the owner pointed at Better Images of AI as the aesthetic to aim for: AI shown inside a human world, made by a human hand.

THESIS: The site should look made by a person who reads. AI is never shown as a glowing mind; it appears as the marks a model leaves: boxes, labels, scores. The engineer appears as a proofreader with a red pencil, correcting the machine where it was wrong. Three layers on every plate: the human world (a public-domain engraving), the machine's reading of it (green), and the correction (red pencil).

OWN-WORLD: Warm paper ground (#f2ebdd) with print grain. Ink is near-black (#1f1c18). The machine's marks are green (#2c7049): dashed boxes, small handles, filled label chips in Plex Mono. The red pencil (#c4381f) is for corrections, failures and the one thing to click. A small set of riso inks prints a few sections as full colour plates: lavender (tools), peach (the pause), bottle green (the Pi), tomato (the footer); sunflower is the highlighter (selection, the blog heading). No neon, no glow, no gradients. Headings are Newsreader at display size: one heading style everywhere, with italic as the human hand (corrections, asides, emphasis). Body is Archivo. Plex Mono only for data, code and the machine's labels. Night theme: ink-black paper, cream ink; each plate hangs as a paper print on the dark wall.

PLATES: Four public-domain or CC0 engravings, each processed into a one-ink mask (`scripts/ink_plate.py`), each with a museum-style caption giving title, date, source and licence (`notes/flair/plates.md`). Plate 1: the 1893 New York switch-room (hero). Plate 2: a man at his desk, c. 1861 (the pause). Plate 3: the 1833 Penny Magazine printing machine (blog). Plate 4: Bradbury's 1855 nature-printed fern (behind the Pi). A flat block of a second ink sits slightly off register behind a plate.

STORY: The visitor is greeted gently ("Hi, I'm / Krishna.") beside Plate 1: a row of operators, each boxed and labelled pass by the scorer, one box circled in red. They click it: the pencil strikes the pass, marks a caret and writes "undetermined" in the margin. They scroll into a contents page of the work, an annotated career, a star-chart of tools on lavender, a peach pause, the blog's press, the desk, the shelf, and the Pi growing out of a fern. A tomato footer closes it like a back cover.

FIRST VIEWPORT: Left: the location line, "Hi, I'm" in grey italic, "Krishna." large in Newsreader with a red full stop, the thesis with "fail loudly" in red italic, the caption, "Check the circled call" and the live line. Right: Plate 1 with its marks and caption. Nothing glows.

FORM: The annotated print. seed: none (pinned). The owner named the reference world and the method himself: "https://betterimagesofai.org/images … just look at the images this website has to offer and use it as an inspiration … we want a website with an aesthetic like that", then "write a document and then using that document write a plan of what to change". No direction was rolled; the world comes from that reference, read through `notes/flair/the-hand-in-the-machine.md`.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
