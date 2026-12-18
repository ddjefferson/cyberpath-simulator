// Roadmaps, portfolio projects, interview questions, keyword dictionary, job-search helpers.

export const ROADMAP = {
  SOC: [
    ['Weeks 1-2', 'IT fundamentals', ['Networking basics: IP, DNS, ports, TCP vs UDP, HTTP/S', 'Windows and Linux command line essentials', 'Start Security+ domain 1 (practice quiz weekly)']],
    ['Weeks 3-4', 'Security concepts and logs', ['Security+ threats and mitigations; CIA, AAA, MFA', 'Read real log samples: auth, firewall, proxy, DNS', 'Complete the SOC shift simulator once (Medium)']],
    ['Weeks 5-6', 'SIEM and detection', ['Practise SIEM searches in the simulator: filter by user, IP, event', 'Learn MITRE ATT&CK tactics; map 5 alerts to techniques', 'Learn KQL or SPL basics (free tier of a real SIEM or Security Onion)']],
    ['Weeks 7-8', 'Triage and phishing', ['Header analysis: SPF, DKIM, DMARC, Reply-To, link mismatch', 'Write ticket notes that a Tier 2 can act on (who, what, when, evidence, action)', 'Security+ practice exam: aim for 80%+']],
    ['Weeks 9-10', 'Incident response', ['Learn the IR lifecycle and containment options', 'Run the shift simulator on Hard; review every miss', 'Book the Security+ exam if consistently above 80%']],
    ['Weeks 11-12', 'Portfolio and applications', ['Publish 2 write-ups on GitHub (investigation + detection)', 'Match your resume to 5 real JDs with the matcher', 'Interview drills: 10 STAR stories and 20 technical questions']],
  ],
  GRC: [
    ['Weeks 1-2', 'Governance basics', ['CIA, risk, threat, vulnerability, control types', 'Policy vs standard vs procedure vs guideline', 'Start Security+ domains 1 and 5']],
    ['Weeks 3-4', 'Frameworks', ['NIST CSF 2.0 functions; NIST 800-53 families (AC, AT, IR, SC...)', 'ISO 27001 structure and SOC 2 trust criteria at a high level', 'Complete the GRC shift once']],
    ['Weeks 5-6', 'Evidence and audits', ['What makes good evidence: in period, specific, attributable', 'Practise control-evidence reviews in the simulator', 'Build a small control matrix in a spreadsheet mapping 10 controls to 2 frameworks']],
    ['Weeks 7-8', 'Risk and vendor management', ['Risk register: likelihood, impact, owner, treatment', 'Vendor questionnaires; SOC 2 Type I vs II; CAIQ/SIG concepts', 'Security+ practice exam: aim for 80%+']],
    ['Weeks 9-10', 'Tools and reporting', ['Get familiar with a GRC platform (free trials or demos), Jira and ServiceNow concepts', 'Excel/Power BI: pivot tables for risk and audit metrics', 'Book Security+ (and consider ISC2 CC as a quick credential)']],
    ['Weeks 11-12', 'Portfolio and applications', ['Publish a sample risk assessment and control matrix (no real company data)', 'Resume matcher against 5 GRC JDs', 'Interview drills']],
  ],
  CLOUD_IAM: [
    ['Weeks 1-2', 'Identity fundamentals', ['AuthN vs AuthZ, SSO, MFA, RBAC, least privilege', 'Active Directory basics: users, groups, OUs, GPO', 'Start Security+ domain 3']],
    ['Weeks 3-4', 'Cloud basics', ['Shared responsibility model; IAM in AWS or Azure/Entra', 'Free-tier lab: create users, groups, roles and policies', 'Complete the IAM shift once']],
    ['Weeks 5-6', 'Lifecycle and governance', ['Joiner-mover-leaver processes and access recertification', 'Privileged access concepts (PAM) and service accounts', 'Protocols: SAML, OAuth, OIDC at a high level']],
    ['Weeks 7-8', 'Cloud security posture', ['Logging: CloudTrail / Entra sign-in logs; find a risky sign-in', 'Misconfigurations: public buckets, over-permissive roles', 'Security+ practice exam: aim for 80%+']],
    ['Weeks 9-10', 'Entry cloud certification', ['AZ-900 or AWS Cloud Practitioner (named in many cloud/IAM JDs)', 'PowerShell or Python for simple automation (bulk user report)', 'Book Security+']],
    ['Weeks 11-12', 'Portfolio and applications', ['Publish an IAM lab write-up with diagrams', 'Resume matcher on 5 IAM JDs', 'Interview drills']],
  ],
  VULN: [
    ['Weeks 1-2', 'IT support foundations', ['A+ level knowledge: OS, networking, troubleshooting method', 'Ticketing discipline: clear titles, steps, resolution notes', 'Start Security+ domain 2']],
    ['Weeks 3-4', 'Vulnerability concepts', ['CVE, CVSS, KEV, exploitability, exposure, asset criticality', 'Patch management lifecycle and rings', 'Complete the Vuln shift once']],
    ['Weeks 5-6', 'Scanning', ['Install a free scanner (e.g., OpenVAS/Greenbone or Nessus Essentials) in a home lab', 'Scan your own lab VMs; triage 10 findings; write remediation tickets', 'Understand credentialed vs uncredentialed scans']],
    ['Weeks 7-8', 'Endpoint and IT security', ['EDR/AV, DLP and MDM concepts (Intune/Jamf)', 'Windows hardening: CIS benchmark basics', 'Security+ practice exam: aim for 80%+']],
    ['Weeks 9-10', 'Reporting', ['Excel/Power BI: aging, SLA and exception dashboards', 'Write an executive summary of a scan', 'Book Security+ (CySA+ is the natural follow-up)']],
    ['Weeks 11-12', 'Portfolio and applications', ['Publish a lab report: scan, prioritize, fix, rescan', 'Resume matcher on 5 JDs', 'Interview drills']],
  ],
};

