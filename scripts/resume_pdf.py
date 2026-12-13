"""Build krishna-misra-resume.pdf (repo root, gitignored, not published). Run: python3 scripts/resume_pdf.py

The PDF is the long-form résumé; /resume/ is the short web version. Keep facts (titles, dates,
counts) in step with templates/resume.html and site/trace.yaml when either changes.
Helvetica only speaks WinAnsi: write "to", not an arrow.
"""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

OUT = Path(__file__).resolve().parent.parent/'krishna-misra-resume.pdf'  # private copy: kept out of site/ so it is never published
INK, DIM, RULE = HexColor('#111111'), HexColor('#555555'), HexColor('#bbbbbb')

name = ParagraphStyle('name', fontName='Helvetica-Bold', fontSize=20, leading=24, textColor=INK)
lede = ParagraphStyle('lede', fontName='Helvetica', fontSize=10.5, leading=14, textColor=INK)
contact = ParagraphStyle('contact', fontName='Helvetica', fontSize=9, leading=12, textColor=DIM)
section = ParagraphStyle('section', fontName='Helvetica-Bold', fontSize=11, leading=14, textColor=INK, spaceBefore=9, spaceAfter=3)
role = ParagraphStyle('role', fontName='Helvetica-Bold', fontSize=10, leading=13, textColor=INK)
meta = ParagraphStyle('meta', fontName='Helvetica', fontSize=9, leading=12, textColor=DIM)
meta_r = ParagraphStyle('meta_r', parent=meta, alignment=TA_RIGHT)
role_r = ParagraphStyle('role_r', parent=meta, alignment=TA_RIGHT, textColor=INK)
bullet = ParagraphStyle('bullet', fontName='Helvetica', fontSize=9, leading=12, textColor=INK, leftIndent=9, bulletIndent=0, spaceAfter=2.5)

LINKS = [('mailto:mishra-krishna@proton.me', 'mishra-krishna@proton.me'),
         ('https://www.krishnamisra.com/', 'krishnamisra.com'),
         ('https://www.linkedin.com/in/mishra-krishna/', 'linkedin.com/in/mishra-krishna'),
         ('https://github.com/mishra-krishna', 'github.com/mishra-krishna')]

JOBS = [
    ('Founding AI Engineer', 'Bengaluru, Onsite', 'AuditSail (UK RegTech SaaS, spun out of QwikGig)', 'September 2026 – Present', [
        ('Sole Platform Ownership &amp; LLMOps', 'Sole AI engineer across ~15 Python AI services; consolidated error, retry, auth, OpenTelemetry logging and cost plumbing into a shared library (19 AWS CodeArtifact releases, 90% branch coverage), migrated 9 services onto it and corrected a fleet-wide ~2× Gemini cost over-report.'),
        ('Multimodal Ad-Bundle Compliance', 'Decomposed Meta/TikTok ad-bundle auditing to cut LLM cost 7.3× ($1.27 to $0.17) and calls 7.9× at 10/10 rule-status agreement on a benchmark fixture, then shipped a two-model cascade with LLM evaluation and server-verified evidence (498 passing tests).'),
        ('Agentic AI Guideline Engine v2 (dev/test)', 'Architected a framework-free agent (Anthropic Claude, asyncio; worker on Bedrock AgentCore Runtime, API on ECS) merging drafting and rule extraction across 8 UK regimes with FCA Handbook RAG, citation checks and SSE; 24/25 verbatim quotes on sample guidelines, quick runs under 4 minutes for $0.38.'),
        ('False-Pass Guardrails', 'Shipped finish-reason guardrails in the bundle checker: truncated batches are split and retried, and rules still unresolved are marked undetermined instead of passing.'),
    ]),
    ('AI Developer &amp; Consultant', 'Mohali, Onsite', 'QwikGig', 'March 2025 – August 2026', [
        ('0-to-1 AI Architecture &amp; Production Scale', 'Partnered with founders to define AuditSail from scratch and led two engineers from prototypes to production; scaled automated FCA/SRA call auditing to 40+ call centers and 2.5M+ recordings with timestamped evidence on every call.'),
        ('Distributed Speech (ASR) &amp; LLM Pipeline', 'Architected an AWS SQS/EC2 transcription-to-audit pipeline (capacity-planned for 75k calls/day) with a Redis/Lua 500-job AssemblyAI semaphore and DLQ isolation; replaced a self-hosted WhisperX/pyannote GPU stack within 2.5 weeks to remove GPU operations.'),
        ('Multimodal APIs &amp; Defensible Scoring', 'Extended auditing to images, video and text via FastAPI, Pydantic structured outputs and deterministic severity scoring (no LLM self-confidence); cut 10-second video review from 3 minutes to one Gemini pass and fixed an SDK PNG re-encoding bug (0.9–3.4 s to ~0.1 ms of CPU).'),
        ('Evidence Recovery &amp; LLM Observability', 'Built a UK-regulator-grounded chatbot (Perplexity/Gemini, OpenAI tool calling, Redis rate limiting) and a rule extractor with circuit breakers anchoring rules to source spans; rolled out Langfuse fleet-wide and used its traces to rebuild quote matching, lifting evidence recovery from 0/9 to 9/9 rules.'),
        ('False-Pass Discovery', 'Swept six scorers and found truncated LLM output silently clearing non-compliant assets (fewer violations read as a pass); set the rule that an unfinished answer is retried or marked undetermined, never passed.'),
        ('Cross-Team Analytics Integrity', 'Stepped into another team’s Node.js/TypeScript codebase to fix 10+ data-integrity bugs (overwritten counters, double counting, insert races) in Redis Streams, BullMQ and PostgreSQL after proving production compliance averages were skewed (15 new test files).'),
        ('Regulated Claims-Operations Automation', 'Built pre-send controls around the PCP claims CRM: a FastAPI document gate checking LOA/COA PDFs and signatures before dispatch (30k+ LOA checks), credit/lender reconciliation (80k+ rows), an async FastAPI emailer and live UK sanctions screening.'),
    ]),
    ('Data Scientist Intern', 'New Delhi, Onsite', 'Anagram Media Labs', 'December 2024 – March 2025', [
        ('Data Engineering &amp; AWS Storage', 'Built Python ETL pipelines scaling an Amazon RDS PostgreSQL database from 1M to 4.5M influencer records in 2 months; migrated media assets to AWS S3 while preserving relational references, improving query performance by 80%.'),
    ]),
    ('Business Analyst Intern', 'Remote', 'MedWander', 'August 2024 – November 2024', [
        ('OCR, NLP &amp; LangChain Pipelines', 'Built an OCR/NER pipeline (PyTesseract OCR; GPU-accelerated BERT, RoBERTa; spaCy) lifting speed 30% (1,500+ leads), classified 20k+ keywords with transformers (30% lower vendor cost) and shipped a FastAPI/LangChain chatbot.'),
    ]),
]

