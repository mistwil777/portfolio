// Migrator : ville de code (abstraite, aucun code lisible) -> jumeau -> contrat -> graphe -> outils -> IA -> tests -> preuves -> profils.
import { COUL, ramp, lerp, pulse, easeOutBack, prng, clamp } from "../kit.js";

export default async function ville({ THREE, kit, S, scene, camera }) {
  const { groupe, add, additif, faisceau, sprite, ecran, cadreHolo, neon, M } = kit;
  const Cc = (c) => new THREE.Color(c);
  const R = prng(11), g = groupe(0, 0, 0);
  const cAmbre = Cc(COUL.code), cAcier = Cc(COUL.acier), cCyan = Cc(COUL.ia), cVert = Cc(COUL.vert), cRouge = Cc(COUL.rouge), cOr = Cc("#FFE29A"), cViolet = Cc(COUL.qualite), cSombre = Cc("#1A2A24");
  const T = (k) => S[k];
  const MIG0 = 36, MIG1 = 57; // fenêtre de migration visible (bleu acier)

  // --- bâtiments
  const B = [];
  const COLS = 8, ROWS = 4, DX = 2.2, DZ = 2.2;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = (c - (COLS - 1) / 2) * DX + (R() - 0.5) * 0.3, z = (r - (ROWS - 1) / 2) * DZ + (R() - 0.5) * 0.3;
    const h = 0.7 + R() * R() * 3.4 + (c > 2 && c < 5 ? 0.6 : 0), w = 1.0 + R() * 0.35, d = 1.0 + R() * 0.35;
    const mat = new THREE.MeshStandardMaterial({ color: "#2a1710", roughness: 0.35, metalness: 0.7, emissive: COUL.code, emissiveIntensity: 0.0 });
    const m = add(new THREE.BoxGeometry(w, h, d), mat, x, 0, z, g); m.geometry.translate(0, h / 2, 0);
    const cap = add(new THREE.BoxGeometry(w * 1.02, 0.06, d * 1.02), neon(COUL.code, 1.2), x, h, z, g, false);
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 1.05, h * 1.05, d * 1.05)), new THREE.LineBasicMaterial({ color: COUL.ia, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    wire.position.set(x, h / 2, z); g.add(wire);
    const capMat = cap.material.clone(); cap.material = capMat;
    B.push({ x, z, h, w, d, m, mat, cap, capMat, wire, ordre: 0, delai: R(), c, r, dep: 0, ecart: R() });
  }
  // ordre de migration : par distance à un coin, avec bruit (les « dépendances » d'abord)
  [...B].sort((a, b) => (a.c + a.r * 0.8 + a.ecart * 2) - (b.c + b.r * 0.8 + b.ecart * 2)).forEach((b, i) => (b.ordre = i));
  const N = B.length;

  // --- rues enchevêtrées (dépendances) : arcs ambre entre bâtiments voisins
  const rues = [];
  for (let i = 0; i < 46; i++) {
    const a = B[(R() * N) | 0], b = B[Math.min(N - 1, Math.max(0, ((a.r + (R() < 0.5 ? 1 : 0)) * COLS + a.c + ((R() * 3) | 0) - 1)))] || a;
    if (a === b) continue;
    const pts = [new THREE.Vector3(a.x, 0.08, a.z), new THREE.Vector3((a.x + b.x) / 2 + (R() - 0.5) * 1.2, 0.08, (a.z + b.z) / 2 + (R() - 0.5) * 1.2), new THREE.Vector3(b.x, 0.08, b.z)];
    const geo = new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(pts[0], pts[1], pts[2]).getPoints(16));
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: COUL.code, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    g.add(l); rues.push({ l, a, b });
  }

  // --- fiches du jumeau numérique
  const fiches = [];
  const dessinFiche = (c, w, h, etat) => {
    cadreHolo(c, w, h, COUL.ia);
    c.fillStyle = COUL.ia; c.font = `700 ${h * 0.11}px 'Work Sans'`;
    ["CLASSE", "IMPORTS", "TESTS", "COMPLEXITÉ"].forEach((l, i) => {
      const y = h * (0.2 + i * 0.2);
      c.fillStyle = "rgba(255,255,255,0.85)"; c.fillText(l, w * 0.08, y);
      c.fillStyle = "rgba(53,214,255,0.25)"; c.fillRect(w * 0.08, y + h * 0.035, w * 0.84, h * 0.045);
      c.fillStyle = COUL.ia; c.fillRect(w * 0.08, y + h * 0.035, w * 0.84 * etat[i], h * 0.045);
    });
  };
  const choisis = [3, 12, 18, 21, 26, 9];
  choisis.forEach((idx, i) => {
    const b = B[idx], e = ecran(1.9, 1.2, dessinFiche, { parent: g });
    e.userData.maj([0.3 + R() * 0.7, 0.2 + R() * 0.7, 0.3 + R() * 0.6, 0.2 + R() * 0.8]);
    e.position.set(b.x, b.h + 1.1, b.z + 0.2); fiches.push({ e, b, t0: T(1) + 1.2 + i * 1.0 });
  });

  // --- faisceau doré (contrat) + sceau en orbite
  const scan = additif(COUL.ia, 0.35), plan = add(new THREE.PlaneGeometry(0.08, 6), scan, 0, 3, 0, g, false); plan.renderOrder = 6;
  const scanHalo = sprite(COUL.ia, 4, 0.5, g);
  const or = add(new THREE.PlaneGeometry(22, 5), additif("#FFE29A", 0.22, kit.degrade), 0, 2.5, 5.2, g, false); or.rotation.y = 0; or.renderOrder = 5;
  const sceau = groupe(0, 6, 0, g);
  const tore = add(new THREE.TorusGeometry(0.9, 0.05, 16, 80), neon("#FFE29A", 3), 0, 0, 0, sceau, false);
  const sceauTxt = ecran(1.7, 1.7, (c, w, h) => {
    c.fillStyle = "rgba(255,211,107,0.14)"; c.beginPath(); c.arc(w / 2, h / 2, w * 0.46, 0, 7); c.fill();
    c.strokeStyle = "#FFE29A"; c.lineWidth = w * 0.012; c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, 0, 7); c.stroke();
    c.fillStyle = "#FFE29A"; c.textAlign = "center"; c.font = `800 ${h * 0.115}px 'Big Shoulders Display'`;
    c.fillText("CONTRAT", w / 2, h * 0.47); c.fillText("FONCTIONNEL", w / 2, h * 0.6);
    c.strokeStyle = "#FFE29A"; c.lineWidth = w * 0.01; c.beginPath(); c.moveTo(w * 0.35, h * 0.7); c.lineTo(w * 0.65, h * 0.7); c.stroke();
  }, { parent: sceau }); sceauTxt.userData.maj(1);
  const sceauHalo = sprite("#FFE29A", 5, 0.5, sceau);

  // --- graphe LangGraph : 10 nœuds au-dessus de la ville
  const NOEUDS = [];
  for (let i = 0; i < 10; i++) {
    const x = -8.1 + i * 1.8, y = 7.6 + Math.sin(i * 1.3) * 0.7, z = -1.5 + Math.cos(i * 0.9) * 0.8;
    const s = add(new THREE.SphereGeometry(0.4, 24, 16), neon(COUL.ia, 0.4), x, y, z, g, false);
    const hl = sprite(COUL.ia, 2.6, 0, g); hl.position.set(x, y, z);
    NOEUDS.push({ s, hl, x, y, z, mat: s.material = s.material.clone() });
  }
  const liens = [];
  for (let i = 0; i < 9; i++) {
    const a = NOEUDS[i], b = NOEUDS[i + 1], geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a.x, a.y, a.z), new THREE.Vector3(b.x, b.y, b.z)]);
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: COUL.ia, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(l); liens.push(l);
  }

  // --- outils déterministes : faisceaux blancs + ordre numéroté
  const blancs = [], numeros = [];
  const ordreTri = [...B].sort((a, b) => a.ordre - b.ordre);
  const SEL = ordreTri.filter((_, i) => i % 3 === 0).slice(0, 10);
  SEL.forEach((b, i) => {
    const f = faisceau("#FFFFFF", 0.02, 0.18, 9, 0.5, g); f.position.set(b.x, 9, b.z); blancs.push(f);
    const e = ecran(0.8, 0.8, (c, w, h, n) => { c.fillStyle = "rgba(255,255,255,0.12)"; c.beginPath(); c.arc(w / 2, h / 2, w * 0.45, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = w * 0.04; c.stroke(); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `800 ${h * 0.55}px 'Big Shoulders Display'`; c.fillText(String(n), w / 2, h * 0.7); }, { parent: g });
    e.userData.maj(i + 1); e.position.set(b.x, b.h + 0.8, b.z + 0.1); numeros.push(e);
  });
  const ordLien = [];
  for (let i = 0; i < SEL.length - 1; i++) {
    const a = SEL[i], b = SEL[i + 1], geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a.x, 0.12, a.z), new THREE.Vector3(b.x, 0.12, a.z), new THREE.Vector3(b.x, 0.12, b.z)]);
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(l); ordLien.push(l);
  }

  // --- IA : faisceaux violets rares + colonne mémoire
  const IA = [B[10], B[19], B[28]];
  const violets = IA.map((b) => { const f = faisceau(COUL.qualite, 0.05, 0.5, 9, 0.5, g); f.position.set(b.x, 9, b.z); return f; });
  const memoire = groupe(9.6, 0, 1.5, g);
  const colonne = add(new THREE.CylinderGeometry(0.35, 0.35, 5, 24, 1, true), additif(COUL.memoire, 0.25, kit.degrade), 0, 2.5, 0, memoire, false); colonne.renderOrder = 5;
  const colHalo = sprite(COUL.memoire, 3, 0.4, memoire); colHalo.position.y = 5;
  const pts = kit.etincelles(90, COUL.memoire, { seed: 5, vie: 1.4, vitesse: 1.2, gravite: -1.5, cadence: 60, taille: 0.07, parent: g });
  const memOrig = new THREE.Vector3(9.6, 0.2, 1.5);

  // --- scène tests : bâtiment sans fondations + bâtiment en erreur
  const SANS = B[14], ERR = B[22];
  const blocs = [];
  for (let i = 0; i < 6; i++) { const b = add(new THREE.BoxGeometry(0.34, 0.2, 0.34), neon(COUL.vert, 2.4), SANS.x - 0.6 + (i % 3) * 0.6, -0.15, SANS.z + 0.8 - ((i / 3) | 0) * 0.6, g, false); blocs.push(b); }
  const ficheErr = ecran(2.0, 1.1, (c, w, h) => { cadreHolo(c, w, h, COUL.rouge); c.fillStyle = COUL.rouge; c.font = `800 ${h * 0.2}px 'Big Shoulders Display'`; c.fillText("RAPPORT D'ERREUR", w * 0.08, h * 0.38); c.fillStyle = "rgba(255,59,92,0.5)"; for (let i = 0; i < 3; i++) c.fillRect(w * 0.08, h * (0.52 + i * 0.14), w * (0.84 - i * 0.2), h * 0.06); }, { parent: g });
  ficheErr.userData.maj(1); ficheErr.position.set(ERR.x, ERR.h + 1.3, ERR.z + 0.4);

  // --- preuves : deux colonnes + badge
  const colTests = (titre, y0) => ecran(2.4, 2.6, (c, w, h, n) => {
    cadreHolo(c, w, h, COUL.acier); c.fillStyle = COUL.encre; c.font = `800 ${h * 0.085}px 'Big Shoulders Display'`; c.fillText(titre, w * 0.07, h * 0.1);
    for (let i = 0; i < 8; i++) { const y = h * (0.17 + i * 0.1); c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(w * 0.07, y, w * 0.86, h * 0.07);
      if (i < n) { c.fillStyle = COUL.vert; c.font = `800 ${h * 0.07}px 'Work Sans'`; c.fillText("✓", w * 0.8, y + h * 0.058); c.fillRect(w * 0.07, y, w * 0.6 * (0.5 + ((i * 37) % 10) / 20), h * 0.07); } }
  }, { parent: g });
  const colA = colTests("TESTS D'ORIGINE", 0), colB = colTests("TESTS MIGRÉS", 0);
  colA.position.set(-1.4, 2.7, 4.8); colB.position.set(1.4, 2.7, 4.8);
  const badge = ecran(3.6, 0.9, (c, w, h) => { cadreHolo(c, w, h, COUL.vert); c.fillStyle = COUL.vert; c.textAlign = "center"; c.font = `800 ${h * 0.5}px 'Big Shoulders Display'`; c.fillText("✓  CONTRAT RESPECTÉ", w / 2, h * 0.68); }, { parent: g });
  badge.userData.maj(1); badge.position.set(0, 5.1, 2.2);

  // --- profils (fin)
  const PROF = [["JAVA", "PYTHON"], ["SPRING", "DJANGO"], ["C", "PYTHON"], ["JAVA 11", "JAVA 21"]];
  const profils = PROF.map(([a, b], i) => {
    const e = ecran(2.9, 1.2, (c, w, h) => { cadreHolo(c, w, h, COUL.acier); c.textAlign = "center"; c.fillStyle = COUL.encre; c.font = `800 ${h * 0.3}px 'Big Shoulders Display'`; c.fillText(a, w * 0.27, h * 0.6); c.fillStyle = COUL.ia; c.fillText("→", w * 0.5, h * 0.58); c.fillStyle = COUL.acier; c.fillText(b, w * 0.74, h * 0.6); }, { parent: g });
    e.userData.maj(1); e.position.set(-4.5 + i * 3, 1.5, 5.6); return e;
  });

  // ======================================================================
  const tmp = new THREE.Color(), cam = new THREE.Vector3();
  return {
    update(t, Rg) {
      // couleur d'un bâtiment à t
      const tw = (b) => clamp((t - (T(1) + (b.x + 9) / 18 * 5.5)) / 0.8); // jumeau : balayage x
      B.forEach((b) => {
        const nais = easeOutBack(ramp(t, 0.2 + b.delai * 2.2, 1.6 + b.delai * 2.2));
        b.m.scale.set(1, Math.max(0.001, nais), 1); b.cap.position.y = b.h * Math.max(0.001, nais);
        const jumeau = tw(b), mig = ramp(t, MIG0 + b.ordre / N * (MIG1 - MIG0 - 4), MIG0 + b.ordre / N * (MIG1 - MIG0 - 4) + 3.5);
        let corps = cAmbre.clone().multiplyScalar(0.12); // ambre sombre
        corps.lerp(cSombre, jumeau * 0.65);
        corps.lerp(cAcier.clone().multiplyScalar(0.4), mig);
        b.mat.color.copy(corps); b.mat.emissive.copy(cAmbre).lerp(cAcier, mig); b.mat.emissiveIntensity = 0.12 * (1 - jumeau * 0.9) + 0.06 * mig;
        // chapeau lumineux
        tmp.copy(cAmbre).lerp(cCyan, jumeau).lerp(cAcier, mig); b.capMat.color.copy(tmp); b.capMat.emissive.copy(tmp); b.capMat.emissiveIntensity = 1.1;
        // dorures du contrat
        const dor = pulse(t, T(2) + (b.z + 4) / 8 * 3.5, T(2) + (b.z + 4) / 8 * 3.5 + 0.3, T(2) + (b.z + 4) / 8 * 3.5 + 0.6, T(2) + (b.z + 4) / 8 * 3.5 + 1.4);
        b.capMat.emissive.lerp(cOr, dor); b.capMat.emissiveIntensity += dor * 1.8; b.mat.emissive.lerp(cOr, dor); b.mat.emissiveIntensity += dor * 0.8;
        // fil de lumière du jumeau : visible jusqu'à la migration
        b.wire.material.opacity = jumeau * (1 - mig * 0.8) * (0.9 + 0.1 * Math.sin(t * 5 + b.x)); b.wire.scale.set(1, Math.max(0.001, nais), 1); b.wire.position.y = b.h / 2 * Math.max(0.001, nais);
      });
      // rues
      rues.forEach((r, i) => {
        const ap = ramp(t, 3 + i * 0.03, 5.5 + i * 0.03), fin = ramp(t, T(4) + 4 + i * 0.07, T(4) + 7 + i * 0.07);
        r.l.material.opacity = ap * (1 - fin) * 0.8;
      });
      // balayage cyan
      const sx = lerp(-10, 10, clamp((t - T(1)) / 5.5));
      plan.position.set(sx, 3, 0); plan.scale.set(1, 1, 1); plan.rotation.y = Math.PI / 2; plan.visible = sx > -9.9 && sx < 9.9; scanHalo.position.set(sx, 3, 0); scanHalo.material.opacity = plan.visible ? 0.5 : 0;
      scan.opacity = plan.visible ? 0.5 : 0;
      fiches.forEach(({ e, b, t0 }) => { const a = easeOutBack(ramp(t, t0, t0 + 0.7)) * (1 - ramp(t, T(2) - 0.2, T(2) + 1.0)); e.scale.setScalar(Math.max(0.001, a)); e.lookAt(camera.position.x, e.position.y, camera.position.z); e.position.y = b.h + 1.1 + Math.sin(t * 1.4 + b.x) * 0.06; });
      // faisceau doré : plan qui balaie la façade (z)
      const oz = lerp(5.2, -5.2, clamp((t - T(2)) / 4.2));
      or.position.z = oz; or.material.opacity = 0.32 * (t > T(2) && t < T(2) + 4.8 ? 1 : 0) * (1 - ramp(t, T(2) + 3.8, T(2) + 4.8));
      // sceau en orbite puis descente
      const apS = easeOutBack(ramp(t, T(2) + 4.2, T(2) + 5.2)), des = ramp(t, T(7) + 3.8, T(7) + 6.0), orb = t * 0.55;
      sceau.visible = apS > 0.01 && des < 0.999 || (t > T(7) + 6.5 && t < T(7) + 7.5 && false);
      const ry = lerp(6.2 + Math.sin(t * 1.2) * 0.12, 1.2, des), rr = lerp(5.2, 0.0, des);
      sceau.position.set(Math.cos(orb) * rr, ry, Math.sin(orb) * rr * 0.7); sceau.scale.setScalar(Math.max(0.001, apS) * lerp(1, 2.2, des));
      sceau.lookAt(camera.position.x, sceau.position.y, camera.position.z); tore.rotation.z = t * 1.2;
      // graphe
      NOEUDS.forEach((n, i) => {
        const a = ramp(t, T(3) + 0.3 + i * 0.42, T(3) + 0.7 + i * 0.42), pls = pulse(t, T(3) + 0.3 + i * 0.42, T(3) + 0.6 + i * 0.42, T(3) + 0.9 + i * 0.42, T(3) + 1.6 + i * 0.42);
        const vive = a * (1 - ramp(t, T(5) + 1, T(5) + 3) * 0.55);
        n.mat.emissiveIntensity = 0.5 + vive * 4 + pls * 6; n.s.scale.setScalar(1 + pls * 0.7); n.hl.material.opacity = vive * 0.9 + pls * 0.6;
        n.s.visible = n.hl.visible = t > T(3) - 0.5;
        if (i < 9) liens[i].material.opacity = a * 0.9 * (1 - ramp(t, T(5) + 1, T(5) + 3) * 0.55);
      });
      // outils déterministes
      blancs.forEach((f, i) => { const a = pulse(t, T(4) + 1 + i * 0.7, T(4) + 1.2 + i * 0.7, T(4) + 1.5 + i * 0.7, T(4) + 2.2 + i * 0.7); f.material.opacity = a * 0.6; f.visible = a > 0.01; });
      numeros.forEach((e, i) => { const a = easeOutBack(ramp(t, T(4) + 4.4 + i * 0.45, T(4) + 5.0 + i * 0.45)) * (1 - ramp(t, T(5) + 2, T(5) + 3.2)); e.scale.setScalar(Math.max(0.001, a)); e.lookAt(camera.position.x, e.position.y, camera.position.z); });
      ordLien.forEach((l, i) => { l.material.opacity = ramp(t, T(4) + 4.4 + i * 0.45, T(4) + 5.2 + i * 0.45) * (1 - ramp(t, T(5) + 2, T(5) + 3.2)) * 0.95; });
      // IA
      violets.forEach((f, i) => { const a = pulse(t, T(5) + 0.8 + i * 1.8, T(5) + 1.1 + i * 1.8, T(5) + 2.2 + i * 1.8, T(5) + 3.0 + i * 1.8); f.material.opacity = a * 0.55; f.visible = a > 0.01; });
      const mA = ramp(t, T(5) - 0.5, T(5) + 0.5) * (1 - ramp(t, T(6) + 0.5, T(6) + 2));
      colonne.material.opacity = 0.3 * mA; colHalo.material.opacity = 0.55 * mA; colonne.visible = colHalo.visible = mA > 0.01;
      pts.userData.maj(t, memOrig, mA); pts.visible = mA > 0.01;
      // tests : blocs verts sous le bâtiment sans fondation, puis erreur rouge / reconstruction
      blocs.forEach((b, i) => { const a = easeOutBack(ramp(t, T(6) + 0.4 + i * 0.25, T(6) + 0.9 + i * 0.25)); b.scale.setScalar(Math.max(0.001, a)); b.position.y = 0.1 + (1 - a) * 1.2; b.visible = t > T(6) + 0.3 && t < T(7) + 3; });
      const err = pulse(t, T(6) + 3.2, T(6) + 3.6, T(6) + 4.8, T(6) + 5.6); // virage rouge puis reconstruction
      ERR.capMat.color.lerp(cRouge, err); ERR.capMat.emissive.lerp(cRouge, err); ERR.capMat.emissiveIntensity += err * 2.5;
      ERR.mat.emissive.lerp(cRouge, err); ERR.mat.emissiveIntensity += err * 1.6; ERR.mat.color.lerp(cRouge.clone().multiplyScalar(0.5), err);
      const fe = easeOutBack(ramp(t, T(6) + 3.3, T(6) + 4.0)) * (1 - ramp(t, T(6) + 5.3, T(6) + 6.0)); ficheErr.scale.setScalar(Math.max(0.001, fe)); ficheErr.lookAt(camera.position.x, ficheErr.position.y, camera.position.z);
      const vr = pulse(t, T(6) + 5.4, T(6) + 5.8, T(6) + 6.2, T(6) + 6.8); // rayon violet de reconstruction
      ERR.capMat.emissive.lerp(cViolet, vr); ERR.capMat.emissiveIntensity += vr * 3; violets[0].visible = violets[0].visible || vr > 0.01;
      // preuves
      [colA, colB].forEach((c, i) => {
        const a = easeOutBack(ramp(t, T(7) + 0.2 + i * 0.1, T(7) + 0.9 + i * 0.1)) * (1 - ramp(t, T(7) + 4.3, T(7) + 5.0));
        c.scale.setScalar(Math.max(0.001, a)); const n = Math.min(8, Math.floor(ramp(t, T(7) + 1.0, T(7) + 3.8) * 8.99)); c.userData.maj(n);
      });
      const bd = easeOutBack(ramp(t, T(7) + 6.8, T(7) + 7.6)); badge.scale.setScalar(Math.max(0.001, bd)); badge.lookAt(camera.position.x, badge.position.y, camera.position.z);
      // pages vertes à la descente du sceau
      B.forEach((b) => { const v = pulse(t, T(7) + 4.6 + b.delai * 1.4, T(7) + 5.0 + b.delai * 1.4, T(7) + 6.2 + b.delai * 1.4, T(7) + 8.5);
        b.capMat.emissive.lerp(cVert, v); b.capMat.emissiveIntensity += v * 1.8; b.mat.emissive.lerp(cVert, v); b.mat.emissiveIntensity += v * 0.9; });
      // profils
      profils.forEach((e, i) => { const a = easeOutBack(ramp(t, T(8) + 1.0 + i * 0.5, T(8) + 1.6 + i * 0.5)); e.scale.setScalar(Math.max(0.001, a)); e.position.y = 1.5 + Math.sin(t * 1.1 + i) * 0.06; });
      // lumière
      Rg.force = 0.55 + 0.3 * pulse(t, T(2) + 4, T(2) + 4.6, T(2) + 5.2, T(2) + 6) + 0.3 * pulse(t, T(7) + 4.8, T(7) + 5.3, T(7) + 6, T(7) + 7);
    },
  };
}