export const PROJECTS = {
  SOC: [
    ['Investigation write-up', 'Pick a public PCAP or log set (e.g., from malware-traffic-analysis or a TryHackMe/Blue Team Labs room you finished). Write a 1-page report: timeline, indicators, verdict, recommended actions.'],
    ['Home SIEM', 'Run Security Onion or an Elastic stack in a VM, forward Windows event logs, build 3 detections with a short README each.'],
    ['Phishing analysis pack', 'Analyse 5 sample phishing emails (headers, URLs, attachments sandboxed) and publish sanitized findings.'],
    ['ATT&CK mapping', 'Map 10 alerts or behaviors you investigated to ATT&CK techniques in a table.'],
  ],
  GRC: [
    ['Control matrix', 'Spreadsheet mapping 20 controls across NIST CSF and ISO 27001 with owner and evidence examples.'],
    ['Risk assessment', 'Assess a fictional company: assets, threats, risk register with ratings and treatments.'],
    ['Policy pack', 'Write an acceptable-use policy and an access-control standard with a procedure and a review schedule.'],
    ['Vendor review', 'Build a vendor questionnaire template and score two fictional vendors.'],
  ],
  CLOUD_IAM: [
    ['IAM lab', 'In a free tier, build least-privilege roles for 3 job functions; document policies and test denies.'],
    ['JML process', 'Diagram and document a joiner-mover-leaver process with controls and evidence.'],
    ['Risky sign-in hunt', 'Generate test sign-ins and write the query that finds impossible travel or MFA fatigue patterns.'],
    ['Access review', 'Create a sample access recertification report with removals and approvals.'],
  ],
  VULN: [
    ['Scan and fix', 'Scan a deliberately vulnerable VM you own, prioritize with CVSS+KEV+exposure, remediate, rescan, publish the before/after.'],
    ['Patch plan', 'Write a ring-based patch plan with rollback and communications.'],
    ['Metrics dashboard', 'Excel/Power BI dashboard: aging by severity, SLA breach, top owners.'],
    ['Hardening guide', 'Apply a CIS benchmark subset to a Windows or Linux VM and document the checks.'],
  ],
};

