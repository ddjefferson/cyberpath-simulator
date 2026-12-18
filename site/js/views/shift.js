import { h, TRACKS, TRACK_KEYS, clamp, pct } from '../lib.js';
import { SHIFTS } from '../data/shifts.js';

const MODES = {
  guided: { label: 'Guided', unit: 15, feedback: true, blurb: 'More time per ticket, feedback after every ticket.' },
  standard: { label: 'Standard', unit: 20, feedback: true, blurb: 'Realistic pacing, feedback after every ticket.' },
  realistic: { label: 'Realistic', unit: 25, feedback: false, blurb: 'Tighter clock; answers are only revealed at the end of the shift.' },
};
const fmt = (m) => { const t = 480 + m; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const PRI = { 1: 'P1 Critical', 2: 'P2 High', 3: 'P3 Medium', 4: 'P4 Low' };

export function shift(args, st, save) {
  const track = args[0];
  if (!track || !SHIFTS[track]) return picker(st);
  return runner(track, MODES[args[1]] ? args[1] : 'standard', st, save);
}

function picker(st) {
  return h('div', null, h('h1', null, 'Day-in-the-life shift simulator'),
    h('p', { class: 'sub' }, 'Work a realistic queue in look-alike tools: a ticket board (Jira/ServiceNow style), a SIEM, mail triage, an IAM console, a scanner and a GRC register. Priority order and the SLA clock matter, just like a real shift.'),
    h('div', { class: 'grid g2' }, TRACK_KEYS.map((k) => {
      const s = SHIFTS[k]; const r = st.shifts[k];
      return h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, s.title), h('p', { class: 'sub' }, s.brief),
        h('div', null, h('span', { class: 'pill' }, s.items.length + ' tickets'), h('span', { class: 'pill' }, s.tool), r ? h('span', { class: 'pill ok' }, 'best ' + r.best + '%') : null),
        h('div', { class: 'row', style: 'margin-top:8px' }, Object.entries(MODES).map(([m, d]) => h('a', { class: m === 'standard' ? 'btn' : 'btn ghost', href: `#/shift/${k}/${m}`, title: d.blurb }, d.label))));
    })));
}

