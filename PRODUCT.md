# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Engineers:** fellow engineers and curious readers who arrive from the blog, Mastodon or GitHub. They read the case studies and find the hidden layer (terminal commands, keyboard eggs).
- **Hiring:** engineering managers and founders at AI companies deciding whether to talk to Krishna. They skim the hero, trace and résumé in under a minute.

Both audiences carry equal weight (confirmed 2026-12-13).

## Product Purpose
Krishna Misra's personal site: a Founding AI Engineer in Bengaluru who builds LLM systems that fail loudly instead of passing quietly. It shows the work (the career trace, four case studies, tools), the person (desk, off hours, a Raspberry Pi server) and links out to the blog. It succeeds when a peer enjoys it enough to share it and a hiring reader comes away convinced and gets in touch.

## Positioning
The site is evidence of the claim it makes. The work history is told as a model trace (`site/trace.yaml`). The case studies show real failure modes (missing verdicts, MAX_TOKENS, false passes) and the guards against them. The site runs on a Raspberry Pi he owns. Nothing is fabricated and every figure is sourced.

## Operating Context
- Static site built by `build.py` (Jinja, markdown-it-py, PyYAML), served from a Raspberry Pi behind Cloudflare at https://www.krishnamisra.com.
- The blog is a separate WriteFreely host (blog.krishnamisra.com), restyled by `writefreely/custom.css`, which Krishna pastes in by hand.
- No tracking, no analytics.

## Capabilities and Constraints
- Must keep:
  - the Raspberry Pi section
  - the footer tagline "Inference, Craft & *Autonomy.*"
  - the Game of Life interlude
  - the 3D keyboard with its SINGULARITY space-bar egg
  - all footer toys (terminal, proportion grid, telemetry, ex-libris pass, vault counter)
  - the hidden terminal commands (`magi`, `nhk`, `porygon`, `missingno`)
- The title on the site is **Founding AI Engineer**.
- Facts and the claims that must not be made publicly: `AUDITSAIL_CONTRIBUTIONS_CONTEXT.md`. No new factual claims without Krishna's approval.
- The trace keeps its code-style span names. `team.laid_off` gets a less flippant name (decided 2026-12-13).

## Brand Commitments
- Voice: terse and confident, with status-card personal copy ("Playing: RDR2"). Never corny, never larping, no preachy self-description, no manifesto.
- Interests (anime: Evangelion, One Piece, Welcome to NHK; Pokémon; history; reading) appear only as in-jokes fans catch, never as banners.
- No stock or staged photography.

## Evidence on Hand
- `site/trace.yaml`: career spans and measured figures.
- `site/work/*.md`: four case studies (call-platform, unfinished-audit, reading-the-same-ad, redis-slots).
- `site/skills.json`: 58 tools with where each was used.
- `templates/resume.html`: the résumé.
- Not available, so never fabricate: testimonials, accuracy stats beyond the recorded fixtures, keyboard specs, live Pi telemetry.

## Product Principles
1. Show, don't claim: every flourish demonstrates something true about the work.
2. Failure made visible is the thread: quiet failures become loud ones.
3. Curiosity is rewarded: depth is there for anyone who digs, and nothing gets in the skimmer's way.
4. Personal, not performative.

## Accessibility & Inclusion
WCAG 2.1 AA contrast in both themes, full keyboard access, `prefers-reduced-motion` respected (loops stop), and layout that holds at 390px.
