// mlOps : usine à modèles souverains. Plan-séquence sur fond porcelaine ; cobalt, vermillon, jade.
import { makeKit, COUL, clamp } from "./kit.js";
import { DURATION, S } from "./timing.js";
import usine from "./stations/usine.js";

Object.assign(COUL, { fond: "#DDE5EE", graphite: "#C9D2DC", acier: "#5B6B85", encre: "#0C1A3A", gris: "#5B6B85", ia: "#1F4FFF", code: "#FF4B2B", qualite: "#8B5CF6", vert: "#12B886", memoire: "#1F4FFF" });
export { DURATION };
export const X = { coffre: 0, cadrage: 16, ingest: 32, portiques: 46, train: 66, porte: 84, site: 100, boucle: 116, passerelle: 134 };

export async function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  { const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d"), d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#8FA9DC"); d.addColorStop(0.5, "#CBD9EF"); d.addColorStop(0.62, "#EAF0F7"); d.addColorStop(1, "#EAF0F7"); g.fillStyle = d; g.fillRect(0, 0, 4, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx; }
  scene.fog = new THREE.FogExp2("#DDE6F2", 0.0042);
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 500);
  const kit = makeKit(THREE, scene);
  scene.add(new THREE.HemisphereLight("#ffffff", "#B9C6D6", 1.15));
  const key = new THREE.DirectionalLight("#ffffff", 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 1, far: 70 }); key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  const grille = new THREE.GridHelper(300, 100, "#8FA2C2", "#B7C4D8"); grille.position.set(70, 0.03, 0); grille.material.transparent = true; grille.material.opacity = 0.55; scene.add(grille);
  const usn = await usine({ THREE, kit, S, X, scene });

  const K = [
    [0, [-2, 5, 25], [-4, 2.8, 0]],
    [S[0], [-3, 5, 24], [-3.5, 2.8, 0]],
    [S[1] - 0.4, [-3, 4.6, 20], [0, 2.8, 0]],
    [S[1] + 2.8, [4, 5.5, 21], [3, 2.4, 0]],
    [S[1] + 5.2, [12, 5.8, 21], [11, 1.8, 0]],
    [S[2] - 0.2, [16, 6, 26], [16, 2.6, 0]],
    [S[2] + 6, [18, 6, 24], [18, 2.5, 0]],
    [S[3] - 0.3, [32, 5.5, 22], [33, 2, 0]],
    [S[3] + 5.6, [35, 5.5, 21], [35, 2, 0]],
    [S[4] - 0.2, [37, 6.5, 22], [46, 2, 0]],
    [S[4] + 4.5, [43, 6.5, 23], [52, 2.2, 0]],
    [S[4] + 9, [50, 6.5, 22], [58, 2.5, 0]],
    [S[5] - 0.2, [60, 6.5, 27], [66, 3, 0]],
    [S[5] + 8.5, [67, 6, 27], [67, 3, 0]],
    [S[6] - 0.2, [75, 6.5, 22], [84, 2.8, 0]],
    [S[6] + 6.5, [79, 6.5, 22], [87, 2.6, 0]],
    [S[7] - 0.2, [100, 12, 24], [100, 2.2, -1]],
    [S[7] + 4.2, [102, 11, 22], [101, 2.2, -1]],
    [S[8] - 0.2, [116, 6.5, 27], [116, 3.2, 0]],
    [S[8] + 5, [117, 6.5, 26], [117, 3.2, 0]],
    [S[9] - 0.2, [126, 11, 26], [135, 2.8, 0]],
    [S[9] + 7, [128, 12, 25], [136, 2.8, 0]],
    [S[10] + 0.5, [100, 26, 56], [105, 1, 0]],
    [DURATION, [70, 62, 128], [70, 0, 0]],
  ];
  K.forEach((k, i) => { if (i >= K.length - 2) return; const [p, c] = [k[1], k[2]]; p[0] = c[0] + (p[0] - c[0]) * 0.8; p[2] = c[2] + (p[2] - c[2]) * 0.8; p[1] = c[1] + (p[1] - c[1]) * 0.92; });
  const V = (a) => new THREE.Vector3(...a);
  const cp = new THREE.CatmullRomCurve3(K.map((k) => V(k[1])), false, "centripetal"), cv = new THREE.CatmullRomCurve3(K.map((k) => V(k[2])), false, "centripetal");
  const param = (t) => { for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { let f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); f = f * f * (3 - 2 * f) * 0.7 + f * 0.3; return (i + f) / (K.length - 1); } return 1; };
  const vise = new THREE.Vector3();

  function poseAt(t) {
    const u = param(clamp(t, 0, DURATION));
    cp.getPoint(u, camera.position); cv.getPoint(u, vise); camera.position.y += Math.sin(t * 0.7) * 0.04; camera.lookAt(vise); camera.updateMatrixWorld();
    key.target.position.set(vise.x, 0, 0); key.position.set(vise.x - 7, 16, 11);
    const R = { seuil: 1.5, force: 0.2, exposition: 1.0, grain: 0.018, aberration: 0, vignette: 0.22, fondu: clamp(t / 0.35) };
    usn.update(t, R);
    scene.updateMatrixWorld(true);
    return R;
  }
  return { scene, camera, poseAt };
}
