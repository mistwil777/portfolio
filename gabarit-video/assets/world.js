// Monde 3D du projet : un plan-séquence. createScene peut être async (chargement de photos).
// Chaque station (assets/stations/*.js) expose update(t, R) ; poseAt(t) ne dépend que de t.
import { makeKit, COUL, clamp } from "./kit.js";
import { DURATION, S } from "./timing.js";
import exemple from "./stations/exemple.js";

export { DURATION };
export const X = { exemple: 0 }; // abscisse de chaque station le long du parcours

export async function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COUL.fond);
  scene.fog = new THREE.FogExp2(COUL.fond, 0.022);
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 400);
  const kit = makeKit(THREE, scene);
  const { M, add, neon } = kit;

  // décor commun : sol réfléchissant à grille lumineuse + poussière
  const sol = add(new THREE.PlaneGeometry(240, 80), M.sol, 60, 0, 0); sol.rotation.x = -Math.PI / 2; sol.castShadow = false;
  const poussiere = kit.poussiere(1500, [-14, 60], [0.2, 10], [-12, 12], COUL.acier, { taille: 0.06, force: 0.9 });
  scene.add(new THREE.HemisphereLight("#b9c6d6", "#0b0c0f", 0.6));
  const key = new THREE.DirectionalLight("#dfe7f2", 1.6); key.position.set(-6, 14, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);

  const ctx = { THREE, scene, kit, S, X, camera };
  const stations = [await exemple(ctx)];

  // caméra : [temps, position, cible] ; caler les temps sur S[k] (débuts de répliques)
  const K = [
    [0, [0, 2.2, 9], [0, 2.2, 0]],
    [DURATION, [1.5, 2.6, 7], [0, 2.4, 0]],
  ];
  const V = (a) => new THREE.Vector3(...a);
  const cp = new THREE.CatmullRomCurve3(K.map((k) => V(k[1])), false, "centripetal"), cv = new THREE.CatmullRomCurve3(K.map((k) => V(k[2])), false, "centripetal");
  const param = (t) => { for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { let f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); f = f * f * (3 - 2 * f) * 0.6 + f * 0.4; return (i + f) / (K.length - 1); } return 1; };
  const vise = new THREE.Vector3();

  function poseAt(t) {
    const u = param(clamp(t, 0, DURATION));
    cp.getPoint(u, camera.position); cv.getPoint(u, vise); camera.position.y += Math.sin(t * 0.7) * 0.04; camera.lookAt(vise); camera.updateMatrixWorld();
    poussiere.userData.maj(t);
    const R = { seuil: 1.0, force: 0.6, exposition: 1.05, fondu: clamp(t / 0.35) }; // réglages du post-traitement
    for (const s of stations) s.update(t, R);
    scene.updateMatrixWorld(true);
    return R;
  }
  return { scene, camera, poseAt };
}
