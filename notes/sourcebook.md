# Krishna Misra’s portfolio sourcebook

## I. Identity & Thesis

Use **Krishna Misra** (age 23, Bengaluru) and **Founding AI Engineer at AuditSail** (formal résumé title: **AI Developer**). Public contact: `mishra-krishna@proton.me`, GitHub `github.com/mishra-krishna`.

Engineering thesis: **evidence over authority**. Never let an LLM grade its own homework—severity comes from deterministic rules, quotes anchor to exact transcripts or source spans, and truncated outputs fail loudly instead of silently passing.

## II. Career Chronology

| Period | Employer | Verified Scope |
|---|---|---|
| Aug–Nov 2024 | MedWander | Business Analyst Intern. CUDA-assisted OCR and entity extraction with PyTesseract, BERT, RoBERTa and spaCy. Transformer keyword classification. LangChain and FastAPI chatbot. |
| Dec 2024–Mar 2025 | Anagram Media Labs | Data Scientist Intern. Python ETL, PostgreSQL on RDS (1M to 4.5M records), media migration to S3. |
| Mar 2025–Aug 2026 | QwikGig | AI Developer & Consultant. Partnered with founders, led two engineers, call-auditing platform from prototype to 40+ call centers and 2.5M+ recordings ingested. |
| Sep 2026 onward | AuditSail | AI Developer. Continued ownership of 15 live AI services, shared service library (`auditsail_ai`), incomplete-output guards, decomposed ad-bundle checker, and guideline agent. |

## III. Selected Work & Provenance (Unexpanded Core Set)

| Slug | Title | Boundary |
|---|---|---|
| `call-platform` | Building AuditSail’s call-auditing platform | 40+ call centers, 2.5M+ recordings (cumulative QwikGig-period figures). Queue → speaker-labelled transcript → timestamped finding. |
| `unfinished-audit` | When an unfinished audit got a pass | July 2026 audit across six scorers. Three-rule reconstruction; split/retry and `undetermined` guard in AuditSail’s bundle checker. |
| `reading-the-same-ad` | Reading the same ad once | `test_bundle_format` POC fixture: $1.27 exhaustive vs $0.17 decomposed, 10/10 rule-status agreement, 98% mean pair agreement. |
| `redis-slots` | How Redis kept transcription within 500 concurrent jobs | Linked from `call-platform` and the Redis skill entry. Fleet-wide Redis/Lua semaphore; TTL follows SQS visibility timeout. |

## IV. Personal Dossier & Self-Hosted Infrastructure

- **Linux & Privacy**: Manjaro on personal laptop, Pop!_OS at work, CalyxOS on Google Pixel 8a, full Proton suite, zero third-party trackers or external CDNs.
- **Raspberry Pi & WriteFreely**: Portfolio served as static HTML on a Raspberry Pi (`--pi` release script), alongside a separate distraction-free **WriteFreely** blog (Go + Markdown + ActivityPub/Fediverse).
- **Hardware & Culture**: Three mechanical keyboards, two Hatsune Miku figurines (`#39c5bb` cyan accent), Japanese visual craft, fashion-forward editorial layout, classical Greek & Roman history (Giovanni del Cavino’s Marcus Aurelius bronze medal), reading shelf (*Animal Farm*, *Meditations*, *The Metamorphosis*), left-leaning politics, and explicit atheism/empiricism.
