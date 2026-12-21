// Robot-agent ATLAS v2, réutilisable par toutes les vidéos.
// buildRobot(THREE, { accent, picto, clip }) → Group, userData : { tete, torse, brasG, brasD, coeur, mats, fil() }
export const PALETTE = { corps: "#E6E8EB", sombre: "#0E1013", clair: "#E6E8EB", neon: "#9DB8DC", graphite: "#15181C", secondaire: "#9AA1A9" };

function roundedBox(THREE, w, h, d, r, seg = 10) {
  const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, iw = w - 2 * r, ih = h - 2 * r;
  s.moveTo(x, y - r); s.lineTo(x + iw, y - r); s.quadraticCurveTo(x + iw + r, y - r, x + iw + r, y);
  s.lineTo(x + iw + r, y + ih); s.quadraticCurveTo(x + iw + r, y + ih + r, x + iw, y + ih + r);
  s.lineTo(x, y + ih + r); s.quadraticCurveTo(x - r, y + ih + r, x - r, y + ih);
  s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y - r, x, y - r);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: seg, curveSegments: 20 });
  g.translate(0, 0, -(d - 2 * r) / 2);
  return g;
}

function pictoTexture(THREE, picto, encre) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const k = c.getContext("2d");
  k.fillStyle = "#000"; k.fillRect(0, 0, 256, 256);
  k.strokeStyle = encre; k.lineWidth = 16; k.lineCap = "round"; k.lineJoin = "round"; k.translate(128, 128);
  if (picto === "loupe") { k.beginPath(); k.arc(-14, -14, 44, 0, 7); k.stroke(); k.beginPath(); k.moveTo(18, 18); k.lineTo(58, 58); k.stroke(); }
  if (picto === "cle") { k.translate(-128, -128); k.scale(2.56, 2.56); k.lineWidth = 6; k.stroke(new Path2D("M16 84L51 49M81.4 31.3A18 18 0 1 1 68.7 18.6L66 29 72 34Z")); }
  if (picto === "balance") {
    k.beginPath(); k.moveTo(0, -60); k.lineTo(0, 60); k.moveTo(-40, 60); k.lineTo(40, 60); k.moveTo(-64, -36); k.lineTo(64, -36); k.stroke();
    for (const sx of [-64, 64]) { k.beginPath(); k.moveTo(sx, -36); k.lineTo(sx - 22, 14); k.lineTo(sx + 22, 14); k.closePath(); k.stroke(); }
  }
  if (picto === "atome") { for (let i = 0; i < 3; i++) { k.save(); k.rotate(i * Math.PI / 3); k.beginPath(); k.ellipse(0, 0, 70, 26, 0, 0, 7); k.stroke(); k.restore(); } k.beginPath(); k.arc(0, 0, 12, 0, 7); k.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildRobot(THREE, { accent = PALETTE.neon, picto = "atome", clip = null } = {}) {
  const opts = clip ? { clippingPlanes: clip } : {};
  const mats = {
    corps: new THREE.MeshPhysicalMaterial({ color: PALETTE.corps, roughness: 0.3, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.1, ...opts }),
    sombre: new THREE.MeshStandardMaterial({ color: "#14171C", roughness: 0.22, metalness: 0.7, ...opts }),
    acier: new THREE.MeshStandardMaterial({ color: "#8C96A3", roughness: 0.2, metalness: 1, ...opts }),
    neon: new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 4, ...opts }),
    visiere: new THREE.MeshPhysicalMaterial({ color: "#05070A", roughness: 0.05, metalness: 0.2, clearcoat: 1, ...opts }),
  };
  mats.picto = new THREE.MeshStandardMaterial({ color: "#000", emissive: "#ffffff", emissiveMap: pictoTexture(THREE, picto, accent), emissiveIntensity: 3, ...opts });
  const robot = new THREE.Group();
  const meshes = [];
  const add = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); meshes.push(m); return m; };
  const grp = (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // --- tête ---
  const tete = grp(0, 2.35, 0, robot); tete.name = "tete";
  add(roundedBox(THREE, 1.6, 1.08, 1.2, 0.26), mats.corps, 0, 0, 0, tete);
  add(roundedBox(THREE, 1.3, 0.56, 0.2, 0.09), mats.visiere, 0, 0.02, 0.55, tete);
  for (const s of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.07, 0.16, 6, 16), mats.neon, s * 0.27, 0.03, 0.7, tete).rotation.z = Math.PI / 2;
    const oreille = add(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 32), mats.sombre, s * 0.84, 0, 0, tete); oreille.rotation.z = Math.PI / 2;
    add(new THREE.TorusGeometry(0.16, 0.025, 8, 40), mats.neon, s * 0.92, 0, 0, tete).rotation.y = Math.PI / 2;
  }
  add(new THREE.BoxGeometry(1.0, 0.03, 0.03), mats.neon, 0, -0.42, 0.6, tete);
  add(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 12), mats.acier, 0.3, 0.72, -0.1, tete);
  add(new THREE.SphereGeometry(0.09, 24, 16), mats.neon, 0.3, 0.96, -0.1, tete);
  // --- cou + torse ---
  add(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 24), mats.sombre, 0, 1.72, 0, robot);
  const torse = grp(0, 1.12, 0, robot);
  add(roundedBox(THREE, 1.34, 1.08, 0.92, 0.24), mats.corps, 0, 0, 0, torse);
  add(roundedBox(THREE, 0.92, 0.72, 0.1, 0.08), mats.sombre, 0, 0.02, 0.44, torse);
  add(new THREE.TorusGeometry(0.27, 0.035, 12, 64), mats.neon, 0, 0.02, 0.5, torse);
  add(new THREE.CircleGeometry(0.24, 48), mats.picto, 0, 0.02, 0.496, torse);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.04, 0.5, 0.03), mats.neon, s * 0.4, 0.02, 0.5, torse);
  add(new THREE.BoxGeometry(1.36, 0.05, 0.94), mats.sombre, 0, -0.33, 0, torse);
  const coeur = add(new THREE.SphereGeometry(0.06, 16, 12), mats.neon, 0, 0.02, 0.52, torse);
  // --- bras articulés ---
  const bras = [-1, 1].map((s) => {
    const epaule = grp(s * 0.82, 1.48, 0, robot);
    add(new THREE.SphereGeometry(0.2, 24, 16), mats.acier, 0, 0, 0, epaule);
    add(new THREE.CapsuleGeometry(0.12, 0.34, 6, 16), mats.corps, 0, -0.3, 0, epaule);
    const coude = grp(0, -0.55, 0, epaule);
    add(new THREE.SphereGeometry(0.13, 20, 12), mats.sombre, 0, 0, 0, coude);
    add(new THREE.CapsuleGeometry(0.11, 0.3, 6, 16), mats.corps, 0, -0.27, 0, coude);
    add(new THREE.BoxGeometry(0.05, 0.22, 0.05), mats.neon, s * 0.1, -0.27, 0.04, coude);
    add(new THREE.SphereGeometry(0.13, 20, 12), mats.sombre, 0, -0.56, 0, coude);
    epaule.rotation.z = s * 0.18; coude.rotation.x = -0.25;
    return { epaule, coude };
  });
  // --- jambes ---
  for (const s of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.13, 0.26, 6, 16), mats.sombre, s * 0.32, 0.36, 0, robot);
    add(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 24), mats.neon, s * 0.32, 0.22, 0, robot);
    add(roundedBox(THREE, 0.44, 0.17, 0.58, 0.07, 6), mats.corps, s * 0.32, 0.085, 0.06, robot);
  }
  // fil de fer lumineux (apparition) : construit à la demande
  const fil = (couleur) => {
    const g = new THREE.Group(), m = new THREE.LineBasicMaterial({ color: couleur, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    robot.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(robot.matrixWorld).invert();
    for (const me of meshes) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(me.geometry, 3), m); l.matrixAutoUpdate = false; l.matrix.multiplyMatrices(inv, me.matrixWorld); g.add(l); }
    robot.add(g); g.userData.mat = m; return g;
  };
  robot.userData = { tete, torse, brasG: bras[0], brasD: bras[1], coeur, mats, fil, yeux: mats.neon };
  return robot;
}
