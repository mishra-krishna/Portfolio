# Portfolio Extravagance & Craft Master Checklist (`tasks.md`)

> Goal: Elevate Krishna Misra’s portfolio from a well-structured dark editorial 3D showcase into an unforgettable, tactile, museum-grade interactive work — **20× richer in sensory craft, AI engineering depth, bespoke physics/WebGL spectacle, and human taste**, while preserving strict factual integrity, zero text collisions, zero tracking, and Raspberry Pi self-hosting.

---

## 0. Foundational Polish & Asset Harmony (Immediate Gaps Found in Full Audit)
- [x] **Regenerate Monograph Still-Life for the Midnight-Indigo Palette**: Replace the sunlit cream travertine image ([editorial-shelf.webp](file:///home/zimer/Documents/codes/portfolio/site/assets/editorial-shelf.webp)) with a moody Obsidian Slate & Velvet Indigo studio photograph (warm bronze Marcus Aurelius medal, cobalt artisan keycap, matte charcoal teacup, cloth-bound books, subtle sapphire/violet/cyan rim light) so `#monograph` blends seamlessly into `#03040a`.
- [x] **Harmonize Case-Study SVG & Subpage Tokens**: Re-skin [reading-the-same-ad.svg](file:///home/zimer/Documents/codes/portfolio/site/assets/reading-the-same-ad.svg) to use the Midnight Sapphire (`#4a7cff`), Amethyst (`#9969ff`), and Miku Cyan (`#39c5bb`) palette, and add missing CSS rules for `.skill-chips` and `.standalone` used in [skills.html](file:///home/zimer/Documents/codes/portfolio/templates/skills.html).
- [x] **Enable Native Multi-Page View Transitions**: Add `@view-transition { navigation: auto; }` and tuned morph keyframes in [style.css](file:///home/zimer/Documents/codes/portfolio/site/assets/style.css) so existing `view-transition-name` attributes on work titles morph smoothly into `/work/<slug>/` articles without hard page cuts.
- [ ] **Polish Modal Focus Management**: Prevent the default browser focus ring on the link inside `#singularity-dialog` ([home.html](file:///home/zimer/Documents/codes/portfolio/templates/home.html)) by focusing the dialog container or primary choice button cleanly on `showModal()`.

---

## 1. Ambient Atmosphere, WebGL Latent Space & Bespoke Cursor
- [x] **Custom Shader Latent-Space Field Backdrop**: Add a whisper-quiet (`0.08–0.14` opacity) GLSL fragment/point-cloud field behind `<main>` representing an embedding manifold (`THREE.Points` with soft Simplex/curl drift), smoothly shifting spatial coherence as the visitor scrolls from raw prose to structured contracts.
- [x] **Velocity-Aware Editorial Cursor & Target Detent**: Replace default desktop cursor near interactive 3D canvases, case-study rows, and drag dials with a subtle sapphire hair-cross reticle that expands to display contextual verbs (`ORBIT`, `TURN`, `INSPECT`, `PLAY`, `READ ↗`) cleanly without obstructing text selection.
- [ ] **Architectural Section Crossfade Lighting**: Sync background radial gradients (`#03040a` → `#070a1c` → `#040610`) subtly to scroll progress via CSS custom properties updated by GSAP `ScrollTrigger` so each chapter feels physically lit from a different angle.
- [ ] **Optional Spatial Web Audio Feedback**: Add a master sound toggle in the header/utility cluster (opt-in, muted until clicked) producing subtle mechanical clicks on Astrolabe detents (`0° / 90° / 180° / 270°`), soft harmonic swells when switching AI stages, and acoustic switch feedback.

---

## 2. Hero & Story 3D (`#story`) — Interactive Sculptures & Scroll Narrative
- [x] **Direct Drag & Node Raycasting on Story Sculptures**: Allow visitors to grab, spin, and flick `#world-3d` sculptures directly inside `.story-stage-frame` via damping physics, returning gently to scroll-driven equilibrium on release.
- [x] **Interactive Transformer Node Inspection (`act-ai`)**: Make the 18 glowing vertices on the **Attention & Verification Lattice** clickable in [story-3d.js](file:///home/zimer/Documents/codes/portfolio/site/assets/story-3d.js); clicking a node illuminates its incident edges cleanly and shows real engineering facts (`Gemini 2.0 Flash Audio`, `Pydantic Schema Validator`, `finish_reason Guard`, `Deterministic Severity Rulebook`).
- [ ] **Morphing Vertex Transition Between Acts**: Instead of only scaling groups down (`1 → 0.001`), interpolate particles/instanced cubes smoothly between shapes (Knot → Neural Lattice → 48-Bar Diarization Ring → Stacked 32k Token Planes) for a fluid WebGL choreography.
- [ ] **Live Interactive Audio Waveform Scrub in Chapter II**: Connect hovering text spans inside `#act-calls` (like `02:14` or `40+ call centers`) to highlight the corresponding speaker turn bars directly on the 3D Diarization Ring.

---

## 3. Extravagant AI Engineering Showcase (`#ai-architecture`)
- [ ] **Live Interactive Audit Pipeline Sandbox**: Expand the `#ai-architecture` band with a live split-pane playground where any visitor can select a synthetic fixture (*Guaranteed Refund @ 02:14*, *Truncated MAX_TOKENS Batch*, *5-Card Ad Carousel*) and step through `Raw Input → LLM JSON Extract → Pydantic & finish_reason Validator → Final Deterministic Verdict`.
- [ ] **Token Budget & Cost Decomposition Visualizer**: Embed an interactive 32k-token context budget gauge demonstrating visually how decomposing bundled prompts shrunk benchmark evaluation cost from **$1.27 → $0.17 (7.3×)** while keeping **10/10 rule agreement**.
- [ ] **Failure Mode Toggle ("Without vs. With Guards")**: Add a one-click comparison switch on the homepage showing raw LLM confidence hallucination vs. rulebook-locked evidence traceability (`undetermined` vs. false `Pass`) so non-engineers immediately grasp the thesis *Evidence over authority*.
- [ ] **Animated Token Flow Splines**: Render subtle SVG Bézier pulses streaming between stages `01 · Diarize → 02 · 32k Bundle → 03 · Multi-Agent → 04 · Finish Guard` whenever the user switches tabs.

---

## 4. Case Study Reconstructions (`/work/<slug>/`) — Editorial Theatrics
- [x] **Interactive Acoustic Snippet Synthesis (`call-platform`)**: In [figure.html](file:///home/zimer/Documents/codes/portfolio/templates/figure.html), wire the `call-platform` scrubber buttons so clicking `[01:58] CUSTOMER` and `[02:14] AGENT` plays stylized two-speaker tone/envelope modulation over the live waveform cursor.
- [x] **Animated JSON Stream Truncation Replay (`unfinished-audit`)**: Animate a real character-by-character token stream cutting off mid-JSON object on `MAX_TOKENS`, showing why naive rule counters miss Rule #3 and how the Finish-Reason Guard catches and retries it cleanly.
- [x] **3D Perspective Card Stack Explorer (`reading-the-same-ad`)**: Replace the flat SVG sample with an interactive stacked 3-axis card + headline + primary text deck that visually fans apart as sliders move (`5 cards × 3 heads × 2 texts`), clearly contrasting combinatorial explosion against O(n) decomposed extraction.
- [x] **Real-Time Redis Lua Semaphore Simulation (`redis-slots`)**: Add live draining TTL progress bars per worker cell and a toggleable speed knob so visitors can watch expired crashed worker locks automatically release back to the 500-slot pool in real time.

---

## 5. Tactile 3D Mechanical Keyboards (`#keyboard`) — Flagship Toy Box
- [x] **Distinct Physical Case Geometries & Diffusers per Build**: Give each of the three keyboard builds its own physical variation in [hardware-3d.js](file:///home/zimer/Documents/codes/portfolio/site/assets/hardware-3d.js) — **Polycarbonate Underglow Diffuser Strip** emitting soft sapphire/violet floor bounce under `Sapphire & Violet`, brushed cyan anodized aluminum sidebars on `Tokyo Cyan 01`, and a heavy machined brass weight plate + chamfer on `Porcelain Indigo`.
- [x] **Working 3D Rotary Encoder Knob & OLED Plate**: Mount a draggable knurled aluminum rotary knob at the top-right corner + a live CanvasTexture micro-OLED display (`128×32`) embedded in the upper case bezel showing real-time WPM, switch frequency waveform, or active colorway specs.
- [x] **Ripple Wave Propagation Across Keycaps**: Typing or triggering a typed keyword (`auditsail`, `miku`, `spqr`, `linux`, `singularity`) triggers a damped radial wave ripple of keycap travel + emissive sapphire/violet/cyan cascade across neighboring keys.
- [x] **Playable Miku 01 Synth Arpeggiator & Demo Sequence**: Upgrade `Synth: Miku 01` mode with a playable scale map + a `"Play Sequence"` button that visibly depresses 3D keycaps cleanly to a pentatonic synth melody.
- [ ] **Expanded Physical Keycode Easter Eggs & Singularity Polish**: Ensure physical key presses visibly actuate `Shift`, `Backspace`, and punctuation accurately; enhance `<dialog id="singularity-dialog">` with subtle subtle glitch-scanline shimmer and logging stats (`X keystrokes before awakening`).

---

## 6. Taste, Fashion, Japan, Rome & Atheism (`#monograph`)
- [x] **Interactive Fashion Proportion & Tailor’s Grid Mode (`G` Key / Toggle)**: Add an unobtrusive editorial toggle (*"Proportion Grid"*) that reveals crisp haute-couture architectural guidelines—type scale ratios, golden-section grid lines, margin measures, and baseline rhythms—honoring Krishna’s interest in fashion cut, fit, and restraint.
- [ ] **3D Perspective Open-Cover Hardcover Books**: Upgrade `.spines` so clicking *Animal Farm*, *Meditations*, or *The Metamorphosis* swings the selected spine outward in 3D perspective, revealing a cream/indigo ribbon bookmark and margin annotations styled like handwritten archival notes.
- [x] **Interactive Marcus Aurelius Bronze Medal 3D Inspection (`medal.webp`)**: Render [medal.webp](file:///home/zimer/Documents/codes/portfolio/site/assets/medal.webp) as a subtle normal-mapped 3D coin disc in WebGL on hover/click so tilting it catches grazing metallic bronze light across Cavino’s relief portrait (`Met 2023.569.58`).
- [ ] **Star-Chart Projection & Philosophical Epigraphs on the Astrolabe**: Upgrade `.astrolabe-svg` so rotating through Athens (`0°`), Rome (`90°`), Tokyo (`180°`), and Bengaluru (`270°`) smoothly crossfades celestial constellation lines inside the Tympan and locks to curated primary quotes on empiricism, Stoicism, and skepticism.
- [ ] **Tasteful Hatsune Miku `01` Equalizer & Craft Tribute**: Add a minimalist horizontal spectrograph + Japanese typography motif (`01 // 技術と美学`) reacting gently to ambient synth sound or pointer movement without breaking gallery restraint.

---

## 7. CalyxOS Pixel 8a & Skill Library (`#skills` & `/skills/`)
- [ ] **Live Glass Specular Reflection on Pixel Bezel**: Tie subtle diagonal specular highlights across `.phone .screen` to `VanillaTilt` pitch/roll events so tilting the Pixel 8a reflects realistic sapphire glass glint.
- [x] **Interactive CalyxOS Firewall & Privacy Shield Drawer**: Make the `CALYXOS / VPN` status pill clickable inside [phone.html](file:///home/zimer/Documents/codes/portfolio/templates/phone.html) to slide down an authentic quick-settings micro-shade showing `Tracker Blocker: Active (0 third-party scripts)`, `Proton VPN: Connected`, `Cookies: 0`, and `Workstation: Manjaro / Pop!_OS`.
- [x] **Keyboard-Navigable Phone Shortcuts & Fast Search Highlighting**: Add live match count badge and highlight matching substrings inside [phone.js](file:///home/zimer/Documents/codes/portfolio/site/assets/phone.js) plus `Esc` to step back smoothly up the folder hierarchy.

---

## 8. Interactive Raspberry Pi 4B Node (`#node`) & WriteFreely (`/blog/`)
- [x] **Live Packet Simulation (`Simulate HTTP Request` Button)**: Add a button alongside `Explode Layers` in [home.html](file:///home/zimer/Documents/codes/portfolio/templates/home.html) that launches a luminous sapphire packet along the PCB trace into the Gigabit RJ45 jack → flashes `BCM2711` → pulses the emerald `ACT` LED → logs `"GET / 200 OK · 0.4ms from local static release"` on `[data-pi-readout]`.
- [x] **Rich Component Raycast Callouts & Pin-out Guide**: Make every major surface-mount component (`LPDDR4 4GB`, `VL805 USB 3.0`, `MXL7704 PMIC`, `40-pin GPIO`, `HDMI0/1`, `USB-C PWR`, `CYW43455`, `BCM2711`) individually hoverable with emissive edge highlight and technical tooltip specs matching how this site & WriteFreely actually run.
- [x] **Interactive Teardown Camera Presets**: Add quick framing buttons (`Top Profile`, `Silicon & Heatsink`, `I/O Ports`, `Reset Orbit`) driving smooth `gsap.to(camera.position)` glides around the 3D Pi.
- [x] **Live ActivityPub / WriteFreely Federation Preview (`/blog/`)**: Upgrade [blog.html](file:///home/zimer/Documents/codes/portfolio/templates/blog.html) with an interactive ActivityPub JSON-LD / WebFinger inspector explaining cleanly how the standalone Go + Markdown WriteFreely journal federates across the Fediverse without polluting the portfolio root.

---

## 9. Interactive Colophon Footer & Résumé Experience (`footer.foot` & `/resume/`)
- [x] **Interactive CLI Terminal Prompt in Footer**: Embed a compact, single-line self-contained command bar inside `.foot` supporting commands like `whoami`, `stack`, `books`, `os`, `clear`, `miku`, and `singularity` — giving engineers a playful native shell toy without bloating the visual layout.
- [ ] **Subtle Ambient Meridian Canvas in Footer**: Render slow astronomical meridian arcs + Bengaluru (`12.9716° N, 77.5946° E`) twilight glow along the monumental colophon header (`Inference, Craft & Autonomy.`).
- [x] **Discovery Ledger ("Atelier Telemetry")**: Add a discreet collapsible drawer in `.foot-base` (`Explorations: X/8`) tracking non-intrusively in memory which interactive toys the visitor tried (3D Keyboard, Singularity Dialog, Astrolabe, Exploded Pi, AI Stages, Proportion Grid, Pixel Firewall, Easter Eggs).
- [x] **Print-Ready Monograph Résumé + Interactive Experience Filter (`/resume/`)**: Add subtle role filter pills (`All`, `AI Engineering`, `Speech & Scale`, `Infrastructure`) and refined `@media print` typography in [resume.html](file:///home/zimer/Documents/codes/portfolio/templates/resume.html) so printing directly produces an executive-grade typographic sheet matching [krishna-misra-resume.pdf](file:///home/zimer/Documents/codes/portfolio/site/assets/krishna-misra-resume.pdf).

---

## 10. Performance, Accessibility, Self-Hosting & Regression Verification
- [x] **Strict Offline Self-Hosted Verification**: Confirm every font, WebGL shader, Three.js module, image, audio synthesizer, and SVG works cleanly over both `http://` and `file://` (`preview/index.html`) with **zero external requests**, keeping IIFE/UMD scripts (`<script defer>`) compatible without module CORS failures.
- [x] **Adaptive GPU Tiering & Reduced-Motion Fallbacks**: Cap pixel ratio cleanly (`<= 2`), pause offscreen WebGL `requestAnimationFrame` loops via `IntersectionObserver`, gracefully step down geometry segments on low-end mobile GPUs, and respect `prefers-reduced-motion: reduce`.
- [ ] **Full Keyboard Navigation & ARIA Audit**: Ensure every 3D interaction (`story` node inspection, Pi explode/packet test, Astrolabe rotation, keyboard play, book shelf, dialog traps) has full keyboard controls (`ArrowLeft/Right`, `Enter`, `Escape`) and live ARIA status announcements.
- [x] **Automated Multi-Viewport Playwright Regression Suite**: Expand verification script to assert zero console/page errors, zero HTTP `>=400` responses, zero `overflow-x` at `1440×900`, `1280×800`, and `393×852`, bounding-box non-overlap checks between all 3D `<canvas>` regions and visible prose headings, plus both `indigo` and `porcelain` themes across `/`, `/resume/`, `/blog/`, `/skills/`, and `/work/*/`.

---

## 11. Procedural HDRI Materials, Chromatic Shaders & Kinetic Silk
- [x] **Procedural Studio HDRI (`PMREMGenerator` Environment Map)**: Generate an offline sapphire/violet/amber studio environment cube-map at startup so `MeshPhysicalMaterial` objects (`heroGroup`, Armillary rings, aluminum keyboard chassis, Pi RJ45 steel cages) catch museum-grade liquid reflections without any external `.hdr` file.
- [ ] **Chromatic Dispersion & Fresnel Rim Shader**: Upgrade the Hero Torus Knot and Attention Core with a subtle view-dependent Fresnel rim & chromatic edge shift reacting dynamically to cursor proximity and scroll velocity.
- [ ] **Verlet Fabric / Haute-Couture Drape Specimen**: Add a small interactive WebGL cloth simulation accent near the Fashion & Silhouette essay that ripples gently to cursor gusts—honoring garment cut, fold physics, and textile restraint without distracting from copy.
- [x] **Ink-Bleed & Porcelain Light Transition Effect**: Animate `[data-theme-toggle]` (`Sapphire` ↔ `Porcelain`) using the radial View Transitions API (`clip-path: circle()` originating from the button's exact coordinates) so switching themes washes cleanly across all 3D and DOM layers.

---

## 12. Playable Client-Side AI Lab Toys (For Technical & Casual Visitors Alike)
- [x] **Interactive "Break the AI Scorer" Game**: Let visitors inject adversarial failure conditions (*Noisy background speaker overlap*, *MID-JSON MAX_TOKENS cutoff*, *Sarcastic negation*, *Strict number mismatch*) via toggles and compare an Unguarded Scorer (false `Pass`) against Krishna’s Guarded Engine (`undetermined` + timestamp proof).
- [x] **Live Tokenizer & 32k Context Slicer**: Embed an interactive prompt/transcript visualizer slicing sample call transcripts and ad rules into colored BPE-style token chunks, displaying live context-window utilization and decomposed call savings.
- [x] **3D Semantic Vector Space Explorer**: Render an interactive mini WebGL constellation plotting concepts from Krishna’s world (*WhisperX Diarization*, *Pydantic Guards*, *Marcus Aurelius*, *Hatsune Miku 01*, *CalyxOS*, *Manjaro Linux*, *Orwell’s Ledger*, *Raspberry Pi*) so clicking any star highlights nearest thematic neighbors and draws conceptual threads.
- [x] **Multi-Agent Debate Replay Viewer**: Visualize an Extractor Agent proposing a compliance quote, a Policy Verifier challenging edge cases, and the Deterministic Python Engine locking the final rulebook severity step-by-step with timestamps.

---

## 13. Classical Antiquity, Literary Depth & Interactive Relics
- [x] **Interactive 3D Bronze Coin Flip (`Giovanni del Cavino` Medal)**: Turn `#monograph`'s [medal.webp](file:///home/zimer/Documents/codes/portfolio/site/assets/medal.webp) specimen into an interactive double-sided 3D metallic coin disc in Three.js—clicking flips the medal smoothly with synthesized bronze ring acoustics and museum provenance notes (`Met 2023.569.58`).
- [ ] **Interactive Commonplace Book & Marginalia Permutations**: Let readers flip through curated aphorisms across *Animal Farm*, *Meditations*, and *The Metamorphosis* paired directly with short engineering postmortems showing why classical skepticism sharpens production code.
- [ ] **Engraved Coordinate Arc on the Astrolabe (`Athens → Rome → Tokyo → Bengaluru`)**: Draw luminous curved rhumb lines inside `.astrolabe-svg` dynamically connecting historical coordinates to modern engineering craft as the user rotates the rete ring.
- [ ] **Kinetic Empiricism Epigraph Reveal**: Trigger a delicate typographic reveal (`ΓΝΩΘΙ ΣΕΑΥΤΟΝ · ΕΜΠΕΙΡΙΑ` / *"Authority never substitutes for evidence"*) along the separator hairline before the Selected Work spread.

---

## 14. Soundscapes, Miku `01` Tribute & Tactile Musicality
- [ ] **Live Keystroke FFT Harmonic Visualizer**: Draw a whisper-thin reactive sapphire/cyan waveform strip along `[data-kbd-buffer]` reflecting real-time Web Audio oscillator & filtered-noise transients for every keystroke.
- [x] **Multi-Voice Synth Rack (`Square Chiptune`, `FM Crystal`, `Warm Lo-Fi Pad`)**: Expand `Synth: Miku 01` on the 3D keyboard with selectable synthesizer voices, octave up/down shortcuts (`[` / `]`), and an interactive **"Play 01 Arpeggio"** sequence that physically depresses keycaps in choreography.
- [ ] **Interactive Studio Spotlight on Editorial Desk Photograph**: Apply subtle mouse-tracked radial specular lighting & depth separation across `.editorial-photo` so moving across the desk catches highlights on the keycap, teacup rim, and bronze coin.

---

## 15. Linux Rice, Workstation Blueprint & Honest Engineering Transparency
- [x] **`Manjaro` / `Pop!_OS` Terminal Overlay Easter Egg (`Ctrl+\``)**: Pressing `Ctrl+\`` or typing `neofetch` slides open a sleek glassmorphic terminal overlay showing stylized `KM` ASCII art, Manjaro + Pop!_OS specs, CalyxOS Pixel 8a privacy posture, Proton suite summary, and interactive micro-commands (`help`, `stack`, `books`, `clear`, `singularity`).
- [ ] **Clickable Studio & Desk Hardware Blueprint**: Create a crisp vector blueprint mapping how **Three Keyboards + Two Linux Workstations + Pixel 8a (CalyxOS) + Raspberry Pi 4B + WriteFreely** connect across Krishna’s real daily workflow.
- [x] **Opt-In Client Telemetry & Architecture X-Ray HUD (`Shift+P`)**: Let curious developers toggle a lightweight diagnostic pill showing live WebGL FPS, Three.js draw calls, active geometries, and exact static bundle KB served off the Raspberry Pi.

---

## 16. Collectibles, Easter Egg Vault & Editorial Keepsakes
- [x] **Interactive Ex-Libris Keepsake Stamp Generator**: Let visitors mint and download a custom architectural monochrome/sapphire SVG "Archive Pass" card personalized with their visit date, active colorway (`Sapphire` or `Porcelain`), and unlocked discoveries.
- [x] **Seven-Sigil Discovery Vault**: Track seven unadvertised secrets in memory (`01` / `miku`, `spqr` / `rome`, `singularity ×3`, `linux` / `neofetch`, `Konami`, `BCM2711` Pi SoC click, `Proportion Grid`), quietly engraving subtle archival glyphs in the footer colophon as each one is uncovered.
- [ ] **"How This Runs on a Pi" Static Build Inspector**: Add a clean slide-over drawer linking straight from the footer to show real build metrics (`72 static pages`, `0 external CDN scripts`, `atomic flock deploy`, `WriteFreely ActivityPub isolation`).
