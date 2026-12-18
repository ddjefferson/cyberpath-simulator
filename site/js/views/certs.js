import { h, shuffle, pct, barRow } from '../lib.js';
import { CERTS, QUESTIONS, CERT_KEYS, CORE_KEYS } from '../data/questions.js';
import { MARKET } from '../data/market.js';

const CERT_MARKET = { secplus: 'Security+', aplus: 'A+', netplus: 'Network+', cysa: 'CySA+', secx: 'CASP+/SecurityX' };

export function certs(args, st, save) {
  const key = args[0];
  if (!key || !CERTS[key]) return list(st);
  return quiz(key, args[1] === 'all' ? null : args[1] === undefined ? null : Number(args[1]), st, save);
}

function list(st) {
  const card = (k) => {
      const c = CERTS[k]; const s = st.quiz[k]; const total = QUESTIONS[k].length;
      const mk = CERT_MARKET[k] && MARKET.all.certs.find(([n]) => n === CERT_MARKET[k]);
      return h('div', { class: 'card' },
        h('h3', { style: 'margin-top:0' }, c.name),
        h('p', { class: 'sub' }, c.why),
        h('div', null, h('span', { class: 'pill' }, `${total} questions`), mk ? h('span', { class: 'pill acc' }, `named in ${mk[1]} of ${MARKET.total} postings`) : null,
          s ? h('span', { class: 'pill ok' }, `best set ${s.best}%`) : null),
        h('div', { class: 'row', style: 'margin-top:8px' },
          h('a', { class: 'btn', href: `#/certs/${k}/all` }, 'Practise all domains'),
          c.domains.map((d, i) => h('a', { class: 'btn ghost', href: `#/certs/${k}/${i}` }, d))));
  };
  return h('div', null, h('h1', null, 'Certification prep'),
    h('p', { class: 'sub' }, 'Original practice questions mapped to the published exam domains. Use them to find gaps, then study from official objectives and a full-length course.'),
    h('h2', null, 'Core certs: start here'),
    h('div', { class: 'grid g2' }, CERT_KEYS.filter((k) => CORE_KEYS.includes(k)).map(card)),
    h('h2', null, 'Advanced and specialist'),
    h('div', { class: 'grid g2' }, CERT_KEYS.filter((k) => !CORE_KEYS.includes(k)).map(card)),
    h('div', { class: 'note' }, 'Security+, A+ and Network+ have the deepest banks, but all of them are starter sets that you can grow: add entries to site/js/data/questions.js (see the file header for the format). SecAI+ and SecurityX questions are lighter because the credentials are newer or advanced; check the current official objectives on comptia.org.'));
}

function quiz(key, domain, st, save) {
  const c = CERTS[key];
  let pool = QUESTIONS[key].map((q, i) => ({ ...q, i }));
  if (domain !== null && !Number.isNaN(domain)) pool = pool.filter((q) => q.d === domain);
  const set = shuffle(pool).slice(0, 10).map((q) => {
    const order = shuffle(q.o.map((t, idx) => ({ t, idx })));
    return { ...q, order };
  });
  const wrap = h('div');
  let n = 0, right = 0; const missed = [];

  const show = () => {
    if (n >= set.length) return done();
    const q = set[n]; let answered = false;
    const fb = h('div');
    const buttons = [];
    q.order.forEach((o, i) => {
      buttons.push(h('button', { class: 'opt', onClick: () => {
        if (answered) return; answered = true;
        const ok = o.idx === q.a; if (ok) right++; else missed.push(q);
        buttons.forEach((b, j) => { b.disabled = true; if (q.order[j].idx === q.a) b.classList.add('right'); });
        if (!ok) buttons[i].classList.add('wrong');
        fb.replaceChildren(h('div', { class: 'note ' + (ok ? 'ok' : 'bad') }, h('b', null, ok ? 'Correct. ' : 'Not quite. '), q.w),
          h('button', { onClick: () => { n++; show(); } }, n + 1 >= set.length ? 'Finish' : 'Next question'));
      } }, o.t));
    });
    wrap.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'pill acc' }, `Question ${n + 1} of ${set.length}`), h('span', { class: 'pill' }, c.domains[q.d])),
      h('div', { class: 'card' }, h('h3', { style: 'margin-top:0' }, q.q), buttons, fb));
  };

  const done = () => {
    const score = pct(right, set.length);
    const s = st.quiz[key] || { answered: 0, correct: 0, best: 0 };
    s.answered += set.length; s.correct += right; s.best = Math.max(s.best || 0, score); s.last = score; st.quiz[key] = s; save();
    wrap.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'big' }, `${right}/${set.length} (${score}%)`),
      h('p', { class: 'sub' }, score >= 80 ? 'Strong set. Keep mixing domains and move to timed practice.' : 'Review each miss below and re-take this domain.'),
      missed.length ? h('div', null, h('h3', null, 'Review the misses'), missed.map((q) => h('div', { class: 'note bad' }, h('b', null, q.q), h('br'), 'Answer: ' + q.o[q.a], h('br'), q.w))) : null,
      h('div', { class: 'row' }, h('button', { onClick: () => window.dispatchEvent(new Event('hashchange')) }, 'Another set'), h('a', { class: 'btn ghost', href: '#/certs' }, 'Back to certs'))));
  };

  if (!set.length) return h('div', { class: 'note' }, 'No questions for that domain yet.');
  show();
  return h('div', null, h('h1', null, c.name), h('p', { class: 'sub' }, domain === null || Number.isNaN(domain) ? 'All domains' : c.domains[domain]), wrap);
}
