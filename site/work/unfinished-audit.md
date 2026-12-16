---
span: false-pass
title: When an unfinished audit got a pass
order: 2
index: An unfinished audit that passed
category: Model reliability
stat: "6"
stat_note: scorers swept for the same gap
summary: When a model stopped mid-answer, the missing verdict could let an asset pass a compliance check.
next: reading-the-same-ad
skills: [llm-evaluation, pydantic]
card:
  - When an
  - unfinished audit
  - got a
  - {big: pass}
---
## The missing answer

In July 2026, while at QwikGig, I reviewed how six scoring services handled model responses. A model could reach its output limit halfway through a batch. The returned list then held verdicts for fewer rules than the checker had asked about. An empty or shortened list could let an asset pass.

Reconstructed with three rules: two returned answers can be perfectly well formed while the third rule still has no verdict. Counting violations cannot tell you whether a check finished.

## The finish-reason guard

I established a finish-reason guard. In the later ad-bundle service at AuditSail, a token-limit stop splits the batch and retries smaller groups. The service asks again about omitted rules and routes safety-filter stops to a second model. Any rule that is still unresolved is marked **undetermined**.

## Keep the finding attached to its evidence

A complete answer still needs a source. The production checker verifies quotes against the supplied text and resolves spoken evidence against word timings. It preserves numbers and negations during fuzzy matching, because a changed rate or a missing “not” can reverse the finding.
