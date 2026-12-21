// Monde 3D Déclic : plan-séquence le long d'une rue de ville néon, une station par plan du storyboard.
// Tout l'univers visuel (couleurs, ville, Neko-sensei) vient de theme.js.
import { makeKit, clamp } from "./kit.js";
import { DURATION, S as SV, VO } from "./timing.js";
// début de chaque station (la réplique 6 couvre retour guidé + portique, la 9 espace parent + coût)
export const S = [SV[0], SV[1], SV[2], SV[3], SV[4], SV[5], SV[5] + 7.4, SV[6], SV[7], SV[8], SV[8] + 4.0, SV[9]];
import { THEME, C, construireDecor } from "./theme.js";
import * as sc from "./stations/scenes.js";

export { DURATION };
export const X = { ville: 0, lecon: 22, defi: 44, calendrier: 66, fiche: 88, retour: 110, portique: 132, graphe: 154, prof: 176, parent: 198, cout: 220, fin: 242 };
const ORDRE = ["ville", "lecon", "defi", "calendrier", "fiche", "retour", "portique", "graphe", "prof", "parent", "cout", "fin"];
// plan de caméra par station : [position début, cible début, position fin, cible fin] relatifs à X
const CAM = {
  ville: [[-13, 7.5, 21], [0, 5.2, 0], [-3, 5.5, 17], [0, 5.4, 0]],
  lecon: [[-1, 3.2, 12.5], [2.6, 3.0, 0], [2.2, 3.4, 11], [3.6, 3.0, 0]],
  defi: [[0, 2.9, 12], [0.3, 2.4, 0], [1.2, 3.1, 10.5], [0.6, 2.6, 0]],
  calendrier: [[0.5, 3.3, 13.5], [0.5, 3.2, 0], [1.0, 3.4, 12.2], [0.7, 3.2, 0]],
  fiche: [[-0.2, 3.3, 13.5], [1.4, 3.0, 0], [1.2, 3.4, 12.0], [1.6, 2.9, 0]],
  retour: [[-0.5, 3.3, 12.3], [0, 3.0, 0], [0.8, 3.5, 11], [0.3, 3.0, 0]],
  portique: [[-0.5, 3.0, 14.5], [1.6, 2.0, 0], [0.5, 3.0, 13], [1.8, 2.0, 0]],
  graphe: [[-5, 3.4, 15], [0, 3.1, 0], [5, 4.2, 12.5], [0, 3.3, 0]],
  prof: [[0, 3.4, 17], [0, 3.0, 0], [0, 3.5, 13.8], [0, 3.0, 0]],
  parent: [[-1.5, 3.0, 12], [0, 3.0, 0], [1.2, 3.1, 10.3], [0, 3.0, 0]],
  cout: [[1.5, 3.0, 11.5], [0, 2.9, 0], [-1, 3.0, 9.8], [0, 2.9, 0]],
  fin: [[-1, 3.4, 12.5], [2.4, 1.5, 0], [0, 3.5, 11.5], [3.0, 1.6, 0]],
};

export async function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 600);
  const kit = makeKit(THREE, scene);
  construireDecor({ THREE, scene, kit });
  scene.add(new THREE.HemisphereLight("#a58bff", "#2a0f3d", 0.9));
  const lumG = new THREE.PointLight(C.rose, 110, 0, 2), lumD = new THREE.PointLight(C.cyan, 110, 0, 2), lumH = new THREE.PointLight("#fff1dd", 70, 0, 2);
  scene.add(lumG, lumD, lumH);
  const ctx = { THREE, scene, kit, S, X, camera };
  const stations = [];
  for (const k of ORDRE) stations.push(await sc[k](ctx));

  // fenêtres de caméra : maintien sur la station k de a_k à b_k, balayage entre b_k et a_{k+1}
  const fin = (k) => (k + 1 < ORDRE.length ? S[k + 1] - 1.2 : DURATION);
  const debut = (k) => (k === 0 ? 0 : S[k] - 0.1);
  const V = (a, dx = 0) => new THREE.Vector3(a[0] + dx, a[1], a[2]);
  const eas = (p) => p * p * (3 - 2 * p), asy = (p) => eas(eas(p));
  const pA = new THREE.Vector3(), pB = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), vise = new THREE.Vector3();
  function cam(t) {
    let k = ORDRE.length - 1; for (let i = 0; i < ORDRE.length - 1; i++) if (t < debut(i + 1) - 1.0) { k = i; break; }
    const x = X[ORDRE[k]], c = CAM[ORDRE[k]], a = debut(k), b = fin(k);
    const h = ease01((t - a) / Math.max(0.01, b - a));
    if (k + 1 < ORDRE.length && t > b) { // balayage vers la station suivante
      const n = CAM[ORDRE[k + 1]], xn = X[ORDRE[k + 1]], f = asy(clamp((t - b) / (debut(k + 1) - b)));
      pA.copy(V(c[2], x)); pB.copy(V(n[0], xn)); vA.copy(V(c[3], x)); vB.copy(V(n[1], xn));
      camera.position.lerpVectors(pA, pB, f); camera.position.y += Math.sin(f * Math.PI) * 1.2; vise.lerpVectors(vA, vB, f); return;
    }
    camera.position.lerpVectors(V(c[0], x), V(c[2], x), h); vise.lerpVectors(V(c[1], x), V(c[3], x), h);
  }
  const ease01 = (p) => { p = clamp(p); return p * p * (3 - 2 * p) * 0.7 + p * 0.3; };

  function poseAt(t) {
    t = clamp(t, 0, DURATION);
    cam(t); camera.position.y += Math.sin(t * 0.7) * 0.03; camera.lookAt(vise); camera.updateMatrixWorld();
    const cx = vise.x;
    lumG.position.set(cx - 6, 5, 6); lumD.position.set(cx + 6, 4, 6); lumH.position.set(camera.position.x, camera.position.y + 2, camera.position.z - 2);
    const R = { seuil: 0.95, force: 0.75, exposition: 1.1, vignette: 0.5, aberration: 0.01, fondu: clamp(t / 0.35) };
    for (const s of stations) s.update(t, R);
    scene.updateMatrixWorld(true);
    return R;
  }
  return { scene, camera, poseAt };
}
