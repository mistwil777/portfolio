// CAPTAIN · TRACE : plan-séquence. Palette braise/cuivre sur noir chaud, TRACE en givre ; sans sol réfléchissant ni aberration.
import { makeKit, COUL, clamp } from "./kit.js";
import { DURATION, S } from "./timing.js";
import captain from "./stations/captain.js";

Object.assign(COUL, { fond: "#0D0807", graphite: "#1d1412", acier: "#E9A56B", encre: "#F6EADB", gris: "#A89484", ia: "#FF7A3D", code: "#FFD08A", qualite: "#8FE3DA", vert: "#9BE37A", rouge: "#FF2D4E", memoire: "#E9A56B" });
export { DURATION };
export const X = {};

export async function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COUL.fond);
  scene.fog = new THREE.FogExp2("#120a08", 0.011);
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 500);
  const kit = makeKit(THREE, scene);
  const { M, add } = kit;

  // sol mat très sombre + cercles de repère (pas de grille bleue) ; poussière braise
  const sol = add(new THREE.PlaneGeometry(400, 160), M.sol, 30, 0, 0); sol.rotation.x = -Math.PI / 2; sol.castShadow = false;
  const poussiere = kit.poussiere(2200, [-30, 80], [0.3, 14], [-24, 26], "#ffb27a", { taille: 0.06, force: 0.9 });
  scene.add(new THREE.HemisphereLight("#ffd2b0", "#2a1410", 1.5));
  const key = new THREE.DirectionalLight("#ffe0c4", 2.2); key.position.set(-8, 18, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 80 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key);

  const ctx = { THREE, scene, kit, S, X, camera };
  const stations = [await captain(ctx)];

  const s = (k, d = 0) => S[k] + d;
  // [temps, position, cible, fov]
  const K = [
    [0, [-6, 12, 46], [0, 6, 0], 32],
    [s(0), [-9, 10, 42], [0, 4.5, 0], 32],
    [s(0, 3.2), [14, 8, 34], [0, 3.5, 0], 32],
    [s(1), [13, 9, 28], [0, 4.5, 0], 32],
    [s(1, 3.2), [9, 5, 19], [0, 3.5, 1.5], 32],
    [s(2), [10, 11, 26], [0, 1, 8.5], 32],
    [s(2, 5.5), [-2, 7, 25], [-5, 1, 10], 32],
    [s(3), [4, 6, 24], [-7, 1.5, 9.5], 32],
    [s(3, 2.4), [-3, 5, 22], [-11, 1.8, 9.2], 30],
    [s(4), [11, 5, 16], [0, 1.4, 6.2], 32],
    [s(4, 5), [8, 4, 15], [0, 1.2, 6.6], 32],
    [s(5), [16, 7, -16], [5, 4, -7], 32],
    [s(5, 3.5), [6, 8, -22], [-1, 5, -7], 32],
    [s(5, 6.5), [10, 8, 14], [0, 4.6, 0], 32],
    [s(6), [11, 12, 26], [11, 6, 0], 34],
    [s(6, 3.5), [18, 7, 20], [27, 5, 0], 34],
    [s(7), [38, 6, 22], [46, 2.4, 0], 32],
    [s(7, 4.5), [46, 5, 15], [46, 3.4, -1.5], 30],
    [s(8), [58, 5.5, 22], [62, 4.2, 0], 30],
    [s(8, 6.7), [62, 5, 17], [62, 4.2, 0], 30],
    [s(9, 1.2), [48, 14, 44], [30, 4, 0], 36],
    [DURATION, [34, 30, 62], [30, 3, 0], 48],
  ];
  const V = (a) => new THREE.Vector3(...a);
  const cp = new THREE.CatmullRomCurve3(K.map((k) => V(k[1])), false, "centripetal"), cv = new THREE.CatmullRomCurve3(K.map((k) => V(k[2])), false, "centripetal");
  const param = (t) => { for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { let f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); f = f * f * (3 - 2 * f) * 0.6 + f * 0.4; return { u: (i + f) / (K.length - 1), i, f }; } return { u: 1, i: K.length - 2, f: 1 }; };
  const vise = new THREE.Vector3();

  function poseAt(t) {
    const p = param(clamp(t, 0, DURATION));
    cp.getPoint(p.u, camera.position); cv.getPoint(p.u, vise); camera.position.y += Math.sin(t * 0.7) * 0.04; camera.lookAt(vise);
    camera.fov = K[p.i][3] + (K[p.i + 1][3] - K[p.i][3]) * p.f; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    poussiere.userData.maj(t);
    const R = { fondu: clamp(t / 0.35) };
    for (const st of stations) st.update(t, R);
    scene.updateMatrixWorld(true);
    return R;
  }
  return { scene, camera, poseAt };
}
