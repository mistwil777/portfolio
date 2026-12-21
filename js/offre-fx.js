// Offre : contenu commun aux trois propositions, et un nuage de particules qui se recompose
// en une forme qui illustre chaque étape, sur fond clair.
//  · Audit : une carte quadrillée, les usages, coûts et risques repérés, et la feuille de route qui les relie.
//  · Conseil : trois plateaux superposés (données, modèles, évaluation), reliés par des flux.
//  · Sur mesure : un système en boucle qui tourne, avec ses briques et son noyau.
import { THREE, stage, still } from './fx.js?v=18';

export const OFFRE = [
  { id: 'audit', t: 'Audit', q: 'Je ne sais pas par où commencer.', need: 'Vous vous demandez par où commencer.',
    act: "Je cartographie les usages possibles, les coûts et les risques sur vos données.", out: 'Une feuille de route chiffrée.',
    leg: [['Usages', '#6b5cf6'], ['Coûts', '#d99a00'], ['Risques', '#f0533f'], ['Feuille de route', '#101215']] },
  { id: 'conseil', t: 'Conseil', q: "J'ai déjà un projet.", need: 'Vous avez déjà un projet.',
    act: "Je vous aide à choisir l'architecture, les modèles et la façon d'évaluer le résultat.", out: 'Une architecture et des modèles choisis.',
    leg: [['Données', '#2f8cff'], ['Modèles', '#6b5cf6'], ['Évaluation', '#12a37a']] },
  { id: 'mesure', t: 'Sur mesure', q: 'Je veux un système qui tourne.', need: 'Vous voulez un système qui tourne.',
    act: "Je conçois et mets en production un agent, un assistant documentaire ou une automatisation.", out: 'Un système en production, évalué.',
    leg: [['Agent', '#6b5cf6'], ['Assistant', '#2f8cff'], ['Automatisation', '#d99a00'], ['Évaluation', '#12a37a']] }
];
export const INTRO = "Selon l'avancement de votre réflexion, j'interviens à l'une de ces trois étapes, ou je vous accompagne de la première à la dernière.";
export const legendHTML = o => o.leg.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
export const cardHTML = (o, i) => `<small>Étape ${i + 1} sur 3</small><h3>${o.t}</h3><p class="need">${o.need}</p><p class="act">${o.act}</p><p class="out"><span>Vous repartez avec</span>${o.out}</p>`;

// ---------- Formes ----------
const TAU = Math.PI * 2, fr = x => x - Math.floor(x), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function tilt(o, ax, ay) {
  const x = o[0], y = o[1], z = o[2];
  let c = Math.cos(ax), s = Math.sin(ax); const y2 = y * c - z * s, z2 = y * s + z * c;
  c = Math.cos(ay); s = Math.sin(ay); o[0] = x * c + z2 * s; o[1] = y2; o[2] = -x * s + z2 * c;
}
const cr = (a, b, c, d, t) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
const WP = [[-2.1, -1], [-1.2, -.25], [-.3, -.8], [.5, .2], [1.4, -.15], [2.1, .9]];
function route(s, o) {
  const n = WP.length - 1, x = Math.min(s * n, n - 1e-6), k = Math.floor(x), f = x - k, P = j => WP[clamp(j, 0, n)];
  o[0] = cr(P(k - 1)[0], P(k)[0], P(k + 1)[0], P(k + 2)[0], f); o[1] = cr(P(k - 1)[1], P(k)[1], P(k + 1)[1], P(k + 2)[1], f); o[2] = 0;
}
// R : 8 nombres par particule. 0-3 : tirages, 4-6 : direction unitaire, 7 : rayon et retard.
const sph = (R, b, r, o, cx = 0, cy = 0, cz = 0) => { const q = r * Math.cbrt(R[b + 7]); o[0] = cx + R[b + 4] * q; o[1] = cy + R[b + 5] * q; o[2] = cz + R[b + 6] * q; };

