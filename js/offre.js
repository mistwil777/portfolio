// Offre 2 · Trois panneaux : celui que l'on survole (ou touche) s'élargit et pivote légèrement en 3D,
// les deux autres se resserrent en s'inclinant vers lui. Chaque panneau a son nuage de particules.
import { run } from './fx.js?v=18';
import { OFFRE, INTRO, legendHTML, cardHTML, morphView } from './offre-fx.js';

const $ = id => document.getElementById(id), C = ['#6b5cf6', '#2f8cff', '#12a37a'];
const box = $('of-panels'), nav = document.querySelector('nav'), prev = document.querySelector('.prev');
$('of-lead').textContent = INTRO;
box.innerHTML = OFFRE.map((o, i) => `<article class="pnl" style="--c:${C[i]}"><canvas aria-hidden="true"></canvas>
  <button type="button" class="tab" aria-expanded="false" aria-controls="pc-${i}">${o.t}<small>${o.q}</small></button>
  <div class="card" id="pc-${i}"><div class="leg" aria-hidden="true">${legendHTML(o)}</div>${cardHTML(o, i)}</div></article>`).join('');
const pnls = [...box.children], fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const views = pnls.map((p, i) => morphView(p.querySelector('canvas'), { start: i + 1, bg: '#ffffff', n: 2000, boxW: 5.6, boxH: 3.5 }));
let open = -1, mx = .5;
const setOpen = i => {
  if (i === open) return; open = i;
  pnls.forEach((p, k) => { p.classList.toggle('on', k === i); p.querySelector('.tab').setAttribute('aria-expanded', k === i); p.querySelector('.card').inert = k !== i; });
  views[i].scatter(1.6);
  tilt();
};
const tilt = () => {
  if (!fine || innerWidth <= 820) return;
  pnls.forEach((p, k) => {
    p.style.transform = k === open ? `rotateY(${((mx - .5) * -7).toFixed(2)}deg)` : `rotateY(${k < open ? 11 : -11}deg) scale(.97)`;
    p.style.transformOrigin = k < open ? '100% 50%' : k > open ? '0% 50%' : '50% 50%';
  });
};
pnls.forEach((p, i) => {
  if (fine) p.addEventListener('pointerenter', () => setOpen(i));
  p.addEventListener('click', () => setOpen(i));
  p.querySelector('.tab').addEventListener('focus', () => setOpen(i));
  p.addEventListener('pointermove', e => { if (i !== open) return; const r = p.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; views[i].pointer(mx * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); tilt(); });
});
// la forme occupe toute la hauteur laissée libre au-dessus du texte
const measure = () => pnls.forEach(p => { const c = p.querySelector('.card'); p.style.setProperty('--ch', c.offsetHeight + 44 + 'px'); p.style.setProperty('--mh', (innerWidth <= 820 ? 104 : 78) + 230 + 16 + c.offsetHeight + 24 + 'px'); });
const ro = new ResizeObserver(measure); pnls.forEach(p => ro.observe(p.querySelector('.card'))); document.fonts.ready.then(measure);
setOpen(0);
run(views.map(v => v.S), t => {
  views.forEach(v => v.tick(t));
});
