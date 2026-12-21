// Monde 3D du projet : un plan-séquence. createScene peut être async (chargement de photos).
// Chaque station (assets/stations/*.js) expose update(t, R) ; poseAt(t) ne dépend que de t.
import { makeKit, COUL, clamp } from "./kit.js";
import { DURATION, S } from "./timing.js";
import ville from "./stations/ville.js";

export { DURATION };
export const X = { ville: 0 }; // abscisse de chaque station le long du parcours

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
  scene.add(new THREE.HemisphereLight("#b9d6c8", "#08150F", 0.6));
  const key = new THREE.DirectionalLight("#e8fff4", 1.6); key.position.set(-6, 14, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);

  const ctx = { THREE, scene, kit, S, X, camera };
  const stations = [await ville(ctx)];

  // caméra : [temps, position, cible] ; caler les temps sur S[k] (débuts de répliques)
  const K = [
    [0, [0, 6, 22], [0, 2, 0]],
    [4.2, [-6, 5, 16], [-2, 1.6, 0]],
    [S[1], [-9, 4.5, 13], [-4, 1.6, 0]],
    [S[1] + 6, [4, 5, 14], [3, 1.6, 0]],
    [S[2], [10, 6, 14], [2, 1.5, 1]],
    [S[2] + 6, [0, 8, 19], [0, 3, 0]],
    [S[3], [0, 9, 23], [0, 5.5, -1]],
    [S[3] + 5, [0, 9, 22], [0, 5.5, -1]],
    [S[4], [-5, 11, 15], [0, 0.5, 0]],
    [S[4] + 6, [5, 10, 14], [0, 0.5, 0]],
    [S[5], [9, 4.5, 12], [2, 1.8, 0]],
    [S[6], [-5, 4, 12], [-2, 1.5, 1]],
    [S[6] + 6, [3, 4.5, 13], [2, 1.5, 0]],
    [S[7], [0, 3.2, 11.5], [0, 2.7, 4]],
    [S[7] + 6, [0, 6, 17], [0, 2.5, 0]],
    [S[8], [0, 5, 20], [0, 2.5, 0]],
    [DURATION, [0, 6, 25], [0, 2.5, 0]],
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
