// THÈME UNIQUE de la vidéo Déclic : couleurs, polices, textes d'ambiance, décor (ville néon) et personnage (Neko-sensei).
// Pour tourner une variante (autre univers d'élève) : dupliquer ce fichier, changer THEME.c / THEME.neko / THEME.ville
// et pointer l'import de world.js dessus. Aucune scène ne contient de couleur en dur.
import { prng, lerp, clamp } from "./kit.js";

export const THEME = {
  nom: "nuit-neon-japon",
  c: {
    nuit: "#0e0a22", panneau: "#16112e", ligne: "#2c2552", papier: "#fffdf8", encre: "#0b0b0f", texte: "#f1eeff", doux: "#b6aee0",
    rose: "#ff3d8b", cyan: "#3df2ff", citron: "#b6ff3d", ambre: "#ffb800", violet: "#7b2cff", ok: "#3be37a", danger: "#ff5470",
    sol: "#140e30", brume: "#2a1450", ciel: ["#0e0a22", "#2b1259", "#8a2f7a", "#ff7a6b"],
  },
  neko: { pelage: "#ff9d3c", ventre: "#ffe6bf", oreille: "#ff7fae", oeil: "#1a1030", pull: "#7b2cff", lunettes: "#3df2ff", anneau: "#3df2ff" },
  police: { titre: "'Big Shoulders Display'", jp: "'Yu Gothic','Meiryo','MS Gothic','Noto Sans JP',sans-serif", texte: "'Segoe UI','Work Sans',Arial,sans-serif" },
  ville: { graine: 11, x0: -45, x1: 235, rangs: [{ z: -22, hmin: 6, hmax: 20, l: [3, 7] }, { z: -38, hmin: 12, hmax: 34, l: [5, 10] }], teintes: ["#ff3d8b", "#3df2ff", "#ffb800", "#7b2cff", "#b6ff3d"] },
  etiquettes: { justifier: ["JUSTIFIER", "証明"], exploiter: ["EXPLOITER", "資料"], conclure: ["CONCLURE", "結論"] },
};
export const C = THEME.c;

// ---- petits outils de dessin canvas communs aux scènes ----
export const police = (px, poids = 700, fam = THEME.police.texte) => `${poids} ${px}px ${fam}`;
export function txt(g, s, x, y, px, col = C.texte, { poids = 700, fam = THEME.police.texte, align = "left", base = "alphabetic" } = {}) {
  g.font = police(px, poids, fam); g.fillStyle = col; g.textAlign = align; g.textBaseline = base; g.fillText(s, x, y);
}
export function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export const jp = (g, s, x, y, px, col, align = "left") => txt(g, s, x, y, px, col, { fam: THEME.police.jp, align });

