# AGENTS.md — Osman Savaş Akademi (OSA Akademi) Guidelines

This document defines the architecture, standards, and rules for the **Osman Savaş Akademi** (`osman-savas-akademi`) project. All AI agents and contributors must strictly adhere to these instructions.

---

## 1. Project Overview & Concept
`osman-savas-akademi` is a dedicated online learning, live streaming, and question solution platform for renowned educator **Osman Savaş** (Osman Savaş Akademi / OSA Akademi).
The platform empowers students preparing for KPSS, YKS, and ÖABT (especially in Turkish Geography / Coğrafya) with:
1. **Interactive Live Stream Arena**: YouTube Live broadcasts with embedded student Q&A / live chat.
2. **Categorized Question Solution Vault**: Topic-by-topic question solution videos, PDF worksheets, and timestamped problem breakdowns.
3. **Interactive Quiz & Test Engine**: Live practice exams with instant answer rationales and video solutions.
4. **Geography Maps & PDF Course Notes**: Map analysis gallery, mnemonic cheat sheets ("Coğrafya Şifreleri"), and downloadable PDFs.
5. **Teacher Management Portal (Osman Hoca Modu)**: Admin tools to schedule live broadcasts, upload/curate YouTube question solution links, and manage questions.

---

## 2. Mandatory Rules & Standards
1. **Code Language: 100% English**: All variable names, function names, classes, interfaces, types, database schemas, code comments, docstrings, and commit messages MUST ALWAYS BE IN ENGLISH. User interface text may be in Turkish or multilingual.
2. **Created by 11hopem & Legal Compliance (Madde 9)**:
   - All source code files must include the standard `Created by 11hopem (11 Hopem Software Ltd. Şti.)` copyright header.
   - Package metadata must define author: `11hopem (11 Hopem Software Ltd. Şti.) <umutocgdr@gmail.com>`.
3. **Automated Testing (Madde 8)**:
   - Zero untested code. Automated unit/integration tests must be maintained in `tests/` and pass 100% before commits.
4. **Vercel & Git CI/CD (Madde 10)**:
   - Clean domain name: e.g. `osman-savas-akademi.vercel.app`.
   - Connected to GitHub for automated deployment on push.
5. **Pre-Release Security & Legal Audit (Madde 11)**:
   - Pre-deployment security and legal checklist (KVKK, privacy, terms, secrets check) must pass before live deployment.
6. **Company Isolation Boundary**:
   - Company/Intetra confidential data must never be shared or mixed with this codebase.
7. **AI Context Handoff**:
   - Keep `WORKLOG.md` updated with technical decisions and changes.
