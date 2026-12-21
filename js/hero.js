// Ouverture : le portrait de Wilfried, dessiné en milliers de points de lumière.
// Les points s'assemblent à l'arrivée, s'écartent sous la souris, et un balayage lumineux parcourt le visage.
import { THREE, COL, stage, run, particles, parallax, still } from './fx.js?v=18';

const mouse = parallax();
const H = stage(document.getElementById('hero'), { bloom: .32, threshold: .7, fog: 0, exposure: 1, env: .2, grain: .035 });
H.cam.position.set(0, 0, 14);
const world = new THREE.Group(); H.scene.add(world);
const dust = particles(1800, { r0: 5, r1: 22, size: 40, gain: .6 }); H.scene.add(dust);

// Carte du visage : canal rouge = lumière, alpha = détourage.
// Portrait affiché : lunettes (?portrait=sourire ou ?portrait=chemise pour les autres versions). head = ellipse de la tête sur la carte (px).
const PORTRAITS = {
  chemise: { src: 'assets/portrait/visage-chemise.png', head: [153, 134, 74, 119] },
  sourire: { src: 'assets/portrait/visage-sourire.png', head: [144, 111, 64, 98] },
  lunettes: { src: 'assets/portrait/visage-lunettes.png', head: [128, 162, 102, 151] }
};
const PT = PORTRAITS[new URLSearchParams(location.search).get('portrait')] || PORTRAITS.lunettes;
const load = async (n = 3) => { const i = new Image(); i.src = PT.src + '?v=3' + (n < 3 ? '&r=' + n : ''); try { await i.decode(); return i; } catch (e) { if (!n) throw e; await new Promise(r => setTimeout(r, 400)); return load(n - 1); } };
const img = await load();
const cw = img.width, ch = img.height, cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
cx.canvas.width = cw; cx.canvas.height = ch; cx.drawImage(img, 0, 0);
const px = cx.getImageData(0, 0, cw, ch).data;