function runner(track, mode, st, save) {
  const cfg = MODES[mode]; const def = SHIFTS[track];
  const items = def.items.map((it, i) => { const arr = i < 2 ? 0 : (i - 1) * 20; return { ...it, arr, due: arr + it.sla }; });
  const S = { clock: 0, cur: null, status: {}, res: {} };
  items.forEach((it) => { S.status[it.id] = 'todo'; });
  const root = h('div');

  const visible = () => items.filter((it) => it.arr <= S.clock);
  const open = () => items.filter((it) => S.status[it.id] !== 'done');

  const board = () => {
    const col = (name, key) => h('div', null, h('h4', null, name), visible().filter((it) => S.status[it.id] === key).map((it) =>
      h('div', { class: `tk sev-${it.pri} ${S.cur === it.id ? 'on' : ''}`, tabindex: 0, role: 'button', onClick: () => pick(it.id), onKeydown: (e) => e.key === 'Enter' && pick(it.id) },
        h('b', null, it.id), ' ', it.title, h('div', { class: 'sub' }, `${PRI[it.pri]} - due ${fmt(it.due)}`, S.res[it.id] && S.res[it.id].breach ? ' - SLA missed' : ''))));
    return h('div', { class: 'tool' }, h('div', { class: 'tb' }, h('span', null, 'Ticket board'), h('span', { class: 'mono' }, `Clock ${fmt(S.clock)}`)),
      h('div', { class: 'bd' }, h('div', { class: 'kan' }, col('To do', 'todo'), col('In progress', 'prog'), col('Done', 'done'))));
  };

  const pick = (id) => { if (S.status[id] === 'done') return; S.status[id] = 'prog'; items.forEach((i) => { if (i.id !== id && S.status[i.id] === 'prog') S.status[i.id] = 'todo'; }); S.cur = id; draw(); };

  const draw = () => {
    if (!open().length) return summary();
    const left = h('div', null, h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, def.title), h('p', { class: 'sub' }, def.brief), h('span', { class: 'pill acc' }, MODES[mode].label + ' mode'), h('span', { class: 'pill' }, def.tool)), h('div', { style: 'height:10px' }), board());
    const cur = items.find((i) => i.id === S.cur);
    const right = cur ? workbench(cur) : h('div', { class: 'card' }, h('p', null, 'Select a ticket from the board. Higher priority tickets have shorter SLAs.'),
      visible().filter((i) => S.status[i.id] !== 'done').length ? null : h('p', { class: 'sub' }, 'No tickets are waiting right now.'));
    root.replaceChildren(h('div', { class: 'grid', style: 'grid-template-columns:minmax(260px,1fr) minmax(320px,1.6fr);align-items:start' }, left, right));
  };

  const workbench = (it) => {
    const A = {}; // answers
    const form = h('div');
    const note = h('textarea', { placeholder: 'Resolution note: what you found, evidence, and what you did or recommend.', style: 'min-height:90px', 'aria-label': 'Resolution note' });
    const tool = TOOLS[it.type](it, A);
    const fb = h('div');
    const submit = h('button', { onClick: () => {
      const r = score(it, A, note.value);
      if (r.error) { fb.replaceChildren(h('div', { class: 'note warn' }, r.error)); return; }
      S.clock += cfg.unit; r.breach = S.clock > it.due; r.done = S.clock; S.res[it.id] = r; S.status[it.id] = 'done'; S.cur = null;
      const rest = open();
      if (rest.length && !visible().some((x) => S.status[x.id] !== 'done')) S.clock = Math.max(S.clock, Math.min(...rest.map((x) => x.arr)));
      if (cfg.feedback) {
        root.replaceChildren(h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, `${it.id}: ${r.total}/100`),
          h('div', null, r.parts.map(([l, g, mx]) => h('span', { class: 'pill ' + (g === mx ? 'ok' : g ? 'warn' : 'bad') }, `${l} ${g}/${mx}`)), r.breach ? h('span', { class: 'pill bad' }, `SLA missed (due ${fmt(it.due)}, done ${fmt(r.done)})`) : h('span', { class: 'pill ok' }, 'SLA met')),
          h('div', { class: 'note' }, h('b', null, 'Why: '), it.why), h('button', { onClick: draw }, open().length ? 'Next ticket' : 'See shift summary')));
      } else draw();
    } }, 'Submit and resolve');
    form.append(tool, h('label', null, 'Ticket note'), note, h('div', { class: 'row', style: 'margin-top:10px' }, submit), fb);
    return h('div', { class: 'tool' }, h('div', { class: 'tb' }, h('span', null, `${it.id} - ${it.title}`), h('span', { class: 'mono' }, `${PRI[it.pri]} | due ${fmt(it.due)}`)),
      h('div', { class: 'bd' }, h('p', null, it.brief), form));
  };

  const summary = () => {
    const rs = items.map((i) => S.res[i.id]);
    const avg = Math.round(rs.reduce((s, r) => s + r.total, 0) / rs.length);
    const sla = pct(rs.filter((r) => !r.breach).length, rs.length);
    const final = Math.round(avg * 0.85 + sla * 0.15);
    const rec = st.shifts[track] || { best: 0, runs: [] };
    rec.runs.push({ score: final, mode, date: new Date().toISOString().slice(0, 10) }); rec.best = Math.max(rec.best || 0, final); st.shifts[track] = rec; save();
    const grade = final >= 85 ? 'Ready for the real queue.' : final >= 65 ? 'Solid. Review the misses and run it again in a harder mode.' : 'Good start. Read the reasoning on each ticket and retry.';
    root.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'big' }, final + '%'), h('p', { class: 'sub' }, `Accuracy ${avg}% (85% weight) + SLA compliance ${sla}% (15% weight). ${grade}`),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: `#/shift/${track}/${mode}`, onClick: () => setTimeout(() => window.dispatchEvent(new Event('hashchange')), 0) }, 'Run again'), h('a', { class: 'btn ghost', href: '#/shift' }, 'Other shifts'), h('a', { class: 'btn ghost', href: '#/interview' }, 'Practise interview answers'))),
      h('h2', null, 'Ticket review'),
      items.map((it) => { const r = S.res[it.id]; return h('div', { class: 'card', style: 'margin:8px 0' }, h('b', null, `${it.id} ${it.title}`), h('span', { class: 'pill ' + (r.total >= 80 ? 'ok' : r.total >= 50 ? 'warn' : 'bad'), style: 'margin-left:8px' }, r.total + '/100'), r.breach ? h('span', { class: 'pill bad' }, 'SLA missed') : null,
        h('div', null, r.parts.map(([l, g, mx]) => h('span', { class: 'pill' }, `${l} ${g}/${mx}`))), h('div', { class: 'note' }, it.why)); }));
  };

  draw();
  return h('div', null, h('p', null, h('a', { href: '#/shift' }, '< All shifts')), root);
}