const chaos = {
  pos(R, b, t, o) { const th = R[b + 1] * TAU + t * .06, ph = Math.acos(2 * R[b + 2] - 1), r = 1.75 * Math.cbrt(R[b + 3]); o[0] = r * Math.sin(ph) * Math.cos(th) * 1.35; o[1] = r * Math.cos(ph) * .8; o[2] = r * Math.sin(ph) * Math.sin(th); },
  col: () => '#aab0b8'
};
const audit = {
  pos(R, b, t, o) {
    const a = R[b];
    if (a < .5) { // le quadrillage de la carte
      if (R[b + 1] < .5) { o[0] = -2.4 + Math.floor(R[b + 2] * 13) / 12 * 4.8; o[1] = -1.4 + R[b + 3] * 2.8; }
      else { o[0] = -2.4 + R[b + 3] * 4.8; o[1] = -1.4 + Math.floor(R[b + 2] * 8) / 7 * 2.8; }
      o[2] = 0;
    } else if (a < .8) { // la feuille de route, parcourue en continu
      route(fr(R[b + 1] + (R[b + 2] < .4 ? t * .06 : 0)), o); o[0] += (R[b + 3] - .5) * .035; o[1] += (R[b + 2] - .5) * .035;
    } else { // les points repérés : usages, coûts, risques
      const k = Math.floor(R[b + 1] * WP.length), w = WP[k], an = R[b + 2] * TAU + t * .5 * (k % 2 ? 1 : -1);
      const r = (.15 + .02 * Math.sin(t * 2 + k)) * (R[b + 3] > .35 ? 1 : R[b + 3] / .35);
      o[0] = w[0] + Math.cos(an) * r; o[1] = w[1] + Math.sin(an) * r; o[2] = 0;
    }
    tilt(o, -.78, .16);
  },
  col(R, b) { const a = R[b]; return a < .5 ? '#c9ced6' : a < .8 ? '#101215' : ['#6b5cf6', '#d99a00', '#f0533f'][Math.floor(R[b + 1] * WP.length) % 3]; }
};
const NX = [-1.2, -.4, .4, 1.2], LAY = ['#2f8cff', '#6b5cf6', '#12a37a'], LAYF = ['#bcd6f7', '#cfc9f6', '#b6e2d3'];
const node = (L, j, o) => { o[0] = NX[j]; o[1] = (L - 1) * .95; o[2] = j % 2 ? .32 : -.32; };
const A3 = [0, 0, 0], B3 = [0, 0, 0];
const conseil = {
  pos(R, b, t, o) {
    const a = R[b], L = Math.floor(R[b + 1] * 3);
    if (a < .45) { // trois plateaux : données, modèles, évaluation
      o[1] = (L - 1) * .95;
      if (R[b + 2] < .55) {
        const s = R[b + 3] * 10.8;
        if (s < 3.6) { o[0] = -1.8 + s; o[2] = -.9; } else if (s < 5.4) { o[0] = 1.8; o[2] = -.9 + s - 3.6; }
        else if (s < 9) { o[0] = 1.8 - (s - 5.4); o[2] = .9; } else { o[0] = -1.8; o[2] = .9 - (s - 9); }
      } else { o[0] = (R[b + 3] - .5) * 3.6; o[2] = (fr(R[b + 3] * 13.7) - .5) * 1.8; }
    } else if (a < .75) { // les briques de chaque plateau
      node(L, Math.floor(R[b + 2] * 4), A3); sph(R, b, .12, o, A3[0], A3[1], A3[2]);
    } else { // les flux qui montent d'un plateau à l'autre
      const l = Math.floor(R[b + 1] * 2), j = Math.floor(R[b + 2] * 4), j2 = (j + (fr(R[b + 2] * 4) > .5 ? 1 : 0)) % 4, s = fr(R[b + 3] + t * .3);
      node(l, j, A3); node(l + 1, j2, B3); o[0] = A3[0] + (B3[0] - A3[0]) * s; o[1] = A3[1] + (B3[1] - A3[1]) * s; o[2] = A3[2] + (B3[2] - A3[2]) * s;
    }
    tilt(o, .5, -.42);
  },
  col(R, b) { const a = R[b], L = Math.floor(R[b + 1] * 3); return a < .45 ? (R[b + 2] < .55 ? LAY[L] : LAYF[L]) : a < .75 ? LAY[L] : LAY[Math.floor(R[b + 1] * 2) + 1]; }
};
const ST = [.5, .5 + TAU / 4, .5 + TAU / 2, .5 + 3 * TAU / 4], STC = ['#6b5cf6', '#2f8cff', '#d99a00', '#12a37a'], RR = 1.95;
const mesure = {
  pos(R, b, t, o) {
    const a = R[b];
    if (a < .5) { // la boucle qui tourne
      const an = R[b + 1] * TAU + t * .45, r = RR + (R[b + 2] - .5) * .14;
      o[0] = Math.cos(an) * r; o[1] = (R[b + 3] - .5) * .07; o[2] = Math.sin(an) * r;
    } else if (a < .68) { // ses briques : agent, assistant, automatisation, évaluation
      const k = Math.floor(R[b + 1] * 4); sph(R, b, .2, o, Math.cos(ST[k]) * RR, 0, Math.sin(ST[k]) * RR);
    } else if (a < .85) { // les échanges avec le noyau
      const k = Math.floor(R[b + 1] * 4), s = fr(R[b + 2] + t * .32);
      o[0] = Math.cos(ST[k]) * RR * s; o[1] = (R[b + 3] - .5) * .03; o[2] = Math.sin(ST[k]) * RR * s;
    } else sph(R, b, .38 * (1 + .05 * Math.sin(t * 2.4)), o);
    tilt(o, .98, 0);
  },
  col(R, b) {
    const a = R[b];
    if (a < .5) { const g = .5 + .5 * Math.sin(R[b + 1] * TAU); return `rgb(${18 + (47 - 18) * g | 0},${163 + (140 - 163) * g | 0},${122 + (255 - 122) * g | 0})`; }
    return a < .85 ? STC[Math.floor(R[b + 1] * 4)] : '#101215';
  }
};
const FORMS = [chaos, audit, conseil, mesure];

