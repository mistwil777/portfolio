// « Ce qui me distingue » : changement de style. Fond blanc, quatre cartes 3D éparpillées qui viennent
// une à une se ranger le long d'une courbe graphite au fil du défilement ; la caméra glisse le long de la courbe.
// Netteté : au repos, chaque carte est de face et calée au pixel près, sa texture à la résolution exacte de l'écran.
import { THREE, stage, run, still, reloadOnResize } from './fx.js?v=18';
import { fontsReady } from './sticker.js';

const CARDS = [
  { t: 'Souveraineté', p: "Des modèles qui tournent chez vous, adaptés à votre métier par fine-tuning LoRA ou QLoRA, plutôt que vos données envoyées à un service externe.", c: [['LoRA', '#b9a6ff'], ['QLoRA', '#63b3ff'], ['Chez vous', '#45dfa8']], d: 'serveurs' },
  { t: 'Coûts mesurés', p: "Chaque appel est mesuré et chiffré, et chaque tâche confiée au modèle juste suffisant : inutile de payer un modèle géant pour corriger une virgule.", c: [['Appels chiffrés', '#ffd04d'], ['Modèle juste suffisant', '#45dfa8']], d: 'couts' },
  { t: 'Évaluation', p: "Une réponse d'IA ne se suppose pas, elle se mesure : jeux de tests de référence, évaluations automatiques, alertes en cas de dérive.", c: [['Tests de référence', '#63b3ff'], ['Alertes', '#ff7a59']], d: 'courbe' },
  { t: "Les scripts d'abord", p: "L'IA n'intervient que là où elle apporte une vraie valeur.", c: [['Scripts', '#c9ced4'], ['IA ciblée', '#ff6fb5']], d: 'scripts' }
];
document.getElementById('ex-list').innerHTML = CARDS.map(c => `<li>${c.t} : ${c.p}</li>`).join('');
await fontsReady();

const cv = document.getElementById('ex-c'), ex = document.getElementById('ex'), head = document.querySelector('.ex .head');
const intro = head.querySelector('p'), h2 = head.querySelector('h2'), hint = document.querySelector('.ex .scrollhint');
const nav = document.querySelector('nav'), prev = document.querySelector('.prev');
const S = stage(cv, { fog: 0, grain: 0, ab: 0, vig: 0, bloom: 0, threshold: 9, dpr: 2, env: .8, fov: 30 });
S.scene.background = new THREE.Color(0xf3f4f6);
S.ren.toneMapping = THREE.NoToneMapping;
S.ren.shadowMap.enabled = true; S.ren.shadowMap.type = THREE.PCFSoftShadowMap;
S.resize();
const Wd = cv.width, Hd = cv.height; // pixels réels de l'écran
S.cam.aspect = Wd / Hd; S.cam.updateProjectionMatrix();
const wide = S.w > 820, CAM_Z = 12;
const vh = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(15)), ppu = S.h / vh, U = Hd / vh, DPR = Hd / S.h;
const snap = v => Math.round(v * U) / U; // grille d'un pixel réel
const toY = px => vh / 2 - px / ppu;

// ---------- Mise en page : taille des cartes selon la place libre sous le titre ----------
const topPx = head.offsetTop + h2.offsetHeight + (wide ? 34 : 24), botPx = S.h - (wide ? 34 : 28);
const AMP = wide ? 16 : 0; // ondulation de la courbe, en pixels
let cardHpx = Math.min(wide ? 540 : 520, botPx - topPx - 2 * AMP), cardWpx = cardHpx / 1.4;
if (!wide && cardWpx > S.w * .84) { cardWpx = S.w * .84; cardHpx = cardWpx * 1.4; }
const texW = 2 * Math.round(cardWpx * DPR / 2), texH = 2 * Math.round(texW * 1.4 / 2);
const CW = texW / U, CH = texH / U, gapW = (wide ? Math.max(36, cardWpx * .1) : 30) / ppu;
const midPx = (topPx + botPx) / 2;
const slots = CARDS.map((_, i) => new THREE.Vector3(snap(i * (CW + gapW)), snap(toY(midPx + AMP * Math.sin(i * 1.9 + .3))), 0));

// Lumière et ombres portées sur un plan invisible derrière les cartes
const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 }); sun.shadow.bias = -.0005;
S.scene.add(sun, sun.target, new THREE.AmbientLight(0xffffff, 1.1));
const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.ShadowMaterial({ opacity: .13 }));
shadowPlane.position.set(slots[3].x / 2, 0, -1.1); shadowPlane.receiveShadow = true; S.scene.add(shadowPlane);

