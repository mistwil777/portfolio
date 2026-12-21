// Monde 3D du projet : un plan-séquence. createScene peut être async (chargement de photos).
// Chaque station (assets/stations/*.js) expose update(t, R) ; poseAt(t) ne dépend que de t.
import { makeKit, COUL, clamp } from "./kit.js";
import { DURATION, S } from "./timing.js";
import argos from "./stations/argos.js";

// Argos : ciel de nuit étoilé, or et indigo (palette propre à cette vidéo)
Object.assign(COUL, { fond: "#060922", graphite: "#14163a", acier: "#b4b2ff", encre: "#f6efdc", gris: "#9a98c0", ia: "#ffc65c", code: "#ff7aa8", qualite: "#a77bff", vert: "#6fe8d2", memoire: "#b4b2ff" });
export { DURATION };
// Le storyboard 3D est calé sur le premier minutage (voix Henri) ; on le recale sur la nouvelle voix par morceaux.
const VIEUX = [0, 4, 11.09, 19.39, 23.7, 33.17, 40.24, 46.06, 52.65, 62, 67.15, 74.08, 79.82];
const NEUF = [0, ...S, DURATION];
const remap = (t) => { for (let i = 0; i < NEUF.length - 1; i++) if (t <= NEUF[i + 1]) return VIEUX[i] + (VIEUX[i + 1] - VIEUX[i]) * Math.max(0, (t - NEUF[i]) / (NEUF[i + 1] - NEUF[i])); return VIEUX[VIEUX.length - 1]; };
const D0 = VIEUX[VIEUX.length - 1];
export const X = {}; // abscisse de chaque station le long du parcours

export async function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COUL.fond);
  scene.fog = new THREE.FogExp2(COUL.fond, 0.02);
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 400);
  const kit = makeKit(THREE, scene);
  const { M, add, neon } = kit;

  // décor commun : sol réfléchissant à grille lumineuse + poussière
  const sol = add(new THREE.PlaneGeometry(240, 80), M.sol, 60, 0, 0); sol.rotation.x = -Math.PI / 2; sol.castShadow = false;
  const poussiere = kit.poussiere(2600, [-14, 150], [0.2, 10], [-12, 12], "#ffe3a8", { taille: 0.07, force: 1.1 });
  M.sol.color.set("#0b0f33"); M.sol.roughness = 0.95; M.sol.metalness = 0;
  { const n = 2200, p = new Float32Array(n * 3), cs = new Float32Array(n * 3), r = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < n; i++) { p.set([-30 + 200 * r(i), 6 + 60 * r(i + 9000), -70 + 40 * r(i + 5000)], i * 3); const b = 0.4 + 1.4 * r(i + 77) ** 3, w = r(i + 3); cs.set([b, b * (0.85 + 0.15 * w), b * (0.7 + 0.3 * (1 - w))], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(cs, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, map: kit.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }))); }
  scene.add(new THREE.HemisphereLight("#8f8eff", "#0a0b25", 0.7));
  const key = new THREE.DirectionalLight("#ffe1b3", 1.0); key.position.set(-6, 14, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);

  const ctx = { THREE, scene, kit, S: VIEUX.slice(1, 12), X, camera };
  const stations = [await argos(ctx)];

  // caméra : [temps, position, cible] ; caler les temps sur S[k] (débuts de répliques)
  const K = [
    [0, [3, 2.8, 12.5], [5, 3.4, 0]],
    [4, [5, 2.2, 9.5], [7.5, 2.2, 0]],
    [9, [10, 3.0, 8], [14, 2.6, 0]],
    [11.1, [15, 3.4, 9.5], [16, 3.0, 0]],
    [17.5, [17, 3.8, 9], [18, 3.4, 0]],
    [19.4, [14, 4.2, 12], [18, 6.2, -9]],
    [23.7, [32, 4.2, 12], [40, 4.0, -4]],
    [27.5, [42, 3.2, 8.5], [49, 2.6, 0]],
    [33.2, [58, 3.0, 7.5], [65, 2.7, 0]],
    [37.5, [66, 2.6, 6.2], [68.6, 2.2, 0]],
    [40.2, [80, 3.6, 11], [88, 3.5, 0]],
    [46.1, [89, 4.2, 10.5], [88, 3.5, 0]],
    [52.7, [86, 3.2, 10], [88, 3.6, 0]],
    [57.6, [88, 3.6, 11], [90, 4, 0]],
    [60.8, [95, 3.8, 11], [97, 4.2, -2]],
    [62.6, [108, 3.4, 9.5], [112, 3.0, 0]],
    [66.4, [111, 3.5, 9.5], [112, 3.0, 0]],
    [67.2, [126, 3.4, 10.5], [132, 3.4, 0]],
    [70.5, [130, 3.6, 9.5], [133, 3.4, 0]],
    [74, [124, 6.5, 24], [132, 6.5, -12]],
    [D0, [128, 8.0, 30], [132, 7.2, -14]],
  ];
  const V = (a) => new THREE.Vector3(...a);
  const cp = new THREE.CatmullRomCurve3(K.map((k) => V(k[1])), false, "centripetal"), cv = new THREE.CatmullRomCurve3(K.map((k) => V(k[2])), false, "centripetal");
  const param = (t) => { for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { let f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); f = f * f * (3 - 2 * f) * 0.6 + f * 0.4; return (i + f) / (K.length - 1); } return 1; };
  const vise = new THREE.Vector3();

  function poseAt(tn) {
    const t = remap(tn);
    const u = param(clamp(t, 0, D0));
    cp.getPoint(u, camera.position); cv.getPoint(u, vise); camera.position.y += Math.sin(t * 0.7) * 0.04; camera.lookAt(vise); camera.updateMatrixWorld();
    poussiere.userData.maj(t);
    const R = { seuil: 0.9, force: 0.75, aberration: 0, vignette: 0.7, grain: 0.05, exposition: 1.05, fondu: clamp(tn / 0.35) }; // réglages du post-traitement
    for (const s of stations) s.update(t, R);
    scene.updateMatrixWorld(true);
    return R;
  }
  return { scene, camera, poseAt };
}
