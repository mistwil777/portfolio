// Ouverture : champ d'étoiles en dérive lente et graphe de connaissances (sans étiquettes) à droite.
import { THREE, COL, stage, run, particles, still } from './fx.js?v=18';

const H = stage(document.getElementById('hero'), { bloom: .5, threshold: .55, fog: 0, exposure: 1.05, env: .2, grain: .035 });
H.cam.position.set(0, 0, 14); H.cam.lookAt(0, 0, 0);
const far = particles(2600, { r0: 6, r1: 30, size: 90, gain: 1.7, color: COL.ink }), near = particles(500, { r0: 3, r1: 12, size: 130, gain: 1.4, color: COL.ink });
H.scene.add(far, near);

// Graphe : quelques grappes de concepts reliés entre eux, graine fixe pour un dessin stable.
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.15;
const centres = []; for (let i = 0; i < 6; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.2832, q = Math.sqrt(1 - u * u); centres.push(new THREE.Vector3(Math.cos(a) * q, u, Math.sin(a) * q).multiplyScalar(2.4)); }
const N = 84, P = [], G = [];
for (let i = 0; i < N; i++) { const c = centres[i % 6]; P.push(new THREE.Vector3(c.x + gauss(), c.y + gauss(), c.z + gauss())); G.push(i % 6); }
const E = new Set(), add = (a, b) => { if (a !== b) E.add(a < b ? a + '-' + b : b + '-' + a); };
P.forEach((p, i) => { P.map((q, j) => [p.distanceTo(q), j]).sort((x, y) => x[0] - y[0]).slice(1, 3).forEach(([, j]) => add(i, j)); });
for (let i = 0; i < 22; i++) add((rnd() * N) | 0, (rnd() * N) | 0);
const edges = [...E].map(s => s.split('-').map(Number));

const graph = new THREE.Group(); H.scene.add(graph);
const lp = new Float32Array(edges.length * 6); edges.forEach(([a, b], i) => { P[a].toArray(lp, i * 6); P[b].toArray(lp, i * 6 + 3); });
const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
graph.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: COL.acc, transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false })));

const np = new Float32Array(N * 3), ns = new Float32Array(N); P.forEach((p, i) => { p.toArray(np, i * 3); ns[i] = .6 + rnd() * 1.1; });
const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(np, 3)); ng.setAttribute('s', new THREE.BufferAttribute(ns, 1));
const px = H.ren.getPixelRatio();
const pointMat = (size) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uC: { value: new THREE.Color(COL.hot) }, uPx: { value: px }, uSize: { value: size } },
  vertexShader: `attribute float s;uniform float uPx,uSize;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=uSize*s*uPx/-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `uniform vec3 uC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(uC*1.6,a*a);}`
});
graph.add(new THREE.Points(ng, pointMat(150)));

// Impulsions qui parcourent les liens
const NP = 26, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), ps = new Float32Array(NP).fill(.8);
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('s', new THREE.BufferAttribute(ps, 1));
graph.add(new THREE.Points(pg, pointMat(210)));
const pulse = Array.from({ length: NP }, () => ({ e: (rnd() * edges.length) | 0, ph: rnd(), v: .12 + rnd() * .12 }));

run([H], t => {
  far.tick(t * .3); near.tick(t * .3 + 9); far.rotation.y = t * .012; far.rotation.x = Math.sin(t * .05) * .06; near.rotation.y = -t * .02;
  // Graphe posé à droite du texte, rotation lente
  const vh = 2 * Math.tan(H.cam.fov * Math.PI / 360) * 14, vw = vh * H.w / H.h;
  graph.position.set(vw * .27, -vh * .02, 0); graph.scale.setScalar(Math.min(vh * .105, vw * .075));
  graph.rotation.y = still ? .5 : t * .06; graph.rotation.x = .25 + (still ? 0 : Math.sin(t * .1) * .08);
  pulse.forEach((q, i) => {
    const k = ((t * q.v + q.ph) % 1), [a, b] = edges[q.e];
    pp[i * 3] = P[a].x + (P[b].x - P[a].x) * k; pp[i * 3 + 1] = P[a].y + (P[b].y - P[a].y) * k; pp[i * 3 + 2] = P[a].z + (P[b].z - P[a].z) * k;
    if (k < .02) q.e = (rnd() * edges.length) | 0;
  });
  pg.attributes.position.needsUpdate = true;
});
