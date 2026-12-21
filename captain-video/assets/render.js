// Rendu raster du monde ATLAS, piloté par l'horloge HyperFrames (hf-seek).
import * as THREE from "./vendor/three-path-tracer.min.js";
import { createScene } from "./world.js";
import { createPost } from "./post.js";

const canvas = document.getElementById("c3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(1920, 1080, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
const post = createPost(THREE, renderer, 1920, 1080);

let monde = null;
const px = new Uint8Array(4);
const attendGpu = () => { const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };

async function setup() {
  await Promise.all([
    document.fonts.load("800 100px 'Big Shoulders Display'"),
    document.fonts.load("500 40px 'Work Sans'"),
  ]);
  monde = await createScene(THREE, { aspect: 1920 / 1080 });
  monde.poseAt(0);
  await renderer.compileAsync(monde.scene, monde.camera);
  draw(0);
}

function draw(t) { const reglages = monde.poseAt(t); post.render(monde.scene, monde.camera, { frame: Math.round(t * 30), reglages }); attendGpu(); }

const ready = setup();
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["scene-3d"] = ready;
let file = ready;
window.addEventListener("hf-seek", (e) => {
  const t = e.detail.time;
  file = file.catch(() => {}).then(() => ready).then(() => draw(t));
  e.detail.waitUntil(file);
});
