// CAPTAIN · TRACE : campus souverain (dôme), tour-harnais, aiguillage, portiques, bibliothèque + graphe,
// observatoire TRACE, bac à sable, juge, tableau de bord. Tout est fonction de t ; aucun code lisible à l'écran.
import { COUL, ramp, lerp, pulse, easeOutBack, clamp, prng } from "../kit.js";

export default async function captain({ THREE, scene, kit, S, camera }) {
  const { M, add, neon, groupe, additif, sprite, ecran, texte3D } = kit;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const ROUGE = "#FF2D4E", GIVRE = "#8FE3DA", BRAISE = "#FF7A3D", CUIVRE = "#E9A56B", IVOIRE = "#F6EADB", AMBRE = "#FFD08A";
  const s = (k) => S[k]; // début de la réplique k+1
  const live = [];

  // utilitaires ----------------------------------------------------------------------------------
  const chemin = (pts) => { const P = pts.map((p) => V3(...p)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
    const T = L[L.length - 1]; return { T, at(u, out = V3()) { const d = clamp(u) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; return out.lerpVectors(P[i - 1], P[i], (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); } }; };
  const segment = (a, b, w, mat, parent = scene) => { const A = V3(...a), B = V3(...b), d = A.distanceTo(B), m = add(new THREE.BoxGeometry(w, w, d), mat, 0, 0, 0, parent, false);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.lookAt(B); return m; };
  const rail = (pts, coul, w = 0.07) => { for (let i = 1; i < pts.length; i++) segment(pts[i - 1], pts[i], w, neon(coul, 1.6)); };
  const etiquette = (txt, coul, larg = 3.2, h = 0.7) => { const m = ecran(larg, h, (g, W, H) => { g.fillStyle = "rgba(13,8,7,0.55)"; g.fillRect(0, 0, W, H); g.strokeStyle = coul; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
    g.fillStyle = coul; g.font = `800 ${H * 0.62}px 'Big Shoulders Display'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, W / 2, H / 2 + H * 0.04); }, { px: 220 }); m.userData.maj({}); live.push(() => m.quaternion.copy(camera.quaternion)); return m; };
  const paquet = (coul, r = 0.13) => { const g = groupe(); add(new THREE.SphereGeometry(r, 14, 10), neon(coul, 4), 0, 0, 0, g, false); const h = sprite(coul, r * 7, 0.7, g); g.userData.h = h; return g; };

  // matières chaudes
  M.sol.color.set("#2b1a14"); M.sol.roughness = 0.8; M.sol.metalness = 0.1;
  M.graphite.color.set("#2a1b17"); M.acier.color.set("#8b5e43"); M.chrome.color.set("#e4c9ae"); M.sombre.color.set("#0b0605"); M.nacre.color.set("#F6EADB");
  const verre = new THREE.MeshPhysicalMaterial({ color: "#ffd9b8", transparent: true, opacity: 0.035, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  const verreG = new THREE.MeshPhysicalMaterial({ color: GIVRE, transparent: true, opacity: 0.09, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const filaire = (c, o = 0.5) => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: o, depthWrite: false, toneMapped: false });

  // titre d'intro ----------------------------------------------------------------------------------
  const titre = texte3D("CAPTAIN · TRACE", 2.2, { profondeur: 0.5, face: IVOIRE, flanc: "#4a2a1e", bord: BRAISE }); titre.position.set(0, 13, 12); titre.userData.mFace.emissive.set(IVOIRE); titre.userData.mFace.emissiveIntensity = 0.9;

  // 1. CAMPUS : dôme, services lumineux ------------------------------------------------------------
  const R = prng(11);
  const dome = add(new THREE.CylinderGeometry(15.5, 15.5, 7, 64, 1, true), verre, 0, 3.5, 0, scene, false);
  const coupole = add(new THREE.SphereGeometry(15.5, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2.6), filaire(CUIVRE, 0.16), 0, 7, 0, scene, false); coupole.scale.y = 0.55;
  const anneau = add(new THREE.TorusGeometry(15.5, 0.09, 8, 128), neon(CUIVRE, 2.4), 0, 0.1, 0, scene, false); anneau.rotation.x = Math.PI / 2;
  const services = [];
  for (let i = 0; i < 64; i++) {
    const a = Math.PI + 0.05 + (i / 64) * (Math.PI - 0.1) + R() * 0.04, r = 12 + R() * 2.6, h = 1.0 + R() * 3.0, w = 0.6 + R() * 0.6;
    const g = groupe(Math.cos(a) * r, 0, Math.sin(a) * r);
    add(new THREE.BoxGeometry(w, h, w), M.graphite, 0, h / 2, 0, g);
    const lum = add(new THREE.BoxGeometry(w * 1.03, h * 0.9, w * 1.03), neon(i % 5 === 0 ? AMBRE : i % 3 === 0 ? BRAISE : CUIVRE, 0.45), 0, h * 0.5, 0, g, false);
    g.userData = { h, a, r, ph: R() * 6.28, dec: 4.2 + R() * 2.2 };
    services.push(g);
  }
  // 2. TOUR-HARNAIS --------------------------------------------------------------------------------
  const tour = groupe(0, 0, 0);
  const etages = [];
  for (let i = 0; i < 6; i++) { const r = 2.0 - i * 0.18, h = 1.35; const g = groupe(0, i * h, 0, tour);
    add(new THREE.CylinderGeometry(r * 0.94, r, h * 0.92, 6), M.graphite, 0, h / 2, 0, g);
    const bague = add(new THREE.TorusGeometry(r * 0.99, 0.04, 6, 6), neon(i % 2 ? BRAISE : CUIVRE, 2.6), 0, h * 0.94, 0, g, false); bague.rotation.x = Math.PI / 2; bague.rotation.z = Math.PI / 6; etages.push(g); }
  add(new THREE.ConeGeometry(0.5, 1.6, 6), M.chrome, 0, 8.9, 0, tour);
  const phare = sprite(BRAISE, 5, 0.6, tour); phare.position.set(0, 9.4, 0);
  // porte d'entrée unique (arche) sur la face +z
  const porte = groupe(0, 0, 1.9, tour);
  add(new THREE.BoxGeometry(0.28, 2.3, 0.28), neon(AMBRE, 2.4), -0.8, 1.15, 0, porte, false); add(new THREE.BoxGeometry(0.28, 2.3, 0.28), neon(AMBRE, 2.4), 0.8, 1.15, 0, porte, false);
  add(new THREE.BoxGeometry(1.88, 0.28, 0.28), neon(AMBRE, 2.4), 0, 2.3, 0, porte, false);
  const voile = add(new THREE.PlaneGeometry(1.32, 2.2), additif(BRAISE, 0.25), 0, 1.15, 0, porte, false);
  // fils des demandes : services → porte
  const entree = V3(0, 1.1, 3.3), fils = services.map((g, i) => { const p = g.position, c = V3((p.x) * 0.5, 3.2 + (i % 7) * 0.35, (p.z) * 0.5 + 2.2); const q = new THREE.QuadraticBezierCurve3(V3(p.x, g.userData.h + 0.15, p.z), c, entree); return q; });
  const grains = fils.map((_, i) => { const p = paquet(i % 4 ? CUIVRE : AMBRE, 0.09); p.visible = false; return p; });

  // 3. AIGUILLAGE ----------------------------------------------------------------------------------
  const jonction = [0, 0.4, 9];
  const cT = [[0, 0.4, 3.4], jonction], rT = chemin([...cT, [4, 0.4, 9], [7.5, 0.4, 12.2]]), rM = chemin([...cT, [0, 0.4, 13.2]]), rC = chemin([...cT, [-6, 0.4, 9.2], [-12.4, 0.4, 9.2], [-20, 0.4, 9.2]]);
  rail([[0, 0.12, 3.4], [0, 0.12, 9]], IVOIRE, 0.12);
  rail([[0, 0.12, 9], [4, 0.12, 9], [7.5, 0.12, 12.2]], AMBRE); rail([[0, 0.12, 9], [0, 0.12, 13.2]], BRAISE); rail([[0, 0.12, 9], [-12.4, 0.12, 9.2], [-19, 0.12, 9.2]], IVOIRE);
  // outil : petit établi à engrenage
  const outil = groupe(7.9, 0, 12.6); add(new THREE.BoxGeometry(1.5, 0.5, 1.2), M.graphite, 0, 0.25, 0, outil);
  const engr = add(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 10), neon(AMBRE, 2), 0, 0.7, 0, outil, false); engr.rotation.x = Math.PI / 2; engr.userData.eng = 1;
  // modèle interne : noyau dans sa cage
  const coeur = groupe(0, 0, 14.1); const noyau = add(new THREE.IcosahedronGeometry(0.75, 1), neon(BRAISE, 2.2), 0, 1.3, 0, coeur, false);
  add(new THREE.CylinderGeometry(1.5, 1.7, 0.4, 24), M.acier, 0, 0.2, 0, coeur); const cage = add(new THREE.IcosahedronGeometry(1.15, 1), filaire(AMBRE, 0.45), 0, 1.3, 0, coeur, false);
  const halCoeur = sprite(BRAISE, 4.5, 0.4, coeur); halCoeur.position.y = 1.3;
  // écluse cloud dans le dôme
  const ecl = groupe(-12.4, 0, 9.2); ecl.rotation.y = 0.0;
  add(new THREE.BoxGeometry(0.4, 3.4, 0.4), M.acier, 0, 1.7, -1.3, ecl); add(new THREE.BoxGeometry(0.4, 3.4, 0.4), M.acier, 0, 1.7, 1.3, ecl); add(new THREE.BoxGeometry(0.4, 0.4, 3), M.acier, 0, 3.5, 0, ecl);
  const vanne = add(new THREE.BoxGeometry(0.22, 3.0, 1.3), neon(ROUGE, 2.4), 0, 1.5, 0, ecl, false); const vanne2 = add(new THREE.BoxGeometry(0.22, 3.0, 1.3), neon(ROUGE, 2.4), 0, 1.5, 0, ecl, false);
  const verrou = sprite(ROUGE, 3.2, 0, ecl); verrou.position.set(0, 1.6, 0);
  // nuage cloud (hors du dôme)
  const nuage = groupe(-23, 2.4, 9.2); for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.9 + R() * 0.8, 14, 10), new THREE.MeshStandardMaterial({ color: "#d8c9bd", roughness: 0.9, emissive: "#6a5446", emissiveIntensity: 0.6 }), (R() - 0.5) * 4.2, (R() - 0.5) * 1.1, (R() - 0.5) * 2.4, nuage, false);
  const lblT = etiquette("OUTIL", AMBRE, 2.2); lblT.position.set(7.8, 2.1, 12.6); const lblM = etiquette("MODÈLE INTERNE", BRAISE, 4.4); lblM.position.set(0, 3.4, 14.1);
  const lblC = etiquette("CLOUD", IVOIRE, 2.2); lblC.position.set(-22.5, 4.9, 9.2);
  const lblP = etiquette("CONFIDENTIEL", ROUGE, 3.6); lblP.position.set(0, 1.4, 9);
  const flux = []; for (let i = 0; i < 26; i++) { const p = paquet(i % 3 === 0 ? AMBRE : i % 3 === 1 ? BRAISE : IVOIRE, 0.15); p.visible = false; flux.push(p); }
  const secret = paquet(ROUGE, 0.2); secret.visible = false;

  // 5. PORTIQUES -----------------------------------------------------------------------------------
  const portiques = [4.8, 6.2, 7.6].map((z, i) => { const g = groupe(0, 0, z); add(new THREE.BoxGeometry(0.2, 2.2, 0.2), M.chrome, -0.9, 1.1, 0, g); add(new THREE.BoxGeometry(0.2, 2.2, 0.2), M.chrome, 0.9, 1.1, 0, g); add(new THREE.BoxGeometry(2, 0.2, 0.3), neon(CUIVRE, 2.2), 0, 2.2, 0, g, false);
    const nappe = add(new THREE.PlaneGeometry(1.6, 2.0), additif(i === 1 ? ROUGE : AMBRE, 0.0), 0, 1.1, 0, g, false); return { g, nappe }; });
  const eclats = []; for (let i = 0; i < 9; i++) { const m = add(new THREE.OctahedronGeometry(0.17), neon(ROUGE, 3.5), 0, 0, 0, scene, false); m.visible = false; eclats.push(m); }
  const lblSec = etiquette("DONNÉES PERSONNELLES · BLOQUÉES", ROUGE, 6.4); lblSec.position.set(3.6, 3.3, 6.2);

  // 6. BIBLIOTHÈQUE + GRAPHE + COMPÉTENCES ---------------------------------------------------------
  const biblio = groupe(9, 0, -7); const docs = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const m = add(new THREE.BoxGeometry(0.12 + R() * 0.1, 0.8, 0.55), neon(R() > 0.7 ? AMBRE : IVOIRE, 0.7), c * 0.34, 0.6 + r * 1.0, 0, biblio, false); docs.push(m); }
  for (let r = 0; r < 4; r++) add(new THREE.BoxGeometry(2.3, 0.07, 0.8), M.acier, 0.85, 0.15 + r * 1.0, 0, biblio);
  const graphe = groupe(-5, 5.6, -7), noeuds = [], aretes = [];
  for (let i = 0; i < 26; i++) { const p = V3((R() - 0.5) * 7, (R() - 0.5) * 3.6, (R() - 0.5) * 3.4); const n = add(new THREE.SphereGeometry(0.15 + R() * 0.12, 10, 8), neon(i % 4 === 0 ? AMBRE : CUIVRE, 2.6), p.x, p.y, p.z, graphe, false); n.userData.p = p; noeuds.push(n); }
  for (let i = 0; i < 38; i++) { const a = noeuds[Math.floor(R() * 26)], b = noeuds[Math.floor(R() * 26)]; if (a === b) continue; const sg = segment([0, 0, 0], [0, 0, 1], 0.025, neon(CUIVRE, 1.3), graphe);
    const A = a.userData.p, B = b.userData.p; sg.position.copy(A).add(B).multiplyScalar(0.5); sg.lookAt(graphe.localToWorld(B.clone())); sg.scale.z = A.distanceTo(B); sg.userData.i = i; aretes.push(sg); }
  const lblG = etiquette("GRAPHE DE CONNAISSANCES", CUIVRE, 5.4); lblG.position.set(-5, 8.6, -7); const lblD = etiquette("DOCUMENTS DE CHAQUE SERVICE", IVOIRE, 5.8); lblD.position.set(10.0, 5.5, -7);
  const tuiles = []; const NT = 190; const rt = prng(5);
  for (let i = 0; i < NT; i++) { const row = Math.floor(i / 19), col = i % 19, ang = (col / 19) * Math.PI * 2, y = 0.5 + row * 0.8;
    const rad = 2.0 - (y / 8.1) * 0.9, cible = V3(Math.cos(ang) * (rad + 0.06), y, Math.sin(ang) * (rad + 0.06));
    const m = add(new THREE.BoxGeometry(0.46, 0.5, 0.05), neon([AMBRE, BRAISE, CUIVRE, IVOIRE, GIVRE][i % 5], 1.8), 0, 0, 0, scene, false);
    const dep = V3((rt() - 0.5) * 34 + 4, 12 + rt() * 12, -14 - rt() * 14); tuiles.push({ m, cible, dep, t0: rt() * 6.5, ang }); }
  const lblK = etiquette("≈ 190 COMPÉTENCES", AMBRE, 4.4); lblK.position.set(0, 10.6, 0);

  // 7. OBSERVATOIRE TRACE (à l'écart, derrière une vitre) ------------------------------------------
  const vitre = add(new THREE.PlaneGeometry(14, 8), verreG, 21, 4, 0, scene, false); vitre.rotation.y = Math.PI / 2;
  add(new THREE.BoxGeometry(0.15, 8.3, 14.3), neon(GIVRE, 0.9), 21, 4, 0, scene, false).scale.set(1, 1, 1).visible = false;
  for (const y of [0.05, 8]) add(new THREE.BoxGeometry(0.2, 0.2, 14.2), neon(GIVRE, 1.8), 21, y, 0, scene, false);
  for (const z of [-7, 7]) add(new THREE.BoxGeometry(0.2, 8, 0.2), neon(GIVRE, 1.8), 21, 4, z, scene, false);
  const obs = groupe(33, 0, 0); add(new THREE.CylinderGeometry(3.2, 3.8, 1.2, 40), M.graphite, 0, 0.6, 0, obs);
  add(new THREE.SphereGeometry(2.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#d9f4ef", roughness: 0.2, metalness: 0.6 }), 0, 1.2, 0, obs);
  const fente = add(new THREE.BoxGeometry(0.5, 2.6, 1.1), neon(GIVRE, 2.6), 0, 2.6, 2.2, obs, false); fente.rotation.x = -0.5;
  const oeil = sprite(GIVRE, 5.5, 0.55, obs); oeil.position.set(0, 3.5, 0);
  const bague = add(new THREE.TorusGeometry(4.5, 0.05, 6, 96), neon(GIVRE, 2), 0, 0.15, 0, obs, false); bague.rotation.x = Math.PI / 2;
  const lblO = etiquette("TRACE", GIVRE, 2.6); lblO.position.set(33, 5.6, 0);
  const lblV = etiquette("PRODUCTION · INTACTE", CUIVRE, 5.4); lblV.position.set(16.5, 6.4, 3.5); const lblV2 = etiquette("MESURE · À L'ÉCART", GIVRE, 5.0); lblV2.position.set(26, 6.4, 3.5);
  const fil = [0, 1, 2, 3, 4, 5, 6].map((i) => { const dep = V3(-1 + (i % 3) * 1, 8.6 - i * 0.2, 0.5 + i * 0.3); return new THREE.CubicBezierCurve3(dep, V3(8, 14 - i * 0.5, 4 - i), V3(22, 11 - i * 0.4, -3 + i * 0.8), V3(33, 4.2, 0)); });
  const etinc = fil.map(() => { const p = paquet(GIVRE, 0.13); p.visible = false; return p; });
  const filVisible = fil.map((c) => { const pts = c.getPoints(60); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: GIVRE, transparent: true, opacity: 0, toneMapped: false })); scene.add(l); return l; });

  // 8. BAC À SABLE + JUGE --------------------------------------------------------------------------
  const bac = groupe(46, 0, 0); add(new THREE.BoxGeometry(7, 0.3, 6), M.graphite, 0, 0.15, 0, bac);
  const cube = add(new THREE.BoxGeometry(7, 4.2, 6), verreG, 0, 2.3, 0, bac, false); const cubeF = add(new THREE.BoxGeometry(7, 4.2, 6), filaire(GIVRE, 0.4), 0, 2.3, 0, bac, false);
  const lblB = etiquette("BAC À SABLE ISOLÉ", GIVRE, 5.0); lblB.position.set(46, 5.4, 0);
  const cartes = []; for (let i = 0; i < 10; i++) { const m = add(new THREE.BoxGeometry(0.9, 0.62, 0.04), neon(IVOIRE, 1.4), 0, 0, 0, bac, false); cartes.push(m); }
  const juge = groupe(46, 0, 0); add(new THREE.CylinderGeometry(0.55, 0.7, 0.9, 16), M.chrome, 0, 0.45, 0, juge); const balance = add(new THREE.TorusGeometry(0.55, 0.05, 6, 24), neon(GIVRE, 2.6), 0, 1.5, 0, juge, false);
  const panneauJuge = ecran(5.6, 3.1, (g, W, H, e) => { g.fillStyle = "rgba(13,8,7,0.55)"; g.fillRect(0, 0, W, H); g.strokeStyle = GIVRE; g.lineWidth = 5; g.strokeRect(3, 3, W - 6, H - 6);
    g.fillStyle = GIVRE; g.font = `800 ${H * 0.12}px 'Big Shoulders Display'`; g.textAlign = "left"; g.fillText("LLM JUGE · QUESTION " + (e.k + 1) + " / 10", W * 0.05, H * 0.15);
    ["FIDÉLITÉ", "EXACTITUDE", "ANCRAGE"].forEach((n, j) => { const y = H * (0.3 + j * 0.17), v = e.v[j] / 20; g.fillStyle = IVOIRE; g.font = `600 ${H * 0.075}px 'Work Sans'`; g.fillText(n, W * 0.05, y + H * 0.05);
      g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(W * 0.36, y, W * 0.55, H * 0.08); g.fillStyle = v > 0.6 ? GIVRE : ROUGE; g.fillRect(W * 0.36, y, W * 0.55 * v, H * 0.08); });
    if (e.verdict) { const ok = e.verdict > 0; g.fillStyle = ok ? "#9BE37A" : ROUGE; g.font = `800 ${H * 0.16}px 'Big Shoulders Display'`; g.textAlign = "center"; g.save(); g.translate(W * 0.5, H * 0.9); g.rotate(-0.08); g.fillText(ok ? "✔ RÉUSSITE" : "✖ ÉCHEC", 0, 0); g.restore(); } }, { px: 190 });
  panneauJuge.position.set(46, 4.9, -4.6); live.push(() => { panneauJuge.rotation.y = 0; });

  // 9. TABLEAU DE BORD -----------------------------------------------------------------------------
  const tb = ecran(10, 5.6, (g, W, H, e) => { g.fillStyle = "rgba(13,8,7,0.62)"; g.fillRect(0, 0, W, H); g.strokeStyle = e.alerte ? ROUGE : GIVRE; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
    g.font = `800 ${H * 0.07}px 'Big Shoulders Display'`; g.fillStyle = GIVRE; g.textAlign = "left"; g.fillText("TABLEAU DE BORD · DOMAINE JURIDIQUE", W * 0.03, H * 0.09);
    const cx = W * 0.04, cw = W * 0.56, cy = H * 0.14, ch = H * 0.44; g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(cx, cy + ch * i / 4); g.lineTo(cx + cw, cy + ch * i / 4); g.stroke(); }
    const seuilY = cy + ch * 0.28; g.setLineDash([14, 10]); g.strokeStyle = ROUGE; g.beginPath(); g.moveTo(cx, seuilY); g.lineTo(cx + cw, seuilY); g.stroke(); g.setLineDash([]);
    g.fillStyle = ROUGE; g.font = `600 ${H * 0.04}px 'Work Sans'`; g.fillText("seuil", cx + cw + 8, seuilY + 5);
    const courbe = (f, col, n) => { g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / 60, y = cy + ch * (1 - f(u)); i ? g.lineTo(cx + cw * u, y) : g.moveTo(cx + cw * u, y); } g.stroke(); };
    const lat = (u) => 0.32 + 0.1 * Math.sin(u * 14) + 0.5 * Math.pow(clamp((u - 0.62) / 0.3), 2), err = (u) => 0.12 + 0.04 * Math.sin(u * 22 + 1) + 0.18 * clamp((u - 0.7) / 0.3);
    courbe(lat, CUIVRE, e.p); courbe(err, GIVRE, e.p);
    g.fillStyle = CUIVRE; g.font = `600 ${H * 0.04}px 'Work Sans'`; g.fillText("latence p95", cx + 6, cy + ch + H * 0.05); g.fillStyle = GIVRE; g.fillText("erreurs", cx + cw * 0.3, cy + ch + H * 0.05);
    const tx = W * 0.66, lignes = [["Volume 24 h", "12,4 k"], ["Volume 7 j", "81 k"], ["Latence moy.", "1,2 s"], ["Satisfaction", "92 %"], ["Fidélité", "0,91"], ["Ancrage", "0,88"]];
    lignes.forEach((l, i) => { const y = H * 0.16 + i * H * 0.1; g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(tx, y, W * 0.3, H * 0.08); g.fillStyle = IVOIRE; g.font = `500 ${H * 0.045}px 'Work Sans'`; g.textAlign = "left"; g.fillText(l[0], tx + 14, y + H * 0.055); g.textAlign = "right"; g.fillStyle = GIVRE; g.font = `800 ${H * 0.06}px 'Big Shoulders Display'`; g.fillText(l[1], tx + W * 0.3 - 14, y + H * 0.058); });
    g.textAlign = "left"; ["Juridique", "RH", "Achats", "Qualité"].forEach((d, i) => { const x = W * 0.04 + i * W * 0.235, y = H * 0.78, bad = i === 0 && e.alerte; g.fillStyle = bad ? "rgba(255,45,78,0.28)" : "rgba(143,227,218,0.12)"; g.fillRect(x, y, W * 0.215, H * 0.16); g.fillStyle = bad ? ROUGE : GIVRE; g.font = `800 ${H * 0.07}px 'Big Shoulders Display'`; g.fillText(d.toUpperCase(), x + 14, y + H * 0.08); g.font = `500 ${H * 0.04}px 'Work Sans'`; g.fillStyle = IVOIRE; g.fillText(bad ? "alerte critique" : "nominal", x + 14, y + H * 0.14); });
    if (e.alerte) { g.fillStyle = ROUGE; g.font = `800 ${H * 0.09}px 'Big Shoulders Display'`; g.textAlign = "right"; g.fillText("⚠ ALERTE", W * 0.97, H * 0.09); } }, { px: 170 });
  tb.position.set(62, 4.3, 0);
  const alarme = sprite(ROUGE, 14, 0, scene); alarme.position.set(62, 4.3, 0.5);
  const colonnes = [[-5.4, 1], [5.4, 1]].map(([dx]) => add(new THREE.BoxGeometry(0.2, 5.6, 0.2), neon(GIVRE, 1.4), 62 + dx, 2.8, -0.1, scene, false));

  // 10. LIEN FINAL ---------------------------------------------------------------------------------
  const lien = new THREE.CubicBezierCurve3(V3(0, 9.4, 0), V3(12, 16, 0), V3(24, 14, 0), V3(33, 4.2, 0));
  const lienL = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lien.getPoints(80)), new THREE.LineBasicMaterial({ color: AMBRE, transparent: true, opacity: 0, toneMapped: false })); scene.add(lienL);
  const lienP = paquet(AMBRE, 0.2); lienP.visible = false;

  // ------------------------------------------------------------------------------------------------
  const tmp = V3(), tmp2 = V3();
  const sluiceOuvert = (t) => !(t > s(3) + 0.9 && t < s(3) + 4.6);
  return {
    update(t, Rg) {
      for (const f of live) f();
      // intro / titre
      const ti = 1 - ramp(t, 3.0, 4.0); titre.visible = ti > 0.01; titre.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, 0.1, 1.0)) * ti)); titre.rotation.y = 0.12 * Math.sin(t * 0.5); titre.position.y = 13 + t * 0.1;
      // campus
      for (const g of services) { const u = ramp(t, 0.2 + g.userData.ph * 0.18, 1.6 + g.userData.ph * 0.35); g.scale.y = Math.max(0.001, u); g.children[1].material = g.children[1].material; }
      anneau.material.emissiveIntensity = 1.2;
      // tour
      const hTour = ramp(t, s(1) - 0.2, s(1) + 3.6); etages.forEach((g, i) => { const u = ramp(t, s(1) - 0.2 + i * 0.4, s(1) + 1.0 + i * 0.4); g.visible = t > s(1) - 0.3 || i < 0; g.scale.set(Math.max(0.001, u), Math.max(0.001, u), Math.max(0.001, u)); g.position.y = i * 1.35 - (1 - u) * 1.2; });
      tour.visible = t > s(1) - 1.0; phare.material.opacity = 0.35 + 0.25 * Math.sin(t * 3); porte.visible = t > s(1) + 1.2; porte.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s(1) + 1.6, s(1) + 2.6)))); voile.material.opacity = 0.18 + 0.12 * Math.sin(t * 4);
      // fils (services → porte)
      const fdeb = s(0) + 1.4, fon = ramp(t, fdeb, fdeb + 1.0);
      grains.forEach((p, i) => { const u = ((t * 0.19 + i * 0.173) % 1), on = fon > 0.01 && t > fdeb + (i % 11) * 0.12 && t < s(8); p.visible = on; if (on) { fils[i].getPoint(u, p.position); p.scale.setScalar(0.7 + 0.5 * Math.sin(u * 3.14)); } });
      // aiguillage
      const aig = ramp(t, s(2) - 0.4, s(2) + 0.6); nuage.visible = t > s(2) - 0.4; nuage.scale.setScalar(Math.max(0.001, aig));
      engr.rotation.z = t * 2; noyau.rotation.y = t * 0.8; noyau.rotation.x = t * 0.5; cage.rotation.y = -t * 0.3; halCoeur.material.opacity = 0.3 + 0.2 * Math.sin(t * 2.5);
      const ferm = ramp(t, s(3) + 0.7, s(3) + 1.2) * (1 - ramp(t, s(3) + 4.2, s(3) + 4.8)); vanne.position.z = -0.95 * (1 - ferm) - 0.35 * ferm; vanne2.position.z = 0.95 * (1 - ferm) + 0.35 * ferm; vanne.scale.z = vanne2.scale.z = 1; verrou.material.opacity = ferm * (0.5 + 0.4 * Math.sin(t * 14));
      lblP.visible = t > s(3) + 0.1 && t < s(3) + 4.2; lblT.visible = lblM.visible = lblC.visible = t > s(2) && t < s(5) - 0.4;
      // flux outil / modèle / cloud
      flux.forEach((p, i) => { const type = i % 3, rr = type === 0 ? rT : type === 1 ? rM : rC, e = s(2) + 0.6 + i * 0.55, u = (t - e) / (rr.T / 5.2);
        const ferme = t > s(3) + 0.7 && t < s(3) + 4.6; p.visible = u > 0 && u < 1 && t < s(6) + 3 && !(type === 2 && ferme); if (p.visible) rr.at(u, p.position); });
      // paquet confidentiel : trunk → cloud, refus, retour vers le modèle
      { const e = s(3) - 0.2, ua = clamp((t - e) / 1.8), on = t > e && t < s(4) - 0.2; secret.visible = on;
        if (on) { const pa = rC.at(17.0 / rC.T, tmp2);
          if (t < s(3) + 1.5) rC.at(ua * 17.0 / rC.T, secret.position);
          else { const b = clamp((t - (s(3) + 1.5)) / 2.2), pb = V3(0, 0.4, 9), pc = V3(0, 0.4, 13.2); if (b < 0.5) secret.position.lerpVectors(pa, pb, ramp(b, 0, 0.5)); else secret.position.lerpVectors(pb, pc, ramp(b, 0.5, 1)); secret.position.y += 0.35 * Math.sin(b * 6); }
          secret.scale.setScalar(1 + 0.2 * Math.sin(t * 10)); secret.children[1].material.color.set(t > s(3) + 3.7 ? AMBRE : ROUGE); } }
      // portiques
      const pe = s(4); portiques.forEach(({ g, nappe }, i) => { g.visible = t > pe - 1; g.scale.setScalar(Math.max(0.001, ramp(t, pe - 0.8 + i * 0.25, pe + 0.4 + i * 0.25))); const k = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7); nappe.material.opacity = (t > pe + 0.5 && t < s(5)) ? 0.18 + 0.2 * k : 0; nappe.position.y = 0.2 + 1.7 * (0.5 + 0.5 * Math.sin(t * 3 + i)); });
      lblSec.visible = t > pe + 1.2 && t < s(5) - 0.3;
      eclats.forEach((m, i) => { const e = pe + 0.9 + i * 0.55, u = (t - e) / 1.5; m.visible = u > 0 && u < 1; if (m.visible) { const z0 = 4.8 + (i % 3) * 1.4, x = u < 0.45 ? 0.1 * (i % 2 ? 1 : -1) : (i % 2 ? 1 : -1) * (u - 0.45) * 4; m.position.set(x, 0.55 + 1.6 * ramp(u, 0.4, 1) + (i % 3) * 0.1, z0 + u * 1.2); m.scale.setScalar(Math.max(0.001, 1 - ramp(u, 0.55, 1))); m.rotation.set(t * 5, t * 4, 0); } });
      // bibliothèque / graphe / tuiles
      const bi = s(5); biblio.visible = t > bi - 1.0; biblio.scale.setScalar(Math.max(0.001, ramp(t, bi - 0.8, bi + 0.4))); graphe.visible = t > bi - 0.5; graphe.scale.setScalar(Math.max(0.001, ramp(t, bi + 0.4, bi + 1.6))); graphe.rotation.y = 0.3 * Math.sin(t * 0.3);
      docs.forEach((m, i) => { m.material = m.material; m.scale.y = 0.85 + 0.15 * Math.sin(t * 2 + i); });
      aretes.forEach((a) => { a.visible = t > bi + 1.2 + (a.userData.i % 10) * 0.06; });
      lblG.visible = lblD.visible = t > bi + 0.8 && t < bi + 5.5; lblK.visible = t > bi + 5.2 && t < bi + 9.4;
      tuiles.forEach((o) => { const u = ramp(t, bi + 3.0 + o.t0 * 0.9, bi + 4.4 + o.t0 * 0.9); o.m.visible = u > 0.001; o.m.position.lerpVectors(o.dep, o.cible, easeOutBack(Math.min(u, 1)) > 1 ? 1 + (easeOutBack(u) - 1) * 0.3 : u); o.m.rotation.y = -o.ang + Math.PI / 2 * 0 + (1 - u) * 6; o.m.rotation.y = Math.PI / 2 - o.ang; if (u < 1) o.m.rotation.x = (1 - u) * 3; else o.m.rotation.x = 0; o.m.scale.setScalar(Math.max(0.001, u < 1 ? 0.6 + 0.4 * u : 1 + 0.18 * pulse(t, bi + 4.6 + o.t0 * 0.9, bi + 4.7 + o.t0 * 0.9, bi + 4.8 + o.t0 * 0.9, bi + 5.3 + o.t0 * 0.9))); });
      // observatoire + fils
      const oi = s(6); oeil.material.opacity = 0.3 + 0.25 * Math.sin(t * 2); bague.rotation.z = t * 0.4; lblO.visible = t > oi + 0.4; lblV.visible = lblV2.visible = t > oi + 3.0 && t < oi + 7.5;
      fil.forEach((c, i) => { const e = oi + 0.2 + i * 0.5, u = ((t - e) * 0.2) % 1, on = t > e && t < s(9) - 0.5; etinc[i].visible = on; filVisible[i].material.opacity = on ? 0.45 : 0; if (on) { c.getPoint(u < 0 ? 0 : u, etinc[i].position); } });
      // bac à sable / juge
      const bs = s(7); const kJ = Math.min(9, Math.floor(Math.max(0, t - bs - 0.4) / 0.95)); const loc = ((t - bs - 0.4) / 0.95) % 1;
      cartes.forEach((m, i) => { const e = bs + 0.2 + i * 0.95, u = (t - e) / 1.8; m.visible = u > -0.05 && u < 1.12 && t > bs + 0.2; const x = lerp(-3.1, 3.1, clamp(u)); m.position.set(x, 1.1 + 0.1 * Math.sin(u * 8), 1.8 - 0.1); m.rotation.y = 0.25 * Math.sin(u * 5); m.scale.setScalar(Math.max(0.001, ramp(u, -0.05, 0.1) * (1 - ramp(u, 1.0, 1.12)))); });
      const vals = [0, 1, 2].map((j) => Math.round(20 * (0.7 + 0.28 * Math.abs(Math.sin(kJ * 1.7 + j * 2.1))) * clamp(loc * 2.2 - j * 0.25))); const echec = kJ === 6;
      panneauJuge.visible = t > bs + 0.1; panneauJuge.userData.maj({ k: kJ, v: echec ? [vals[0], Math.round(vals[1] * 0.4), vals[2]] : vals, verdict: loc > 0.72 ? (echec ? -1 : 1) : 0 });
      panneauJuge.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, bs + 0.1, bs + 0.9)))); lblB.visible = t > bs + 0.2 && t < bs + 3.5; balance.rotation.y = t * 2; balance.rotation.x = Math.PI / 2 + 0.1 * Math.sin(t * 3);
      // tableau de bord
      const db = s(8), p = Math.min(60, Math.floor(clamp((t - db - 0.8) / 5.6) * 60)), alerte = t > db + 6.0; tb.userData.maj({ p, alerte }); tb.visible = t > db - 0.2; tb.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, db - 0.1, db + 0.9))));
      alarme.material.opacity = alerte && t < s(9) + 0.4 ? 0.25 + 0.2 * Math.sin((t - db) * 12) : 0; colonnes.forEach((c) => (c.visible = t > db));
      // final : lien tour ↔ observatoire
      const fi = s(9); lienL.material.opacity = ramp(t, fi - 0.2, fi + 1.0) * 0.7; lienP.visible = t > fi; if (t > fi) lien.getPoint(((t - fi) * 0.28) % 1, lienP.position);
      // post
      Rg.seuil = 1.25; Rg.force = 0.42; Rg.aberration = 0; Rg.vignette = 0.62; Rg.grain = 0.045; Rg.exposition = 1.05;
    },
  };
}
