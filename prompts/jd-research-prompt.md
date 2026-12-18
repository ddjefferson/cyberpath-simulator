# Entry-level cybersecurity JD research prompt

Paste this into Claude (with web search and page fetch enabled), or run it in Claude Code from the repo root. It collects fresh postings, appends them to `data/jds.jsonl`, and tells you to re-run the analysis.

---

**Task.** Research entry-level cybersecurity job postings on the public web. Read at least 100 distinct job descriptions in full (not just snippets), extract structured data from each, and append it to `data/jds.jsonl`.

**Scope.** United States. Titles such as SOC Analyst I/Tier 1, Junior/Associate Security Analyst, GRC / Risk / Compliance Analyst, IAM Analyst, Junior Cloud Security, Vulnerability Management Analyst, IT Security Analyst, Security Help Desk. Include entry, junior and associate levels. Ignore senior, lead, manager and internships unless they are clearly entry-level full-time.

**Sources.** Employer career pages and applicant-tracking pages (Greenhouse, Lever, Workday, iCIMS), USAJOBS, state government sites, and job boards that return full text. Spread across at least 4 role tracks and at least 40 employers. Do not use a single recruiter's repeated posts to inflate counts.

**Method.**
1. Run many varied searches (title x location x industry x remote/hybrid/onsite). Prefer postings from the last 90 days.
2. Fetch the full posting page. If a page fails to load, skip it; do not guess its contents.
3. For each posting, write one JSON object per line using this schema, copying only what the posting states:
   `{"id":int,"trk":"SOC|GRC|CLOUD_IAM|VULN|ITSEC|OTHER","t":"title","co":"company","lvl":"entry|junior|mid","yrs":min years or null,"edu":"stated education","certR":["required certs"],"certP":["preferred certs"],"tools":[],"fw":["frameworks"],"skills":[],"duties":[],"soft":[],"clr":"clearance/public trust or null","shift":"rotating/24x7/night/weekend or null","work":"remote|hybrid|onsite|null","pay":"stated range or null","src":"url","dupOf":id (only for near-duplicate reposts)}`
4. De-duplicate: same employer and substantially same text = one record, with `dupOf` on the repeat.
5. Use `null` for anything not stated. Never infer a tool or cert that the posting does not name.

**Then.** Run `python3 scripts/analyze.py`. It regenerates `data/analysis.json`, `docs/ANALYSIS.md` and `site/js/data/market.js`. Report: total unique postings, mix of tracks and levels, median minimum years, the top 10 certs, tools and frameworks, and anything that changed since the last run. State the sample's limits plainly (it is a convenience sample, not a random one).

**Rules.** Quote nothing longer than a short phrase from any posting. Keep `src` links so every record can be checked. Do not collect personal data about recruiters or hiring managers.
