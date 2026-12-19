---
span: bundle
title: Reading the same ad once
order: 3
index: Reading the same ad once
category: Multimodal AI
stat: "$1.27 → $0.17"
stat_note: per benchmark bundle
summary: One benchmark bundle went from $1.27 to $0.17, with matching verdicts on 10 of 10 rules.
next: redis-slots
skills: [multimodal-models, llm-evaluation, google-gemini]
# The contact-sheet frame on the homepage: a frame from a public-domain film (notes/flair/films.md), the scorer's box [x, y, w, h] in its 640x480 space; the frame shows y 40-440, so keep the tab (30 above the box) below 40.
sheet: {box: [210, 72, 400, 320], tag: "ad .97"}
card:
  - Reading
  - the same ad
  - {big: once}
---
## The exhaustive baseline

A social ad can pair one image with several headlines and captions. The exhaustive baseline sent every assembled variation through the model. Each request paid to read the same image again, even when a rule only asked whether a disclosure appeared on that image.

## Extract once, compose in code

I separated the work into facts about individual assets and judgments about combinations. The model reads each distinct piece once. Evaluators combine its extracted facts in code. Rules about the overall impression of a particular combination can still ask a model to look at that combination.

## Benchmark result

On one real social-ad fixture from the proof-of-concept benchmark (`test_bundle_format`), the exhaustive pass cost **$1.27** and the decomposed pass cost **$0.17**. They agreed on the status of **10 of 10 rules**. Mean pair-level agreement was 98%. The comparison measures agreement with the exhaustive baseline on this fixture.

## The production checker

At AuditSail I used this design in a two-model checker. The server verifies the first model’s evidence. Uncertain findings and claims that a requirement was met go through a second review. The $1.27 → $0.17 and 10-of-10 figures come from the proof of concept. The production cascade has its own golden-set evaluation, which reports false passes and fails, the undecided rate, cost and latency.