export const INTERVIEW = {
  common: [
    ['Tell me about yourself and why cybersecurity.', 'Keep it to 60-90 seconds: background, a concrete security interest or project, and why this role.'],
    ['Describe a time you handled an urgent problem with incomplete information.', 'STAR: situation, task, what you did first, how you communicated, result.'],
    ['How do you stay current?', 'Name specific sources and one recent thing you learned and applied.'],
    ['Tell me about a mistake and what you changed.', 'Own it, fix it, and describe the process change. Avoid blaming others.'],
    ['How would you explain phishing risk to a non-technical executive?', 'Impact first, plain words, one clear recommendation.'],
  ],
  SOC: [
    ['Walk me through how you would triage a SIEM alert.', 'Validate the alert, gather context (user, asset, time), look for related activity, decide TP/FP, document, escalate or close.'],
    ['What is the difference between a false positive and a false negative?', 'FP: alert on benign activity. FN: missed malicious activity. Explain which is more dangerous and how tuning balances them.'],
    ['A user reports a suspicious email. What do you do?', 'Check headers/auth results, URL and attachment reputation in a safe way, search for other recipients, block and purge, ask if clicked.'],
    ['What logs would you check for a suspected compromised account?', 'Sign-in logs, MFA events, mailbox rules, endpoint telemetry, VPN, then lateral movement.'],
    ['Explain the cyber kill chain or MITRE ATT&CK in your own words.', 'Describe stages/tactics and give one example of a detection at an early stage.'],
    ['What happens after you escalate to Tier 2?', 'Hand-off completeness, who owns it, how you follow up and learn from the outcome.'],
  ],
  GRC: [
    ['What makes evidence acceptable to an auditor?', 'In period, specific, attributable, complete, and showing the control actually operated.'],
    ['Explain risk in terms of likelihood and impact.', 'Give an example, then rate it, assign an owner and a treatment.'],
    ['How do you handle a control owner who misses evidence deadlines?', 'Clear expectations, reminders, escalation path, and visibility of the audit date.'],
    ['What is the difference between SOC 2 Type I and Type II?', 'Type I is design at a point in time; Type II tests operating effectiveness over a period.'],
    ['How would you review a vendor\'s security questionnaire?', 'Check scope, evidence, certifications, gaps, compensating controls, then record risk and approver.'],
    ['Describe a policy you would write first at a small company.', 'Acceptable use or access control; why, and how you would get adoption.'],
  ],
  CLOUD_IAM: [
    ['Explain least privilege with an example.', 'Give the narrowest role needed, time-bound where possible.'],
    ['What is the difference between authentication and authorization?', 'Who you are vs what you can do; give an SSO example.'],
    ['How do you handle leavers?', 'Disable promptly, revoke tokens/keys, transfer data, review activity, remove entitlements, audit trail.'],
    ['What is MFA fatigue and how do you mitigate it?', 'Repeated push prompts; number matching, phishing-resistant MFA, alerting and user education.'],
    ['What would you check for an over-privileged cloud role?', 'Wildcard actions/resources, admin policies, unused permissions, access analyzer reports.'],
    ['Explain SAML vs OAuth at a high level.', 'SAML for SSO assertions to apps; OAuth for delegated authorization; OIDC adds identity on OAuth.'],
  ],
  VULN: [
    ['How do you prioritize vulnerabilities?', 'CVSS plus exposure, exploitation (KEV), asset criticality, compensating controls, and SLA.'],
    ['A scan shows 5,000 findings. What do you do?', 'Group by root cause/asset/owner, target the few that fix the most risk, and report progress.'],
    ['What is the difference between credentialed and uncredentialed scans?', 'Credentialed sees installed software/config and is more accurate; uncredentialed shows the outside view.'],
    ['How do you deal with a team that says they cannot patch?', 'Understand the blocker, propose compensating controls, time-bound exception, escalate with data.'],
    ['What do you include in a remediation ticket?', 'Asset, finding, evidence, fix steps, owner, due date by SLA, and verification method.'],
    ['How do you verify a fix?', 'Rescan, confirm version/config, and close with evidence.'],
  ],
};

