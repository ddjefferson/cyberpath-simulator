// Tiny DOM + storage helpers. No framework, no dependencies.

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') throw new Error('html attr is not allowed');
    else if (k === 'value') el.value = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export const KEY = 'cyberpath.v1';
const blank = () => ({ track: null, quiz: {}, seen: {}, shifts: {}, labs: {}, roadmap: {}, portfolio: {}, interview: {}, apps: [], profile: { skills: {} } });

let mem = null;
export function load() {
  if (mem) return mem;
  try { mem = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { mem = blank(); }
  return mem;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* private mode: keep in memory */ }
}
export function reset() { mem = blank(); save(); }
export function importJSON(text) {
  const obj = JSON.parse(text);
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) throw new Error('Not a progress file');
  mem = { ...blank(), ...obj }; save();
}

export function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function barRow(label, value, max, suffix = '', cls = '') {
  return h('div', { class: 'brow' },
    h('span', null, label),
    h('div', { class: 'bar ' + cls }, h('i', { style: `width:${clamp(pct(value, max), 0, 100)}%` })),
    h('span', { class: 'mono' }, value + suffix));
}

export function download(name, text, type = 'application/json') {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); a.remove();
}

export const TRACKS = {
  SOC: { name: 'SOC Analyst', blurb: 'Tier 1 monitoring, alert triage, phishing, incident escalation.', icon: 'SOC' },
  GRC: { name: 'GRC / Risk / Compliance', blurb: 'Controls, evidence, audits, vendor risk, policy.', icon: 'GRC' },
  CLOUD_IAM: { name: 'Cloud / IAM Security', blurb: 'Access requests, least privilege, SSO/MFA, cloud posture.', icon: 'IAM' },
  VULN: { name: 'Vuln Mgmt / IT Security Support', blurb: 'Scanning, prioritization, patching, endpoint security, help desk to security.', icon: 'VM' },
};
export const TRACK_KEYS = Object.keys(TRACKS);