// ---------- Faces des cartes : schéma net + titre + texte + pastilles ----------
const TW = 1000, TH = 1400;
const G = '#101215', GR = '#8a929b', ST = '#6f8fb8', CO = '#ff7a59';
const wrap = (g, txt, max) => { const out = []; let l = ''; for (const w of txt.split(' ')) { const t = (l + ' ' + w).trim(); if (g.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const DIAG = {
  serveurs(g) {
    g.setLineDash([16, 12]); g.strokeStyle = G; g.lineWidth = 4; rr(g, 90, 100, 540, 390, 30); g.stroke(); g.setLineDash([]);
    g.fillStyle = G; g.font = "34px 'Libre Caslon Text'"; g.fillText('Vos serveurs', 120, 155);
    g.setLineDash([6, 10]); g.strokeStyle = GR; g.lineWidth = 3; g.beginPath(); g.arc(360, 320, 120, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = G; g.beginPath(); g.arc(360, 320, 66, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = "600 28px 'Work Sans'"; g.textAlign = 'center'; g.fillText('Modèle', 360, 330); g.textAlign = 'left';
    [['#ff7a59', 0], ['#45dfa8', 2.1], ['#b9a6ff', 4.2]].forEach(([c, a]) => { g.fillStyle = c; g.beginPath(); g.arc(360 + Math.cos(a) * 120, 320 + Math.sin(a) * 120, 17, 0, 7); g.fill(); });
    g.strokeStyle = GR; g.lineWidth = 5; g.beginPath(); g.moveTo(718, 300); g.bezierCurveTo(700, 240, 770, 215, 795, 250); g.bezierCurveTo(820, 200, 905, 220, 895, 285); g.bezierCurveTo(940, 295, 925, 350, 885, 350); g.lineTo(730, 350); g.bezierCurveTo(690, 350, 690, 300, 718, 300); g.stroke();
    g.strokeStyle = CO; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(745, 225); g.lineTo(880, 380); g.moveTo(880, 225); g.lineTo(745, 380); g.stroke();
    g.fillStyle = GR; g.font = "28px 'Work Sans'"; g.fillText('Service externe', 705, 440);
  },
  couts(g) {
    g.fillStyle = G; g.font = "34px 'Libre Caslon Text'"; g.fillText('Coût par tâche', 90, 150);
    g.font = "32px 'Work Sans'"; g.fillStyle = GR; g.fillText('Modèle géant', 90, 240);
    g.fillStyle = '#c9ced4'; rr(g, 90, 260, 800, 56, 14); g.fill();
    g.fillStyle = G; g.fillText('Modèle juste suffisant', 90, 400);
    g.fillStyle = ST; rr(g, 90, 420, 190, 56, 14); g.fill();
  },
  courbe(g) {
    g.strokeStyle = '#c9ced4'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 110); g.lineTo(90, 470); g.lineTo(910, 470); g.stroke();
    g.setLineDash([14, 12]); g.strokeStyle = GR; g.beginPath(); g.moveTo(90, 300); g.lineTo(910, 300); g.stroke(); g.setLineDash([]);
    g.fillStyle = GR; g.font = "28px 'Work Sans'"; g.fillText('Seuil de qualité', 680, 285);
    const P = [[90, 210], [200, 190], [310, 225], [420, 200], [520, 260], [590, 365], [660, 250], [760, 200], [900, 185]];
    g.strokeStyle = ST; g.lineWidth = 8; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
    P.forEach(([x, y], i) => { if (!i) g.moveTo(x, y); else { const [px, py] = P[i - 1]; g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } }); g.lineTo(900, 185); g.stroke();
    g.strokeStyle = CO; g.lineWidth = 6; g.beginPath(); g.arc(588, 350, 34, 0, 7); g.stroke();
    g.fillStyle = CO; g.font = "600 30px 'Work Sans'"; g.fillText('Alerte', 545, 432);
  },
  scripts(g) {
    const items = ['Script', 'Script', 'IA', 'Script'], w = 170, gap = 50, x0 = 90, y = 230;
    items.forEach((s, i) => {
      const x = x0 + i * (w + gap), ia = s === 'IA';
      if (ia) { g.fillStyle = ST; rr(g, x, y, w, 120, 22); g.fill(); } else { g.strokeStyle = G; g.lineWidth = 4; rr(g, x, y, w, 120, 22); g.stroke(); }
      g.fillStyle = ia ? '#fff' : G; g.font = `${ia ? 800 : 600} ${ia ? 44 : 30}px '${ia ? 'Big Shoulders Display' : 'Work Sans'}'`; g.textAlign = 'center'; g.fillText(s, x + w / 2, y + 72); g.textAlign = 'left';
      if (i < 3) { g.strokeStyle = GR; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w + 8, y + 60); g.lineTo(x + w + gap - 10, y + 60); g.lineTo(x + w + gap - 22, y + 48); g.moveTo(x + w + gap - 10, y + 60); g.lineTo(x + w + gap - 22, y + 72); g.stroke(); }
    });
    g.fillStyle = GR; g.font = "28px 'Work Sans'"; g.fillText('Du code là où il suffit, l’IA là où elle compte', 90, 430);
  }
};
function frontTex(c, i) {
  const cvs = document.createElement('canvas'); cvs.width = texW; cvs.height = texH; const g = cvs.getContext('2d');
  g.scale(texW / TW, texH / TH); // dessin en coordonnées 1000 × 1400, rendu à la résolution exacte de l'écran
  rr(g, 0, 0, TW, TH, 44); g.save(); g.clip();
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, TW, TH);
  g.fillStyle = '#eef1f5'; rr(g, 40, 40, TW - 80, 520, 30); g.fill();
  g.save(); g.translate(0, 10); DIAG[c.d](g); g.restore();
  g.fillStyle = ST; g.font = "800 58px 'Big Shoulders Display'"; g.fillText(String(i + 1).padStart(2, '0'), 70, 660);
  let fs = 118; g.font = `800 ${fs}px 'Big Shoulders Display'`; const w = g.measureText(c.t).width; if (w > TW - 140) fs *= (TW - 140) / w;
  g.fillStyle = G; g.font = `800 ${fs}px 'Big Shoulders Display'`; g.fillText(c.t, 66, 780);
  g.fillStyle = '#3a4048'; g.font = "48px 'Work Sans'";
  const lines = wrap(g, c.p, TW - 140); lines.forEach((l, k) => g.fillText(l, 70, 862 + k * 64));
  let x = 70; const y = Math.min(TH - 110, 892 + lines.length * 64);
  g.font = "600 38px 'Work Sans'";
  c.c.forEach(([label, col]) => { const w2 = g.measureText(label).width + 52; if (x + w2 > TW - 60) return; g.fillStyle = col; rr(g, x, y, w2, 70, 35); g.fill(); g.fillStyle = G; g.fillText(label, x + 26, y + 48); x += w2 + 14; });
  g.restore();
  const t = new THREE.CanvasTexture(cvs); t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; // un texel = un pixel au repos
  return t;
}

// ---------- Cartes 3D : recto (au plan z = 0 exact), tranche et verso derrière ----------
const shape = new THREE.Shape(); { const w = CW, h = CH, r = CW * .044, x = -w / 2, y = -h / 2; shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r); shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h); shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r); shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y); }
const T = .04, edgeGeo = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 12 }); edgeGeo.translate(0, 0, -T - .003);
const edgeMat = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: .55 });
const plane = new THREE.PlaneGeometry(CW, CH), backMat = new THREE.MeshBasicMaterial({ color: 0x16191e });
const cards = CARDS.map((c, i) => {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const edge = new THREE.Mesh(edgeGeo, edgeMat); edge.castShadow = true; inner.add(edge);
  const f = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: frontTex(c, i), alphaToCoverage: true }));
  const b = new THREE.Mesh(plane, backMat); b.position.z = -T - .006; b.rotation.y = Math.PI;
  inner.add(f, b); S.scene.add(g); f.userData.i = i;
  return { g, inner, face: f, lift: 0, tilt: new THREE.Vector2() };
});