// ---------- scoring ----------
function noteScore(txt) { const n = txt.trim().length; return n >= 40 ? 20 : n >= 15 ? 10 : 0; }
function score(it, A, noteTxt) {
  const parts = [];
  if (it.type === 'siem') {
    if (A.disp == null) return { error: 'Choose a disposition for this alert.' };
    const ok = it.accept.some((a) => (A.q || '').toLowerCase().includes(a.toLowerCase()));
    parts.push(['Investigation', ok ? 30 : 0, 30], ['Disposition', A.disp === it.ans ? 50 : 0, 50]);
  } else if (it.type === 'phish') {
    if (!A.verdict) return { error: 'Choose a verdict.' };
    const real = it.flags.filter((f) => f[1]).length; let good = 0, bad = 0;
    it.flags.forEach((f, i) => { if (A.flags && A.flags.has(i)) f[1] ? good++ : bad++; });
    parts.push(['Indicators', Math.round(clamp((good - bad) / real, 0, 1) * 40), 40], ['Verdict', A.verdict === it.verdict ? 40 : 0, 40]);
  } else if (it.type === 'vuln') {
    if (!A.sel || A.sel.size !== it.pick) return { error: `Select exactly ${it.pick} findings.` };
    const hit = it.correct.filter((c) => A.sel.has(c)).length; parts.push(['Prioritization', Math.round((hit / it.correct.length) * 80), 80]);
  } else {
    if (A.opt == null) return { error: 'Choose an action.' };
    parts.push(['Decision', A.opt === it.ans ? 80 : 0, 80]);
  }
  const ns = noteScore(noteTxt); parts.push(['Documentation', ns, 20]);
  return { parts, total: parts.reduce((s, p) => s + p[1], 0) };
}

// ---------- look-alike tools ----------
const radios = (name, opts, A, key) => h('div', null, opts.map((o, i) => h('label', { class: 'chk', style: 'color:var(--text);font-size:14px' }, h('input', { type: 'radio', name, onChange: () => { A[key] = i; } }), o)));
const kv = (o) => h('table', null, Object.entries(o).map(([k, v]) => h('tr', null, h('th', { style: 'width:150px' }, k), h('td', null, Array.isArray(v) ? v.join(', ') : String(v)))));

function siemMatch(row, query) {
  const toks = query.trim().split(/\s+/).filter(Boolean);
  return toks.every((t) => {
    const m = t.match(/^(\w+):(.+)$/);
    if (m) return String(row[m[1]] ?? '').toLowerCase().includes(m[2].toLowerCase());
    return Object.values(row).join(' ').toLowerCase().includes(t.toLowerCase());
  });
}

