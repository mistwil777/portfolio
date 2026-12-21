// Carte 3D France ↔ Vietnam (points lumineux), route Toulouse–Hanoï, Anna et ses six panneaux,
// conteneur Haïphong → Le Havre, constellation finale. Pas de robots, données fictives.
import { COUL, ramp, lerp, pulse, easeOutBack, clamp } from "../kit.js";
import { C2, SANS, DISP, fenetre } from "../ui.js";

const FR = [[-4.8, 48.4], [-1.2, 46.2], [-1.8, 43.4], [3.0, 42.5], [7.5, 43.8], [8.1, 48.9], [4.2, 49.9], [2.5, 51.0], [-1.5, 49.7], [-1.9, 48.7]];
const VN = [[102.1, 22.4], [104.0, 22.8], [105.5, 23.3], [107.5, 22.7], [108.0, 21.5], [106.7, 20.2], [105.8, 19.0], [106.5, 17.5], [108.3, 15.8], [109.3, 13.5], [109.2, 11.5], [107.5, 10.4], [106.5, 9.5], [105.0, 8.6], [104.8, 10.3], [106.0, 10.8], [105.2, 12.4], [106.7, 14.2], [106.0, 15.5], [104.8, 17.6], [104.0, 19.5], [103.0, 20.8]];
const fx = ([lo, la]) => [(lo - 2) * 0.63, -(la - 46) * 0.9];
const vx = ([lo, la]) => [30 + (lo - 106) * 0.855, -(la - 46) * 0.9];
const dedans = (p, poly) => { let d = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) d = !d; } return d; };

export const PT = { toulouse: [-0.35, 2.16], havre: [-1.2, -3.14], hanoi: [29.87, 22.47], haiphong: [30.58, 22.6] };

// positions des panneaux autour d'Anna (dx, y, dz, rotY) — anneau puis constellation
const ANNEAU = [[-3.9, 4.3, -0.6, 0.35], [-4.4, 2.5, 0.2, 0.35], [-1.9, 5.6, -1.6, 0.15], [1.9, 5.6, -1.6, -0.15], [3.9, 4.3, -0.6, -0.35], [4.4, 2.5, 0.2, -0.35]];
const CONSTEL = [[-2.7, 4.2, -0.5], [-2.9, 2.0, -0.3], [-1.3, 5.9, -1.2], [1.5, 5.9, -1.2], [3.2, 4.3, -0.6], [3.3, 2.1, -0.3],
  [-0.2, 7.7, -2.4], [-3.2, 7.2, -2.6], [3.3, 6.6, -1.9], [-1.6, 0.4, 0.2], [0.9, 0.4, 0.4], [2.7, 0.6, 0.2]];
const PANS = [
  ["CLIENTS", "PME françaises", C2.vertEau], ["USINES", "Vietnam", C2.rouge], ["DEVIS", "HT · TTC", C2.orange], ["FACTURES", "suivi · relances", C2.orange],
  ["TRANSPORT", "Haïphong → Le Havre", COUL.acier], ["MAILS", "analysés par l'IA", C2.violet],
  ["SITE", "trois langues", C2.vertEau], ["ASSISTANT IA", "jour et nuit", C2.violet], ["BUDGET IA", "alerte avant la limite", C2.orange],
  ["FOURNISSEURS", "fiches et notes", C2.rouge], ["LIVRAISONS", "suivi · documents", COUL.acier], ["AUTOMATISATIONS", "relances · contenus", C2.orange]];

