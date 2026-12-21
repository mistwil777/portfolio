// Socle cinématique commun : rendu physique, éclairage d'environnement, post-production
// (halo lumineux, aberration chromatique, vignettage, grain de film) et matières.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export { THREE };
export const COL = { bg: 0x0e1013, ink: 0xe6e8eb, acc: 0x9db8dc, hot: 0xc4dcff };
// Recharge la page si la mise en page change vraiment (rotation, fenêtre redimensionnée), sauf pendant
// une vidéo : le plein écran change la taille de la fenêtre et ne doit pas renvoyer au site.
export function reloadOnResize(hauteurAussi = false) {
  const w0 = innerWidth, h0 = innerHeight; let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => {
    if (document.fullscreenElement || document.querySelector('dialog[open]')) return;
    if (Math.abs(innerWidth - w0) > 40 || (hauteurAussi && Math.abs(innerHeight - h0) > 40)) location.reload();
  }, 400); });
}
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FilmShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: .045 }, uVig: { value: 1.15 }, uAb: { value: .01 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uTime,uGrain,uVig,uAb;varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 d=vUv-.5;float r=dot(d,d);vec2 o=d*r*uAb;
      vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
      c*=1.-r*uVig;c+=(h(vUv*1024.+fract(uTime)*91.)-.5)*uGrain;gl_FragColor=vec4(max(c,0.),1.);}`
};

// Une scène complète dans un canevas : rendu, caméra, environnement et chaîne de post-production.
export function stage(canvas, o = {}) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, o.dpr ?? 1.75));
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = o.exposure ?? 1;
  const scene = new THREE.Scene();
  scene.background = o.clear ? null : new THREE.Color(COL.bg);
  if (o.fog !== 0) scene.fog = new THREE.FogExp2(COL.bg, o.fog ?? .045);
  const pm = new THREE.PMREMGenerator(ren);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = o.env ?? .9;
  const cam = new THREE.PerspectiveCamera(o.fov ?? 35, 1, .1, 300);
  const comp = new EffectComposer(ren, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  comp.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), o.bloom ?? 1.1, .6, o.threshold ?? .85);
  comp.addPass(bloom);
  const film = new ShaderPass(FilmShader);
  film.uniforms.uGrain.value = o.grain ?? .045; film.uniforms.uAb.value = o.ab ?? .01; film.uniforms.uVig.value = o.vig ?? 1.15;
  comp.addPass(film);
  comp.addPass(new OutputPass());
  const st = { ren, scene, cam, comp, bloom, film, w: 1, h: 1 };
  st.resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === st.w && h === st.h)) return;
    st.w = w; st.h = h;
    ren.setSize(w, h, false); comp.setSize(w, h);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  };
  st.render = t => { st.resize(); film.uniforms.uTime.value = t; comp.render(); };
  return st;
}

// Boucle commune : ne dessine que les scènes visibles, mesure les images par seconde.
export function run(stages, tick) {
  const vis = new Map(stages.map(s => [s, true]));
  const io = new IntersectionObserver(es => es.forEach(e => vis.set(e.target.__st, e.isIntersecting)));
  stages.forEach(s => { s.ren.domElement.__st = s; io.observe(s.ren.domElement); });
  const t0 = performance.now(), fps = window.__fps = { frames: 0, since: t0 };
  const loop = now => {
    const t = still ? 3 : (now - t0) / 1000;
    // rien à calculer quand aucune scène de la section n'est à l'écran
    // pendant une vidéo (fenêtre ouverte ou plein écran) la 3D s'arrête : tout le GPU va au lecteur
    if (!document.fullscreenElement && !document.querySelector('dialog.vdlg[open]') && stages.some(s => vis.get(s))) { tick(t); stages.forEach(s => vis.get(s) && s.render(t)); }
    fps.frames++;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Matières
export const M = {
  glass: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, transmission: 1, thickness: 1.2, roughness: .06, ior: 1.45, iridescence: 1, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 800], clearcoat: 1, clearcoatRoughness: .05, attenuationColor: new THREE.Color(COL.acc), attenuationDistance: 2.5, envMapIntensity: 1.4 }, o)),
  chrome: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xd8dde3, metalness: 1, roughness: .12, clearcoat: .6, envMapIntensity: 1.6 }, o)),
  steel: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0x8e959d, metalness: 1, roughness: .38, envMapIntensity: 1.2 }, o)),
  ceramic: (o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xe9ecef, metalness: 0, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 }, o)),
  glow: (k = 4, c = COL.acc) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: true }),
  floor: () => new THREE.MeshPhysicalMaterial({ color: 0x090b0d, metalness: .9, roughness: .3, envMapIntensity: .18 })
};

// Nuage de particules lumineuses : poussière qui scintille, ou flux en spirale vers un centre.
export function particles(n, o = {}) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = (o.r0 ?? 2) + Math.random() * ((o.r1 ?? 9) - (o.r0 ?? 2)), q = Math.sqrt(1 - u * u);
    p.set([Math.cos(a) * q * r, u * r * (o.flat ?? 1), Math.sin(a) * q * r], i * 3); s[i] = Math.random();
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(o.color ?? COL.acc) }, uSize: { value: o.size ?? 40 }, uFlow: { value: o.flow ? 1 : 0 }, uGain: { value: o.gain ?? 2.2 } },
    vertexShader: `attribute float seed;uniform float uTime,uSize,uFlow;varying float vA;
      void main(){vec3 p=position;
        if(uFlow>.5){float k=fract(seed+uTime*.05);float r=length(p.xz)*(1.-k*.92);float a=atan(p.z,p.x)+k*6.2832*1.5;p=vec3(cos(a)*r,p.y*(1.-k)*.6,sin(a)*r);vA=smoothstep(0.,.15,k)*smoothstep(1.,.8,k);}
        else{vA=.35+.65*sin(uTime*1.3+seed*40.)*.5+.5;}
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=uSize*(.35+seed*.65)/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 uColor;uniform float uGain;varying float vA;
      void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);a*=a;gl_FragColor=vec4(uColor*uGain,a*vA);}`
  });
  const pts = new THREE.Points(g, mat);
  pts.tick = t => { mat.uniforms.uTime.value = t; };
  return pts;
}

// Filament lumineux le long d'une courbe, avec impulsions qui le parcourent.
export function filament(curve, o = {}) {
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, o.r ?? .006, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(COL.acc).multiplyScalar(o.k ?? 1.4), transparent: true, opacity: o.op ?? .55, blending: THREE.AdditiveBlending, depthWrite: false })));
  const pulse = new THREE.Mesh(new THREE.SphereGeometry(o.pr ?? .025, 10, 8), M.glow(9, COL.hot));
  grp.add(pulse);
  const off = Math.random(), sp = .12 + Math.random() * .2, v = new THREE.Vector3();
  grp.tick = t => { curve.getPointAt((t * sp + off) % 1, v); pulse.position.copy(v); };
  return grp;
}

// Le noyau : sphère de verre fine, cœur lumineux, fils de lumière tressés,
// anneaux armillaires en chrome très fins et constellation de points.
export function core(scale = 1) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(.7, 96, 64), M.glass({ thickness: .5, iridescence: .6, dispersion: 1.5, roughness: .03 }));
  const heart = new THREE.Mesh(new THREE.SphereGeometry(.11, 48, 32), M.glow(1.7));
  const light = new THREE.PointLight(COL.acc, 3, 8, 1.6);
  g.add(shell, heart, light);
  const strand = (p, q, R, c, op) => new THREE.Mesh(new THREE.TorusKnotGeometry(R, .0055, 1400, 5, p, q),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.1), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  const strands = [strand(2, 3, 1.05, COL.acc, .85), strand(3, 5, 1.15, COL.hot, .55), strand(2, 7, 1.27, COL.ink, .3)];
  strands.forEach(m => g.add(m));
  const rings = [[1.6, -.25, 0], [1.68, .45, .4], [1.95, .1, -.6]].map(([r, a, b]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, .004, 8, 480), M.chrome()); m.rotation.set(Math.PI / 2 + a, b, 0); g.add(m); return m;
  });
  const n = 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996, r = 1.42; pos.set([Math.cos(a) * q * r, y * r, Math.sin(a) * q * r], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dots = new THREE.Points(pg, new THREE.PointsMaterial({ color: new THREE.Color(COL.hot), size: 2.6, sizeAttenuation: false, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(dots);
  g.scale.setScalar(scale);
  g.tick = t => {
    strands.forEach((m, i) => m.rotation.set(t * (.04 + i * .025), t * (.07 - i * .015), i * .9));
    shell.rotation.y = t * .08; heart.scale.setScalar(1 + Math.sin(t * 2.2) * .07);
    rings[0].rotation.z = t * .1; rings[1].rotation.z = -t * .07; rings[2].rotation.z = t * .04; dots.rotation.y = -t * .025;
  };
  return g;
}

// Parallaxe douce de la caméra à la souris.
export function parallax() {
  const m = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { m.x = e.clientX / innerWidth - .5; m.y = e.clientY / innerHeight - .5; }, { passive: true });
  m.step = () => { m.sx += (m.x - m.sx) * .05; m.sy += (m.y - m.sy) * .05; };
  return m;
}
