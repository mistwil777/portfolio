// Monde 3D du projet : un plan-séquence. createScene peut être async (chargement de photos).
// Chaque station (assets/stations/*.js) expose update(t, R) ; poseAt(t) ne dépend que de t.
import { makeKit, COUL, clamp, ramp } from "./kit.js";
COUL.fond = "#1A0E0B"; // CNL : nuit de brique toulousaine (palette propre à cette vidéo)
import { DURATION, S } from "./timing.js";
import carte from "./stations/carte.js";
import bureau, { CX, ZR } from "./stations/bureau.js";

export { DURATION };
export const X = {}; // abscisse de chaque station le long du parcours

export async function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COUL.fond);
  scene.fog = new THREE.FogExp2(COUL.fond, 0.012);
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 400);
  const kit = makeKit(THREE, scene);
  const { M, add, neon } = kit;

  // décor commun : sol réfléchissant à grille lumineuse + poussière
  const sol = add(new THREE.PlaneGeometry(260, 170), M.sol, 40, 0, 20); sol.rotation.x = -Math.PI / 2; sol.castShadow = false;
  const poussiere = kit.poussiere(1800, [-14, 90], [0.2, 10], [-30, 45], COUL.acier, { taille: 0.06, force: 0.9 });
  const grille = new THREE.GridHelper(260, 130, "#4a2418", "#2a1510"); grille.position.set(40, 0.006, 20); scene.add(grille);
  M.sol.color.set("#2b1812"); M.sol.roughness = 0.85; M.sol.metalness = 0.05;
  scene.add(new THREE.HemisphereLight("#ffd9bd", "#1a0e0b", 0.7));
  const key = new THREE.DirectionalLight("#ffe0c2", 1.6); key.position.set(-6, 14, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);

  const ctx = { THREE, scene, kit, S, X, camera };
  const stations = [await carte(ctx), await bureau(ctx)];

  // caméra : [temps, position, cible] ; caler les temps sur S[k] (débuts de répliques)
  const cs = (k, cx, dz = 12.5, dx = 0) => [[cx + dx, 3.4, ZR + dz], [cx, 3.1, ZR]];
  const st = (k, cx, quitte) => { const t0 = S[k - 1], [p, l] = cs(k, cx), [p2, l2] = cs(k, cx, 11.8, 0); return [[t0 + 0.2, p, l], [quitte ?? S[k] - 1.0, p2, l2]]; };
  const FIN = [[-5.0, 5.0, 19.5], [-5.0, 3.4, 2.2]], FIN2 = [[-4.6, 5.2, 20.5], [-5.0, 3.4, 2.2]];
  const K = [
    [0, [14.5, 5.0, 28], [14.5, 4.2, 10]],
    [3.2, [14.5, 5.2, 27], [14.5, 4.3, 10]],
    [4.3, [-2, 9, 15], [-0.35, 0.5, 2.5]],
    [5.8, [9, 11, 18], [8, 2, 9]],
    [7.2, [21, 11, 31], [21, 2, 18]],
    [8.3, [30, 9, 33], [29, 0, 22]],
    [9.8, [14.5, 50, 40], [14.5, 0, 14]],
    [S[1], [-0.35, 4.2, 13.2], [-0.35, 3.3, 2.2]],
    [S[1] + 8.0, [-0.2, 4.3, 12.8], [-0.35, 3.3, 2.2]],
    ...st(3, CX.site), ...st(4, CX.chat), ...st(5, CX.accueil), ...st(6, CX.mail), ...st(7, CX.demande), ...st(8, CX.devis, S[8] - 1.4),
    [S[8] - 0.5, [36, 12, 32], [30.6, 0.5, 22.5]],
    [S[8] + 6.4, [0.5, 8, 9], [-1.2, 0.5, -3]],
    ...st(10, CX.budget, S[10] - 1.0),
    [S[10] + 0.3, ...FIN],
    [DURATION, ...FIN2],
  ];

  const V = (a) => new THREE.Vector3(...a);
  const cp = new THREE.CatmullRomCurve3(K.map((k) => V(k[1])), false, "centripetal"), cv = new THREE.CatmullRomCurve3(K.map((k) => V(k[2])), false, "centripetal");
  const param = (t) => { for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { let f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); f = f * f * (3 - 2 * f) * 0.6 + f * 0.4; return (i + f) / (K.length - 1); } return 1; };
  const vise = new THREE.Vector3(), suit = new THREE.Vector3(), suit2 = new THREE.Vector3();

  function poseAt(t) {
    const u = param(clamp(t, 0, DURATION));
    cp.getPoint(u, camera.position); cv.getPoint(u, vise);
    const w = ramp(t, S[8] - 0.4, S[8] + 0.8) * (1 - ramp(t, S[8] + 6.0, S[8] + 7.0)); // plan suiveur : la caméra accompagne le conteneur
    if (w > 0) { const c = ctx.contAt(t); camera.position.lerp(suit.set(c.x + 4, c.y + 10, c.z + 9), w); vise.lerp(suit2.set(c.x, c.y + 0.5, c.z), w); } camera.position.y += Math.sin(t * 0.7) * 0.04; camera.lookAt(vise); camera.updateMatrixWorld();
    poussiere.userData.maj(t);
    const R = { seuil: 1.0, force: 0.6, exposition: 1.05, aberration: 0, vignette: 0.42, grain: 0.055, fondu: clamp(t / 0.35) }; // réglages du post-traitement
    for (const s of stations) s.update(t, R);
    scene.updateMatrixWorld(true);
    return R;
  }
  return { scene, camera, poseAt };
}
