// Proposition 4 (la combinaison) : chaque rôle est écrit en particules de lumière ; au défilement,
// elles se recomposent pendant qu'une carte multicolore par rôle glisse le long d'un ruban blanc.
// À la fin, les particules se condensent dans le noyau de l'IA.
import { THREE, COL, stage, run, core, still, reloadOnResize } from './fx.js?v=18';
import { ROLES, LEAD, PAL } from './roles.js?v=2';
import { roleHTML } from './roles.js?v=2';
import { fontsReady } from './sticker.js';

await fontsReady();
const cv = document.getElementById('qui-c'), seq = document.getElementById('seq');
const S = stage(cv, { fog: 0, grain: 0, ab: 0, vig: .45, bloom: .45, threshold: .82, dpr: 2, exposure: 1, env: .7, fov: 35 });
S.cam.position.set(0, 0, 10);
S.resize();
const vh = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(17.5)), ppu = S.h / vh;
const wide = S.w > 820, N = wide ? 24000 : 13000;
const vw = vh * S.cam.aspect;
const toY = px => vh / 2 - px / ppu;

// Cartes multicolores (texte HTML net), une par rôle, puis la carte finale. Créées d'abord : leur hauteur fixe la mise en page.
const box = document.getElementById('qui-cards'), panelTick = document.getElementById('qui-tick'), count = document.getElementById('qui-count');
count.textContent = `01 / 06 · ${ROLES[0].t}`;
const cards = [...ROLES.map(r => roleHTML(r, PAL.vive)), `<small>Et aujourd'hui</small><p>${LEAD}</p>`].map((html, i) => {
  const el = document.createElement('article'); el.className = 'rcard'; el.innerHTML = html; box.append(el);
  el.addEventListener('click', () => { // un clic sur une carte voisine l'amène au centre
    const span = seq.offsetHeight - innerHeight; scrollTo({ top: seq.offsetTop + span * i / 6, behavior: still ? 'auto' : 'smooth' });
  });
  return el;
});
const cardH = Math.max(...cards.map(el => el.offsetHeight));

// Mise en page : cartes et ruban en bas de l'écran ; le mot en particules au centre de l'espace libre entre le compteur et les cartes
const CARD_CY = S.h - (wide ? 40 : 64) - cardH / 2;
const zoneTop = count.offsetTop + count.offsetHeight + 24, zoneBot = CARD_CY - cardH / 2 - (wide ? 56 : 40);
const zoneH = Math.max(60, zoneBot - zoneTop);
const WORD_Y = toY((zoneTop + zoneBot) / 2);

// Cibles : les six rôles écrits, puis une sphère (le noyau)
function rawWord(word) {
  const W = 1400, H = 360, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.font = "800 100px 'Big Shoulders Display'";
  const fs = Math.min(250, 100 * (W * .94) / g.measureText(word).width);
  g.font = `800 ${fs}px 'Big Shoulders Display'`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(word, W / 2, H / 2 + fs * .04);
  const d = g.getImageData(0, 0, W, H).data, px = [];
  let y0 = H, y1 = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 140) { px.push(x, y); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { px, cy: (y0 + y1 + 2) / 2, h: y1 - y0 + 2 };
}
const RAW = ROLES.map(r => rawWord(r.t));
// même échelle pour tous les mots : la largeur d'origine, réduite seulement si la hauteur libre manque
const K = Math.min(Math.min(vw * (wide ? .6 : .9), 10) / 1400, (zoneH / ppu) / Math.max(...RAW.map(r => r.h)));
function sampleWord({ px, cy }) {
  const out = new Float32Array(N * 3), cnt = px.length / 2;
  for (let i = 0; i < N; i++) {
    const j = (Math.random() * cnt | 0) * 2;
    out[i * 3] = (px[j] + Math.random() * 2 - 700) * K;
    out[i * 3 + 1] = -(px[j + 1] + Math.random() * 2 - cy) * K + WORD_Y;
    out[i * 3 + 2] = (Math.random() - .5) * .12;
  }
  return out;
}
window.__q4 = { wordTop: (vh / 2 - WORD_Y) * ppu - Math.max(...RAW.map(r => r.h)) * K * ppu / 2, wordBottom: (vh / 2 - WORD_Y) * ppu + Math.max(...RAW.map(r => r.h)) * K * ppu / 2, cardTop: CARD_CY - cardH / 2, cardBottom: CARD_CY + cardH / 2, h: S.h };
const CORE_S = Math.min(wide ? .62 : .5, (zoneH / ppu) / 3.4);
function sampleCore() {
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u), shell = Math.random() < .7;
    const r = (shell ? 1.55 + (Math.random() - .5) * .08 : 1.75 + Math.random() * 2.6) * CORE_S;
    out.set([Math.cos(a) * q * r, u * r * (shell ? 1 : .35) + WORD_Y, Math.sin(a) * q * r], i * 3);
  }
  return out;
}
const TARGETS = [...RAW.map(sampleWord), sampleCore()];

