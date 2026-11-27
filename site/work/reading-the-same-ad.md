---
span: bundle
title: Reading the same ad once
order: 3
category: Multimodal AI
summary: One benchmark bundle went from $1.27 to $0.17, with matching verdicts on 10 of 10 rules.
next: unfinished-audit
skills: [multimodal-models, llm-evaluation, google-gemini]
card:
  - Reading
  - {line: the same ad, at: mid}
  - {big: once, at: right}
---
## What the exhaustive checker kept rereading

A social ad can pair one image with several headlines and captions. The exhaustive baseline sent every assembled variation through the model. Each request paid to read the same image again, even when a rule only asked whether a disclosure appeared on that image.

## Extract once, compose in code

I separated the work into facts about individual assets and judgments about combinations. The model reads each distinct piece once. Evaluators combine its extracted facts in code. Rules about the overall impression of a particular combination can still ask a model to look at that combination.

## What I measured

On **one real social-ad fixture in the test_bundle_format proof-of-concept benchmark**, the exhaustive pass cost **$1.27** and the decomposed pass cost **$0.17**. They agreed on the status of **10 of 10 rules**. Mean pair-level agreement was 98%. The comparison measures agreement with the exhaustive baseline on this fixture.

## What shipped

At AuditSail I used this design in a two-model checker. The server verifies the first model’s evidence. Uncertain findings and claims that a requirement was met go through a second review. The benchmark numbers belong to the proof of concept. The production cascade has a different evaluation boundary.
