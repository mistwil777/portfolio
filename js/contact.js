// Contact : une carte de visite en verre sombre flotte à côté du texte. Elle s'incline sous la souris,
// un reflet glisse à sa surface, et un clic (ou un toucher) la retourne : au verso, les deux messages.
// Netteté : au repos la carte est de face, calée au pixel, avec une texture à la résolution exacte de l'écran.
import { THREE, stage, run, still, particles, reloadOnResize } from './fx.js?v=18';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fontsReady } from './sticker.js';

await fontsReady(); await document.fonts.load("italic 30px 'Libre Caslon Text'");
const $ = id => document.getElementById(id);
const sec = $('contact'), cv = $('ct-c'), slot = $('slot'), hint = $('ct-hint'), nav = document.querySelector('nav'), prevl = $('prevl');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
hint.textContent = (fine ? 'Cliquez' : 'Touchez') + ' la carte pour la retourner';

const S = stage(cv, { fog: 0, grain: 0, ab: 0, vig: 0, bloom: 0, threshold: 9, dpr: 2, env: .9, fov: 30 });
S.ren.toneMapping = THREE.NoToneMapping;
S.resize();
const D = 12, vh = 2 * D * Math.tan(THREE.MathUtils.degToRad(15)), ppu = S.h / vh, DPR = cv.width / S.w, U = ppu * DPR;
S.cam.position.set(0, 0, D);
const snap = v => Math.round(v * U) / U;

// ---------- Taille et place de la carte ----------
const cr = cv.getBoundingClientRect(), sr = slot.getBoundingClientRect();
let cwPx = Math.min(sr.width * .9, 580), chPx = cwPx / 1.6;
if (chPx > sr.height * .86) { chPx = sr.height * .86; cwPx = chPx * 1.6; }
const TW = 2 * Math.round(cwPx * DPR / 2), TH = 2 * Math.round(TW / 1.6 / 2);
const W = TW / U, H = TH / U, T = H * .045, RAD = H * .06;
const cx = sr.left + sr.width / 2 - cr.left, cy = sr.top + sr.height / 2 - cr.top;
const home = new THREE.Vector3(snap((cx - S.w / 2) / ppu), snap((S.h / 2 - cy) / ppu), 0);
// le centre de la carte doit tomber sur une frontière de pixel quand sa taille est paire
home.x += ((TW / 2) % 1) / U; home.y += ((TH / 2) % 1) / U;

// ---------- Faces dessinées en 2D ----------
const F1 = s => `800 ${s}px 'Big Shoulders Display'`, F2 = (s, w = 400) => `${w} ${s}px 'Work Sans'`, F3 = (s, it) => `${it ? 'italic ' : ''}${s}px 'Libre Caslon Text'`;
function face(draw) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const g = c.getContext('2d'), r = RAD * U;
  g.beginPath(); g.roundRect(0, 0, TW, TH, r); g.clip();
  const bg = g.createLinearGradient(0, 0, TW, TH); bg.addColorStop(0, '#fbfbfc'); bg.addColorStop(1, '#e4e7eb'); g.fillStyle = bg; g.fillRect(0, 0, TW, TH);
  const gl = g.createRadialGradient(TW * .85, TH * .1, 0, TW * .85, TH * .1, TW * .6); gl.addColorStop(0, '#9db8dc33'); gl.addColorStop(1, '#9db8dc00'); g.fillStyle = gl; g.fillRect(0, 0, TW, TH);
  g.strokeStyle = '#14171c1a'; g.lineWidth = Math.max(1, TH * .003); g.beginPath(); g.roundRect(TH * .04, TH * .04, TW - TH * .08, TH - TH * .08, r * .7); g.stroke();
  g.textBaseline = 'alphabetic'; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.anisotropy = S.ren.capabilities.getMaxAnisotropy(); return t;
}
const mark = (g, x, y, r) => { // le noyau, en petit
  g.fillStyle = '#6f8db5'; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .09, 0, 7); g.fill(); }
  g.fillStyle = '#3d5f8c'; g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill();
};
const X0 = TW * .075;
const front = face(g => {
  mark(g, X0 + TH * .05, TH * .17, TH * .05);
  g.fillStyle = '#14171c'; g.font = F1(TH * .155); g.fillText('Wilfried Leroulier', X0, TH * .56);
  g.fillStyle = '#41618f'; g.font = F3(TH * .08, true); g.fillText('Ingénieur IA', X0, TH * .69);
  g.fillStyle = '#5b626b'; g.font = F2(TH * .048, 600); g.fillText('Audit · Conseil · Sur mesure', X0, TH * .88);
  g.textAlign = 'right'; g.fillText('Toulouse · à distance', TW - X0, TH * .88);
});
const back = face(g => {
  g.fillStyle = '#5b626b'; g.font = F1(TH * .065); g.fillText('Wilfried Leroulier', X0, TH * .17);
  mark(g, TW - X0 - TH * .04, TH * .145, TH * .04);
  const block = (y, q, lines) => {
    g.fillStyle = '#14171c'; g.font = F1(TH * .085); g.fillText(q, X0, y);
    g.fillStyle = '#3b4148'; g.font = F2(TH * .05); lines.forEach((l, i) => g.fillText(l, X0, y + TH * (.085 + i * .07)));
  };
  block(TH * .36, 'Vous avez un projet ?', ['wilfriedleroulier@proton.me', '06 37 00 45 07']);
  block(TH * .64, 'Vous recrutez ?', ['Disponible en octobre 2027,', 'et ouvert à en parler dès février.']);
});

