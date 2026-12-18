# CyberPath Simulator

A free, static training platform for entry-level cybersecurity roles, built from 104 unique real job postings (108 collected, 4 near-duplicates flagged).

**Tracks:** SOC Analyst, GRC / Risk / Compliance, Cloud / IAM Security, Vulnerability Management / IT Security Support.

**What is inside**
- Cert practice: core certs first, Security+ (SY0-701, 40 questions), A+ (220-1201/1202, 30) and Network+ (N10-009, 30); then CySA+, SecAI+ and SecurityX as starter sets. All questions are original; none come from exam dumps. Banks are practice sets, not complete courses.
- Day-in-the-life shift simulator: ticket board with priorities and an SLA clock, plus look-alike SIEM, mail triage, IAM console, vulnerability scanner and GRC register.
- 12-week roadmap, portfolio projects, interview practice with a STAR builder, resume/JD keyword matcher, job-search links and an application tracker.
- Market insights: what the postings actually ask for.

Progress is stored only in your browser (localStorage). There is no backend and no account. Use Progress > Export to move it between devices.

## Run locally
ES modules need http, not file://:
```
cd site && python3 -m http.server 8000
```
Open http://localhost:8000.

## Deploy
Push to `main`. In the repo, Settings > Pages > Source: **GitHub Actions**. The workflow in `.github/workflows/pages.yml` publishes `site/` with no build step.

## Refresh the job data
1. Run the prompt in `prompts/jd-research-prompt.md` (Claude with web search) to append new postings to `data/jds.jsonl`.
2. `python3 scripts/analyze.py` regenerates `data/analysis.json`, `docs/ANALYSIS.md` and `site/js/data/market.js`.
3. Commit and push.

## Honest limits
- The posting sample is a convenience sample, not a random one. About 17% are mid-level and some ask 3-5 years.
- Certification exams change; check the vendor's current objectives before booking.
- This is practice, not a guarantee of an offer.
