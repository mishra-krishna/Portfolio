---
title: The pass that never finished
date: 2026-11-28
summary: Six LLM scorers, one silent failure mode. A model that runs out of tokens doesn't error. It just reports fewer problems, and fewer problems looks like a pass.
draft: true
---
<!--
DRAFT. Every factual claim below comes from AUDITSAIL_CONTRIBUTIONS_CONTEXT.md (§4, §7, §8) or site/work/unfinished-audit.md.
Lines marked [YOU: …] need your own words; I don't have those facts. Remove `draft: true` when it's ready.
-->

A compliance scorer has one job: say whether a recording, an image or an ad broke a rule. If it says *pass* when it never finished checking, it has done the one thing it must not do. This is about how that happened across a fleet of scorers, why nothing alerted, and the guard that now sits on every model call.

## The failure

In July 2026 I ran a scoring-accuracy sweep across six LLM scoring services. The sweep was AI-assisted: one audit agent per service, working under my direction, and then I checked what they found.

The pattern that mattered was a defect class I started calling **silent under-scoring**:

1. The scorer asks the model to evaluate a batch of rules in one call.
2. The model reaches its output limit partway through the list.
3. The response is still valid JSON for the rules it did answer.
4. The service counts the violations it received.
5. Fewer answers means fewer violations, and fewer violations means a higher score.

Nothing throws. Nothing logs an error. The truncated response is *well formed*, so schema validation passes too. The only signal is a field most code never reads: the model's stop reason (`finish_reason` / `finishReason`) says `MAX_TOKENS` instead of a normal stop.

[YOU: how you first noticed it. Which service, what looked wrong, the moment you realised it was systemic.]

The same sweep found related problems:
- rule extraction returning `{"rules": []}` and treating that as success;
- "illusory determinism", meaning settings that looked deterministic but weren't;
- transcripts being truncated silently before they reached the model.

## Why counting can't save you

A violation count answers "how many problems did the model report?" It can't answer "did the model finish looking?" Those are different questions, and a scorer that only asks the first will turn every incomplete check into a lenient one. In a compliance product, lenient is the dangerous direction: a missed disclosure becomes a pass, and nobody downstream re-checks a pass.

The homepage of this site has a three-rule reconstruction of it. Two rules come back cleanly, the third never gets a verdict, and the original scorer passes the batch.

## The guard

The fix is to make completeness an explicit decision instead of an assumption. The standard I wrote, `STOP_REASON_GUARD.md`, puts an ordered guard on every LLM call:

1. **Prompt block.** Did the provider refuse or block the prompt?
2. **Response shape.** Is the output parseable and the expected structure?
3. **Finish reason.** Did generation stop normally, or on a token limit or a safety filter?
4. **Content sanity.** Does the content make sense for what was asked, for example every requested rule answered?

A truncation is now a named failure, `MODEL_OUTPUT_TRUNCATED`, not a quiet partial success.

## What the ad-bundle checker does with it

The newest service, which checks whole social ad bundles, builds this in:

- `finish_reason` is checked on every call.
- On `MAX_TOKENS`, the rule batch is **split in half and retried**, so smaller groups fit.
- Rules the model skipped are **asked again** on their own.
- Safety-filter stops are routed to a second model.
- Anything still unresolved is marked **`undetermined`** instead of being allowed to pass.

`undetermined` is the important word. It's an honest third state between pass and fail, and it puts a human or a stricter path on exactly the items the system couldn't vouch for.

## Evidence, not just completeness

Finishing isn't enough either. A complete answer still needs a source. The checker verifies every quote the model cites against the supplied text, and resolves spoken evidence against word-level timings. Fuzzy matching is allowed, but it has to preserve negation and figures, because a dropped "not" or a changed rate reverses the finding. (There's a live, simplified version of that resolver in the career trace on the homepage. Type a quote into it and watch it get rejected.)

## What I'd tell another team

- Read the stop reason on every call. If your code never looks at `finish_reason`, you have this bug or you're lucky.
- Treat "fewer findings" as suspicious, not reassuring, whenever the input was large.
- Give your system a third answer. Pass and fail aren't enough; `undetermined` is how a system admits it didn't finish.
- Don't let the model grade its own completeness. Check it in code.

[YOU: a closing line in your own voice: what this changed about how you build, or what it would have cost if it had shipped.]