// ---- décor : ciel dégradé, sol à grille néon, deux rangées d'immeubles pixel-art ----
export function construireDecor({ THREE, scene, kit }) {
  const { add } = kit;
  // ciel : sphère dégradée (violet nuit → rose → orange à l'horizon), sans brouillard
  const cv = document.createElement("canvas"); cv.width = 4; cv.height = 256; const g = cv.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256); C.ciel.forEach((c, i) => gr.addColorStop(i / (C.ciel.length - 1) * 0.92, c)); gr.addColorStop(1, C.ciel[3]);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, toneMapped: false }));
  ciel.position.set(95, -20, 0); ciel.scale.set(1.3, 1, 1); scene.add(ciel);

  // sol : grille rose émissive sur fond nuit, légèrement réfléchissant
  const gc = document.createElement("canvas"); gc.width = gc.height = 256; const q = gc.getContext("2d");
  q.fillStyle = "#000"; q.fillRect(0, 0, 256, 256); q.strokeStyle = C.rose; q.lineWidth = 3; q.strokeRect(0, 0, 256, 256);
  q.strokeStyle = C.violet; q.lineWidth = 1.5; q.beginPath(); q.moveTo(128, 0); q.lineTo(128, 256); q.moveTo(0, 128); q.lineTo(256, 128); q.stroke();
  const gt = new THREE.CanvasTexture(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(70, 28); gt.anisotropy = 8; gt.colorSpace = THREE.SRGBColorSpace;
  const sol = add(new THREE.PlaneGeometry(280, 112), new THREE.MeshStandardMaterial({ color: C.sol, roughness: 0.28, metalness: 0.6, emissive: "#ffffff", emissiveMap: gt, emissiveIntensity: 0.33 }), 95, 0, -6, scene, false);
  sol.rotation.x = -Math.PI / 2;

  // immeubles : fenêtres allumées en cases (pixel-art), teintes néon
  const r = prng(THEME.ville.graine), fen = [];
  for (let i = 0; i < 14; i++) {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128; const k = c.getContext("2d"); k.fillStyle = "#000"; k.fillRect(0, 0, 64, 128);
    const col = THEME.ville.teintes[i % THEME.ville.teintes.length];
    for (let y = 4; y < 124; y += 8) for (let x = 4; x < 60; x += 8) if (r() > 0.6) { k.fillStyle = r() > 0.85 ? col : (r() > 0.5 ? "#ffe9a8" : "#7d6bd6"); k.fillRect(x, y, 4, 5); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; fen.push(t);
  }
  const mats = fen.map((t, i) => new THREE.MeshStandardMaterial({ color: "#1d1445", roughness: 0.7, metalness: 0.2, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.85 }));
  const enseignes = [];
  for (const rang of THEME.ville.rangs) {
    for (let x = THEME.ville.x0; x < THEME.ville.x1;) {
      const w = lerp(rang.l[0], rang.l[1], r()), h = lerp(rang.hmin, rang.hmax, r()), d = lerp(4, 8, r());
      const geo = new THREE.BoxGeometry(w, h, d); const uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * w * 0.22, uv.getY(j) * h * 0.22);
      add(geo, mats[Math.floor(r() * mats.length)], x + w / 2, h / 2, rang.z, scene, false);
      if (r() > 0.6) { const a = add(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6), kit.M.acier, x + w / 2, h + 1.25, rang.z, scene, false); kit.sprite(C.danger, 0.7, 0.9, scene).position.set(x + w / 2, h + 2.5, rang.z); }
      if (r() > 0.55) { // enseigne verticale néon
        const col = THEME.ville.teintes[Math.floor(r() * 5)], e = add(new THREE.BoxGeometry(0.35, lerp(2, 5, r()), 0.2), kit.neon(col, 2.6), x + w / 2 + w * 0.5 * (r() > 0.5 ? 1 : -1) * 0.9, lerp(3, h - 1, r()), rang.z + d / 2 + 0.15, scene, false); enseignes.push(e);
      }
      x += w + lerp(0.2, 1.4, r());
    }
  }
  scene.fog = new THREE.FogExp2(C.brume, 0.014);
  return { ciel, sol };
}

