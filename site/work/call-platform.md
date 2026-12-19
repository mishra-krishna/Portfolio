---
span: qwikgig
title: Building AuditSail’s call auditing platform
order: 1
index: Auditing 2.5M call recordings
category: Speech systems
stat: "40+"
stat_note: call centers
summary: From the first recording to 40+ call centers and 2.5M+ recordings ingested at QwikGig.
next: unfinished-audit
skills: [sqs, assemblyai, redis]
# The contact-sheet frame on the homepage: a frame from a public-domain film (notes/flair/films.md), the scorer's box [x, y, w, h] in its 640x480 space; the frame shows y 40-440, so keep the tab (30 above the box) below 40.
sheet: {box: [140, 72, 290, 368], tag: "speech .98"}
card:
  - Building AuditSail’s
  - big: call auditing
  - platform
---
## Follow one recording

A call arrives as an audio file in object storage. A queue hands a reference to a worker, which requests a transcript and labels the turns by speaker. Now the checker can ask a specific question about what the agent said, with the customer’s words kept separate.

When the checker reports a violation, the service matches its quoted evidence back to the transcript. A reviewer can jump to that timestamp and listen. Severity comes from the client’s rule. The model’s confidence in its own answer never sets the penalty.

## From a prototype to a service

At QwikGig I worked with the founders to translate a manual sampling process into a product. I led two engineers through the move from prototypes to production. Our first self-hosted speech stack ran WhisperX and pyannote on GPUs. Moving transcription to AssemblyAI shifted the engineering work toward queues, provider limits, and safe recovery.

During my time at QwikGig, the platform reached **40+ call centers** and ingested **2.5M+ recordings**. Those figures describe cumulative adoption through August 2026.

## AuditSail, from September 2026

I continued with the product at AuditSail in September 2026. As its sole AI engineer, I took ownership of ~15 AI services, moved their error handling, retries, cost accounting and logging into one shared library, and extended the checker to whole ad bundles.
