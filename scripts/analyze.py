#!/usr/bin/env python3
"""Frequency analysis of the job-description dataset.

Usage: python3 scripts/analyze.py            (from repo root)
Reads data/jds.jsonl, skips records flagged dupOf, writes
data/analysis.json and docs/ANALYSIS.md. Standard library only.
"""
import json, re, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
rows = [json.loads(l) for l in (ROOT / "data/jds.jsonl").read_text().splitlines() if l.strip()]
rows = [r for r in rows if "dupOf" not in r]
N = len(rows)

CERTS = [
    ("Security+", r"security\+|sec\+"), ("CySA+", r"cysa"), ("Network+", r"network\+"),
    ("A+", r"(^|[^a-z])a\+"), ("CEH", r"\bceh\b"), ("CISSP", r"cissp"), ("CISA", r"\bcisa\b"),
    ("CISM", r"\bcism\b"), ("CRISC", r"crisc"), ("SSCP", r"sscp"), ("ISC2 CC", r"\bcc\b|certified in cybersecurity"),
    ("GIAC (any)", r"giac|gsec|gcih|gcia|gmon|gcfa|gcfe|gccc|gisf"), ("SC-200", r"sc-200"), ("SC-900", r"sc-900"),
    ("AZ-900", r"az-900|azure fundamentals"), ("AWS Cloud Practitioner", r"cloud practitioner|aws fundamentals"),
    ("AWS Security Specialty", r"security.{0,3}specialty"), ("CCNA", r"ccna"), ("PenTest+", r"pentest\+"),
    ("OSCP/eJPT/PNPT (offensive)", r"oscp|ejpt|pnpt|cpts|ecthp"), ("CCSP", r"ccsp"),
    ("ISO 27001 auditor/foundation", r"iso 27001 (internal|lead|auditor|foundation)"),
    ("Google Cybersecurity", r"google cybersecurity"), ("ITIL", r"itil"), ("CASP+/SecurityX", r"casp|securityx"),
]
TOOLS = [
    ("Splunk", r"splunk"), ("Microsoft Sentinel", r"sentinel(?!one)"), ("Microsoft Defender", r"defender"),
    ("CrowdStrike", r"crowdstrike|falcon"), ("ServiceNow", r"servicenow"), ("Jira", r"\bjira\b"),
    ("QRadar", r"qradar"), ("Tenable/Nessus", r"tenable|nessus"), ("Qualys", r"qualys"), ("SentinelOne", r"sentinelone"),
    ("Okta", r"okta"), ("Active Directory/Entra", r"active directory|entra|azure ad|\bad\b"), ("Wireshark", r"wireshark|tcpdump"),
    ("Carbon Black", r"carbon black"), ("Elastic/ELK", r"elastic|elk"), ("Excel/Power BI", r"excel|power bi"),
    ("AWS", r"\baws\b"), ("Azure", r"azure"), ("GCP", r"gcp|google cloud"), ("KnowBe4/phishing sim", r"knowbe4"),
    ("Archer/GRC platform", r"archer|zengrc|vanta|onetrust|bwise|grc system"), ("Confluence", r"confluence"),
    ("CyberArk/SailPoint (PAM/IGA)", r"cyberark|sailpoint|saviynt|delinea"), ("Proofpoint/Mimecast", r"proofpoint|mimecast"),
    ("Tanium", r"tanium"), ("Intune/Jamf (MDM)", r"intune|jamf"), ("Palo Alto", r"palo alto|cortex"),
]
FWS = [
    ("NIST (CSF/800-53/800-171/RMF)", r"nist|rmf|fisma"), ("MITRE ATT&CK", r"mitre|kill chain"), ("ISO 27001", r"iso"),
    ("SOC 2", r"soc ?[12]\b|soc$"), ("HIPAA", r"hipaa|hitech|hitrust"), ("PCI DSS", r"pci"), ("CIS Controls/Benchmarks", r"\bcis\b"),
    ("CMMC/DoD 8140/8570", r"cmmc|8140|8570|iat"), ("FedRAMP", r"fedramp"), ("GDPR", r"gdpr"), ("SOX/ITGC", r"sox|itgc"),
]
SKILLS = [
    ("Alert triage / escalation", r"triage|escalat"), ("SIEM / log analysis", r"siem|log"), ("Incident response", r"incident"),
    ("Networking (TCP/IP, DNS, firewalls)", r"tcp|dns|network|firewall|vpn"), ("Windows / Linux admin", r"windows|linux|unix|active directory"),
    ("Scripting (PowerShell/Python/Bash)", r"powershell|python|bash|scripting|kql|spl"), ("Vulnerability management", r"vulnerab|patch|cvss|cve"),
    ("Risk assessment", r"risk"), ("Audit / evidence collection", r"audit|evidence"), ("Policy / documentation", r"polic|document"),
    ("Cloud security", r"cloud|aws|azure"), ("IAM (SSO/MFA/RBAC)", r"iam|identity|access|sso|mfa|rbac|provision"),
    ("EDR / endpoint security", r"edr|endpoint|antivirus|xdr"), ("Phishing / email security", r"phish|email|dmarc"),
    ("Threat hunting / intel", r"threat hunt|threat intel|hunt"), ("Ticketing", r"ticket"), ("Questionnaires / TPRM", r"questionnaire|third.party|vendor"),
    ("Dashboards / metrics reporting", r"dashboard|metric|report"),
]
SOFT = [("Written communication", r"written|document|writing"), ("Verbal communication", r"verbal|oral"),
        ("Attention to detail", r"detail|accura"), ("Analytical / problem solving", r"analytic|problem|critical"),
        ("Teamwork / collaboration", r"team|collab"), ("Curiosity / eager to learn", r"curios|learn|eager|growth"),
        ("Customer service", r"customer|service")]


