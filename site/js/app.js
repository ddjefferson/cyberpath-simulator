import { h, load, save } from './lib.js';
import { home, market, progress } from './views/home.js';
import { certs } from './views/certs.js';
import { shift } from './views/shift.js';
import { roadmap, resume, interview, portfolio, jobs } from './views/career.js';

const ROUTES = [
  ['', 'Home', home], ['roadmap', 'Roadmap', roadmap], ['certs', 'Cert Prep', certs], ['shift', 'Shift Sim', shift],
  ['resume', 'Resume Match', resume], ['interview', 'Interview', interview], ['portfolio', 'Portfolio', portfolio],
  ['jobs', 'Find Jobs', jobs], ['market', 'Market', market], ['progress', 'Progress', progress],
];
const hidden = { };

function render() {
  const [, name = '', ...rest] = (location.hash || '#/').split('/');
  const route = ROUTES.find((r) => r[0] === name) || ROUTES[0];
  const nav = document.getElementById('nav');
  nav.replaceChildren(...ROUTES.map(([k, label]) => h('a', { href: '#/' + k, class: k === route[0] ? 'on' : '', 'aria-current': k === route[0] ? 'page' : false }, label)));
  const main = document.getElementById('main');
  main.replaceChildren();
  try {
    main.append(route[2](rest.map(decodeURIComponent), load(), save));
  } catch (e) {
    console.error(e);
    main.append(h('div', { class: 'note bad' }, 'Something went wrong rendering this page: ' + e.message));
  }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);
render();
export { hidden };
