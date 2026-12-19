---
span: build-then-buy
title: How Redis kept transcription within 500 concurrent jobs
order: 4
index: 500 concurrent jobs, one Redis pool
category: Pipeline note
summary: A shared pool of expiring slots kept independently scaling workers within one provider account’s limit.
next: call-platform
skills: [redis, lua, sqs]
# The contact-sheet frame on the homepage: a frame from a public-domain film (notes/flair/films.md), the scorer's box [x, y, w, h] in its 640x480 space; the frame shows y 40-440, so keep the tab (30 above the box) below 40.
sheet: {box: [300, 72, 330, 368], tag: "pool 500/500"}
card:
  - How Redis kept
  - transcription within
  - big: '500'
  - concurrent jobs
---
## AssemblyAI’s account-wide limit

AssemblyAI’s 500-job limit applied to the whole account. Adding an EC2 worker increased the number of processes that could submit audio, without increasing the allowance. A counter local to each process could never see the total.

## Give each job an expiring slot

The workers used Redis and Lua to acquire slots from one shared pool. A worker polled the queue according to the capacity available. Once a job finished, its slot became available for the next recording.

The slot lifetime followed the queue visibility timeout. If a worker crashed, the lease could expire. A heartbeat extended visibility for long recordings, and writes keyed by recording ID made redelivery safe.

## Degraded operation

If Redis became unavailable, each instance used a local limiter and raised an alert. Only the shared limiter could enforce the fleet-wide ceiling.
