// Post-traitement maison (le bundle Three n'a pas d'EffectComposer) : bloom HDR multi-niveaux,
// aberration chromatique, vignette, grain déterministe, tone mapping ACES. Partagé par les 7 vidéos.
const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const SEUIL = `uniform sampler2D tSrc; uniform float seuil, genou; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv).rgb; float l = max(c.r, max(c.g, c.b));
  float s = clamp(l - seuil + genou, 0.0, 2.0 * genou); s = s * s / (4.0 * genou + 1e-4);
  float k = max(s, l - seuil) / max(l, 1e-4); gl_FragColor = vec4(min(c * k, vec3(40.0)), 1.0); }`;

const FLOU = `uniform sampler2D tSrc; uniform vec2 dir; varying vec2 vUv;
void main(){ vec3 c = texture2D(tSrc, vUv).rgb * 0.2270270270;
  c += texture2D(tSrc, vUv + dir * 1.3846153846).rgb * 0.3162162162; c += texture2D(tSrc, vUv - dir * 1.3846153846).rgb * 0.3162162162;
  c += texture2D(tSrc, vUv + dir * 3.2307692308).rgb * 0.0702702703; c += texture2D(tSrc, vUv - dir * 3.2307692308).rgb * 0.0702702703;
  gl_FragColor = vec4(c, 1.0); }`;

const FINAL = `uniform sampler2D tScene, b0, b1, b2, b3, b4; uniform float force, exposition, grain, frame, aberration, vignette, fondu;
varying vec2 vUv;
vec3 RRT(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){ const mat3 I = mat3(vec3(0.59719,0.07600,0.02840), vec3(0.35458,0.90834,0.13383), vec3(0.04823,0.01566,0.83777));
  const mat3 O = mat3(vec3(1.60475,-0.10208,-0.00327), vec3(-0.53108,1.10813,-0.07276), vec3(-0.07367,-0.00605,1.07602));
  c *= exposition / 0.6; return clamp(O * RRT(I * c), 0.0, 1.0); }
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 d = vUv - 0.5; float r2 = dot(d, d);
  vec2 o = d * aberration * r2;
  vec3 c = vec3(texture2D(tScene, vUv + o).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv - o).b);
  vec3 b = texture2D(b0, vUv).rgb * 0.9 + texture2D(b1, vUv).rgb * 0.8 + texture2D(b2, vUv).rgb * 0.7 + texture2D(b3, vUv).rgb * 0.6 + texture2D(b4, vUv).rgb * 0.5;
  c += b * force;
  c = aces(c);
  c *= 1.0 - vignette * smoothstep(0.12, 0.62, r2 * 1.6);
  c = srgb(c) * fondu;
  c += (h(vUv * 1000.0 + frame * 0.618) - 0.5) * grain;
  gl_FragColor = vec4(c, 1.0); }`;

export function createPost(THREE, renderer, W, H) {
  const rt = (w, h, msaa = 0) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaa, depthBuffer: msaa > 0 });
  const scene = rt(W, H, 4);
  const niveaux = [];
  for (let i = 0; i < 5; i++) { const w = Math.max(4, W >> (i + 1)), h = Math.max(4, H >> (i + 1)); niveaux.push({ a: rt(w, h), b: rt(w, h), w, h }); }
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
  const mSeuil = pass(SEUIL, { tSrc: { value: null }, seuil: { value: 1.0 }, genou: { value: 0.5 } });
  const mFlou = pass(FLOU, { tSrc: { value: null }, dir: { value: new THREE.Vector2() } });
  const mFinal = pass(FINAL, {
    tScene: { value: scene.texture }, b0: { value: niveaux[0].a.texture }, b1: { value: niveaux[1].a.texture }, b2: { value: niveaux[2].a.texture },
    b3: { value: niveaux[3].a.texture }, b4: { value: niveaux[4].a.texture }, force: { value: 0.55 }, exposition: { value: 1.05 },
    grain: { value: 0.035 }, frame: { value: 0 }, aberration: { value: 0.012 }, vignette: { value: 0.55 }, fondu: { value: 1 },
  });
  const tirer = (mat, cible) => { quad.material = mat; renderer.setRenderTarget(cible); renderer.render(quad, cam); };

  function render(sc, camera, { frame = 0, reglages = {} } = {}) {
    renderer.setRenderTarget(scene); renderer.render(sc, camera);
    mSeuil.uniforms.seuil.value = reglages.seuil ?? 1.0;
    let src = scene.texture;
    for (const n of niveaux) {
      if (src === scene.texture) { mSeuil.uniforms.tSrc.value = src; tirer(mSeuil, n.a); }
      else { mFlou.uniforms.tSrc.value = src; mFlou.uniforms.dir.value.set(0, 0); tirer(mFlou, n.a); }
      mFlou.uniforms.tSrc.value = n.a.texture; mFlou.uniforms.dir.value.set(1 / n.w, 0); tirer(mFlou, n.b);
      mFlou.uniforms.tSrc.value = n.b.texture; mFlou.uniforms.dir.value.set(0, 1 / n.h); tirer(mFlou, n.a);
      src = n.a.texture;
    }
    const u = mFinal.uniforms;
    u.frame.value = frame;
    for (const k of ["force", "exposition", "grain", "aberration", "vignette", "fondu"]) if (reglages[k] !== undefined) u[k].value = reglages[k];
    tirer(mFinal, null);
  }
  return { render };
}