// ---------- La carte ----------
const card = new THREE.Group(), tilt = new THREE.Group(); tilt.add(card); S.scene.add(tilt);
card.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, T, 4, RAD),
  new THREE.MeshPhysicalMaterial({ color: 0xe9ebee, metalness: .05, roughness: .3, clearcoat: 1, clearcoatRoughness: .08, iridescence: .35, iridescenceIOR: 1.3 })));
const plane = new THREE.PlaneGeometry(W, H);
const sheenMat = map => new THREE.ShaderMaterial({ // reflet qui glisse avec l'inclinaison, limité à la forme de la carte
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { tMask: { value: map }, uP: { value: 0 }, uA: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tMask;uniform float uP,uA;varying vec2 vUv;
    void main(){float m=texture2D(tMask,vUv).a;float d=vUv.x*.85+vUv.y*.45-uP;
      float b=exp(-d*d*40.)*.16+exp(-d*d*900.)*.1;vec3 c=mix(vec3(.62,.72,1.),vec3(.85,.7,1.),vUv.y);
      gl_FragColor=vec4(c*b*uA*m*.35,1.);}`
});
const faces = [[front, 0], [back, Math.PI]].map(([map, ry]) => {
  const f = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, transparent: true }));
  const s = new THREE.Mesh(plane, sheenMat(map));
  const z = T / 2 + .0005; f.position.z = s.position.z = ry ? -z : z; s.position.z += ry ? -.0005 : .0005;
  f.rotation.y = s.rotation.y = ry; card.add(f, s); return s.material;
});
// halo discret derrière la carte, pour la détacher du fond
const halo = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.2, H * 2.6), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 vUv;void main(){vec2 d=(vUv-.5)*vec2(1.,.85);float a=exp(-dot(d,d)*14.)*smoothstep(.5,.28,length(d));gl_FragColor=vec4(vec3(.42,.5,.66)*a*.2,1.);}'
}));
halo.position.set(home.x, home.y, -1.2); S.scene.add(halo);
const dust = particles(500, { r0: 6, r1: 16, size: 22, gain: 1.1, flat: .6 }); dust.position.z = -6; S.scene.add(dust);
tilt.position.copy(home);

// ---------- Interactions ----------
let flipped = false, mx = 0, my = 0, over = false;
slot.style.pointerEvents = 'auto'; slot.style.cursor = 'pointer';
slot.tabIndex = 0; slot.setAttribute('role', 'button');
const label = () => slot.setAttribute('aria-label', flipped ? 'Retourner la carte de visite, côté nom' : 'Retourner la carte de visite, côté messages');
label();
const flip = () => { flipped = !flipped; label(); };
slot.addEventListener('click', flip);
slot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
slot.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = slot.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; over = true; });
slot.addEventListener('pointerleave', () => { mx = my = 0; over = false; });
reloadOnResize();

// ---------- Boucle ----------
let A = 0, ry = 0, rx = 0, sh = 0;
let entered = false;
const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); entered = true; } }, { threshold: .35 });
io.observe(slot);
run([S], t => {
  if (entered) A += (1 - A) * (still ? 1 : .045);
  const tY = (flipped ? Math.PI : 0) + mx * .32, tX = my * .2;
  ry += (tY - ry) * (still ? 1 : .085); rx += (tX - rx) * (still ? 1 : .085);
  if (Math.abs(tY - ry) < 1e-4) ry = tY; if (Math.abs(tX - rx) < 1e-4) rx = tX;
  // entrée : la carte arrive de biais depuis le bas
  const e = 1 - A;
  tilt.position.set(home.x, home.y - e * H * .8, -e * 3);
  tilt.rotation.set(rx - e * .9, ry + e * .6, -e * .25);
  // le reflet suit l'inclinaison ; il s'éteint quand la carte est au repos
  const motion = Math.min(1, Math.abs(tY - ry) * 2 + Math.abs(mx) + Math.abs(my) + e * 2);
  sh += ((over || motion > .02 ? 1 : 0) - sh) * .06;
  faces.forEach((m, i) => { m.uniforms.uP.value = .65 + (i ? -1 : 1) * (mx * .55 - my * .25) + (ry % Math.PI) * .25; m.uniforms.uA.value = sh * A; });
  dust.tick(t);
});