export default async function carte(ctx) {
  const { THREE, kit, S, X, camera } = ctx;
  const { add, groupe, neon, sprite, ecran, texte3D, faisceau } = kit;
  const s = (k) => S[k - 1];
  const g = groupe(0, 0, 0);
  const V3 = (a) => new THREE.Vector3(...a);

  // ── points de la carte (grille régulière dans les polygones)
  const pts = [];
  const grille = (poly, f, org, pas) => {
    const P = poly.map(f); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; P.forEach(([x, z]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
    for (let z = z0; z <= z1; z += pas) for (let x = x0 + ((Math.round(z / pas) % 2) * pas) / 2; x <= x1; x += pas) if (dedans([x, z], P)) pts.push({ x, z, o: org, d: Math.hypot(x - org[0], z - org[1]) });
  };
  grille(FR, fx, PT.toulouse, 0.2); const nFr = pts.length;
  grille(VN, vx, PT.hanoi, 0.2);
  const pos = new Float32Array(pts.length * 3), col = new Float32Array(pts.length * 3);
  pts.forEach((p, i) => pos.set([p.x, 0.04, p.z], i * 3));
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const nuage = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.3, vertexColors: true, map: kit.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  nuage.frustumCulled = false; nuage.renderOrder = 4; g.add(nuage);
  const cFr = new THREE.Color("#5FE0C0"), cVn = new THREE.Color("#FF6B57");

  // mer : trame de points bleutés qui scintillent doucement
  const mer = []; for (let z = -8; z <= 42; z += 1.1) for (let x = -14; x <= 44; x += 1.1) if (!pts.some((p) => Math.abs(p.x - x) < 0.5 && Math.abs(p.z - z) < 0.5)) mer.push([x + (Math.round(z / 1.1) % 2) * 0.55, z]);
  const mp = new Float32Array(mer.length * 3), mc = new Float32Array(mer.length * 3);
  mer.forEach(([x, z], i) => mp.set([x, 0.02, z], i * 3));
  const mgeo = new THREE.BufferGeometry(); mgeo.setAttribute("position", new THREE.BufferAttribute(mp, 3)); mgeo.setAttribute("color", new THREE.BufferAttribute(mc, 3));
  const mpts = new THREE.Points(mgeo, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, map: kit.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  mpts.frustumCulled = false; mpts.renderOrder = 2; g.add(mpts);
  // fond de carte : aplat léger + contour lumineux
  const fond = (poly, f, coul) => {
    const P = poly.map(f), m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)))), kit.additif(coul, 0.1));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.renderOrder = 3; g.add(m);
    const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(P.map(([x, z]) => new THREE.Vector3(x, 0.05, z))), new THREE.LineBasicMaterial({ color: coul, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    ln.renderOrder = 4; g.add(ln); return { m, ln };
  };
  const fFr = fond(FR, fx, "#5FE0C0"), fVn = fond(VN, vx, "#FF6B57");

  // ── titre d'intro
  const gt = groupe(14.5, 4.6, 12, g);
  const titre = texte3D("CNL SOURCING", 3.0, { parent: gt, profondeur: 0.6 }); Object.assign(titre.userData.mFace, { metalness: 0.15, roughness: 0.4, emissive: new THREE.Color("#a9bdd8"), emissiveIntensity: 0.85 });
  const sous = ecran(14, 1.3, (c, w, h) => { c.fillStyle = "#e1e8f2"; c.font = SANS(h * 0.55, 500); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Une entreprise, un outil sur mesure", w / 2, h / 2); }, { parent: gt, px: 160 });
  sous.position.set(0, -2.7, 0); sous.userData.maj({});

  // ── villes : repères lumineux + étiquettes
  const etiquette = (txt, coul, larg = 3) => { const e = ecran(larg, 0.6, (c, w, h) => { c.fillStyle = coul; c.font = DISP(h * 0.8); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, w / 2, h / 2 + 3); }, { parent: g, px: 180 }); e.userData.maj({}); return e; };
  const ville = (nom, p, coul, h = 4) => {
    const f = faisceau(coul, 0.03, 0.32, h, 0.45, g); f.position.set(p[0], h, p[1]);
    const halo = sprite(coul, 2.4, 0, g); halo.position.set(p[0], 0.3, p[1]);
    const lab = etiquette(nom, coul); lab.position.set(p[0], h + 0.5, p[1]);
    return { f, halo, lab, p };
  };
  const tls = ville("TOULOUSE", PT.toulouse, "#5FE0C0", 5.2), han = ville("HANOÏ", PT.hanoi, "#FF6B57", 4.2), hai = ville("HAÏPHONG", PT.haiphong, "#FF6B57", 3.2), hav = ville("LE HAVRE", PT.havre, "#5FE0C0", 3.2);
  hai.lab.position.x += 2.1; hav.lab.position.x -= 1.9;

  // ── routes
  const A = (p, y = 0.18) => V3([p[0], y, p[1]]);
  const route1 = new THREE.QuadraticBezierCurve3(A(PT.toulouse), V3([14.5, 14, 12.3]), A(PT.hanoi));
  const route2 = new THREE.CatmullRomCurve3([A(PT.haiphong, 0.3), V3([24, 0.3, 31]), V3([10, 0.3, 31]), V3([-8, 0.3, 17]), V3([-8, 0.3, 3]), V3([-3.5, 0.3, -2.4]), A(PT.havre, 0.3)], false, "centripetal");
  const N1 = 180, N2 = 240, RAD = 8;
  const tube = (c, n, r, mat) => { const m = add(new THREE.TubeGeometry(c, n, r, RAD, false), mat, 0, 0, 0, g, false); m.renderOrder = 6; return m; };
  const mBase = kit.additif("#8fa6c4", 0.18), mVive1 = kit.additif("#BFFCEB", 1), mVive2 = kit.additif("#FFB59C", 1);
  tube(route1, N1, 0.025, mBase); tube(route2, N2, 0.025, mBase);
  const r1 = tube(route1, N1, 0.05, mVive1), r2 = tube(route2, N2, 0.05, mVive2);
  const tete1 = sprite("#ffffff", 1.6, 1, g), tete2 = sprite("#ffd6c8", 1.3, 1, g);
  const coupeTube = (m, n, p) => m.geometry.setDrawRange(0, Math.floor(n * clamp(p)) * RAD * 6);

  // ── Anna au-dessus de Toulouse
  const ga = groupe(PT.toulouse[0], 0, PT.toulouse[1], g);
  const photo = await kit.photo("assets/images/anna.webp", 2.6, { parent: ga, cadre: "#5FE0C0" }); photo.position.set(0, 3.0, 0);
  const pied = faisceau("#5FE0C0", 0.9, 0.3, 1.8, 0.35, ga); pied.position.set(0, 1.75, 0);
  const bague = add(new THREE.TorusGeometry(0.9, 0.03, 8, 64), neon("#5FE0C0", 3), 0, 0.05, 0, ga, false); bague.rotation.x = Math.PI / 2;
  const plaque = fenetre(kit, 3.0, 0.8, (c, w, h) => { c.textAlign = "center"; c.fillStyle = "#fff"; c.font = DISP(h * 0.46); c.fillText("ANNA", w / 2, h * 0.52); c.fillStyle = "#9fe8d4"; c.font = SANS(h * 0.2, 500); c.fillText("fondatrice de CNL Sourcing", w / 2, h * 0.84); }, { parent: ga, accent: "#5FE0C0", px: 170 });
  plaque.position.set(0, 0.8, 1.3); plaque.userData.maj({});
  // bureau d'Anna : plan de travail, ordinateur et téléphone qui s'animent avec elle
  const M_BOIS = new THREE.MeshStandardMaterial({ color: "#2a313c", roughness: 0.35, metalness: 0.5 });
  add(new THREE.BoxGeometry(4.4, 0.1, 1.5), M_BOIS, 0, 1.1, 0.55, ga, false);
  add(new THREE.BoxGeometry(1.2, 0.05, 0.8), kit.M.acier, -1.2, 1.18, 0.6, ga, false);
  const ordi = fenetre(kit, 1.2, 0.76, (c, w, h, e) => { c.fillStyle = e.on ? "#FFB03A" : "#566275"; c.font = DISP(h * 0.2); c.fillText("DEVIS", w * 0.1, h * 0.3); [0.45, 0.6, 0.75].forEach((y, i) => { c.fillRect(w * 0.1, h * y, w * (e.on ? 0.8 - i * 0.2 : 0.3), h * 0.06); }); }, { parent: ga, accent: "#FFB03A", px: 110 });
  ordi.position.set(-1.2, 1.6, 0.35); ordi.rotation.x = -0.18;
  const tel = add(new THREE.BoxGeometry(0.34, 0.03, 0.62), kit.M.sombre, 1.3, 1.17, 0.65, ga, false); tel.rotation.y = -0.3;
  const telEcran = ecran(0.28, 0.54, (c, w, h) => { c.fillStyle = "#9B6BFF"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = DISP(h * 0.12); c.fillText("NOUVEAU MAIL", w * 0.08, h * 0.5); }, { parent: ga, px: 120 });
  telEcran.userData.maj({}); telEcran.rotation.x = -Math.PI / 2; telEcran.rotation.z = 0.3; telEcran.position.set(1.3, 1.195, 0.65);
  const lumA = new THREE.PointLight("#5FE0C0", 0, 12, 1.5); lumA.position.set(0, 4, 3); ga.add(lumA);

  // ── panneaux (anneau puis constellation)
  const panneaux = PANS.map(([nom, sub, coul], i) => {
    const e = fenetre(kit, 2.3, 1.35, (c, w, h, et) => {
      c.fillStyle = et.on ? coul + "33" : "#0000"; c.fillRect(6, 6, w - 12, h - 12);
      c.fillStyle = et.on ? coul : "#566275"; c.font = DISP(h * (nom.length > 10 ? 0.25 : 0.34)); c.fillText(nom, w * 0.08, h * 0.42);
      c.fillStyle = et.on ? "#e6e8eb" : "#566275"; c.font = SANS(h * (sub.length > 16 ? 0.115 : 0.15), 500); c.fillText(sub, w * 0.08, h * 0.68);
      c.fillStyle = et.on ? coul : "#2a3342"; c.fillRect(w * 0.08, h * 0.8, w * 0.84, h * 0.045);
      if (et.on) { c.fillStyle = coul; c.fillRect(w * 0.08, h * 0.8, w * 0.84 * Math.min(1, et.on), h * 0.045); }
    }, { parent: ga, accent: coul, px: 150 });
    return { e, coul, i };
  });
  const lignes = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#9DB8DC", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  lignes.frustumCulled = false; ga.add(lignes);
  const lp = new Float32Array(12 * 6); lignes.geometry.setAttribute("position", new THREE.BufferAttribute(lp, 3));

  // ── conteneur Haïphong → Le Havre
  const pile = [["#2c3440", 0, 0], ["#3a4350", 0.62, 0], ["#2c3440", 0, 0.55], ["#E2483A", 0.62, 0.55], ["#3a4350", 0, 1.1]];
  const gp = groupe(PT.haiphong[0] + 1.6, 0, PT.haiphong[1] - 0.2, g);
  pile.forEach(([c, dz, dy]) => add(new THREE.BoxGeometry(0.5, 0.5, 1.2), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.6 }), 0, 0.25 + dy, dz - 0.3, gp, false));
  const cont = groupe(0, 0, 0, g); cont.scale.setScalar(2.2);
  add(new THREE.BoxGeometry(0.55, 0.55, 1.3), new THREE.MeshStandardMaterial({ color: "#C0392B", roughness: 0.45, metalness: 0.4, emissive: "#C0392B", emissiveIntensity: 0.25 }), 0, 0.3, 0, cont, false);
  add(new THREE.BoxGeometry(0.58, 0.02, 1.32), neon("#FF9A80", 0.5), 0, 0.57, 0, cont, false);
  const lumC = sprite("#FF7A5C", 2.6, 0.3, cont); lumC.position.y = 0.6; lumC.material.depthTest = false;
  const suivi = fenetre(kit, 3.4, 1.9, (c, w, h, et) => {
    c.fillStyle = "#FF7A5C"; c.font = DISP(h * 0.17); c.fillText("SUIVI · CNT-4821", w * 0.06, h * 0.2);
    c.fillStyle = "#e6e8eb"; c.font = SANS(h * 0.115, 600); c.fillText("Haïphong → Le Havre", w * 0.06, h * 0.36);
    c.fillStyle = "#9AA1A9"; c.font = SANS(h * 0.1, 500); c.fillText(et.fin ? "Arrivé · Le Havre" : "En mer", w * 0.06, h * 0.5);
    c.fillStyle = "#2a3342"; c.fillRect(w * 0.06, h * 0.58, w * 0.88, h * 0.04); c.fillStyle = "#FF7A5C"; c.fillRect(w * 0.06, h * 0.58, w * 0.88 * et.p, h * 0.04);
    ["Connaissement", "Facture", "Certificat d'origine"].forEach((d, i) => { const on = et.docs > i; c.fillStyle = on ? "#5FE0C0" : "#3a4350"; c.font = SANS(h * 0.105, 600); c.fillText((on ? "✓ " : "· ") + d, w * 0.06, h * (0.72 + i * 0.12)); });
  }, { parent: g, accent: "#FF7A5C", px: 130 });
  const docs = [0, 1, 2].map((i) => add(new THREE.BoxGeometry(0.8, 0.03, 0.55), new THREE.MeshStandardMaterial({ color: "#7e8da3", roughness: 0.6, metalness: 0.2 }), 0, 0, 0, g, false));
  const onde = add(new THREE.TorusGeometry(1, 0.03, 8, 64), kit.additif("#5FE0C0", 0), PT.havre[0], 0.12, PT.havre[1], g, false); onde.rotation.x = Math.PI / 2;
  const tmp = new THREE.Vector3(), tan = new THREE.Vector3();
  const L2 = s(9), T_PART = L2 + 0.9, T_ARR = L2 + 5.6;

  ctx.contAt = (t) => route2.getPoint(ramp(t, T_PART, T_ARR), new THREE.Vector3());
  return {
    update(t, R) {
      const t2 = s(2), t10 = s(10), tF = s(11);
      // intro
      const intro = 1 - ramp(t, 3.4, 4.3);
      gt.visible = intro > 0.001; gt.scale.setScalar(Math.max(0.001, intro)); gt.position.y = 4.6 + (1 - intro) * 3;
      titre.rotation.y = 0.12 * Math.sin(t * 0.7); R.force = Math.max(R.force, 0.7);
      // points
      const aFr = ramp(t, 4.0, 5.0), aVn = ramp(t, 8.2, 9.0);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], fr = i < nFr, a = fr ? aFr : aVn, v = ramp(t, (fr ? 4.0 : 8.2) + p.d * 0.09, (fr ? 4.0 : 8.2) + p.d * 0.09 + 0.9);
        const c = fr ? cFr : cVn, k = 0.2 + 0.15 * (1 - a) + 1.6 * v * a + 0.15 * Math.sin(t * 2 + p.x * 2 + p.z) * v;
        col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
      }
      geo.attributes.color.needsUpdate = true;
      for (let i = 0; i < mer.length; i++) { const k = (0.28 + 0.2 * Math.sin(t * 1.3 + mer[i][0] * 0.6 + mer[i][1] * 0.45)) * ramp(t, 0.5, 2.5); mc[i * 3] = 0.25 * k; mc[i * 3 + 1] = 0.5 * k; mc[i * 3 + 2] = 0.85 * k; }
      mgeo.attributes.color.needsUpdate = true;
      fFr.m.material.opacity = 0.04 + 0.12 * aFr; fFr.ln.material.opacity = 0.2 + 0.75 * aFr; fVn.m.material.opacity = 0.04 + 0.12 * aVn; fVn.ln.material.opacity = 0.2 + 0.75 * aVn;
      // villes
      const vT = ramp(t, 4.0, 4.8), vH = ramp(t, 8.2, 8.9);
      tls.f.material.opacity = 0.45 * vT; tls.halo.material.opacity = vT; tls.lab.material.opacity = vT * (1 - ramp(t, 8.8, 9.6)); tls.lab.quaternion.copy(camera.quaternion);
      han.f.material.opacity = 0.45 * vH; han.halo.material.opacity = vH; han.lab.material.opacity = vH; han.lab.quaternion.copy(camera.quaternion);
      const vP = ramp(t, T_PART - 2, T_PART - 1), vL = ramp(t, T_PART - 2, T_PART - 1);
      hai.f.material.opacity = 0.45 * vP * (1 - ramp(t, T_ARR, T_ARR + 1)); hai.halo.material.opacity = vP; hai.lab.material.opacity = vP * (1 - ramp(t, T_ARR - 0.5, T_ARR + 1)); hai.lab.quaternion.copy(camera.quaternion);
      hav.f.material.opacity = 0.45 * vL; hav.halo.material.opacity = vL; hav.lab.material.opacity = vL * (1 - ramp(t, t10 - 1.2, t10 - 0.3)); hav.lab.quaternion.copy(camera.quaternion);
      han.lab.visible = hai.lab.visible = hav.lab.visible = true;
      // route 1 : file de Toulouse à Hanoï
      const p1 = ramp(t, 4.6, 8.3); coupeTube(r1, N1, p1); mVive1.opacity = 1 - 0.65 * ramp(t, 10.5, 12);
      route1.getPoint(clamp(p1), tmp); tete1.position.copy(tmp); tete1.material.opacity = p1 > 0 && p1 < 1 ? 1 : 0;
      // Anna
      const pa = easeOutBack(ramp(t, 10.0, 11.2)), sorti = 1 - ramp(t, s(3) - 2.6, s(3) - 1.6);
      ga.visible = pa > 0.001 && (t < s(3) - 1.5 || t > tF - 2.4); const m = Math.max(0.001, pa) * (t < tF - 2.4 ? Math.max(0.001, sorti) : 1);
      photo.scale.setScalar(m); pied.scale.set(m, m, m); plaque.material.opacity = ramp(t, 10.8, 11.5) * (1 - ramp(t, tF - 0.2, tF + 0.6)); const tt = t2 + 6.0, nod = pulse(t, t2 + 2.8, t2 + 3.0, t2 + 3.2, t2 + 3.6) + pulse(t, tt, tt + 0.2, tt + 0.5, tt + 1.2), regard = ramp(t, tt - 0.2, tt + 0.4) * (1 - ramp(t, tt + 1.6, tt + 2.4));
      photo.rotation.y = 0.08 * Math.sin(t * 0.5) + 0.3 * regard; photo.rotation.z = 0.03 * Math.sin(t * 0.7) - 0.06 * regard; photo.position.y = 3.0 + 0.05 * Math.sin(t * 1.4) - 0.08 * nod; photo.scale.multiplyScalar(1 + 0.03 * nod);
      ordi.userData.maj({ on: t > t2 + 2.8 || t > tF }); ordi.scale.setScalar(m); telEcran.material.opacity = 0.35 + 0.65 * ramp(t, tt, tt + 0.2); tel.position.x = 1.3 + 0.015 * Math.sin(t * 60) * pulse(t, tt, tt + 0.05, tt + 0.7, tt + 0.8);
      bague.rotation.z = t * 0.6; lumA.intensity = 22 * pa * (t < s(3) ? 1 : 0.8);
      // panneaux
      const ap = [1.2, 2.0, 2.8, 3.5, 4.4, 6.0], cons = ramp(t, tF + 0.1, tF + 1.7);
      panneaux.forEach((p, i) => {
        const e = p.e;
        if (i < 6) {
          const a = easeOutBack(ramp(t, 11.0 + i * 0.12, 11.8 + i * 0.12)), on = ramp(t, t2 + ap[i], t2 + ap[i] + 0.5);
          e.userData.maj({ on: Math.round(on * 20) / 20 });
          const R0 = ANNEAU[i], C0 = CONSTEL[i];
          const o = t < tF ? 0 : cons;
          e.position.set(lerp(R0[0], C0[0], o), lerp(R0[1], C0[1], o), lerp(R0[2], C0[2], o)); e.rotation.y = lerp(R0[3], C0[0] < 0 ? 0.3 : -0.3, o);
          const k = t < tF ? a : 1; e.scale.setScalar(Math.max(0.001, k) * (t < tF ? Math.max(0.001, sorti) : 1)); e.visible = a > 0.001 && ga.visible;
          e.position.y += 0.08 * Math.sin(t * 0.8 + i);
        } else {
          const a = easeOutBack(ramp(t, tF + 0.5 + (i - 6) * 0.18, tF + 1.3 + (i - 6) * 0.18)), C0 = CONSTEL[i];
          e.userData.maj({ on: 1 }); e.position.set(C0[0], C0[1] + 0.08 * Math.sin(t * 0.8 + i), C0[2]); e.rotation.y = C0[0] < 0 ? 0.3 : -0.3;
          e.scale.setScalar(Math.max(0.001, a)); e.visible = a > 0.001 && ga.visible;
        }
      });
      // lignes de la constellation
      const lc = ramp(t, tF + 1.0, tF + 2.4); lignes.material.opacity = 0.35 * lc;
      for (let i = 0; i < 12; i++) { const C0 = CONSTEL[i]; lp.set([0, 3.0, 0, C0[0], C0[1] + 0.08 * Math.sin(t * 0.8 + i), C0[2]], i * 6); }
      lignes.geometry.attributes.position.needsUpdate = true;
      // conteneur
      const pc = ramp(t, T_PART, T_ARR), enRoute = t > T_PART - 0.3;
      cont.visible = suivi.visible = enRoute && t < t10 - 0.2; gp.visible = t < t10 - 0.2 && t > s(8);
      route2.getPoint(pc, tmp); route2.getTangent(clamp(pc), tan); cont.position.copy(tmp).setY(0.08); cont.lookAt(tmp.clone().add(tan));
      const levee = 0.45 * pulse(t, T_PART - 0.3, T_PART + 0.3, T_PART + 0.3, T_PART + 0.9); cont.position.y += levee;
      coupeTube(r2, N2, pc * 1.0); tete2.position.copy(tmp).setY(0.35); tete2.material.opacity = pc > 0 && pc < 1 ? 1 : 0;
      suivi.position.copy(tmp).add(V3([0, 2.4, 0])); suivi.quaternion.copy(camera.quaternion); suivi.scale.setScalar(Math.max(0.001, ramp(t, T_PART - 0.3, T_PART + 0.5)));
      suivi.userData.maj({ p: Math.round(pc * 40) / 40, docs: t > L2 + 4.7 ? 3 : t > L2 + 3.8 ? 2 : t > L2 + 2.6 ? 1 : 0, fin: pc >= 1 });
      docs.forEach((d, i) => { const a = ramp(t, T_ARR + i * 0.35, T_ARR + 0.8 + i * 0.35); d.visible = a > 0 && t < t10 - 0.3; d.position.set(PT.havre[0] + 1.2, 0.1 + i * 0.07 + (1 - a) * 2.5, PT.havre[1] + 0.8); d.rotation.y = i * 0.18; });
      const ao = ramp(t, T_ARR, T_ARR + 1.6); onde.scale.setScalar(Math.max(0.01, 0.4 + ao * 3)); onde.material.opacity = (1 - ao) * (ao > 0 ? 1 : 0) * 0.9;
      R.force = Math.max(R.force, 0.6 + 0.35 * pulse(t, T_ARR - 0.2, T_ARR + 0.2, T_ARR + 0.4, T_ARR + 1.6));
    },
  };
}
