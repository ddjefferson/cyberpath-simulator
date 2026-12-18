import { h, TRACKS, TRACK_KEYS, pct } from '../lib.js';
import { ROADMAP, PROJECTS, INTERVIEW, KEYWORDS, TITLES, BOARDS } from '../data/content.js';
import { MARKET } from '../data/market.js';

const needTrack = (st) => h('div', { class: 'card' }, h('p', null, 'Pick a target role first.'), h('div', { class: 'row' }, TRACK_KEYS.map((k) =>
  h('a', { class: 'btn ghost', href: '#/roadmap', onClick: () => { st.track = k; } }, TRACKS[k].name))));

function trackSwitch(st, save, rerender) {
  return h('div', { class: 'row', style: 'margin:8px 0' }, TRACK_KEYS.map((k) => h('button', { class: st.track === k ? '' : 'ghost', onClick: () => { st.track = k; save(); rerender(); } }, TRACKS[k].name)));
}

// Wrap a view so track switching re-renders in place.
function tracked(build) {
  return (args, st, save) => {
    const box = h('div');
    const rerender = () => box.replaceChildren(build(st, save, rerender));
    if (!st.track) { box.append(h('h1', null, 'Choose a track'), needTrack(st)); box.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { save(); })); return box; }
    rerender(); return box;
  };
}

export const roadmap = tracked((st, save, re) => {
  const t = st.track; const plan = ROADMAP[t];
  const total = plan.reduce((s, w) => s + w[2].length, 0);
  const done = plan.reduce((s, w, i) => s + w[2].filter((_, j) => st.roadmap[`${t}:${i}:${j}`]).length, 0);
  return h('div', null, h('h1', null, `12-week roadmap: ${TRACKS[t].name}`), trackSwitch(st, save, re),
    h('p', { class: 'sub' }, `${done} of ${total} tasks done (${pct(done, total)}%). Check items off as you finish them; progress is saved in this browser.`),
    h('div', { class: 'bar' }, h('i', { style: `width:${pct(done, total)}%` })),
    plan.map((w, i) => h('div', { class: 'card', style: 'margin:10px 0' }, h('h3', { style: 'margin-top:0' }, `${w[0]}: ${w[1]}`),
      w[2].map((task, j) => { const key = `${t}:${i}:${j}`;
        return h('label', { class: 'chk', style: 'color:var(--text);font-size:14px' }, h('input', { type: 'checkbox', checked: !!st.roadmap[key], onChange: (e) => { if (e.target.checked) st.roadmap[key] = 1; else delete st.roadmap[key]; save(); re(); } }), task); }))),
    h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/certs' }, 'Cert practice'), h('a', { class: 'btn ghost', href: `#/shift/${t}` }, 'Run a shift')));
});

export const portfolio = tracked((st, save, re) => {
  const t = st.track; const list = PROJECTS[t];
  return h('div', null, h('h1', null, `Portfolio projects: ${TRACKS[t].name}`), trackSwitch(st, save, re),
    h('p', { class: 'sub' }, 'Entry-level hiring managers rarely see experience; they see evidence. Each project below produces something you can link on a resume or LinkedIn. Use only public or self-generated data, and never post anything from an employer or a real incident.'),
    list.map((p, i) => { const key = `${t}:${i}`;
      return h('div', { class: 'card', style: 'margin:10px 0' }, h('label', { class: 'chk', style: 'color:var(--text)' }, h('input', { type: 'checkbox', checked: !!st.portfolio[key], onChange: (e) => { if (e.target.checked) st.portfolio[key] = 1; else delete st.portfolio[key]; save(); } }), h('b', null, p[0])), h('p', { class: 'sub', style: 'margin:4px 0 0 26px' }, p[1])); }),
    h('div', { class: 'note' }, 'Publish each project in a public GitHub repo with a README: goal, method, screenshots, findings, and what you would do next.'));
});

export const interview = tracked((st, save, re) => {
  const t = st.track;
  const sets = [['C', 'Common questions', INTERVIEW.common], [t, TRACKS[t].name + ' questions', INTERVIEW[t]]];
  const star = { s: '', t: '', a: '', r: '' };
  const labels = { 0: 'Not yet', 1: 'Shaky', 2: 'Confident' };
  return h('div', null, h('h1', null, 'Interview prep'), trackSwitch(st, save, re),
    h('p', { class: 'sub' }, 'Say each answer out loud, then rate yourself. Hints show what a strong answer covers; they are not scripts.'),
    sets.map(([pre, title, qs]) => h('div', null, h('h2', null, title), qs.map((q, i) => { const key = `${pre}:${i}`; const cur = st.interview[key] ?? 0;
      const hint = h('div', { class: 'note', hidden: true }, q[1]);
      return h('div', { class: 'card', style: 'margin:8px 0' }, h('b', null, q[0]), h('div', { class: 'row', style: 'margin-top:6px' },
        h('button', { class: 'ghost', onClick: () => { hint.hidden = !hint.hidden; } }, 'Hint'),
        [0, 1, 2].map((v) => h('button', { class: cur === v ? '' : 'ghost', 'aria-pressed': cur === v, onClick: () => { st.interview[key] = v; save(); re(); } }, labels[v]))), hint); })),
    ),
    h('h2', null, 'STAR story builder'), h('p', { class: 'sub' }, 'Draft one story you can bend to several questions. Nothing here is stored or sent anywhere.'),
    [['s', 'Situation (one sentence of context)'], ['t', 'Task (what you were responsible for)'], ['a', 'Action (what YOU did, step by step)'], ['r', 'Result (outcome, with a number or concrete change if you have one)']].map(([k, l]) =>
      h('div', null, h('label', null, l), h('textarea', { 'aria-label': l, onInput: (e) => { star[k] = e.target.value; } }))),
    h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { onClick: (e) => { const out = e.target.parentElement.nextSibling; out.textContent = `Situation: ${star.s}\nTask: ${star.t}\nAction: ${star.a}\nResult: ${star.r}`; } }, 'Preview story')),
    h('pre', { class: 'mono', style: 'white-space:pre-wrap' }));
});

