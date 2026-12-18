import { h, barRow, download, importJSON, reset, TRACKS, TRACK_KEYS, pct, clamp } from '../lib.js';
import { MARKET } from '../data/market.js';
import { ROADMAP, PROJECTS, INTERVIEW } from '../data/content.js';
import { QUESTIONS } from '../data/questions.js';

// Readiness = weighted blend of what the postings reward. Weights are visible so users can see why.
export function readiness(st) {
  const t = st.track;
  const sec = st.quiz.secplus;
  const certPart = sec ? clamp(sec.best || 0, 0, 100) : 0;
  const sh = t && st.shifts[t] ? st.shifts[t].best || 0 : 0;
  const rm = t ? ROADMAP[t].flatMap((w, i) => w[2].map((_, j) => `${t}:${i}:${j}`)) : [];
  const rmDone = rm.filter((k) => st.roadmap[k]).length;
  const pf = t ? PROJECTS[t].filter((_, i) => st.portfolio[`${t}:${i}`]).length : 0;
  const iv = Object.keys(st.interview).filter((k) => st.interview[k] >= 2).length;
  const ivTotal = t ? INTERVIEW.common.length + INTERVIEW[t].length : 1;
  const parts = [
    ['Security+ practice (best score)', certPart, 30], ['Shift simulator (best score)', sh, 25], ['Roadmap completion', pct(rmDone, rm.length), 20],
    ['Portfolio projects', pct(pf, 4), 15], ['Interview prep (confident answers)', pct(iv, ivTotal), 10],
  ];
  const score = Math.round(parts.reduce((s, [, v, w]) => s + (v * w) / 100, 0));
  return { score, parts };
}

export function home(_, st, save) {
  const r = readiness(st);
  const top = MARKET.all;
  return h('div', null,
    h('h1', null, 'From zero to hired in entry-level cyber'),
    h('p', { class: 'sub' }, `Built from ${MARKET.total} real postings. The skills, tools and certs here are the ones employers actually asked for.`),
    h('h2', null, '1. Pick your target role'),
    h('div', { class: 'grid g4' }, TRACK_KEYS.map((k) => {
      const m = MARKET[k];
      const pick = () => { st.track = k; save(); location.hash = '#/roadmap'; };
      return h('div', { class: 'card click', tabindex: 0, role: 'button', onClick: pick, onKeydown: (e) => e.key === 'Enter' && pick(), 'aria-pressed': st.track === k },
        h('h3', { style: 'margin-top:0' }, TRACKS[k].name, st.track === k ? h('span', { class: 'pill ok', style: 'margin-left:8px' }, 'selected') : null),
        h('p', { class: 'sub' }, TRACKS[k].blurb),
        m ? h('div', null,
          h('span', { class: 'pill' }, `${m.n} postings`),
          m.certs[0] ? h('span', { class: 'pill acc' }, `Top cert: ${m.certs[0][0]}`) : null,
          m.tools[0] ? h('span', { class: 'pill' }, `Top tool: ${m.tools[0][0]}`) : null) : null);
    })),
    h('h2', null, '2. Your readiness'),
    st.track ? h('div', { class: 'grid g2' },
      h('div', { class: 'card' }, h('div', { class: 'big' }, r.score + '%'), h('div', { class: 'sub' }, 'Readiness for ' + TRACKS[st.track].name),
        h('div', { class: 'bar ok', style: 'margin:10px 0' }, h('i', { style: `width:${r.score}%` })),
        h('p', { class: 'sub' }, 'A guide, not a guarantee. Employers hire on evidence: certs, hands-on proof and clear communication.')),
      h('div', { class: 'card' }, r.parts.map(([l, v, w]) => barRow(`${l} (${w}%)`, v, 100, '%', 'ok'))))
      : h('div', { class: 'note' }, 'Choose a role above to start tracking readiness.'),
    h('h2', null, '3. What the postings say, in one glance'),
    h('div', { class: 'grid g3' },
      h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Certs named'), top.certs.slice(0, 5).map(([n, c]) => barRow(n, c, MARKET.total))),
      h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Tools named'), top.tools.slice(0, 5).map(([n, c]) => barRow(n, c, MARKET.total))),
      h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Skills & duties'), top.skills.slice(0, 5).map(([n, c]) => barRow(n, c, MARKET.total)))),
    h('p', null, h('a', { href: '#/market' }, 'See the full market breakdown by role'), '  |  ', h('a', { href: '#/shift/' + (st.track || 'SOC') }, 'Start a shift'), '  |  ', h('a', { href: '#/certs' }, 'Practise for Security+')));
}

export function market(args, st) {
  const sel = args[0] || st.track || 'all';
  const keys = ['all', ...TRACK_KEYS];
  const m = MARKET[sel] || MARKET.all;
  const n = m.n;
  const sect = (title, rows) => h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, title), rows.length ? rows.map(([k, c]) => barRow(k, c, n, ` (${pct(c, n)}%)`)) : h('p', { class: 'sub' }, 'Not enough data.'));
  return h('div', null,
    h('h1', null, 'Market insights'),
    h('p', { class: 'sub' }, `Counted from ${MARKET.total} unique postings. Convenience sample from public job boards, company career pages and government sites, so read the percentages as "how common in this sample", not as a market survey.`),
    h('div', { class: 'row' }, keys.map((k) => h('a', { class: 'btn ' + (k === sel ? '' : 'ghost'), href: '#/market/' + k }, k === 'all' ? 'All roles' : TRACKS[k].name))),
    h('div', { class: 'grid g4', style: 'margin:14px 0' },
      h('div', { class: 'card' }, h('div', { class: 'big' }, n), h('div', { class: 'sub' }, 'postings in this view')),
      h('div', { class: 'card' }, h('div', { class: 'big' }, m.yrs_median ?? '-'), h('div', { class: 'sub' }, 'median years asked (where stated)')),
      h('div', { class: 'card' }, h('div', { class: 'big' }, pct(m.certNamed, n) + '%'), h('div', { class: 'sub' }, `name a cert; ${m.certRequired} require one`)),
      h('div', { class: 'card' }, h('div', { class: 'big' }, `${m.remote}/${m.hybrid}/${m.onsite}`), h('div', { class: 'sub' }, 'remote / hybrid / onsite (stated)'))),
    h('div', { class: 'grid g2' },
      sect('Certifications (required or preferred)', m.certs), sect('Certifications REQUIRED', m.certsReq),
      sect('Tools and platforms', m.tools), sect('Frameworks', m.frameworks),
      sect('Skills and duties', m.skills), sect('Soft skills', m.soft)),
    h('div', { class: 'note warn' }, 'Honest takeaways: entry-level postings often ask 1-3 years. Evidence from labs, simulations, internships and help-desk experience closes that gap. Security+ is by far the most common cert. A+ is rarely named in cyber postings but is useful if you are coming from zero IT experience.'),
    h('p', { class: 'sub' }, 'Full data: data/jds.jsonl and docs/ANALYSIS.md in the repository.'));
}