const HEIGHT = 9, k = HEIGHT / ch, STEP = innerWidth < 700 ? 1.8 : 1.35;
const P = [], S = [], A = [], Q = [], D = [];
for (let y = 0; y < ch; y += STEP) for (let x = 0; x < cw; x += STEP) {
  const jx = x + (Math.random() - .5) * STEP * .9, jy = y + (Math.random() - .5) * STEP * .9;
  const i = (Math.min(ch - 1, jy | 0) * cw + Math.min(cw - 1, jx | 0)) * 4, a = px[i + 3] / 255, l = px[i] / 255;
  if (a < .08 || Math.random() > a) continue;
  if (Math.random() > .22 + l * .9) continue; // les zones sombres gardent moins de points : le visage se lit par la densité
  const X = (jx - cw / 2) * k, Y = (ch / 2 - jy) * k;
  // relief : une tête en ellipsoïde, le nez et les pommettes avancent avec la lumière
  const [hx, hy, hrx, hry] = PT.head, ex = (jx - hx) / (hrx * 1.15), ey = (jy - hy) / (hry * 1.1);
  const z = jy < hy + hry * .9 ? Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey)) * 1.6 + l * .35 : Math.sqrt(Math.max(0, 1 - ((jx - hx) / (cw * .6)) ** 2)) * .9 + l * .2;
  P.push(X, Y, z); S.push(l); A.push(a);
  const u = Math.random() * 2 - 1, t = Math.random() * 6.2832, r = 9 + Math.random() * 10, q = Math.sqrt(1 - u * u);
  Q.push(Math.cos(t) * q * r, u * r, Math.sin(t) * q * r - 4); D.push(Math.random());
}
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
g.setAttribute('lum', new THREE.Float32BufferAttribute(S, 1));
g.setAttribute('alpha', new THREE.Float32BufferAttribute(A, 1));
g.setAttribute('from', new THREE.Float32BufferAttribute(Q, 3));
g.setAttribute('seed', new THREE.Float32BufferAttribute(D, 1));
const U = {
  uTime: { value: 0 }, uIntro: { value: still ? 1 : 0 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uForce: { value: 0 },
  uPx: { value: H.ren.getPixelRatio() }, uSize: { value: 2.2 }, uInk: { value: new THREE.Color(COL.ink) }, uAcc: { value: new THREE.Color(COL.hot) }
};
const mat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
  vertexShader: `attribute float lum,alpha,seed;attribute vec3 from;
    uniform float uTime,uIntro,uForce,uPx,uSize;uniform vec3 uMouse;varying float vA,vL,vScan;
    void main(){
      float d=clamp((uIntro-seed*.45)/.55,0.,1.);d=d*d*(3.-2.*d);
      vec3 p=mix(from,position,d);
      p.z+=sin(position.y*1.7+uTime*1.1)*.05+sin(position.x*2.3-uTime*.8)*.04;
      vec2 v=p.xy-uMouse.xy;float r=length(v),f=exp(-r*r*4.)*uForce;
      p.xy+=normalize(v+1e-4)*f*.55;p.z+=f*.9;
      float s=fract(uTime*.09);vScan=exp(-pow((position.y/4.2+1.)*.5-1.+s*1.4-.2,2.)*900.);
      vL=lum;vA=alpha*(.35+.65*d)*(1.-f*.35);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_PointSize=uSize*uPx*(.5+lum*.95+vScan*.4)*(14./-mv.z);
      gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `uniform vec3 uInk,uAcc;varying float vA,vL,vScan;
    void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=smoothstep(.5,.32,r);
      vec3 c=mix(uInk*.55,uInk,vL)+uAcc*vScan*.7;gl_FragColor=vec4(c,a*vA*(.18+vL*.62+vScan*.35));}`
});
const face = new THREE.Points(g, mat); world.add(face);

// Souris : point d'impact sur le plan du visage
const heroEl = document.querySelector('.hero'), ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.2), hit = new THREE.Vector3();
let inside = false, moved = false;
addEventListener('pointermove', () => { moved = true; }, { once: true, passive: true });
heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); inside = true; });
heroEl.addEventListener('pointerleave', () => { inside = false; });

run([H], t => {
  mouse.step();
  const wide = H.w > 900;
  // Grand écran : le portrait occupe le tiers droit, posé sur le bas de l'écran, jamais sous le texte.
  const vh = 2 * Math.tan(H.cam.fov * Math.PI / 360) * 14, vw = vh * H.w / H.h, ow = cw * k;
  const sc = wide ? Math.min(vh * .92 / HEIGHT, vw * .4 / ow) : .6;
  const tx = wide ? vw / 2 - ow * sc / 2 - vw * .04 : 0, ty = wide ? -vh / 2 + HEIGHT * sc / 2 : -2.9;
  world.position.x += (tx - world.position.x) * .08; world.position.y = ty; world.scale.setScalar(sc);
  // De face quand la souris est sur le visage (ou n'a pas encore bougé) ; elle ne tourne que vers la gauche,
  // car une rotation vers la droite écrase le portrait.
  const fx = world.position.x / vw, d = moved ? Math.min(0, mouse.x - fx + .1) : 0;
  world.rotation.y += (d * .5 - world.rotation.y) * .06;
  world.rotation.x = mouse.sy * .2;
  H.cam.lookAt(0, 0, 0);
  U.uTime.value = t; dust.tick(t);
  if (!still) U.uIntro.value = Math.min(1, U.uIntro.value + .011);
  world.updateMatrixWorld(); H.cam.updateMatrixWorld();
  ray.setFromCamera(ptr, H.cam);
  if (inside && ray.ray.intersectPlane(plane.clone().applyMatrix4(world.matrixWorld), hit)) U.uMouse.value.copy(world.worldToLocal(hit));
  U.uForce.value += ((inside && !still ? 1 : 0) - U.uForce.value) * .08;
});