// ---------- La courbe graphite qui relie les places ----------
const curve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(slots[0].x - CW * 2.5, slots[0].y - CH * .25, -.35),
  ...slots.map(p => new THREE.Vector3(p.x, p.y, -.3)),
  new THREE.Vector3(slots[3].x + CW * 2.5, slots[3].y + CH * .25, -.35)]);
const lineGeo = new THREE.TubeGeometry(curve, 700, .011, 6);
const line = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: 0x101215 })); S.scene.add(line);
const lineCount = lineGeo.index.count;

// Positions de départ (éparpillées), exprimées en largeurs / hauteurs de carte
const FROM = wide
  ? [[2.4, -.3, 2.4, .9, -.6, .5], [1.6, .45, 1.6, -.4, .9, -.7], [1.3, -.55, 2.6, 1.2, .5, .9], [.9, .5, 1.0, -.8, -1.1, -.3]]
  : [[0, -1.25, 1.6, .9, -.4, .4], [.9, -.35, 2.0, -.5, .9, -.6], [.9, .4, 2.0, 1.0, .5, .7], [.9, -.35, 2.0, -.7, -1.0, -.3]];
cards.forEach((c, i) => {
  const s = FROM[i];
  c.from = slots[i].clone().add(new THREE.Vector3(s[0] * CW, s[1] * CH, s[2]));
  c.qFrom = new THREE.Quaternion().setFromEuler(new THREE.Euler(s[3], s[4], s[5]));
});