// ---- Neko-sensei : chat professeur, modélisé simplement d'après la mascotte du site (création originale) ----
export function construireNeko({ THREE, kit }, parent, { echelle = 1 } = {}) {
  const { add, groupe, neon } = kit, N = THEME.neko;
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.05, emissive: c, emissiveIntensity: 0.12, ...o });
  const g = groupe(0, 0, 0, parent); g.scale.setScalar(echelle);
  const corps = groupe(0, 0, 0, g);
  add(new THREE.CapsuleGeometry(0.5, 0.55, 8, 20), mat(N.pull), 0, 0.85, 0, corps, false);
  const ventre = add(new THREE.SphereGeometry(0.34, 24, 16), mat(N.ventre), 0, 0.8, 0.28, corps, false); ventre.scale.set(1, 1.2, 0.45);
  for (const s of [-1, 1]) add(new THREE.CapsuleGeometry(0.15, 0.3, 6, 12), mat(N.pelage), s * 0.25, 0.22, 0.05, corps, false);
  // tête
  const tete = groupe(0, 1.95, 0, g);
  const crane = add(new THREE.SphereGeometry(0.72, 32, 24), mat(N.pelage), 0, 0, 0, tete, false); crane.scale.set(1.18, 0.95, 0.98);
  const museau = add(new THREE.SphereGeometry(0.3, 24, 16), mat(N.ventre), 0, -0.2, 0.55, tete, false); museau.scale.set(1.25, 0.8, 0.6);
  for (const s of [-1, 1]) {
    const o = add(new THREE.ConeGeometry(0.3, 0.55, 4), mat(N.pelage), s * 0.55, 0.68, -0.05, tete, false); o.rotation.set(0, Math.PI / 4, -s * 0.38);
    const oi = add(new THREE.ConeGeometry(0.19, 0.38, 4), mat(N.oreille, { emissiveIntensity: 0.3 }), s * 0.55, 0.63, 0.06, tete, false); oi.rotation.set(0, Math.PI / 4, -s * 0.38);
    const oeil = add(new THREE.SphereGeometry(0.15, 20, 16), mat(N.oeil, { emissiveIntensity: 0.05 }), s * 0.36, 0.06, 0.62, tete, false); oeil.scale.set(1, 1.25, 0.6);
    add(new THREE.SphereGeometry(0.05, 10, 8), neon("#ffffff", 3), s * 0.36 + 0.04, 0.13, 0.71, tete, false);
    const lun = add(new THREE.TorusGeometry(0.22, 0.028, 10, 36), neon(N.lunettes, 2.4), s * 0.36, 0.06, 0.68, tete, false);
    const joue = add(new THREE.SphereGeometry(0.1, 12, 8), mat(N.oreille, { emissiveIntensity: 0.35 }), s * 0.58, -0.18, 0.5, tete, false); joue.scale.set(1.3, 0.7, 0.5);
    for (const k of [-1, 0, 1]) { const m = add(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), mat("#ffffff", { emissiveIntensity: 0.4 }), s * 0.78, -0.2 + k * 0.07, 0.5, tete, false); m.rotation.z = Math.PI / 2 + s * k * 0.16; }
  }
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6), neon(N.lunettes, 2.4), 0, 0.09, 0.69, tete, false).rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.06, 12, 8), mat(N.oreille, { emissiveIntensity: 0.5 }), 0, -0.07, 0.73, tete, false);
  for (const s of [-1, 1]) { const b = add(new THREE.TorusGeometry(0.07, 0.014, 6, 16, Math.PI), mat(N.oeil, { emissiveIntensity: 0.05 }), s * 0.07, -0.19, 0.76, tete, false); b.rotation.z = Math.PI; }
  // anneau cyan derrière la tête (comme l'icône du site)
  const anneau = add(new THREE.TorusGeometry(1.0, 0.045, 10, 64), neon(N.anneau, 2.8), 0, 1.95, -0.45, g, false);
  const halo = kit.sprite(N.anneau, 3.4, 0.22, g); halo.position.set(0, 1.95, -0.5);
  // bras (pivot à l'épaule) et queue
  const bras = [-1, 1].map((s) => { const p = groupe(s * 0.5, 1.2, 0.05, g); const b = add(new THREE.CapsuleGeometry(0.13, 0.45, 6, 12), mat(N.pull), 0, -0.3, 0, p, false); add(new THREE.SphereGeometry(0.15, 12, 10), mat(N.pelage), 0, -0.68, 0, p, false); return p; });
  const queue = groupe(-0.3, 0.3, -0.45, g); add(new THREE.CapsuleGeometry(0.1, 0.9, 6, 12), mat(N.pelage), 0, 0.5, 0, queue, false).rotation.z = 0.5; queue.rotation.x = -0.4;
  return {
    groupe: g, tete, bras, anneau,
    // pose : t (s), salut 0..1 (bras droit levé qui agite), tend 0..1 (bras gauche tendu vers l'avant), regard (rad)
    pose(t, { salut = 0, tend = 0, regard = 0 } = {}) {
      g.position.y = Math.sin(t * 2.2) * 0.07; tete.rotation.y = regard + Math.sin(t * 0.9) * 0.08; tete.rotation.z = Math.sin(t * 1.3) * 0.04;
      bras[1].rotation.z = salut * 2.5 + Math.sin(t * 9) * 0.28 * salut; bras[1].rotation.x = 0;
      bras[0].rotation.x = -tend * 1.35; bras[0].rotation.z = tend * 0.25;
      queue.rotation.z = Math.sin(t * 2.6) * 0.35; queue.rotation.y = Math.sin(t * 1.7) * 0.2;
      anneau.rotation.z = t * 0.25;
    },
  };
}
