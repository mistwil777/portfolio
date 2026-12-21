// Scène 1 : le cahier des charges arrive en trois formats (PDF, page web, image). Un faisceau les lit,
// ils se dissolvent en flux de particules qui convergent vers un noyau lumineux.
import { COUL, ramp, lerp, clamp, pulse, prng, easeOutBack } from "../kit.js";

export default function lecture({ THREE, scene, kit, S, X }) {
  const { M, add, groupe, neon, sprite, ecran, cadreHolo, additif, halo } = kit;
  const t1 = S[0]; // 4.0
  const g = groupe(X.lecture, 0, 0);
  const NOYAU = new THREE.Vector3(X.lecture + 6, 2.7, 0);

  // --- trois documents holographiques ---------------------------------------------
  const lignes = (c, x, y, w, n, pas, coul) => { c.fillStyle = coul; for (let i = 0; i < n; i++) c.fillRect(x, y + i * pas, w * (0.55 + ((i * 37) % 9) / 20), pas * 0.32); };
  const dessins = [
    (c, w, h) => { // PDF
      cadreHolo(c, w, h, COUL.encre); c.fillStyle = COUL.rouge; c.fillRect(w * 0.08, h * 0.06, w * 0.3, h * 0.08);
      c.fillStyle = "#fff"; c.font = `800 ${Math.round(h * 0.06)}px 'Work Sans'`; c.fillText("PDF", w * 0.12, h * 0.12);
      c.fillStyle = COUL.encre; c.font = `800 ${Math.round(h * 0.075)}px 'Big Shoulders Display'`; c.fillText("CAHIER DES CHARGES", w * 0.08, h * 0.26);
      lignes(c, w * 0.08, h * 0.34, w * 0.8, 12, h * 0.05, "rgba(230,232,235,0.55)");
    },
    (c, w, h) => { // page web
      cadreHolo(c, w, h, COUL.ia); c.fillStyle = COUL.ia + "55"; c.fillRect(8, 8, w - 16, h * 0.1);
      for (let i = 0; i < 3; i++) { c.fillStyle = COUL.ia; c.beginPath(); c.arc(w * (0.06 + i * 0.05), h * 0.055, h * 0.018, 0, 7); c.fill(); }
      c.fillStyle = "rgba(53,214,255,0.25)"; c.fillRect(w * 0.08, h * 0.17, w * 0.84, h * 0.22);
      c.fillStyle = COUL.ia; c.font = `800 ${Math.round(h * 0.07)}px 'Big Shoulders Display'`; c.fillText("SITE CLIENT", w * 0.12, h * 0.3);
      lignes(c, w * 0.08, h * 0.46, w * 0.38, 9, h * 0.05, "rgba(53,214,255,0.6)"); c.fillStyle = "rgba(53,214,255,0.3)"; c.fillRect(w * 0.54, h * 0.46, w * 0.38, h * 0.42);
    },
    (c, w, h) => { // image / maquette
      cadreHolo(c, w, h, COUL.code); c.fillStyle = "rgba(255,176,58,0.18)"; c.fillRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84);
      c.fillStyle = COUL.code; c.beginPath(); c.moveTo(w * 0.1, h * 0.88); c.lineTo(w * 0.38, h * 0.5); c.lineTo(w * 0.56, h * 0.7); c.lineTo(w * 0.7, h * 0.56); c.lineTo(w * 0.9, h * 0.88); c.closePath(); c.fill();
      c.beginPath(); c.arc(w * 0.72, h * 0.28, h * 0.08, 0, 7); c.fill();
    },
  ];
  const docs = dessins.map((d, i) => {
    const e = ecran(2.0, 2.6, d, { parent: g, px: 260 }); e.userData.maj({});
    e.position.set((i - 1) * 2.6, 2.8, i === 1 ? -0.6 : 0); e.rotation.y = (1 - i) * 0.22;
    return e;
  });
  const apparition = [t1 + 3.2, t1 + 4.2, t1 + 5.0]; // « des PDF, des pages web, des images »
  // faisceau de lecture vertical
  const lecteur = add(new THREE.PlaneGeometry(0.08, 3.4), additif(COUL.ia, 1), 0, 2.8, 0.4, g, false);
  const lecteurHalo = add(new THREE.PlaneGeometry(1.2, 3.6), additif(COUL.ia, 0.3, halo), 0, 2.8, 0.38, g, false);

  // --- particules : chaque document se dissout vers le noyau ----------------------------
  const N = 900, r = prng(41), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), info = [];
  const couleurs = [COUL.encre, COUL.ia, COUL.code].map((c) => new THREE.Color(c));
  for (let i = 0; i < N; i++) {
    const d = i % 3, u = r() - 0.5, v = r() - 0.5, de = r();
    info.push({ d, u: u * 2.0, v: v * 2.6, de, ctrl: new THREE.Vector3(r() - 0.5, r() * 2, r() - 0.5) });
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const nuage = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.07, vertexColors: true, map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  nuage.frustumCulled = false; scene.add(nuage);
  // noyau
  const noyau = groupe(0, 0, 0);
  const coeur = add(new THREE.IcosahedronGeometry(0.42, 2), neon(COUL.ia, 5), 0, 0, 0, noyau, false);
  const cage = add(new THREE.IcosahedronGeometry(0.75, 1), new THREE.MeshBasicMaterial({ color: COUL.ia, wireframe: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 0, 0, noyau, false);
  const noyauHalo = sprite(COUL.ia, 3.2, 0.7, noyau);
  const lumNoyau = new THREE.PointLight(COUL.ia, 0, 9, 1.6); noyau.add(lumNoyau);
  const P = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();

  return {
    noyau, NOYAU,
    update(t, R) {
      const actif = t > t1 - 1 && t < S[1] + 2;
      g.visible = nuage.visible = actif; noyau.visible = actif;
      if (!actif) return;
      const dissout = t1 + 6.3; // « ATLAS commence par tout lire » puis absorption
      docs.forEach((e, i) => {
        const a = easeOutBack(ramp(t, apparition[i], apparition[i] + 0.5)), part = ramp(t, dissout + i * 0.25, dissout + 0.6 + i * 0.25);
        e.scale.set(Math.max(0.001, a), Math.max(0.001, a * (1 - part)), 1);
        e.material.opacity = (1 - part) * (0.85 + 0.15 * Math.sin(t * 9 + i));
        e.position.y = 2.8 + 0.08 * Math.sin(t * 1.3 + i);
        e.updateWorldMatrix(true, false);
      });
      // lecture : balayage gauche → droite
      const lit = ramp(t, t1 + 5.2, t1 + 6.4);
      lecteur.position.x = lecteurHalo.position.x = lerp(-3.8, 3.8, lit); lecteur.visible = lecteurHalo.visible = lit > 0 && lit < 1;
      // particules
      for (let i = 0; i < N; i++) {
        const k = info[i], e = docs[k.d], depart = dissout + k.d * 0.25 + k.de * 0.5, p = ramp(t, depart, depart + 1.3 + k.de * 0.4);
        A.set(k.u, k.v, 0.02).applyMatrix4(e.matrixWorld);
        B.copy(A).lerp(NOYAU, 0.5).add(k.ctrl);
        // Bézier quadratique A → B → noyau
        P.copy(A).multiplyScalar((1 - p) ** 2).addScaledVector(B, 2 * p * (1 - p)).addScaledVector(NOYAU, p * p);
        pos.set([P.x, P.y, P.z], i * 3);
        const on = t > depart ? (1 - ramp(t, depart + 1.2, depart + 1.8)) * 2.5 : 0, c = couleurs[k.d];
        col.set([c.r * on, c.g * on, c.b * on], i * 3);
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      // noyau : grossit en absorbant, puis glisse vers la station de découpage (géré par decoupe.js après S[1])
      const charge = ramp(t, dissout + 0.6, dissout + 2.2);
      noyau.position.copy(NOYAU);
      noyau.scale.setScalar(Math.max(0.001, 0.3 + 0.9 * charge));
      coeur.rotation.set(t * 0.6, t * 0.9, 0); cage.rotation.set(-t * 0.4, t * 0.3, 0);
      lumNoyau.intensity = 6 + 20 * charge; noyauHalo.material.opacity = 0.3 + 0.5 * charge;
      R.force = Math.max(R.force, 0.6 + 0.2 * charge);
    },
  };
}