// ---------- Caméra : elle glisse le long de la courbe ----------
const margin = Math.max(S.w * .04, 16) / ppu, half = S.w / 2 / ppu;
let camA = wide ? slots[0].x - CW / 2 + half - margin : slots[0].x;
let camB = wide ? slots[3].x + CW / 2 - half + margin : slots[3].x;
if (camB < camA) camA = camB = (slots[0].x + slots[3].x) / 2; // tout tient à l'écran
const offX = Wd % 2 ? .5 / U : 0, offY = Hd % 2 ? .5 / U : 0;
S.cam.position.set(camA, offY, CAM_Z);

// ---------- Survol : la carte se soulève légèrement ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
let hover = -1;
cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); });
cv.parentElement.addEventListener('pointerleave', () => ndc.set(9, 9));

// La mise en page dépend de la taille de l'écran : on la recalcule si la fenêtre change nettement
reloadOnResize(wide);

// ---------- Défilement ----------
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), out3 = x => 1 - (1 - x) ** 3, ease = x => x * x * (3 - 2 * x);
const q = new THREE.Quaternion(), qt = new THREE.Quaternion(), e = new THREE.Euler(), ID = new THREE.Quaternion();
// fenêtres d'arrivée de chaque carte (début, durée), calées sur le glissement de la caméra
const ARR = wide ? cards.map((_, i) => [.03 + i * .19, .26]) : cards.map((_, i) => i ? [.12 + (i - 1) * .273, .2] : [0, .1]);
let P = 0;
run([S], t => {
  const r = ex.getBoundingClientRect(), span = ex.offsetHeight - innerHeight;
  P += (clamp(-r.top / span, 0, 1) - P) * (still ? 1 : .08);
  if (Math.abs(clamp(-r.top / span, 0, 1) - P) < 1e-4) P = clamp(-r.top / span, 0, 1);
  intro.style.opacity = clamp(1 - (P - .01) / .08, 0, 1);
  hint.style.opacity = clamp(1 - P / .04, 0, 1);
  // caméra : glissement continu sur grand écran, d'une carte à l'autre sur petit écran
  let cx;
  if (wide) cx = THREE.MathUtils.lerp(camA, camB, ease(clamp((P - .14) / .72, 0, 1)));
  else { const pr = clamp((P - .1) / .82, 0, 1) * 3, k = Math.min(2, Math.floor(pr)); cx = THREE.MathUtils.lerp(slots[k].x, slots[k + 1].x, ease(clamp((pr - k - .25) / .5, 0, 1))); }
  S.cam.position.x = snap(cx) + offX;
  sun.position.set(S.cam.position.x - 4, 6, 10); sun.target.position.set(S.cam.position.x, 0, 0);
  line.geometry.setDrawRange(0, Math.floor(lineCount * clamp((P - .02) / .86, 0, 1) / 6) * 6);
  ray.setFromCamera(ndc, S.cam);
  const h = ray.intersectObjects(cards.map(c => c.face))[0]; hover = h ? h.object.userData.i : -1;
  cv.style.cursor = hover >= 0 ? 'pointer' : 'default';
  cards.forEach((c, i) => {
    const [a, d] = ARR[i], p = clamp((P - a) / d, 0, 1), k = out3(p);
    c.g.position.lerpVectors(c.from, slots[i], k);
    if (p < 1) { // en vol : légère dérive ; au repos : de face, calée au pixel
      c.g.position.y += still ? 0 : Math.sin(t * .8 + i * 1.7) * .03 * (1 - k);
      q.slerpQuaternions(c.qFrom, ID, k);
      if (!still) { e.set(Math.sin(t * .6 + i) * .15 * (1 - k), Math.cos(t * .5 + i) * .2 * (1 - k), 0); qt.setFromEuler(e); q.multiply(qt); }
      c.g.quaternion.copy(q);
    } else { c.g.position.copy(slots[i]); c.g.quaternion.identity(); }
    c.lift += ((hover === i && p === 1 ? 1 : 0) - c.lift) * .12; if (c.lift < .002) c.lift = 0;
    const tx = hover === i ? ndc.y * .07 : 0, ty = hover === i ? ndc.x * .1 : 0;
    c.tilt.x += (tx - c.tilt.x) * .1; c.tilt.y += (ty - c.tilt.y) * .1;
    c.inner.position.z = c.lift * .14;
    c.inner.rotation.set(-c.tilt.x * c.lift, c.tilt.y * c.lift, 0);
  });
});
window.__ex = { texW, texH, cardWpx, cardHpx, U, Wd, Hd, slots, cam: S.cam };