// ---------- Resume / JD matcher ----------
const CAT = { cert: 'Certifications', tool: 'Tools', framework: 'Frameworks', skill: 'Skills', soft: 'Soft skills' };
const compiled = KEYWORDS.map(([label, src, cat]) => [label, new RegExp(src, 'i'), cat]);
const found = (txt) => new Set(compiled.filter(([, re]) => re.test(txt)).map(([l]) => l));

export const resume = tracked((st, save, re) => {
  const t = st.track; const mk = MARKET[t];
  const jd = h('textarea', { placeholder: 'Paste a job description here', 'aria-label': 'Job description', style: 'min-height:140px' });
  const rs = h('textarea', { placeholder: 'Paste your resume text here (optional; self-reported skills below also count)', 'aria-label': 'Resume text', style: 'min-height:140px' });
  const out = h('div');
  const mine = st.profile.skills;
  const run = () => {
    const jdSet = found(jd.value); const have = found(rs.value);
    if (!jd.value.trim()) { out.replaceChildren(h('div', { class: 'note warn' }, 'Paste a job description first.')); return; }
    Object.keys(mine).forEach((k) => mine[k] && have.add(k));
    const hit = [...jdSet].filter((l) => have.has(l)); const miss = [...jdSet].filter((l) => !have.has(l));
    const grp = (list) => Object.entries(CAT).map(([c, name]) => { const xs = list.filter((l) => compiled.find((k) => k[0] === l)[2] === c); return xs.length ? h('div', null, h('b', null, name + ': '), xs.map((x) => h('span', { class: 'pill' }, x))) : null; });
    const score = pct(hit.length, jdSet.size);
    out.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'big' }, jdSet.size ? score + '%' : 'n/a'),
      h('p', { class: 'sub' }, jdSet.size ? `You cover ${hit.length} of ${jdSet.size} keywords this posting uses. Applicant tracking systems and recruiters scan for these terms, but only claim what is true.` : 'No known keywords found. Check that you pasted the full description.'),
      hit.length ? h('div', null, h('h3', null, 'Covered'), grp(hit)) : null,
      miss.length ? h('div', null, h('h3', null, 'Gaps'), grp(miss), h('p', { class: 'sub' }, 'For each gap, either add honest evidence (a lab, project or coursework) or plan to learn it. Do not add keywords you cannot discuss in an interview.')) : null));
    save();
  };
  const cats = Object.entries(CAT).map(([c, name]) => { const keys = KEYWORDS.filter((k) => k[2] === c);
    return h('details', null, h('summary', null, name), h('div', { class: 'grid g2' }, keys.map(([l]) => h('label', { class: 'chk', style: 'color:var(--text);font-size:14px' }, h('input', { type: 'checkbox', checked: !!mine[l], onChange: (e) => { mine[l] = e.target.checked; save(); } }), l)))); });
  const top = mk ? [...mk.certs.slice(0, 3), ...mk.tools.slice(0, 5), ...mk.frameworks.slice(0, 2)].map((x) => x[0]) : [];
  return h('div', null, h('h1', null, 'Resume and job-description matcher'), trackSwitch(st, save, re),
    h('p', { class: 'sub' }, 'Runs entirely in your browser. Nothing you paste leaves this page.'),
    top.length ? h('div', { class: 'note' }, h('b', null, `Most requested for ${TRACKS[t].name}: `), top.join(', ')) : null,
    h('h3', null, 'Skills you can honestly claim'), cats,
    h('div', { class: 'grid g2', style: 'margin-top:10px' }, h('div', null, h('label', null, 'Job description'), jd), h('div', null, h('label', null, 'Resume (optional)'), rs)),
    h('div', { class: 'row', style: 'margin:10px 0' }, h('button', { onClick: run }, 'Compare')), out);
});