export function progress(_, st, save) {
  const file = h('input', { type: 'file', accept: 'application/json', 'aria-label': 'Import progress file' });
  const msg = h('div');
  file.addEventListener('change', async () => {
    try { importJSON(await file.files[0].text()); msg.replaceChildren(h('div', { class: 'note ok' }, 'Imported. Reloading...')); setTimeout(() => location.reload(), 600); }
    catch (e) { msg.replaceChildren(h('div', { class: 'note bad' }, 'Could not import: ' + e.message)); }
  });
  const quizRows = Object.entries(st.quiz).map(([k, v]) => h('tr', null, h('td', null, k), h('td', null, v.answered || 0), h('td', null, pct(v.correct || 0, v.answered || 0) + '%'), h('td', null, (v.best ?? '-') + '%')));
  const shiftRows = Object.entries(st.shifts).map(([k, v]) => h('tr', null, h('td', null, TRACKS[k]?.name || k), h('td', null, (v.runs || []).length), h('td', null, (v.best ?? '-') + '%')));
  return h('div', null, h('h1', null, 'Your progress'),
    h('p', { class: 'sub' }, 'Saved only in this browser. Export a backup before clearing browser data or switching devices.'),
    h('div', { class: 'grid g2' },
      h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Quizzes'), quizRows.length ? h('table', null, h('tr', null, h('th', null, 'Cert'), h('th', null, 'Answered'), h('th', null, 'Accuracy'), h('th', null, 'Best set')), quizRows) : h('p', { class: 'sub' }, 'No quizzes yet.')),
      h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, 'Shifts'), shiftRows.length ? h('table', null, h('tr', null, h('th', null, 'Role'), h('th', null, 'Runs'), h('th', null, 'Best')), shiftRows) : h('p', { class: 'sub' }, 'No shifts yet.'))),
    h('div', { class: 'row', style: 'margin-top:14px' },
      h('button', { onClick: () => download('cyberpath-progress.json', JSON.stringify(st, null, 1)) }, 'Export progress'),
      h('label', { style: 'margin:0' }, 'Import: ', file),
      h('button', { class: 'bad', onClick: () => { if (confirm('Erase all progress in this browser?')) { reset(); location.hash = '#/'; location.reload(); } } }, 'Reset everything')),
    msg);
}