def has(pat, items):
    return any(re.search(pat, str(i).lower()) for i in items)


def count(patterns, getter, subset):
    out = []
    for name, pat in patterns:
        c = sum(1 for r in subset if has(pat, getter(r)))
        out.append((name, c))
    return sorted(out, key=lambda x: -x[1])


def block(subset):
    n = len(subset)
    certs_any = lambda r: r["certR"] + r["certP"]
    res = {
        "n": n,
        "certs_any": count(CERTS, certs_any, subset),
        "certs_required": count(CERTS, lambda r: r["certR"], subset),
        "tools": count(TOOLS, lambda r: r["tools"] + r["skills"], subset),
        "frameworks": count(FWS, lambda r: r["fw"], subset),
        "skills": count(SKILLS, lambda r: r["skills"] + r["duties"], subset),
        "soft": count(SOFT, lambda r: r["soft"], subset),
    }
    yrs = [r["yrs"] for r in subset if isinstance(r.get("yrs"), (int, float))]
    res["yrs_median"] = sorted(yrs)[len(yrs) // 2] if yrs else None
    res["yrs_zero_or_one"] = sum(1 for y in yrs if y <= 1)
    res["yrs_n"] = len(yrs)
    res["any_cert_named"] = sum(1 for r in subset if r["certR"] or r["certP"])
    res["cert_required"] = sum(1 for r in subset if r["certR"])
    res["shift_24x7"] = sum(1 for r in subset if re.search(r"24|rotat|night|swing|2nd|weekend|on-call", str(r.get("shift") or "").lower()))
    res["remote"] = sum(1 for r in subset if r.get("work") == "remote")
    res["hybrid"] = sum(1 for r in subset if r.get("work") == "hybrid")
    res["onsite"] = sum(1 for r in subset if r.get("work") == "onsite")
    res["clearance"] = sum(1 for r in subset if r.get("clr"))
    return res


tracks = ["SOC", "GRC", "CLOUD_IAM", "VULN", "ITSEC", "OTHER"]
out = {"total": N, "levels": dict(Counter(str(r["lvl"]) for r in rows)),
       "by_track": dict(Counter(r["trk"] for r in rows)), "all": block(rows)}
for t in tracks:
    sub = [r for r in rows if r["trk"] == t]
    if sub:
        out[t] = block(sub)
# entry/junior-only view
ej = [r for r in rows if r["lvl"] in ("entry", "junior")]
out["entry_junior"] = block(ej)
(ROOT / "data/analysis.json").write_text(json.dumps(out, indent=1))


def table(title, pairs, n, top=12):
    s = f"**{title}**\n\n| Item | Postings | % |\n|---|---:|---:|\n"
    for name, c in pairs[:top]:
        if c:
            s += f"| {name} | {c} | {round(100 * c / n)}% |\n"
    return s + "\n"


md = [f"# What {N} entry-level cyber postings have in common\n",
      f"_Generated by `scripts/analyze.py` from `data/jds.jsonl` ({N} unique postings; near-duplicate reposts excluded)._\n",
      "## Dataset\n", f"- Level labels: {out['levels']}\n", f"- Tracks: {out['by_track']}\n",
      "- Caveat: this is a convenience sample of postings reachable by web search/fetch (job boards, ATS pages, government sites), not a statistical sample of the market. Percentages show how common something is in this sample.\n"]
a = out["all"]
md.append(f"- Years of experience: median stated minimum is **{a['yrs_median']}** (n={a['yrs_n']}); {a['yrs_zero_or_one']} of {a['yrs_n']} ask for 0-1 years.\n")
md.append(f"- {a['any_cert_named']} of {N} name at least one certification; {a['cert_required']} make one a hard requirement.\n")
md.append(f"- Work mode where stated: {a['remote']} remote, {a['hybrid']} hybrid, {a['onsite']} onsite. Rotating/24x7/night/weekend shift language: {a['shift_24x7']}. Clearance or public-trust language: {a['clearance']}.\n")
md.append("\n## All postings\n")
for k, t in [("certs_any", "Certifications named (required or preferred)"), ("certs_required", "Certifications REQUIRED"),
             ("tools", "Tools and platforms"), ("frameworks", "Frameworks"), ("skills", "Skills and duties"), ("soft", "Soft skills")]:
    md.append(table(t, a[k], N, 14))
for t in tracks:
    if t in out:
        b = out[t]
        md.append(f"\n## Track: {t} (n={b['n']})\n")
        md.append(f"Median stated minimum years: {b['yrs_median']}. Cert named in {b['any_cert_named']}/{b['n']}; required in {b['cert_required']}/{b['n']}.\n\n")
        for k, tt in [("certs_any", "Certifications"), ("tools", "Tools"), ("frameworks", "Frameworks"), ("skills", "Skills and duties")]:
            md.append(table(tt, b[k], b["n"], 8))
(ROOT / "docs").mkdir(exist_ok=True)
(ROOT / "docs/ANALYSIS.md").write_text("\n".join(md))
print("ok", N)

# --- export compact market data for the front end ---
def top(pairs, n=10):
    return [[k, v] for k, v in pairs[:n] if v]

market = {"total": N, "levels": out["levels"], "tracks": out["by_track"], "generated": "see data/analysis.json"}
for key in ["all"] + [t for t in tracks if t in out] + ["entry_junior"]:
    b = out[key]
    market[key] = {"n": b["n"], "yrs_median": b["yrs_median"], "certs": top(b["certs_any"], 12), "certsReq": top(b["certs_required"], 8),
                   "tools": top(b["tools"], 12), "frameworks": top(b["frameworks"], 8), "skills": top(b["skills"], 12),
                   "soft": top(b["soft"], 6), "remote": b["remote"], "hybrid": b["hybrid"], "onsite": b["onsite"],
                   "shift": b["shift_24x7"], "clearance": b["clearance"], "certNamed": b["any_cert_named"], "certRequired": b["cert_required"]}
(ROOT / "site/js/data").mkdir(parents=True, exist_ok=True)
(ROOT / "site/js/data/market.js").write_text("// GENERATED by scripts/analyze.py - do not edit\nexport const MARKET = " + json.dumps(market, indent=1) + ";\n")