// ---------- Jobs ----------
export const jobs = tracked((st, save, re) => {
  const t = st.track; const loc = h('input', { value: st.profile.loc || 'Dallas, TX', 'aria-label': 'Location', onInput: (e) => { st.profile.loc = e.target.value; save(); } });
  const links = h('div');
  const drawLinks = () => links.replaceChildren(...TITLES[t].map((ti) => h('div', { class: 'card', style: 'margin:8px 0' }, h('b', null, ti), h('div', { class: 'row', style: 'margin-top:6px' },
    BOARDS.map(([n, fn]) => h('a', { class: 'btn ghost', href: fn(ti, loc.value), target: '_blank', rel: 'noopener noreferrer' }, n))))));
  loc.addEventListener('input', drawLinks); drawLinks();
  const co = h('input', { placeholder: 'Company', 'aria-label': 'Company' }); const ti = h('input', { placeholder: 'Title', 'aria-label': 'Title' });
  const STAT = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
  const add = () => { if (!co.value.trim() || !ti.value.trim()) return; st.apps.push({ co: co.value.trim(), ti: ti.value.trim(), s: 0, d: new Date().toISOString().slice(0, 10) }); save(); re(); };
  return h('div', null, h('h1', null, 'Find roles and track applications'), trackSwitch(st, save, re),
    h('p', { class: 'sub' }, 'These titles all appeared in the postings we analysed. Links open a search on each board in a new tab.'),
    h('label', null, 'Location'), loc, links,
    h('h2', null, 'Application tracker'),
    h('div', { class: 'row' }, co, ti, h('button', { onClick: add }, 'Add')),
    st.apps.length ? h('table', null, h('thead', null, h('tr', null, ['Company', 'Title', 'Added', 'Status', ''].map((x) => h('th', null, x)))),
      h('tbody', null, st.apps.map((a, i) => h('tr', null, h('td', null, a.co), h('td', null, a.ti), h('td', { class: 'mono' }, a.d),
        h('td', null, h('select', { 'aria-label': 'Status', onChange: (e) => { a.s = +e.target.value; save(); } }, STAT.map((s, k) => h('option', { value: k, selected: a.s === k }, s)))),
        h('td', null, h('button', { class: 'ghost', onClick: () => { st.apps.splice(i, 1); save(); re(); } }, 'Remove')))))) : h('p', { class: 'sub' }, 'No applications yet.'),
    h('div', { class: 'note' }, 'Tip: roughly a quarter of the postings we analysed named rotating or overnight shifts and some mention clearance. Read those lines before you apply.'));
});
