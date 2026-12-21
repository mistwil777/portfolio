// Le monde ATLAS v2 : un hall-usine sombre traversé en un plan-séquence de 92,5 s.
// Chaque station vit dans assets/stations/*.js et expose update(t). poseAt(t) ne dépend que de t.
import { makeKit, COUL, clamp, lerp } from "./kit.js";
import { DURATION, S } from "./timing.js";
import intro from "./stations/intro.js";
import fabrique from "./stations/fabrique.js";
import juge from "./stations/juge.js";
import lecture from "./stations/lecture.js";
import decoupe from "./stations/decoupe.js";
import outils from "./stations/outils.js";
import pipeline from "./stations/pipeline.js";
import graphe from "./stations/graphe.js";
import biblio from "./stations/biblio.js";

export { DURATION };
// abscisse de chaque station le long du hall
export const X = { intro: 0, lecture: 16, decoupe: 30, memoire: 42, fabrique: 50, outils: 66, juge: 84, pipeline: 102, graphe: 120, biblio: 152 };

export function createScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COUL.fond);
  scene.fog = new THREE.FogExp2(COUL.fond, 0.022);
  scene.environment = environnement(THREE);
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(32, aspect, 0.1, 400);
  const kit = makeKit(THREE, scene);
  const { M, add, neon, poussiere } = kit;

  // --- le hall ---------------------------------------------------------------
  const grille = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#ffffff"; g.globalAlpha = 0.5; g.lineWidth = 2;
    g.strokeRect(0, 0, 512, 512); g.globalAlpha = 0.15; g.lineWidth = 1; for (let i = 64; i < 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 20); t.anisotropy = 16; return t;
  })();
  const matSol = M.sol.clone(); matSol.emissive = new THREE.Color(COUL.acier); matSol.emissiveMap = grille; matSol.emissiveIntensity = 0.22;
  const sol = add(new THREE.PlaneGeometry(240, 80), matSol, 70, 0, 0); sol.rotation.x = -Math.PI / 2; sol.castShadow = false;
  // piliers et poutres rythment la profondeur
  for (let x = -12; x <= 126; x += 9) for (const z of [-15, 15]) {
    add(new THREE.BoxGeometry(0.9, 16, 0.9), M.graphite, x, 8, z);
    add(new THREE.BoxGeometry(0.06, 12, 0.06), neon(COUL.acier, 2.2), x + (z < 0 ? 0.48 : -0.48), 7, z + (z < 0 ? 0.48 : -0.48));
  }
  for (let x = -12; x <= 126; x += 9) add(new THREE.BoxGeometry(0.6, 0.8, 30), M.graphite, x, 15.6, 0);
  // bandes lumineuses au sol, le long du parcours
  for (const z of [-4.2, 4.2]) add(new THREE.BoxGeometry(180, 0.02, 0.06), neon(COUL.acier, 1.2), 70, 0.011, z, scene, false);
  const poussieres = poussiere(2400, [-14, 160], [0.2, 12], [-13, 13], COUL.acier, { taille: 0.06, force: 0.9 });

  // --- lumières globales ---------------------------------------------------------
  scene.add(new THREE.HemisphereLight("#b9c6d6", "#0b0c0f", 0.35));
  const key = new THREE.DirectionalLight("#dfe7f2", 1.6);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 12, bottom: -8, near: 1, far: 60 });
  scene.add(key, key.target);

  // --- stations ----------------------------------------------------------------
  const ctx = { THREE, scene, kit, S, X, camera };
  const lec = lecture(ctx);
  const stations = [intro(ctx), lec, decoupe({ ...ctx, noyau: lec.noyau }), fabrique(ctx), outils(ctx), juge(ctx), pipeline(ctx), graphe(ctx), biblio(ctx)];

  // --- caméra : un seul plan-séquence ----------------------------------------------
  // [temps, position, cible]
  const K = [
    [0, [0.6, 1.5, 4.4], [0, 1.7, 0]],
    [2.2, [0.2, 2.3, 7.0], [0, 2.3, 0]],
    [4.4, [-0.6, 3.6, 14.5], [0, 4.4, -2]],
    [6.6, [10, 3.4, 11], [15, 2.8, 0]],
    [9.0, [15, 3.1, 9.2], [16, 2.8, 0]],
    [11.2, [17.5, 3.2, 9.0], [18.5, 2.7, 0]],
    [12.6, [21.5, 3.2, 8.4], [23, 2.6, 0]],
    [14.0, [25.5, 3.5, 8.6], [28, 2.4, 0]],
    [16.6, [29.5, 4.2, 9.2], [32, 1.6, 0]],
    [18.6, [32.6, 2.8, 5.8], [32.5, 1.5, -1]],
    [20.4, [39, 3.4, 9.2], [42, 3.3, -3]],
    [23.6, [43.2, 3.3, 8.6], [42.6, 3.2, -3]],
    [26.0, [46.8, 3.0, 6.4], [50, 2.2, 0]],
    [28.6, [52.6, 2.6, 5.4], [50, 2.2, 0]],
    [32.2, [50.6, 2.6, 7.4], [50, 2.2, 0]],
    [34.0, [63, 3.6, 12.5], [66, 2.8, 0]],
    [38.6, [67, 3.4, 11.5], [67, 2.8, 0]],
    [41.0, [73.5, 3.6, 8.5], [76, 3.2, -1.2]],
    [43.0, [80.4, 3.2, 8.2], [84, 2.6, 0]],
    [45.6, [86.8, 2.0, 5.8], [84, 2.2, 0]],
    [48.0, [84.2, 2.8, 9.6], [84, 2.8, 0]],
    [50.6, [81.6, 2.4, 7.0], [84, 2.0, 0]],
    [53.6, [84.2, 2.8, 9.8], [84, 2.8, 0]],
    [55.6, [95, 3.8, 11.5], [99, 1.6, 0]],
    [58.4, [101, 2.6, 8.5], [101, 1.4, 0]],
    [60.6, [102.5, 2.6, 7.6], [102, 2.0, 0]],
    [63.2, [102, 4.2, 12.5], [102, 3.2, -1]],
    [65.6, [102, 6.0, 15.5], [102, 4.8, -2.6]],
    [68.0, [115.5, 5.5, 9], [120, 6, -2]],
    [72.6, [118.6, 6.0, 4.8], [120.8, 5.8, -2]],
    [74.0, [130, 5.0, 6], [140, 2.5, 2]],
    [76.6, [145.6, 2.2, 8.2], [145.6, 1.6, 2]],
    [79.0, [147, 3.6, 12.5], [148, 4, -4]],
    [81.6, [152.5, 6.5, 20], [152, 7, -10]],
    [84.6, [154, 8, 28], [152, 7, -10]],
    [92.5, [152, 10.5, 36], [152, 8, -10]],
  ];
  const V = (a) => new THREE.Vector3(...a);
  const courbePos = new THREE.CatmullRomCurve3(K.map((k) => V(k[1])), false, "centripetal");
  const courbeVise = new THREE.CatmullRomCurve3(K.map((k) => V(k[2])), false, "centripetal");
  const param = (t) => {
    for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) {
      let f = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); f = f * f * (3 - 2 * f) * 0.6 + f * 0.4; return (i + f) / (K.length - 1);
    }
    return 1;
  };
  const vise = new THREE.Vector3();

  function poseAt(t) {
    const u = param(clamp(t, 0, DURATION));
    courbePos.getPoint(u, camera.position); courbeVise.getPoint(u, vise);
    camera.position.y += Math.sin(t * 0.7) * 0.04; // respiration de caméra à l'épaule
    camera.lookAt(vise);
    camera.updateMatrixWorld();
    key.position.set(vise.x - 7, 16, 11); key.target.position.set(vise.x, 0, vise.z);
    poussieres.userData.maj(t);
    const reglages = { seuil: 1.0, force: 0.6, exposition: 1.05, fondu: clamp(t / 0.35) };
    for (const s of stations) s.update(t, reglages);
    scene.updateMatrixWorld(true);
    return reglages;
  }
  return { scene, camera, poseAt };
}

function environnement(THREE) {
  const w = 256, h = 128, px = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h, i = (y * w + x) * 4;
    const blanc = Math.exp(-(((u - 0.2) / 0.06) ** 4) - ((v - 0.3) / 0.12) ** 4) * 3;
    const acier = Math.exp(-(((u - 0.7) / 0.05) ** 4) - ((v - 0.38) / 0.16) ** 4) * 2.2;
    const violet = Math.exp(-(((u - 0.45) / 0.04) ** 4) - ((v - 0.45) / 0.1) ** 4) * 1.2;
    const base = 0.02 + 0.04 * Math.max(0, Math.cos(v * Math.PI));
    px[i] = base + blanc + acier * 0.62 + violet * 0.6; px[i + 1] = base + blanc + acier * 0.76 + violet * 0.4; px[i + 2] = base + blanc + acier * 0.91 + violet; px[i + 3] = 1;
  }
  const t = new THREE.DataTexture(px, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true; return t;
}