// Particules : positions de départ et d'arrivée, mélange calculé dans le shader
const geo = new THREE.BufferGeometry();
const seeds = new Float32Array(N); for (let i = 0; i < N; i++) seeds[i] = Math.random();
geo.setAttribute('position', new THREE.BufferAttribute(TARGETS[0].slice(), 3));
geo.setAttribute('aTo', new THREE.BufferAttribute(TARGETS[1].slice(), 3));
geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
const U = { uMix: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPx: { value: S.ren.getPixelRatio() }, uColor: { value: new THREE.Color(COL.ink) }, uAcc: { value: new THREE.Color(COL.acc) } };
const mat = new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec3 aTo;attribute float aSeed;uniform float uMix,uTime,uPx;uniform vec3 uMouse;varying float vA;varying float vT;
    vec3 h3(float s){return fract(sin(vec3(s*12.9898,s*78.233,s*37.719))*43758.5453)*2.-1.;}
    void main(){
      float d=clamp((uMix-aSeed*.4)/.6,0.,1.);float e=d*d*(3.-2.*d);
      vec3 p=mix(position,aTo,e);
      float sc=sin(e*3.14159);
      p+=h3(aSeed*91.7)*sc*vec3(2.,.55,2.2)-vec3(0.,sc*.1,0.);
      p.xy+=vec2(sin(uTime*.6+aSeed*40.),cos(uTime*.5+aSeed*30.))*.012;
      vec2 dm=p.xy-uMouse.xy;float L=length(dm);float f=smoothstep(1.2,0.,L);
      p.xy+=normalize(dm+1e-4)*f*.6;p.z+=f*1.1;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_PointSize=uPx*(1.1+1.4*fract(aSeed*7.))*(10./-mv.z);
      gl_Position=projectionMatrix*mv;
      vA=.45+.55*fract(aSeed*13.);vT=f+sc*.6;}`,
  fragmentShader: `uniform vec3 uColor,uAcc;varying float vA;varying float vT;
    void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=smoothstep(.5,.1,d);
      gl_FragColor=vec4(mix(uColor,uAcc*1.4,clamp(vT,0.,1.))*vA,a*vA);}`
});
const pts = new THREE.Points(geo, mat); S.scene.add(pts);
const heart = core(CORE_S); heart.position.y = WORD_Y; heart.visible = false; S.scene.add(heart);

// Le ruban : bande blanche fine qui serpente sous les particules ; les cartes glissent dessus
// le ruban passe par le centre des cartes (corrigé de la perspective)
const AMP = wide ? .42 : .3, ribZ = x => Math.cos(x * .33) * .7 - .8;
const RIB_Y = toY(CARD_CY) * (10 - ribZ(0)) / 10 - Math.sin(.6) * AMP;
const ribY = x => RIB_Y + Math.sin(x * .42 + .6) * AMP;
{
  const n = 700, W = wide ? .075 : .06, x0 = -vw / 2 - 3, x1 = vw / 2 + 3, pos = [], idx = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3(), tg = new THREE.Vector3(), nm = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, dx = (x1 - x0) / n;
    p.set(x, ribY(x), ribZ(x)); q.set(x + dx, ribY(x + dx), ribZ(x + dx)); tg.subVectors(q, p).normalize();
    nm.crossVectors(tg, up).normalize().applyAxisAngle(tg, Math.sin(x * .5) * 1.1);
    pos.push(p.x + nm.x * W, p.y + nm.y * W, p.z + nm.z * W, p.x - nm.x * W, p.y - nm.y * W, p.z - nm.z * W);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  S.scene.add(new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0xd2d7dd, roughness: .6, envMapIntensity: .45, side: THREE.DoubleSide })));
}

// La mise en page dépend de la taille de l'écran : on la recalcule si la fenêtre change nettement
reloadOnResize(wide);

// Curseur
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), mp = new THREE.Vector3(99, 99, 0), hitP = new THREE.Vector3();
cv.parentElement.addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect();
  ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, S.cam);
  if (ray.ray.intersectPlane(plane, hitP)) mp.copy(hitP);
});
cv.parentElement.addEventListener('pointerleave', () => mp.set(99, 99, 0));

// Défilement : un segment par passage d'un rôle au suivant, avec un temps d'arrêt sur chaque rôle
let seg = 0, prog = 0, shown = -1;
const setSeg = k => {
  if (k === seg) return; seg = k;
  geo.attributes.position.array.set(TARGETS[k]); geo.attributes.position.needsUpdate = true;
  geo.attributes.aTo.array.set(TARGETS[Math.min(k + 1, TARGETS.length - 1)]); geo.attributes.aTo.needsUpdate = true;
};
const GAP = wide ? 5.2 : vw * 1.05, v = new THREE.Vector3(), ease = x => x * x * (3 - 2 * x);
run([S], t => {
  const r = seq.getBoundingClientRect(), span = seq.offsetHeight - innerHeight;
  const target = Math.min(1, Math.max(0, -r.top / span)) * (TARGETS.length - 1);
  prog += (target - prog) * (still ? 1 : .07);
  const k = Math.min(TARGETS.length - 2, Math.floor(prog)), f = prog - k;
  setSeg(k);
  const mix = Math.min(1, Math.max(0, (f - .25) / .55));
  U.uMix.value = mix; U.uTime.value = t;
  U.uMouse.value.lerp(mp, .12);
  // le noyau apparaît quand les particules se condensent
  const c = Math.max(0, Math.min(1, (prog - 5.4) / .5));
  heart.visible = c > 0; heart.scale.setScalar(CORE_S * Math.max(.001, ease(c))); heart.tick(t);
  pts.rotation.y = prog > 5.5 ? (prog - 5.5) * .4 + t * .03 * c : 0;
  // cartes : même rythme que les particules (arrêt pendant que le mot est formé)
  const cp = k + ease(mix);
  cards.forEach((el, i) => {
    const d = i - cp, ad = Math.abs(d);
    if (ad > 1.6) { el.style.visibility = 'hidden'; return; }
    const x = d * GAP; v.set(x, ribY(x), ribZ(x)).project(S.cam);
    const sx = (v.x + 1) / 2 * S.w, sy = (1 - v.y) / 2 * S.h, sc = 1 - Math.min(1, ad) * .14;
    el.style.visibility = 'visible';
    el.style.opacity = 1 - Math.min(1, ad) * .62;
    el.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%) perspective(900px) rotateY(${-d * 22}deg) rotateZ(${Math.sin(x * .42 + .6) * -4 * (wide ? 1 : .5)}deg) scale(${sc})`;
    el.classList.toggle('on', ad < .3); el.style.zIndex = 10 - Math.round(ad * 4);
  });
  const i = Math.min(6, Math.round(prog));
  if (i !== shown) { shown = i; count.textContent = i < 6 ? `${String(i + 1).padStart(2, '0')} / 06 · ${ROLES[i].t}` : 'Le noyau'; panelTick.style.left = `${i / 6 * 100}%`; }
});