function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(.62, '#fff'); r.addColorStop(1, '#fff0');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const ease = x => x * x * (3 - 2 * x);

// Une vue : un canevas, un nuage de particules. go(k) recompose le nuage (0 = nuage libre, 1 à 3 = les étapes).
export function morphView(canvas, o = {}) {
  const n = o.n ?? 2600, D = 9;
  const S = stage(canvas, { fog: 0, grain: 0, ab: 0, vig: 0, bloom: 0, threshold: 9, dpr: 2, env: .5, fov: 30 });
  S.scene.background = new THREE.Color(o.bg ?? '#f3f4f6'); S.ren.toneMapping = THREE.NoToneMapping;
  S.cam.position.set(0, 0, D);
  const R = new Float32Array(n * 8);
  for (let i = 0; i < n; i++) {
    const b = i * 8; for (let k = 0; k < 4; k++) R[b + k] = Math.random();
    const z = 2 * Math.random() - 1, th = Math.random() * TAU, q = Math.sqrt(1 - z * z);
    R[b + 4] = q * Math.cos(th); R[b + 5] = z; R[b + 6] = q * Math.sin(th); R[b + 7] = Math.random();
  }
  const tmp = new THREE.Color(), cache = {};
  const COLS = FORMS.map(F => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const h = F.col(R, i * 8); const c = cache[h] ??= tmp.setStyle(h).toArray(); a.set(c, i * 3); } return a; });
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), from = new Float32Array(n * 3), fromC = new Float32Array(n * 3), v = [0, 0, 0];
  let cur = o.start ?? 0;
  for (let i = 0; i < n; i++) { FORMS[cur].pos(R, i * 8, 0, v); pos.set(v, i * 3); }
  col.set(COLS[cur]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: .05, map: sprite(), vertexColors: true, transparent: true, depthWrite: false, alphaTest: .02 });
  const grp = new THREE.Group(); grp.add(new THREE.Points(geo, mat)); S.scene.add(grp);
  let p = 1, last = 0, sw = 0, sh = 0, mx = 0, my = 0;
  const fit = () => {
    const vh = 2 * D * Math.tan(THREE.MathUtils.degToRad(15)), vw = vh * S.w / S.h;
    const k = Math.min(vw / (o.boxW ?? 5.3), vh / (o.boxH ?? 3.4));
    grp.scale.setScalar(k); mat.size = .072 * k * (o.dot ?? 1) * Math.min(1.25, Math.max(.8, 520 / Math.max(S.w, S.h)) );
  };
  const view = {
    S, get cur() { return cur; },
    go(k) { if (k === cur) return; from.set(pos); fromC.set(col); cur = k; p = still ? 1 : 0; },
    scatter(r = 1.4) { // le nuage se disperse puis se recompose dans la même forme
      for (let i = 0; i < n; i++) { const b = i * 8; from[i * 3] = pos[i * 3] + R[b + 4] * r; from[i * 3 + 1] = pos[i * 3 + 1] + R[b + 5] * r; from[i * 3 + 2] = pos[i * 3 + 2] + R[b + 6] * r; }
      fromC.set(col); p = still ? 1 : 0;
    },
    pointer(x, y) { mx = x; my = y; },
    tick(t) {
      const dt = Math.min(.05, Math.max(0, t - last)); last = t;
      S.resize(); if (S.w !== sw || S.h !== sh) { sw = S.w; sh = S.h; fit(); }
      p = Math.min(1, p + dt / 1.35);
      const F = FORMS[cur], C = COLS[cur];
      for (let i = 0; i < n; i++) {
        const b = i * 8, j = i * 3; F.pos(R, b, t, v);
        if (p >= 1) { pos[j] = v[0]; pos[j + 1] = v[1]; pos[j + 2] = v[2]; continue; }
        const e = ease(clamp(p * 1.8 - R[b + 7] * .8, 0, 1));
        pos[j] = from[j] + (v[0] - from[j]) * e; pos[j + 1] = from[j + 1] + (v[1] - from[j + 1]) * e; pos[j + 2] = from[j + 2] + (v[2] - from[j + 2]) * e;
        col[j] = fromC[j] + (C[j] - fromC[j]) * e; col[j + 1] = fromC[j + 1] + (C[j + 1] - fromC[j + 1]) * e; col[j + 2] = fromC[j + 2] + (C[j + 2] - fromC[j + 2]) * e;
      }
      if (p >= 1 && col[0] !== C[0]) col.set(C);
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
      grp.rotation.y += (mx * .22 - grp.rotation.y) * .05; grp.rotation.x += (my * .1 - grp.rotation.x) * .05;
    }
  };
  return view;
}