const TOOLS = {
  siem(it, A) {
    const q = h('input', { placeholder: 'Search, e.g.  user:jlee event:auth_fail   or free text', 'aria-label': 'SIEM search' });
    const body = h('tbody'); const count = h('span', { class: 'mono' });
    const draw = () => {
      const rows = it.logs.filter((r) => siemMatch(r, q.value));
      count.textContent = `${rows.length} of ${it.logs.length} events`;
      body.replaceChildren(...rows.map((r) => h('tr', { class: q.value.trim() ? 'hit' : '' }, ['t', 'host', 'user', 'src', 'dst', 'event', 'msg'].map((k) => h('td', { class: 'mono' }, r[k])))));
    };
    q.addEventListener('input', draw); draw();
    const ans = h('input', { placeholder: 'Your answer', 'aria-label': 'Investigation answer', onInput: (e) => { A.q = e.target.value; } });
    return h('div', null, h('div', { class: 'tool' }, h('div', { class: 'tb' }, h('span', null, 'SIEM - Search'), count),
      h('div', { class: 'bd', style: 'overflow:auto' }, q, h('table', { style: 'margin-top:8px' }, h('thead', null, h('tr', null, ['time', 'host', 'user', 'src', 'dst', 'event', 'message'].map((x) => h('th', null, x)))), body))),
      h('label', null, it.q), ans, h('label', null, 'Disposition'), radios('disp' + it.id, it.disp, A, 'disp'));
  },
  phish(it, A) {
    const e = it.email; A.flags = new Set();
    const linkBox = h('div');
    const links = e.links.map((l) => h('div', null, h('a', { href: '#', onClick: (ev) => { ev.preventDefault(); linkBox.replaceChildren(h('div', { class: 'note warn mono' }, 'Hover target: ' + l.href)); } }, l.text), ' ', h('span', { class: 'sub' }, '(click to inspect target; link is not opened)')));
    return h('div', null, h('div', { class: 'tool' }, h('div', { class: 'tb' }, 'Mail - Reported message (safe view)'),
      h('div', { class: 'bd' }, kv({ From: e.from, 'Reply-To': e.replyTo, To: e.to, Subject: e.subject, 'Auth results': `SPF=${e.auth.spf}  DKIM=${e.auth.dkim}  DMARC=${e.auth.dmarc}`, Attachment: e.attach }),
        h('pre', { class: 'mono', style: 'white-space:pre-wrap' }, e.body), links, linkBox)),
      h('label', null, 'Select the indicators you can justify'), it.flags.map((f, i) => h('label', { class: 'chk', style: 'color:var(--text);font-size:14px' }, h('input', { type: 'checkbox', onChange: (ev) => { ev.target.checked ? A.flags.add(i) : A.flags.delete(i); } }), f[0])),
      h('label', null, 'Verdict'), h('div', null, ['phish', 'safe'].map((v) => h('label', { class: 'chk', style: 'color:var(--text);font-size:14px' }, h('input', { type: 'radio', name: 'v' + it.id, onChange: () => { A.verdict = v; } }), v === 'phish' ? 'Malicious / phishing - block and purge' : 'Legitimate - release'))));
  },
  iam(it, A) {
    return h('div', null, h('div', { class: 'tool' }, h('div', { class: 'tb' }, 'IAM console - Request / identity review'), h('div', { class: 'bd' }, kv({ Subject: it.req.who, 'Dept / status': it.req.dept, Title: it.req.title, 'Request / finding': it.req.ask, System: it.req.system, Justification: it.req.justification, Approval: it.req.approver, 'Current access': it.req.existing }))),
      h('label', null, 'Decision'), radios('o' + it.id, it.options, A, 'opt'));
  },
  grc(it, A) {
    return h('div', null, h('div', { class: 'tool' }, h('div', { class: 'tb' }, `GRC register - Control ${it.control}`), h('div', { class: 'bd' }, kv({ Requirement: it.requirement, 'Evidence submitted': it.evidence }))),
      h('label', null, 'Your decision'), radios('o' + it.id, it.options, A, 'opt'));
  },
  vuln(it, A) {
    A.sel = new Set();
    return h('div', null, h('div', { class: 'tool' }, h('div', { class: 'tb' }, `Scanner console - Findings (select ${it.pick})`),
      h('div', { class: 'bd', style: 'overflow:auto' }, h('table', null, h('thead', null, h('tr', null, ['', 'Finding', 'CVSS', 'Asset', 'Exposure', 'Asset value', 'Known exploited'].map((x) => h('th', null, x)))),
        h('tbody', null, it.findings.map((f) => h('tr', null, h('td', null, h('input', { type: 'checkbox', style: 'width:auto', 'aria-label': 'Select ' + f.name, onChange: (e) => { e.target.checked ? A.sel.add(f.id) : A.sel.delete(f.id); } })),
          h('td', null, f.name), h('td', { class: 'mono' }, f.cvss), h('td', null, f.asset), h('td', null, f.exposure), h('td', null, f.crit), h('td', null, f.kev ? 'Yes (KEV)' : 'No'))))))));
  },
  choice(it, A) { return h('div', null, h('label', null, 'Your action'), radios('o' + it.id, it.options, A, 'opt')); },
};