// Keyword dictionary used by the resume / JD matcher. [label, regex source, category]
export const KEYWORDS = [
  ['Security+', 'security\\+|sec\\+', 'cert'], ['CySA+', 'cysa', 'cert'], ['Network+', 'network\\+', 'cert'], ['A+', '\\ba\\+', 'cert'],
  ['CISSP', 'cissp', 'cert'], ['CISA', '\\bcisa\\b', 'cert'], ['CEH', '\\bceh\\b', 'cert'], ['GIAC', 'giac|gsec|gcih|gcia', 'cert'],
  ['SC-200', 'sc-200', 'cert'], ['AZ-900', 'az-900', 'cert'], ['AWS Cloud Practitioner', 'cloud practitioner', 'cert'], ['ISC2 CC', 'certified in cybersecurity|\\bisc2 cc\\b', 'cert'],
  ['Splunk', 'splunk', 'tool'], ['Microsoft Sentinel', 'sentinel', 'tool'], ['Microsoft Defender', 'defender', 'tool'], ['CrowdStrike', 'crowdstrike|falcon', 'tool'],
  ['QRadar', 'qradar', 'tool'], ['ServiceNow', 'servicenow', 'tool'], ['Jira', '\\bjira\\b', 'tool'], ['Tenable/Nessus', 'tenable|nessus', 'tool'], ['Qualys', 'qualys', 'tool'],
  ['Okta', 'okta', 'tool'], ['Active Directory', 'active directory|entra|azure ad', 'tool'], ['Wireshark', 'wireshark', 'tool'], ['Elastic/ELK', 'elastic|\\belk\\b', 'tool'],
  ['Excel / Power BI', 'excel|power bi', 'tool'], ['AWS', '\\baws\\b', 'tool'], ['Azure', 'azure', 'tool'], ['Archer / GRC platform', 'archer|zengrc|vanta|onetrust', 'tool'], ['KnowBe4', 'knowbe4', 'tool'],
  ['NIST', 'nist|rmf', 'framework'], ['MITRE ATT&CK', 'mitre|att&ck', 'framework'], ['ISO 27001', 'iso 27001|iso27001', 'framework'], ['SOC 2', 'soc ?2', 'framework'], ['HIPAA', 'hipaa', 'framework'],
  ['PCI DSS', 'pci', 'framework'], ['CIS Controls', '\\bcis\\b', 'framework'], ['FedRAMP', 'fedramp', 'framework'],
  ['Alert triage', 'triage', 'skill'], ['Incident response', 'incident response|incident handling', 'skill'], ['Log analysis', 'log analysis|logs', 'skill'], ['SIEM', '\\bsiem\\b', 'skill'],
  ['EDR/XDR', '\\bedr\\b|\\bxdr\\b|endpoint detection', 'skill'], ['Phishing analysis', 'phish', 'skill'], ['Vulnerability management', 'vulnerabilit', 'skill'], ['Patch management', 'patch', 'skill'],
  ['Risk assessment', 'risk assess|risk management|risk register', 'skill'], ['Audit / evidence', 'audit|evidence', 'skill'], ['Policy writing', 'polic(y|ies)', 'skill'],
  ['IAM / access control', 'iam|identity|access control|least privilege|provisioning', 'skill'], ['MFA / SSO', '\\bmfa\\b|\\bsso\\b|multi-factor', 'skill'], ['TCP/IP / DNS', 'tcp|dns|networking', 'skill'],
  ['Windows / Linux', 'windows|linux', 'skill'], ['PowerShell / Python / Bash', 'powershell|python|bash|scripting', 'skill'], ['KQL / SPL', '\\bkql\\b|\\bspl\\b', 'skill'],
  ['Documentation', 'document', 'skill'], ['Escalation', 'escalat', 'skill'], ['Ticketing', 'ticket', 'skill'], ['Cloud security', 'cloud', 'skill'],
  ['Communication', 'communicat', 'soft'], ['Attention to detail', 'detail', 'soft'], ['Teamwork', 'team|collaborat', 'soft'], ['Problem solving', 'problem', 'soft'],
];

// Job boards: build search URLs for titles that actually appeared in our dataset.
export const TITLES = {
  SOC: ['SOC Analyst I', 'Tier 1 SOC Analyst', 'Junior Cybersecurity Analyst', 'Security Analyst I', 'MDR Analyst', 'Information Security Analyst I'],
  GRC: ['Junior GRC Analyst', 'IT Risk Analyst', 'Compliance Analyst', 'Third Party Risk Analyst', 'IT Auditor', 'Security Compliance Analyst'],
  CLOUD_IAM: ['IAM Analyst', 'Junior Cloud Security Engineer', 'Identity Analyst', 'Associate Cloud Security Engineer', 'Junior Cybersecurity Analyst cloud'],
  VULN: ['Vulnerability Management Analyst', 'Junior Vulnerability Analyst', 'IT Security Analyst', 'Endpoint Security Analyst', 'Security Help Desk', 'Cybersecurity Specialist'],
};
export const BOARDS = [
  ['LinkedIn', (q, loc) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`],
  ['Indeed', (q, loc) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(loc)}`],
  ['Dice', (q) => `https://www.dice.com/jobs?q=${encodeURIComponent(q)}`],
  ['USAJOBS (federal)', (q, loc) => `https://www.usajobs.gov/Search/Results?k=${encodeURIComponent(q)}&l=${encodeURIComponent(loc)}`],
  ['ClearanceJobs', (q) => `https://www.clearancejobs.com/jobs?keywords=${encodeURIComponent(q)}`],
  ['Google Jobs', (q, loc) => `https://www.google.com/search?q=${encodeURIComponent(q + ' jobs ' + loc)}&ibp=htl;jobs`],
];
