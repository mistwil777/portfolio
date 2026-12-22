// Réalisations · version retenue : la disposition en liste, avec la mise en scène de la galerie.
// Le défilement fait avancer d'un projet à l'autre : son nom s'allume dans la liste, son schéma fixe
// et son texte apparaissent en fondu.
import { THREE, stage, run, still, particles, reloadOnResize } from './fx.js?v=18';
import { PROJ, textHTML } from './real-data.js?v=24';
import { fontsReady } from './sticker.js';

await fontsReady();
const $ = id => document.getElementById('rl-' + id);
const rl = document.getElementById('realisations'), pin = rl.querySelector('.pin'), cv = $('c'), lb = $('lb'), list = $('list'), texts = $('texts'), dots = $('dots'), count = $('count');
const nav = document.querySelector('nav'), wt = document.querySelector('.wt'), n = PROJ.length;

list.innerHTML = PROJ.map((p, i) => `<li><button type="button" data-i="${i}"><span class="pn">${p.s}</span><span class="pc">${p.ctx}</span></button></li>`).join('');
texts.innerHTML = PROJ.map((p, i) => `<article class="rt">${textHTML(p, i)}</article>`).join('');
dots.innerHTML = PROJ.map(() => '<i></i>').join('');
const rows = [...list.querySelectorAll('button')], blocks = [...texts.children], dotEls = [...dots.children];

// Un clic sur un nom amène le défilement sur ce projet
const span = () => rl.offsetHeight - innerHeight;
const goTo = i => scrollTo({ top: rl.offsetTop + span() * i / (n - 1) + 1, behavior: still ? 'auto' : 'smooth' });
rows.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
// Petit écran : le détail du projet se déplie à la demande, le schéma s'efface derrière
let openI = -1;
blocks.forEach((b, i) => b.querySelector('.rmore').addEventListener('click', e => {
  openI = openI === i ? -1 : i;
  blocks.forEach((x, k) => { x.classList.toggle('open', k === openI); x.querySelector('.rmore').setAttribute('aria-expanded', k === openI); x.querySelector('.rmore').textContent = k === openI ? 'Réduire' : 'En savoir plus'; });
}));

const S = stage(cv, { fog: 0, grain: 0, ab: 0, vig: .3, bloom: .55, threshold: .8, dpr: 2, env: .4, fov: 30 });
S.resize();
const wide = S.w > 900, D = 10, vh = 2 * D * Math.tan(THREE.MathUtils.degToRad(15)), ppu = S.h / vh;
S.cam.position.set(0, 0, D);

const dust = particles(700, { r0: 8, r1: 22, size: 24, gain: 1, flat: .6 }); dust.position.z = -8; S.scene.add(dust);

// La mise en page dépend de la taille de l'écran : on la recalcule si la fenêtre change nettement
reloadOnResize(wide);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
let P = 0, shown = -1, dim = 1;
run([S], t => {
  // le défilement marque un temps sur chaque projet, puis passe vite au suivant
  const raw = clamp(-rl.getBoundingClientRect().top / span(), 0, 1) * (n - 1), i0 = Math.min(n - 2, Math.floor(raw));
  const target = i0 + sstep(.3, .7, raw - i0);
  P += (target - P) * (still ? 1 : .1); if (Math.abs(target - P) < 1e-4) P = target;
  dim += ((openI < 0 ? 1 : 0) - dim) * .15;
  blocks.forEach((b, i) => { const d = i - P, al = clamp(1 - Math.abs(d) * 2.2, 0, 1); b.style.opacity = al.toFixed(3); b.style.transform = `translateY(${(d * 26).toFixed(1)}px)`; b.classList.toggle('on', al > .5); });
  dust.position.y = P * .6; dust.tick(t);
  const i = Math.round(P);
  if (i !== shown) {
    shown = i; count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    rows.forEach((b, k) => { b.parentElement.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
    if (!wide) list.scrollTo({ left: rows[i].parentElement.offsetLeft - 16, behavior: still ? 'auto' : 'smooth' }); // petit écran : le nom actif reste visible
    if (openI >= 0 && openI !== i) blocks[openI].querySelector('.rmore').click();
  }
});

// Vidéos : ouverture dans une fenêtre, lecture à la demande
const dlg = document.getElementById('vdlg'), vid = dlg.querySelector('video');
document.addEventListener('click', e => { const b = e.target.closest('.vbtn'); if (!b) return; const pr = PROJ.find(x => x.id === b.dataset.video), cs = dlg.querySelector('.vbar span'); if (pr && pr.credit && cs) cs.innerHTML = `Musique : « ${pr.credit[0]} », ${pr.credit[1]}, licence <a href="https://creativecommons.org/licenses/by/${pr.credit[2] || '3.0'}/deed.fr" target="_blank" rel="noopener">CC BY ${pr.credit[2] || '3.0'}</a>`; vid.querySelectorAll('track').forEach(t => t.remove()); const tk = document.createElement('track'); Object.assign(tk, { kind: 'captions', srclang: 'fr', label: 'Français', src: `assets/video/${b.dataset.video}.fr.vtt`, default: true }); vid.append(tk); vid.src = `assets/video/${b.dataset.video}.mp4`; vid.poster = `assets/video/${b.dataset.video}-poster.webp`; dlg.showModal(); vid.play().catch(() => {}); });
dlg.addEventListener('close', () => { vid.pause(); vid.removeAttribute('src'); vid.load(); });
dlg.querySelector('.xbtn').addEventListener('click', () => dlg.close());