SKILLS = [
    ('Languages &amp; Data', 'Python, SQL, Lua, TypeScript, PostgreSQL, MongoDB, Redis (Streams, Lua), Elasticsearch'),
    ('AI &amp; LLMs', 'Anthropic Claude, Google Gemini, OpenAI, AWS Bedrock, AssemblyAI, Langfuse, LangChain, RAG, Pydantic'),
    ('Backend &amp; Cloud', 'FastAPI, asyncio, AWS (SQS, EC2, ECS, Lambda, CodeArtifact, S3, RDS), Docker, OpenTelemetry, CI/CD'),
]


def pair(left, right, ls, rs, width):
    t = Table([[Paragraph(left, ls), Paragraph(right, rs)]], colWidths=[width*0.66, width*0.34])
    t.setStyle(TableStyle([('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0),
                           ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0), ('VALIGN', (0, 0), (-1, -1), 'BOTTOM')]))
    return t


def rule(width):
    t = Table([['']], colWidths=[width], rowHeights=[1])
    t.setStyle(TableStyle([('LINEBELOW', (0, 0), (-1, -1), 0.6, RULE), ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0)]))
    return t


def build(out=OUT):
    doc = SimpleDocTemplate(str(out), pagesize=A4, leftMargin=16*mm, rightMargin=16*mm, topMargin=14*mm, bottomMargin=14*mm,
                            title='Krishna Misra · Résumé', author='Krishna Misra', subject='Résumé', creator='scripts/resume_pdf.py')
    w = doc.width - 12  # the frame pads 6pt each side; full-width tables would overhang it
    story = [Paragraph('Krishna Misra', name), Spacer(0, 2),
             Paragraph('Founding AI Engineer at AuditSail · Bengaluru, India', lede), Spacer(0, 3),
             Paragraph(' | '.join(f'<a href="{href}" color="#555555">{text}</a>' for href, text in LINKS), contact),
             Paragraph('Experience', section), rule(w), Spacer(0, 5)]
    for title, place, company, dates, points in JOBS:
        head = [pair(title, place, role, role_r, w), pair(company, dates, meta, meta_r, w), Spacer(0, 3)]
        items = [Paragraph(f'<b>{lead}:</b> {text}', bullet, bulletText='•') for lead, text in points]
        story += [KeepTogether(head + items[:1]), *items[1:], Spacer(0, 5)]
    # Skills and Education move as one block: page 1 must not end on a lone heading.
    story += [KeepTogether([Paragraph('Technical Skills', section), rule(w), Spacer(0, 5),
                            *[Paragraph(f'<b>{k}:</b> {v}', bullet, bulletText='•') for k, v in SKILLS],
                            Paragraph('Education', section), rule(w), Spacer(0, 5),
                            pair('Galgotias University', 'Greater Noida, India', role, role_r, w),
                            pair('B.Tech in Artificial Intelligence &amp; Machine Learning', 'October 2021 – June 2025', meta, meta_r, w)])]
    doc.build(story)


if __name__ == '__main__':
    build()
    print('Wrote', OUT)
