// Argos : le géant aux cent yeux. Océan de fragments, entretien, yeux, portiques, fiche, graphe, progression,
// question vocale, équipe, éditeur relié par MCP, cent yeux. Tout dépend de t (déterministe).
import { COUL, ramp, lerp, pulse, easeOutBack, clamp, prng } from "../kit.js";

const GRIS = "#4a4a78";
export const POS = { oc: 0, ent: 16, gate: [40, 48, 56], fiche: 68, graphe: 88, equipe: 112, mcp: 132 };

export default async function argos({ THREE, scene, kit, S }) {
  const { M, add, neon, groupe, sprite, ecran, cadreHolo, texte3D, faisceau, additif } = kit;
  const C = (c) => new THREE.Color(c);
  const dummy = new THREE.Object3D();
  const rr = prng(11);
  const rnd = (a, b) => a + (b - a) * rr();
  const L = S; // débuts de répliques (index 0 = réplique 1)

  // ---------- panneaux canvas ----------
  const barres = (g, x, y, w, n, h, coul, seed, gap = 1.6) => { const r = prng(seed); for (let i = 0; i < n; i++) { g.fillStyle = coul; g.globalAlpha = 0.45 + 0.4 * r(); g.fillRect(x, y + i * h * gap, w * (0.35 + 0.65 * r()), h); } g.globalAlpha = 1; };
  const panneau = (w, h, coul, dessin, opts = {}) => { const m = ecran(w, h, (g, W, H, e) => { cadreHolo(g, W, H, coul); dessin(g, W, H, e); }, opts); return m; };
  const police = (g, px, poids = 700) => { g.font = `${poids} ${px}px 'Work Sans'`; };

  // ---------- fond : océan de fragments ----------
  const NF = 2600, fx = [];
  for (let i = 0; i < NF; i++) fx.push({ x: rnd(-14, 150), z: rnd(-17, 3), p: rnd(0, 6.28), s: rnd(0.5, 1.5), a: rnd(0, 6.28), v: rnd(0.4, 1.0), c: rr() < 0.07 ? 1 : 0 });
  const mer = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 0.34), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), NF);
  mer.frustumCulled = false; scene.add(mer);
  const col = new THREE.Color();
  fx.forEach((f, i) => { col.set(f.c ? COUL.ia : "#a9a7e6").multiplyScalar(f.c ? 1.4 : 0.32 + 0.3 * f.v); mer.setColorAt(i, col); });
  const merMaj = (t) => {
    const vertige = ramp(t, 2.5, 8) * (1 - ramp(t, 10, 13));
    for (let i = 0; i < NF; i++) {
      const f = fx[i], zone = Math.exp(-((f.x - 4) ** 2) / 120);
      const amp = 0.28 + (0.9 + 1.5 * zone) * vertige;
      const y = 0.25 + amp * Math.sin(f.x * 0.45 + t * (1.1 + f.v) + f.p) * 0.5 + amp * 0.35 * Math.sin(f.z * 0.6 - t * 0.8 + f.p);
      dummy.position.set(f.x + Math.sin(t * 0.3 * f.v + f.p) * 0.4 + t * 0.15 * f.v * (1 + 2 * vertige), Math.max(0.05, y + 0.25), f.z);
      dummy.rotation.set(-1.2 + Math.sin(t * f.v + f.p) * 0.5 * (1 + vertige), f.a + t * 0.2 * f.v, 0);
      dummy.scale.setScalar(f.s * (0.9 + 0.5 * vertige)); dummy.updateMatrix(); mer.setMatrixAt(i, dummy.matrix);
    }
    mer.instanceMatrix.needsUpdate = true;
  };

  // ---------- yeux ----------
  const yeux = [];
  const oeil = (x, y, z, tx, ty, tz, taille, t0, coul = COUL.ia, ombre = true) => {
    const g = groupe(x, y, z); g.lookAt(tx, ty, tz);
    add(new THREE.SphereGeometry(0.5, 16, 12), neon("#fff3d6", 1.0), 0, 0, 0, g, false).scale.set(1.5, 1, 0.55);
    add(new THREE.TorusGeometry(0.5, 0.035, 8, 40), neon(coul, 3), 0, 0, 0.02, g, false).scale.set(1.6, 0.95, 0.6);
    add(new THREE.SphereGeometry(0.36, 16, 12), neon(coul, 3.4), 0, 0, 0.18, g, false).scale.set(1, 1, 0.5);
    add(new THREE.CircleGeometry(0.17, 16), M.sombre, 0, 0, 0.37, g, false);
    const h = sprite(coul, 2.6, 0.35, g); h.position.z = -0.2;
    g.scale.setScalar(taille); g.visible = false;
    const o = { g, h, t0, taille, ph: rnd(0, 6.28), fais: null };
    yeux.push(o); return o;
  };
  const maj_oeil = (o, t) => {
    const a = ramp(t, o.t0, o.t0 + 0.55), k = a > 0 ? clamp(easeOutBack(a), 0, 1.15) : 0;
    o.g.visible = a > 0;
    o.g.scale.set(o.taille, o.taille * Math.max(0.02, k), o.taille);
    o.h.material.opacity = 0.25 + 0.18 * Math.sin(t * 1.7 + o.ph) + 0.5 * pulse(t, o.t0 - 0.01, o.t0 + 0.15, o.t0 + 0.2, o.t0 + 0.7);
    if (o.fais) { o.fais.visible = a > 0; o.fais.material.opacity = 0.07 * a * (0.8 + 0.2 * Math.sin(t * 2 + o.ph)); }
  };
  // 36 yeux : ouverts un à un sur les sources (réplique 3)
  for (let i = 0; i < 36; i++) {
    const u = i / 35, x = 8 + 38 * u + rnd(-0.5, 0.5), y = 5.3 + 2.2 * Math.sin(u * Math.PI) + (i % 3) * 0.9, z = -9 - (i % 2) * 2;
    const o = oeil(x, y, z, x + 3, y - 0.8, 30, 0.95 + (i % 4) * 0.08, L[2] + 0.2 + 3.2 * u);
    o.fais = faisceau(COUL.ia, 0.02, 0.28, y, 0.11); o.fais.position.set(x, y, z); o.fais.visible = false;
  }
  // 12 yeux lointains : nouvelles sources (réplique 8)
  for (let i = 0; i < 12; i++) { const u = i / 11, x = 95 + 20 * u + rnd(-0.6, 0.6), y = 5 + 2 * Math.sin(u * 3.1) + (i % 2), z = -10 - (i % 3); const o = oeil(x, y, z, x - 4, y - 0.8, 30, 1.0, L[7] + 5.9 + 1.5 * u, COUL.vert); o.fais = faisceau(COUL.vert, 0.02, 0.28, y, 0.11); o.fais.position.set(x, y, z); o.fais.visible = false; }
  // 56 yeux : le dôme final (réplique 11)
  for (let i = 0; i < 56; i++) { const u = rr(), v = rr(), x = 112 + 44 * u, y = 2.5 + 11 * v + 3 * Math.sin(u * 6), z = -10 - 5 * rr(); oeil(x, y, z, 132 + (x - 132) * 0.3, 5, 40, 0.8 + 0.5 * rr(), L[10] - 2.0 + 4.2 * rr(), rr() < 0.15 ? COUL.qualite : COUL.ia); }

  // ---------- titre d'ouverture ----------
  const titre = texte3D("ARGOS", 1.8, { parent: scene }); titre.position.set(5, 3.7, -1.5);
  const sous = panneau(5.2, 0.8, COUL.acier, (g, W, H) => { g.fillStyle = COUL.encre; police(g, H * 0.5, 600); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LA VEILLE AUGMENTÉE", W / 2, H / 2 + 4); });
  sous.position.set(5, 2.2, -1.2); sous.userData.maj({});
  const halTitre = sprite(COUL.ia, 12, 0.25, scene); halTitre.position.set(5, 3.7, -2.5);

  // ---------- entretien : bulles, jauge, arbre de sujets ----------
  const E = groupe(POS.ent, 0, 0), bulles = [];
  for (let i = 0; i < 4; i++) {
    const q = i % 2 === 0;
    const m = panneau(2.4, 0.95, q ? COUL.acier : COUL.ia, (g, W, H) => { barres(g, W * 0.1, H * 0.22, W * 0.8, 3, H * 0.13, q ? COUL.acier : COUL.ia, 5 + i); }, { parent: E });
    m.userData.maj({}); m.position.set(-3.2 + (q ? 0 : 0.9), 0, 0); m.userData.t0 = L[1] + 0.5 + 1.3 * i; bulles.push(m);
  }
  const jauge = panneau(3.2, 1.9, COUL.acier, (g, W, H, e) => {
    const cx = W / 2, cy = H * 0.82, R = H * 0.62;
    for (let k = 0; k < 24; k++) { const a = Math.PI + (k / 23) * Math.PI, on = k / 23 <= e.v; g.strokeStyle = on ? (k < 8 ? COUL.vert : k < 16 ? COUL.ia : COUL.code) : "#2a3038"; g.lineWidth = H * 0.07; g.beginPath(); g.arc(cx, cy, R, a, a + 0.12); g.stroke(); }
    g.fillStyle = COUL.encre; police(g, H * 0.1, 700); g.textAlign = "left"; g.fillText("NOVICE", W * 0.07, H * 0.95); g.textAlign = "right"; g.fillText("EXPERT", W * 0.93, H * 0.95);
    const an = Math.PI + e.v * Math.PI; g.strokeStyle = "#fff"; g.lineWidth = H * 0.035; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * R * 0.85, cy + Math.sin(an) * R * 0.85); g.stroke();
  }, { parent: E });
  jauge.position.set(0.2, 3.7, 0);
  const doc = panneau(1.5, 1.9, COUL.code, (g, W, H) => { barres(g, W * 0.15, H * 0.2, W * 0.7, 6, H * 0.06, COUL.code, 9); g.fillStyle = COUL.code; police(g, H * 0.09, 700); g.fillText("CAHIER DES CHARGES", W * 0.12, H * 0.12); }, { parent: E });
  doc.userData.maj({}); doc.position.set(0.2, 1.3, 0.3);
  // arbre de sujets
  const arbre = [], tpos = [[0, 0, 0]]; // niveau, positions
  const branches = [];
  const ajoute = (px, py, pz, niv, ang) => { if (niv > 3) return; const n = niv === 0 ? 3 : 2; for (let i = 0; i < n; i++) { const a = ang + (i - (n - 1) / 2) * 0.62, l = 1.5 - niv * 0.28; const x = px + Math.sin(a) * l, y = py + Math.cos(a) * l * 0.95; branches.push({ a: [px, py, pz], b: [x, y, pz], niv }); ajoute(x, y, pz, niv + 1, a * 0.9); } };
  ajoute(0, 0, 0, 0, 0);
  const arbreG = groupe(3.4, 0.5, -0.2, E);
  const ligneMat = additif(COUL.vert, 0.85);
  branches.forEach((b) => {
    const dx = b.b[0] - b.a[0], dy = b.b[1] - b.a[1], len = Math.hypot(dx, dy);
    const seg = add(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), ligneMat, 0, 0, 0, arbreG, false);
    const nd = add(new THREE.SphereGeometry(0.1, 10, 8), neon(b.niv < 2 ? COUL.vert : COUL.ia, 3), 0, 0, 0, arbreG, false);
    b.seg = seg; b.nd = nd; b.len = len; b.ang = Math.atan2(dy, dx); b.t0 = L[1] + 4.2 + b.niv * 0.7 + (b.b[0] - 0) * 0.08;
  });
  const racine = add(new THREE.SphereGeometry(0.17, 12, 10), neon(COUL.vert, 3.5), 0, 0, 0, arbreG, false);

  // ---------- portiques + flux ----------
  const gates = POS.gate.map((x, k) => {
    const g = groupe(x, 0, 0); g.rotation.y = 0.78;
    const coul = [COUL.ia, COUL.code, COUL.vert][k];
    for (const z of [-2.2, 2.2]) add(new THREE.BoxGeometry(0.14, 4.2, 0.14), neon(coul, 2.4), 0, 2.1, z, g, false);
    const haut = add(new THREE.BoxGeometry(0.14, 0.14, 4.6), neon(coul, 2.4), 0, 4.2, 0, g, false);
    const nappe = add(new THREE.PlaneGeometry(4.4, 4.2), additif(coul, 0.06), 0, 2.1, 0, g, false); nappe.rotation.y = Math.PI / 2;
    const lab = panneau(2.6, 0.7, coul, (gg, W, H) => { gg.fillStyle = coul; police(gg, H * 0.5, 800); gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(["PERTINENCE", "FIABILITÉ", "PROJET"][k], W / 2, H / 2 + 3); });
    lab.position.set(x, 5.2, 0.4); lab.rotation.y = -0.1; lab.userData.maj({});
    return { g, nappe, lab, x, coul, haut };
  });
  const NS = 320, st = [], te0 = 23.0, vit = 7.2, xs = 31;
  for (let i = 0; i < NS; i++) { const r = rr(); st.push({ te: te0 + 9.2 * (i / NS) + rnd(-0.3, 0.3), z: rnd(-1.7, 1.7), y: rnd(0.9, 3.0), fate: r < 0.12 ? 3 : r < 0.52 ? 0 : r < 0.76 ? 1 : 2, s: rnd(0.7, 1.3), a: rnd(0, 6.28), cx: rnd(-0.9, 0.9), cy: rnd(-0.6, 0.6) }); }
  const flux = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 0.34), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.95 }), NS);
  flux.frustumCulled = false; scene.add(flux); flux.setColorAt(0, col.set("#fff"));
  const fluxMaj = (t) => {
    for (let i = 0; i < NS; i++) {
      const f = st[i], age = t - f.te; let x = 0, y = f.y, z = f.z, s = 0, br = 0.35, gris = false;
      if (age > 0) {
        x = xs + vit * age; s = f.s * ramp(age, 0, 0.5); y = lerp(0.3, f.y, ramp(age, 0, 0.8));
        let passes = 0; for (let k = 0; k < 3; k++) if (x > POS.gate[k]) passes++;
        if (f.fate < 3 && x > POS.gate[f.fate]) {
          const tf = age - (POS.gate[f.fate] - xs) / vit; x = POS.gate[f.fate] + 1.6 * (1 - Math.exp(-tf * 1.5)); y = Math.max(0.12, f.y - 4 * tf * tf); z = f.z + tf * 0.4 * Math.sin(f.a); gris = true; br = 0.26 * (1 - ramp(tf, 1, 2.2)); s *= 1 - ramp(tf, 1.2, 2.4);
        } else { br = 0.5 + passes * 0.55; s *= 1 + 0.25 * passes; }
        if (f.fate === 3 && x > 57) { const m = ramp(t, 31.8, 33.6); x = lerp(x, POS.fiche - 1 + f.cx, m); y = lerp(y, 2.6 + f.cy, m); z = lerp(z, 0, m); s *= 1 - ramp(t, 33.7, 34.5); if (m > 0) x = Math.min(x, lerp(x, POS.fiche - 1 + f.cx, 1)); }
      }
      dummy.position.set(x, y, z); dummy.rotation.set(0, 0.78 + Math.sin(f.a + t) * 0.3, Math.sin(f.a + t * 0.8) * 0.5); dummy.scale.setScalar(Math.max(0.0001, s)); dummy.updateMatrix(); flux.setMatrixAt(i, dummy.matrix);
      if (gris) col.set(GRIS).multiplyScalar(br * 1.6); else col.set(f.fate === 3 ? COUL.ia : "#c9c6ff").multiplyScalar(br * 1.2 + (f.fate === 3 ? 0.4 : 0));
      flux.setColorAt(i, col);
    }
    flux.instanceMatrix.needsUpdate = true; flux.instanceColor.needsUpdate = true;
  };

  // ---------- fiche + sceau ----------
  const F = groupe(POS.fiche, 0, 0);
  const fiche = panneau(3.6, 2.4, COUL.acier, (g, W, H, e) => {
    g.fillStyle = COUL.encre; police(g, H * 0.1, 800); g.fillText("SYNTHÈSE", W * 0.08, H * 0.17);
    barres(g, W * 0.08, H * 0.26, W * 0.84, 5, H * 0.045, COUL.encre, 21, 1.9);
    [["FIDÉLITÉ", e.a], ["COMPLÉTUDE", e.b], ["PERTINENCE", e.c]].forEach(([n, v], k) => {
      const y = H * (0.66 + 0.1 * k); g.fillStyle = COUL.gris; police(g, H * 0.055, 700); g.fillText(n, W * 0.08, y + H * 0.04);
      g.fillStyle = "#222a33"; g.fillRect(W * 0.36, y, W * 0.5, H * 0.05); g.fillStyle = COUL.qualite; g.fillRect(W * 0.36, y, W * 0.5 * v, H * 0.05);
    });
  }, { parent: F });
  fiche.position.set(0, 2.6, 0);
  const scan = add(new THREE.PlaneGeometry(3.7, 0.06), additif(COUL.qualite, 0.9), 0, 2.6, 0.05, F, false);
  const sceau = panneau(1.5, 1.5, COUL.qualite, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.strokeStyle = COUL.qualite; g.lineWidth = W * 0.045; g.beginPath(); g.arc(W / 2, H / 2, W * 0.44, 0, 6.3); g.stroke(); g.lineWidth = W * 0.015; g.beginPath(); g.arc(W / 2, H / 2, W * 0.37, 0, 6.3); g.stroke();
    g.fillStyle = "#d9c8ff"; g.textAlign = "center"; police(g, H * 0.3, 800); g.fillText("4/5", W / 2, H * 0.52); police(g, H * 0.12, 700); g.fillText("FIDÈLE", W / 2, H * 0.7);
  }, { parent: F });
  sceau.userData.maj({}); sceau.position.set(1.4, 1.5, 0.2); sceau.rotation.z = -0.18;
  const anneau = add(new THREE.TorusGeometry(0.75, 0.025, 8, 48), neon(COUL.qualite, 5), 1.4, 1.5, 0.2, F, false);
  const etinc = kit.etincelles(70, COUL.qualite, { seed: 5, vie: 0.8, vitesse: 3, cadence: 70, taille: 0.09, parent: F });

  // ---------- graphe de connaissances ----------
  const graphe = (cx, cy, cz, n, [rx, ry, rz], seed, taille = 0.13) => {
    const r = prng(seed), N = [], E2 = [];
    for (let i = 0; i < n; i++) { let x, y, z; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1); N.push(new THREE.Vector3(cx + x * rx, cy + y * ry, cz + z * rz)); }
    for (let i = 1; i < n; i++) { const d = N.slice(0, i).map((p, j) => [p.distanceToSquared(N[i]), j]).sort((a, b) => a[0] - b[0]); E2.push([i, d[0][1]]); if (i > 3 && d[1]) E2.push([i, d[1][1]]); }
    const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(taille, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), n); inst.frustumCulled = false; scene.add(inst); inst.setColorAt(0, col.set("#fff"));
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(E2.length * 6), cl = new Float32Array(E2.length * 6);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(cl, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); lines.frustumCulled = false; scene.add(lines);
    const P = N.map((p) => p.clone()), s = new Float32Array(n), cc = N.map(() => new THREE.Color());
    return { N, P, s, cc, E2, inst, flush() {
      for (let i = 0; i < n; i++) { dummy.position.copy(P[i]); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(Math.max(0.0001, s[i])); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix); inst.setColorAt(i, cc[i]); }
      inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true;
      E2.forEach(([a, b], k) => { const v = Math.min(s[a], s[b]) > 0.05 ? 0.28 * Math.min(1, Math.min(s[a], s[b])) : 0; pos.set([P[a].x, P[a].y, P[a].z, P[b].x, P[b].y, P[b].z], k * 6); const ca = cc[a], cb = cc[b]; cl.set([ca.r * v, ca.g * v, ca.b * v, cb.r * v, cb.g * v, cb.b * v], k * 6); });
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    } };
  };
  const G = graphe(POS.graphe, 3.4, 0, 64, [4.2, 2.5, 2.2], 31);
  const paire = (i) => [i * 2, i * 2 + 1], MORTS = [12, 13, 14, 15, 16, 17, 18, 19], MAITRISES = Array.from({ length: 20 }, (_, i) => 20 + i), PROCHAINS = [40, 41, 42, 43, 44, 45], NOUV = [52, 53, 54, 55, 56, 57];
  const fil = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(PROCHAINS.map((i) => G.N[i])), 140, 0.04, 6, false);
  const filM = add(fil, neon(COUL.code, 3.2), 0, 0, 0, scene, false); const filN = fil.index.count;
  const lune = sprite("#9db8dc", 9, 0.0, scene); lune.position.set(POS.graphe + 3, 9, -9);

  // ---------- question vocale ----------
  const onde = panneau(3.4, 1.0, COUL.ia, (g, W, H, e) => {
    for (let k = 0; k < 40; k++) { const h = H * 0.7 * (0.12 + 0.88 * Math.abs(Math.sin(k * 0.7 + e.p) * Math.sin(k * 0.23 + e.p * 0.7))) * e.a; g.fillStyle = COUL.ia; g.fillRect(W * 0.06 + k * W * 0.0225, H / 2 - h / 2, W * 0.013, Math.max(2, h)); }
  });
  onde.position.set(POS.graphe - 0.5, 1.4, 4.2);
  const bague = add(new THREE.TorusGeometry(1, 0.03, 8, 64), neon(COUL.ia, 4), POS.graphe, 3.4, 4, scene, false); bague.visible = false;
  const point = ecran(1.4, 1.4, (g, W, H) => { g.fillStyle = COUL.rouge; police(g, H * 0.9, 800); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", W / 2, H / 2 + 8); }); point.userData.maj({}); point.position.set(POS.graphe, 6.8, 0.5);
  const reponse = panneau(3.3, 1.9, COUL.vert, (g, W, H, e) => {
    g.fillStyle = COUL.vert; g.beginPath(); g.arc(W * 0.12, H * 0.2, H * 0.09, 0, 6.3); g.fill(); g.strokeStyle = "#0b0d10"; g.lineWidth = H * 0.025; g.beginPath(); g.moveTo(W * 0.085, H * 0.2); g.lineTo(W * 0.11, H * 0.24); g.lineTo(W * 0.155, H * 0.16); g.stroke();
    barres(g, W * 0.24, H * 0.14, W * 0.62, 2, H * 0.07, COUL.encre, 77, 1.7); barres(g, W * 0.08, H * 0.42, W * 0.84, 4, H * 0.06, COUL.encre, 78, 1.8);
    for (let k = 0; k < 3; k++) { g.fillStyle = COUL.qualite; g.fillRect(W * (0.08 + 0.3 * k), H * 0.82, W * 0.26, H * 0.09); }
  });
  reponse.userData.maj({}); reponse.position.set(POS.graphe + 6.4, 3.4, 0.6);
  const sources = []; for (let i = 0; i < 24; i++) sources.push({ s: sprite(COUL.vert, 0.55, 1.0), o: i % 12, n: i, d: rnd(0, 0.9) });

  // ---------- équipe ----------
  const T = groupe(POS.equipe, 0.4, 0);
  const hub = add(new THREE.OctahedronGeometry(0.7), neon(COUL.qualite, 2.6), 0, 2.9, 0, T, false); const hubH = sprite(COUL.qualite, 6, 0.45, T); hubH.position.set(0, 2.9, 0);
  const humains = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.12 + 0.76 * i / 5) + Math.PI, x = Math.cos(a) * 4 * -1, z = Math.sin(a) * 1.4 - 0.5, c = [COUL.ia, COUL.vert, COUL.code, COUL.ia, COUL.vert, COUL.code][i];
    const g = groupe(x, 0, z, T);
    add(new THREE.CapsuleGeometry(0.28, 0.85, 4, 12), M.nacre, 0, 0.75, 0, g); add(new THREE.SphereGeometry(0.27, 16, 12), M.chrome, 0, 1.68, 0, g);
    add(new THREE.TorusGeometry(0.31, 0.03, 8, 24), neon(c, 3), 0, 1.15, 0, g, false).rotation.x = Math.PI / 2;
    const ln = add(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), additif(c, 0.5), 0, 0, 0, T, false);
    const hx = x, hz = z, dx = -hx, dy = 2.9 - 1.68, dz = -hz, len = Math.hypot(dx, dy, dz);
    ln.position.set(hx + dx / 2, 1.68 + dy / 2, hz + dz / 2); ln.scale.y = len; ln.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
    const pt = sprite(c, 0.5, 1, T);
    humains.push({ g, ln, pt, t0: L[8] + 0.4 + 0.35 * i, hx, hz, c });
  }
  const brief = panneau(3.6, 1.7, COUL.qualite, (g, W, H, e) => {
    g.fillStyle = COUL.encre; police(g, H * 0.13, 800); g.fillText("BRIEFING COMMUN", W * 0.07, H * 0.2);
    for (let k = 0; k < 4; k++) if (e.n > k) { g.fillStyle = COUL.vert; g.fillRect(W * 0.07, H * (0.36 + 0.14 * k), H * 0.08, H * 0.08); g.fillStyle = COUL.encre; g.globalAlpha = 0.6; g.fillRect(W * 0.18, H * (0.375 + 0.14 * k), W * (0.45 + 0.1 * ((k * 3) % 4)), H * 0.05); g.globalAlpha = 1; }
  }, { parent: T });
  brief.position.set(0, 5.6, 0.3);

  // ---------- éditeur abstrait + MCP ----------
  const M0 = groupe(POS.mcp, 0, 0);
  const editeur = ecran(5.8, 3.5, (g, W, H, e) => {
    cadreHolo(g, W, H, COUL.acier);
    g.fillStyle = "#ffffff18"; g.fillRect(0, 0, W, H * 0.08); [COUL.rouge, COUL.code, COUL.vert].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(W * (0.04 + 0.025 * k), H * 0.04, H * 0.014, 0, 6.3); g.fill(); });
    g.fillStyle = "#ffffff10"; g.fillRect(0, H * 0.08, W * 0.17, H * 0.92); barres(g, W * 0.03, H * 0.14, W * 0.1, 9, H * 0.025, COUL.gris, 41, 2.3);
    g.save(); g.filter = "blur(5px)"; const r = prng(60);
    for (let i = 0; i < e.l; i++) { let x = W * (0.22 + 0.04 * Math.floor(r() * 3)); const y = H * (0.15 + 0.05 * i); for (let k = 0; k < 3; k++) { const w = W * (0.05 + 0.12 * r()); g.fillStyle = [COUL.ia, COUL.code, COUL.encre, COUL.qualite][Math.floor(r() * 4)]; g.globalAlpha = 0.75; g.fillRect(x, y, w, H * 0.022); x += w + W * 0.015; } }
    g.restore(); g.globalAlpha = 1;
    if (e.r > 0) { const mx = W * 0.64, my = H * 0.14 * 1, mw = W * 0.31; g.fillStyle = "#35d6ff14"; g.fillRect(mx, H * 0.14, mw, H * 0.72 * e.r); g.strokeStyle = COUL.vert; g.lineWidth = 3; g.strokeRect(mx, H * 0.14, mw, H * 0.72 * e.r); if (e.r > 0.6) { barres(g, mx + mw * 0.07, H * 0.2, mw * 0.8, 5, H * 0.03, COUL.encre, 88, 2.2); for (let k = 0; k < 3; k++) { g.fillStyle = COUL.qualite; g.fillRect(mx + mw * (0.07 + 0.3 * k), H * 0.7, mw * 0.25, H * 0.05); } } }
  }, { parent: M0, px: 300 });
  editeur.position.set(-3.6, 3.4, 0); editeur.rotation.y = 0.2;
  const mini = graphe(POS.mcp + 5.6, 3.4, -0.4, 40, [1.9, 1.7, 1.2], 77, 0.09);
  const mcpBadge = ecran(1.4, 0.55, (g, W, H) => { g.fillStyle = "#0b0d10cc"; g.fillRect(0, 0, W, H); g.strokeStyle = COUL.ia; g.lineWidth = 5; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = COUL.ia; police(g, H * 0.55, 800); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MCP", W / 2, H / 2 + 3); }, { parent: M0 }); mcpBadge.userData.maj({}); mcpBadge.position.set(0.4, 4.6, 0.5);
  const rayon = add(new THREE.CylinderGeometry(0.035, 0.035, 4.6, 8), additif(COUL.ia, 0.7), POS.mcp + 1.8, 3.4, 0.1, scene, false); rayon.rotation.z = Math.PI / 2; rayon.visible = false;
  const mcpPts = []; for (let i = 0; i < 8; i++) mcpPts.push(sprite(COUL.ia, 0.5, 1));

  // ================= mise à jour =================
  const T0 = (k, d = 0) => L[k] + d;
  const fond = C(COUL.fond), nuit = C("#02030d");
  return {
    update(t, R) {
      merMaj(t);
      // intro
      const ti = ramp(t, 0.3, 1.4) * (1 - ramp(t, 3.3, 4.6));
      titre.visible = sous.visible = halTitre.visible = ti > 0.01;
      titre.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, 0.3, 1.3)) * (1 + 0.2 * ramp(t, 3.3, 4.6)))); titre.rotation.y = 0.12 * Math.sin(t * 0.5);
      sous.scale.setScalar(Math.max(0.001, ramp(t, 1.3, 2.0))); halTitre.material.opacity = 0.3 * ti;
      // entretien
      bulles.forEach((m, i) => { const a = easeOutBack(ramp(t, m.userData.t0, m.userData.t0 + 0.45)); const scroll = Math.max(0, ramp(t, m.userData.t0 + 1.2, m.userData.t0 + 2.2) * 0); m.visible = a > 0.01; m.scale.setScalar(Math.max(0.001, a)); m.position.y = 1.4 + i * 1.1 - 0.0 * scroll; });
      jauge.userData.maj({ v: Math.round(ramp(t, L[1] + 2.6, L[1] + 5.2) * 0.72 * 48) / 48 }); jauge.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, L[1] + 2.4, L[1] + 3.0))));
      const dd = ramp(t, L[1] + 6.2, L[1] + 7.0); doc.visible = dd > 0; doc.scale.setScalar(Math.max(0.001, dd)); doc.position.x = lerp(-1.5, 0.2, dd) + 0;
      E.visible = t < L[2] + 4;
      racine.scale.setScalar(Math.max(0.001, ramp(t, L[1] + 3.8, L[1] + 4.3)));
      branches.forEach((b) => { const p = ramp(t, b.t0, b.t0 + 0.6); b.seg.visible = b.nd.visible = p > 0.01; b.seg.position.set((b.a[0] + b.b[0] * p * 1) / 2 + (b.a[0] * (1 - 1)) * 0, 0, 0);
        const ex = lerp(b.a[0], b.b[0], p), ey = lerp(b.a[1], b.b[1], p); b.seg.position.set((b.a[0] + ex) / 2, (b.a[1] + ey) / 2, b.a[2]); b.seg.scale.set(1, Math.max(0.001, b.len * p), 1); b.seg.rotation.z = b.ang - Math.PI / 2; b.nd.position.set(ex, ey, b.a[2]); b.nd.scale.setScalar(Math.max(0.001, p)); });
      // yeux
      for (const o of yeux) maj_oeil(o, t);
      // portiques
      const ta = t > 23 && t < 36;
      gates.forEach((q, k) => {
        const tc = (POS.gate[k] - xs) / vit + te0; // premier passage
        const a = ramp(t, L[3] - 0.2 + 0.2 * k, L[3] + 0.6 + 0.2 * k) * (1 - ramp(t, 33.5, 35)); q.g.visible = q.lab.visible = a > 0.01; q.g.scale.setScalar(Math.max(0.001, a)); q.lab.scale.setScalar(Math.max(0.001, a));
        q.nappe.material.opacity = 0.05 + 0.16 * (0.5 + 0.5 * Math.sin(t * 9 - k)) * ramp(t, tc, tc + 0.4) * (1 - ramp(t, 32, 34));
      });
      flux.visible = ta; if (ta) fluxMaj(t);
      // fiche
      const fa = ramp(t, 33.7, 34.9), fl = pulse(t, 33.6, 34.1, 34.2, 35);
      F.visible = t > 33.5 && t < 41;
      fiche.scale.set(Math.max(0.001, easeOutBack(fa) * 1), Math.max(0.001, easeOutBack(fa)), 1);
      fiche.userData.maj({ a: Math.round(ramp(t, 38.3, 38.9) * 20) / 20 * 0.93 + 0.0, b: Math.round(ramp(t, 38.9, 39.4) * 20) / 20 * 0.88, c: Math.round(ramp(t, 39.4, 39.9) * 20) / 20 * 0.95 });
      const sy = ramp(t, 36.3, 37.1); scan.visible = sy > 0 && sy < 1; scan.position.y = 2.6 + lerp(1.1, -1.1, sy);
      const ts = L[4] + 4.25, sa = ramp(t, ts - 0.35, ts); sceau.visible = anneau.visible = t > ts - 0.4;
      sceau.scale.setScalar(Math.max(0.001, lerp(2.6, 1, sa))); sceau.position.z = lerp(1.2, 0.2, sa); anneau.scale.setScalar(0.2 + ramp(t, ts, ts + 0.7) * 1.6); anneau.material.emissiveIntensity = 5 * (1 - ramp(t, ts, ts + 0.8)); anneau.visible = t > ts && t < ts + 0.9;
      etinc.userData.maj(Math.max(0, t - ts), { x: 1.4, y: 1.5, z: 0.4 }, t > ts && t < ts + 0.4 ? 1 : 0);
      // graphe
      const nuitK = ramp(t, 41.8, 43.0) * (1 - ramp(t, 45.5, 47));
      G.P.forEach((p, i) => p.copy(G.N[i]));
      for (let i = 0; i < 64; i++) {
        let r0 = 40.3 + i * 0.06; if (NOUV.includes(i)) r0 = 59.8 + (i - 52) * 0.2;
        let s = ramp(t, r0, r0 + 0.5) * (NOUV.includes(i) ? 1.6 : 1), c = "#9DB8DC", br = 1.6;
        const d = (t - r0);
        if (d > 0 && d < 0.6 && !NOUV.includes(i)) br = 1.6 + 3 * (1 - d / 0.6);
        const pi = Math.floor(i / 2);
        if (i < 12) { // doublons : le second glisse vers le premier et fusionne
          const m = ramp(t, 43.0 + pi * 0.25, 44.2 + pi * 0.25);
          if (i % 2 === 1) { G.P[i].lerp(G.N[i - 1], m); s *= 1 - ramp(m, 0.85, 1); br += 2.5 * pulse(m, 0.4, 0.8, 0.9, 1); }
          else s *= 1 + 0.6 * pulse(m, 0.5, 0.9, 0.95, 1.0);
          c = "#cfe6ff";
        }
        if (MORTS.includes(i)) { const m = ramp(t, 44.4 + (i - 12) * 0.12, 45.6 + (i - 12) * 0.12); c = m > 0 ? GRIS : "#9DB8DC"; br *= 1 - 0.7 * m; s *= 1 - ramp(m, 0.6, 1); }
        if (MAITRISES.includes(i)) { const m = ramp(t, 46.8 + (i - 20) * 0.04, 47.9 + (i - 20) * 0.04); br *= 1 - 0.78 * m; s *= 1 - 0.35 * m; c = m > 0.5 ? "#6f7d90" : c; }
        if (PROCHAINS.includes(i)) { const k = i - 40, m = ramp(t, 48.4 + k * 0.55, 49.2 + k * 0.55); if (m > 0) { c = COUL.code; br = 1.2 + 3 * m; s *= 1 + 0.9 * m; } }
        if (NOUV.includes(i)) c = COUL.vert, br = 3;
        const hit = pulse(t, 56.4, 56.5, 56.6, 57.4); if (hit > 0 && !NOUV.includes(i)) br *= 1 + 1.2 * hit;
        G.cc[i].set(c).multiplyScalar(br * (1 - 0.5 * nuitK * 0)); G.s[i] = s;
      }
      G.flush();
      const fp = ramp(t, 48.2, 52.2); fil.setDrawRange(0, Math.floor(fp * filN / 3) * 3); filM.visible = fp > 0 && t < 56.3;
      // ciel de nuit
      scene.background.copy(fond).lerp(nuit, nuitK); scene.fog.color.copy(scene.background);
      lune.material.opacity = 0.5 * nuitK; R.exposition = 1.05 - 0.12 * nuitK;
      // question vocale
      const oa = pulse(t, L[7] + 0.4, L[7] + 0.8, L[7] + 3.3, L[7] + 3.9); onde.visible = oa > 0.01; onde.userData.maj({ p: Math.round(t * 12) / 12, a: Math.round(oa * 10) / 10 });
      const bp = ramp(t, L[7] + 3.1, L[7] + 3.9); bague.visible = bp > 0 && bp < 1; bague.position.z = lerp(4.2, 0, bp); bague.scale.setScalar(0.6 + 3.2 * bp); bague.material.emissiveIntensity = 4 * (1 - bp);
      const pa = pulse(t, 56.5, 56.9, 57.8, 58.3); point.visible = pa > 0.01; point.scale.setScalar(Math.max(0.001, easeOutBack(clamp(pa * 1.5)))); point.position.y = 6.2 + 0.2 * Math.sin(t * 3);
      sources.forEach((q, i) => { const o = yeux[36 + q.o], p = ramp(t, 58.3 + q.d + 0.06 * q.n, 59.7 + q.d + 0.06 * q.n); q.s.visible = p > 0 && p < 1; q.s.position.set(lerp(o.g.position.x, POS.graphe + (i % 5 - 2) * 0.4, p), lerp(o.g.position.y, 3.4 + (i % 3 - 1) * 0.5, p) + 1.4 * Math.sin(p * Math.PI), lerp(o.g.position.z, 0, p)); });
      const ra = easeOutBack(ramp(t, 60.3, 60.9)) * (1 - ramp(t, 62.0, 62.6)); reponse.visible = ra > 0.01; reponse.scale.setScalar(Math.max(0.001, ra));
      // équipe
      T.visible = t > 61.5 && t < 68;
      hub.rotation.y = t * 0.8; hub.rotation.x = t * 0.4; hub.scale.setScalar(Math.max(0.001, ramp(t, L[8], L[8] + 0.6)));
      humains.forEach((h, i) => { const a = ramp(t, h.t0, h.t0 + 0.5); h.g.visible = a > 0; h.g.scale.setScalar(Math.max(0.001, a)); h.g.position.y = (1 - a) * -1; h.ln.visible = a > 0.9; const p = (t * 0.7 + i * 0.37) % 1; h.pt.visible = a > 0.9; h.pt.position.set(lerp(h.hx, 0, p), lerp(1.68, 2.9, p), lerp(h.hz, 0, p)); });
      const bn = Math.min(4, Math.floor(Math.max(0, t - (L[8] + 2.3)) / 0.28)); brief.visible = t > L[8] + 2.0; brief.userData.maj({ n: bn }); brief.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, L[8] + 2.0, L[8] + 2.6))));
      // MCP
      M0.visible = t > 66.5;
      const nl = Math.min(14, Math.floor(Math.max(0, t - (L[9] + 0.3)) * 3.2)), rr2 = Math.round(ramp(t, L[9] + 3.2, L[9] + 4.4) * 20) / 20;
      editeur.userData.maj({ l: nl, r: rr2 }); editeur.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, L[9] - 0.4, L[9] + 0.4))));
      const ma = ramp(t, L[9] + 1.2, L[9] + 2.0); mcpBadge.visible = ma > 0; mcpBadge.scale.setScalar(Math.max(0.001, ma));
      mini.P.forEach((p, i) => p.copy(mini.N[i])); for (let i = 0; i < 40; i++) { mini.s[i] = ramp(t, L[9] - 0.2 + i * 0.03, L[9] + 0.5 + i * 0.03) * (1 + 0.8 * pulse(t, L[9] + 3.0 + (i % 7) * 0.07, L[9] + 3.2 + (i % 7) * 0.07, L[9] + 3.4, L[9] + 3.9)); mini.cc[i].set(i % 6 === 0 ? COUL.vert : COUL.acier).multiplyScalar(1.8); } mini.flush();
      rayon.visible = ma > 0; rayon.scale.set(1, Math.max(0.001, ma), 1);
      mcpPts.forEach((s, i) => { const p = (t * 0.55 + i / 8) % 1; s.visible = ma > 0.9; s.position.set(lerp(POS.mcp - 0.5, POS.mcp + 4.1, p), 3.4, 0.1); });
      R.force = 0.6 + 0.25 * pulse(t, ts - 0.1, ts, ts + 0.1, ts + 0.8) + 0.2 * pulse(t, L[10] + 0.5, L[10] + 1, L[10] + 2, L[10] + 3);
    },
  };
}
