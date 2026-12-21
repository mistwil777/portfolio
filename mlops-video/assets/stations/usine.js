// mlOps : usine à modèles souverains — décor porcelaine, cobalt et vermillon. Aucune ligne de code lisible.
import { COUL, ramp, lerp, pulse, easeOutBack, prng, clamp } from "../kit.js";

export const P = { cob: "#1F4FFF", ver: "#FF4B2B", jade: "#12B886", amb: "#F2A900", vio: "#8B5CF6", encre: "#0C1A3A", blanc: "#F7F9FB", acier: "#9AA7BA", nuit: "#16264B" };

export default async function usine({ THREE, kit, S, X, scene }) {
  const { groupe, add, ecran, neon } = kit;
  const V3 = (...a) => new THREE.Vector3(...a);
  const mats = {};
  const own = (c, r = 0.4, m = 0.15, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: c, emissiveIntensity: e } : {}) });
  const std = (c, r = 0.4, m = 0.15, e = 0) => { const k = [c, r, m, e].join(); return (mats[k] ||= own(c, r, m, e)); };
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, p = scene) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
  const cyl = (r, h, mat, x = 0, y = 0, z = 0, p = scene, seg = 32) => add(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z, p);
  const sph = (r, mat, x = 0, y = 0, z = 0, p = scene) => add(new THREE.SphereGeometry(r, 32, 20), mat, x, y, z, p);
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const pan = (w, h, dessiner, p, px = 280) => { const e = ecran(w, h, dessiner, { holo: false, parent: p, px }); const tx = e.material.map; e.material.dispose(); e.material = new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false }); e.castShadow = e.receiveShadow = false; return e; };
  const lab = (txt, w, h, { p, bg = P.encre, fg = "#fff", size = 0.5, sub = "" }) => {
    const e = pan(w, h, (c, W, H) => {
      if (bg) { c.fillStyle = bg; rr(c, 0, 0, W, H, H * 0.18); c.fill(); }
      c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${H * size * (sub ? 0.72 : 1)}px 'Big Shoulders Display'`; c.fillText(txt, W / 2, H * (sub ? 0.38 : 0.52));
      if (sub) { c.font = `600 ${H * 0.2}px 'Work Sans'`; c.globalAlpha = 0.85; c.fillText(sub, W / 2, H * 0.78); }
    }, p); e.userData.maj(1); return e;
  };
  const upd = [];

  // ---------- sol : dalle porcelaine, ligne de production continue
  const sol = box(300, 0.3, 90, std("#C9D4E2", 0.6, 0.05), 70, -0.15, 0); sol.castShadow = false;
  const bandeT = (() => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d");
    g.fillStyle = "#16264B"; g.fillRect(0, 0, 128, 64); g.fillStyle = "#3A5290";
    for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(i * 64 + 6, 8); g.lineTo(i * 64 + 40, 32); g.lineTo(i * 64 + 6, 56); g.lineTo(i * 64 + 18, 56); g.lineTo(i * 64 + 52, 32); g.lineTo(i * 64 + 18, 8); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(137 / 1.5, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const bande = add(new THREE.PlaneGeometry(137, 1.6), new THREE.MeshStandardMaterial({ map: bandeT, roughness: 0.6, metalness: 0.2 }), 72.5, 0.22, 0, scene, false); bande.rotation.x = -Math.PI / 2;
  box(137, 0.2, 0.14, std(P.acier, 0.3, 0.8), 72.5, 0.12, 0.9); box(137, 0.2, 0.14, std(P.acier, 0.3, 0.8), 72.5, 0.12, -0.9);
  const V = 2.6; // vitesse du tapis
  upd.push((t) => { bandeT.offset.x = -t * V / 1.5; });
  const plateau = (x, w, d) => { const b = box(w, 0.22, d, std("#FFFFFF", 0.35, 0.05), x, 0.0, 0); b.castShadow = false; box(w, 0.04, 0.06, std(P.cob, 0.4, 0.2, 0.6), x, 0.12, d / 2 - 0.1); };
  // pages abstraites : barres, jamais de texte lisible
  const item = (type) => pan(1.1, 1.4, (c, W, H) => {
    c.fillStyle = type === 2 ? "#F1E6C9" : "#fff"; c.fillRect(0, 0, W, H); const r = prng(type * 9 + 3);
    if (type === 0) { c.fillStyle = P.cob; for (let i = 0; i < 7; i++) c.fillRect(W * (0.12 + 0.1 * ((i * 5) % 3)), H * (0.12 + i * 0.11), W * (0.25 + 0.4 * r()), H * 0.05); }
    if (type === 1) { c.fillStyle = P.ver; c.fillRect(0, 0, W, H * 0.12); c.strokeStyle = P.encre; c.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.strokeRect(W * (0.1 + j * 0.28), H * (0.2 + i * 0.17), W * 0.26, H * 0.15); }
    if (type === 2) { for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(60,40,10,${0.1 + 0.25 * r()})`; c.fillRect(r() * W, r() * H, 3, 2); } c.fillStyle = "#6b5a30"; for (let i = 0; i < 6; i++) c.fillRect(W * 0.12, H * (0.15 + i * 0.12), W * (0.5 + 0.3 * r()), H * 0.05); c.fillStyle = P.amb; c.fillRect(W * 0.62, H * 0.84, W * 0.3, H * 0.09); }
    c.strokeStyle = "rgba(12,26,58,.35)"; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4);
  }, scene, 200);
  const protos = [0, 1, 2].map((k) => { const e = item(k); e.userData.maj(1); e.visible = false; return e; });
  const mkItem = (k, parent) => { const m = new THREE.Mesh(protos[0].geometry, protos[k].material.clone()); m.rotation.x = -Math.PI / 2; parent.add(m); return m; };


  // ---------- décor : pylônes de l'usine en arrière-plan (parallaxe)
  { const r = prng(77), blanc = std("#FFFFFF", 0.35, 0.1), bande = own(P.cob, 0.4, 0.2, 0.9);
    for (let i = 0; i < 44; i++) { const x = -6 + i * 3.4 + r() * 1.2, h = 3 + r() * r() * 9, z = -13 - r() * 7, w = 1 + r() * 1.2;
      const b = box(w, h, w * 0.9, blanc, x, h / 2, z); b.castShadow = false; if (r() < 0.55) { const c = box(w * 1.02, 0.16, w * 0.92, i % 5 === 0 ? own(P.ver, 0.4, 0.2, 0.9) : bande, x, h * (0.55 + 0.4 * r()), z); c.castShadow = false; } } }

  // ================= 0. COFFRE (0 – 11,5 s) =================
  upd.push((() => {
    const g = groupe(X.coffre, 0, 0), nuit = std(P.nuit, 0.3, 0.7), chrome = std("#DDE4EC", 0.15, 1);
    plateau(0, 10, 8);
    box(6.4, 0.5, 5, nuit, 0, 0.45, 0, g); box(6.4, 0.5, 5, nuit, 0, 5.35, 0, g); box(0.5, 5.6, 5, nuit, -3.1, 2.9, 0, g); box(6.4, 5.6, 0.5, nuit, 0, 2.9, -2.25, g);
    for (const sx of [-3.2, 3.2]) for (const sz of [-2.5, 2.5]) box(0.3, 5.8, 0.3, chrome, sx, 2.9, sz, g);
    const mur = box(0.5, 4.8, 4.6, nuit, 3.1, 2.9, 0, g); // paroi de sortie : s'abaisse quand la ligne démarre
    box(5.6, 0.12, 1.2, std(P.nuit, 0.6, 0.3), 0.2, 0.8, 0, g);
    const mach = [P.cob, P.jade, P.amb].map((c, i) => box(0.9, 1.2, 1.3, own(c, 0.35, 0.3, 0.25), -1.8 + i * 1.8, 1.5, 0, g));
    const lampe = new THREE.PointLight("#BFD0FF", 0, 14); lampe.position.set(0, 3.5, 0); g.add(lampe);
    const hinge = groupe(-3.2, 2.9, 2.55, g), porte = groupe(3.2, 0, 0, hinge);
    box(6.4, 5.4, 0.45, nuit, 0, 0, 0, porte); add(new THREE.TorusGeometry(1.9, 0.14, 16, 64), chrome, 0, 0, 0.3, porte);
    const roue = groupe(0, 0, 0.45, porte); add(new THREE.TorusGeometry(0.9, 0.09, 12, 40), chrome, 0, 0, 0, roue);
    for (let i = 0; i < 3; i++) { const b = box(1.8, 0.1, 0.1, chrome, 0, 0, 0, roue); b.rotation.z = i * Math.PI / 3; }
    const boulons = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const b = cyl(0.11, 0.2, chrome, Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0.3, porte, 12); b.rotation.x = Math.PI / 2; boulons.push(b); }
    const proj = [], rings = [];
    for (let i = 0; i < 9; i++) {
      const m = sph(0.2, own(P.ver, 0.3, 0.1, 1.2), 0, 0, 0, g); const tr = [1, 2, 3, 4].map((k) => sph(0.15 - k * 0.025, own(P.ver, 0.3, 0.1, 0.8), 0, 0, 0, g));
      rings.push(add(new THREE.TorusGeometry(0.5, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: P.ver, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), 0, 0, 0, g, false)); proj.push({ m, tr });
    }
    const t0 = (i) => 3.6 + i * 0.78, imp = (i) => V3(-2.6 + ((i * 1.7) % 5.5) * 0.9, 1.6 + (i * 1.3) % 3.2, 2.85);
    const pos = (i, t) => { const a = t0(i), b = a + 0.5, im = imp(i); const dep = V3(-15 + i * 0.4, 8 + (i % 3), 9); if (t < a) return dep; if (t < b) return dep.lerp(im, ramp(t, a, b) ** 1.6); const f = (t - b) / 0.9; return im.clone().add(V3(-1 - f * 6, 1.5 * f - f * f * 2.2, 2.5 * f)); };
    return (t, R) => {
      const o = ramp(t, S[1] + 0.5, S[1] + 2.4); hinge.rotation.y = -1.95 * o; roue.rotation.z = -ramp(t, S[1] - 0.2, S[1] + 0.9) * 3.1;
      boulons.forEach((b) => { b.position.z = 0.3 - 0.2 * ramp(t, S[1] - 0.4, S[1] + 0.2); });
      lampe.intensity = 60 * ramp(t, S[1] + 0.4, S[1] + 2.0);
      mach.forEach((m, i) => { m.position.y = 1.5 + 0.12 * Math.sin(t * 2 + i * 2) * ramp(t, S[1] + 1, S[1] + 2); m.material.emissiveIntensity = 0.25 + 0.5 * ramp(t, S[1] + 1.2 + i * 0.3, S[1] + 2); });
      mur.position.y = lerp(2.9, -2.6, ramp(t, S[1] + 2.4, S[1] + 4.2));
      proj.forEach((p, i) => {
        const vis = t < S[1] + 0.3; p.m.visible = vis; p.m.position.copy(pos(i, t)); p.tr.forEach((s, k) => { s.visible = vis; s.position.copy(pos(i, t - 0.05 * (k + 1))); });
        const f = (t - t0(i) - 0.5) / 0.7; rings[i].position.copy(imp(i)); rings[i].position.z += 0.05; rings[i].scale.setScalar(Math.max(0.01, 0.4 + f * 2.4)); rings[i].material.opacity = f > 0 && f < 1 ? 0.9 * (1 - f) : 0; rings[i].visible = rings[i].material.opacity > 0.01;
      });
      R.force = 0.18; R.exposition = 1.0;
    };
  })());

  // ================= 1. CADRAGE =================
  upd.push((() => {
    const g = groupe(X.cadrage, 0, 0); plateau(0, 12, 8);
    const feuille = groupe(0, 0, 0, g);
    pan(2.2, 3, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = P.cob; c.fillRect(W * 0.1, H * 0.07, W * 0.5, H * 0.06); c.fillStyle = "#C3CBD8"; for (let i = 0; i < 12; i++) c.fillRect(W * 0.1, H * (0.2 + i * 0.058), W * (0.5 + 0.35 * ((i * 7) % 5) / 5), H * 0.025); c.strokeStyle = P.encre; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); }, feuille).userData.maj(1);
    const hub = sph(0.32, own(P.encre, 0.3, 0.4, 0.1), -0.6, 2.7, 0, g);
    const geos = [new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(0.6, 0.6, 1, 6), new THREE.OctahedronGeometry(0.75), new THREE.IcosahedronGeometry(0.7)];
    const cols = [P.cob, P.jade, P.amb, P.vio], pm = [[-3.3, 3.5], [-0.6, 4.6], [2.1, 3.5], [-0.6, 1.1]];
    const mods = geos.map((geo, i) => { const m = add(geo, own(cols[i], 0.3, 0.3, 0.35), pm[i][0], pm[i][1], 0, g); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), std(P.encre, 0.5, 0.2)); g.add(l); return { m, l, i }; });
    const src = [...Array(8)].map((_, j) => { const c = cyl(0.22, 0.34, std(P.acier, 0.3, 0.8), 0, 0.3, 0, g, 16); const ok = add(new THREE.TorusGeometry(0.3, 0.04, 8, 28), new THREE.MeshBasicMaterial({ color: P.jade, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), 0, 0, 0, g, false); return { c, ok, j }; });
    const gauge = pan(3.6, 2.6, (c, W, H, e) => {
      c.fillStyle = P.encre; rr(c, 0, 0, W, H, 18); c.fill(); c.fillStyle = "#fff"; c.font = `800 ${H * 0.1}px 'Big Shoulders Display'`; c.fillText("MATÉRIEL MESURÉ", W * 0.07, H * 0.14);
      const cx = W / 2, cy = H * 0.58, r = H * 0.34; c.lineWidth = 16; c.strokeStyle = "#2B3D6E"; c.beginPath(); c.arc(cx, cy, r, Math.PI, 0); c.stroke(); c.strokeStyle = P.jade; c.beginPath(); c.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * e.a); c.stroke();
      const an = Math.PI + Math.PI * e.a; c.strokeStyle = "#fff"; c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * r * 0.85, cy + Math.sin(an) * r * 0.85); c.stroke();
      [["RANG", e.s[0]], ["LOT", e.s[1]], ["PAS", e.s[2]]].forEach(([n, v], i) => { const y = H * (0.76 + i * 0.09); c.fillStyle = "#9FB0D6"; c.font = `600 ${H * 0.055}px 'Work Sans'`; c.fillText(n, W * 0.07, y); c.fillStyle = "#2B3D6E"; c.fillRect(W * 0.22, y - H * 0.04, W * 0.7, H * 0.035); c.fillStyle = P.cob; c.fillRect(W * 0.22, y - H * 0.04, W * 0.7 * v, H * 0.035); });
    }, g, 260); gauge.position.set(4.6, 2.5, 0); gauge.userData.maj({ a: 0, s: [0, 0, 0] });
    return (t, R) => {
      const s = S[2], la = ramp(t, s - 0.5, s + 1.2), plie = ramp(t, s + 1.7, s + 2.6);
      feuille.position.set(lerp(-9, -5.6, la) - plie * 0.8, lerp(3.2, 2.5, la), 1 - plie * 0.8); feuille.rotation.y = (1 - la) * 0.9; feuille.scale.setScalar(Math.max(0.001, 1 - plie * 0.9)); feuille.visible = plie < 0.99;
      hub.scale.setScalar(Math.max(0.01, ramp(t, s + 2.0, s + 2.6)));
      mods.forEach(({ m, l, i }) => { const a = easeOutBack(ramp(t, s + 2.2 + i * 0.35, s + 3.1 + i * 0.35)); m.scale.setScalar(Math.max(0.001, a)); m.rotation.y = t * 0.6 + i; const d = V3().subVectors(m.position, hub.position), len = d.length(); l.position.copy(hub.position).addScaledVector(d, 0.5); l.scale.set(1, Math.max(0.001, len * clamp(a)), 1); l.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); });
      src.forEach(({ c, ok, j }) => { const tg = mods[j % 4].m.position, t1 = s + 3.6 + j * 0.42, f = ramp(t, t1, t1 + 0.9), x0 = -5 + j * 1.0; const p = V3(lerp(x0, tg.x + 0.9 * (j > 3 ? -1 : 1), f), lerp(0.32, tg.y - 0.9, f) + Math.sin(f * Math.PI) * 1.6, lerp(2.4, 0.8, f)); c.position.copy(p); ok.position.copy(p).add(V3(0, 0, 0.3)); ok.scale.setScalar(0.3 + 0.9 * ramp(t, t1 + 0.9, t1 + 1.4)); ok.material.opacity = 0.95 * pulse(t, t1 + 0.9, t1 + 1.1, t1 + 1.7, t1 + 2.2); });
      gauge.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 5.6, s + 6.4)))); const a = ramp(t, s + 6.2, s + 8.0), q = (v) => Math.round(v * 20) / 20;
      gauge.userData.maj({ a: q(0.15 + 0.7 * a + 0.04 * Math.sin(t * 5) * (1 - a)), s: [q(0.2 + 0.5 * a), q(0.25 + 0.55 * a), q(0.7 - 0.3 * a)] });
      R.force = 0.2;
    };
  })());

  // ================= 2. INGESTION =================
  upd.push((() => {
    const g = groupe(X.ingest, 0, 0); plateau(0, 14, 8);
    const items = [...Array(7)].map((_, i) => mkItem(i % 3, g));
    box(3.2, 1.0, 2.8, std(P.nuit, 0.4, 0.6), 4.8, 0.5, 0, g); box(2.7, 0.2, 2.3, std("#0A1230", 0.9, 0), 4.8, 1.02, 0, g);
    const verre = add(new THREE.SphereGeometry(2.1, 40, 20, 0, 6.2832, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#DDEBFF", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), 4.8, 1.0, 0, g, false);
    const sceau = add(new THREE.TorusGeometry(2.1, 0.07, 10, 56), own(P.jade, 0.4, 0.1, 1.6), 4.8, 1.05, 0, g, false); sceau.rotation.x = Math.PI / 2;
    const etiq = lab("BRUT", 2.4, 0.8, { p: g, bg: P.encre, sub: "IMMUABLE" }); etiq.position.set(4.8, 3.6, 0);
    return (t, R) => {
      const s = S[3];
      items.forEach((m, i) => { const ts = s + 0.15 + i * 0.3, f = t - ts, fall = ramp(t, ts, ts + 0.5), xl = -3.5 + V * Math.max(0, f - 0.5), fin = 4.2, dr = ramp(xl, fin, fin + 0.9);
        m.visible = t > ts && dr < 1; m.position.set(Math.min(xl, fin + 0.6), lerp(6.4, 0.5, fall * fall) - dr * 0.7, 0); m.rotation.z = i % 3 === 2 ? 0.12 : 0; m.scale.setScalar(1 - 0.2 * dr); });
      const d = ramp(t, s + 4.9, s + 5.6); verre.position.y = lerp(5.5, 1.0, d * d); sceau.position.y = verre.position.y + 0.05; sceau.material.emissiveIntensity = 1.6 + 2 * pulse(t, s + 5.6, s + 5.8, s + 6.1, s + 6.6);
      etiq.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 5.3, s + 6.0)))); R.force = 0.2;
    };
  })());

  // ================= 3. PORTIQUES =================
  upd.push((() => {
    const g = groupe(X.portiques, 0, 0); plateau(2.5, 20, 9);
    const gates = [["SCHÉMA"], ["SYNTAXE"], ["DOUBLONS"], ["QUALITÉ"]].map(([n], j) => {
      const gx = -0.5 + j * 2.8, gg = groupe(gx, 0, 0, g); box(0.25, 2.8, 0.25, std(P.nuit, 0.3, 0.7), 0, 1.4, 1.15, gg); box(0.25, 2.8, 0.25, std(P.nuit, 0.3, 0.7), 0, 1.4, -1.15, gg); box(0.35, 0.3, 2.55, std(P.cob, 0.3, 0.3, 0.5), 0, 2.85, 0, gg);
      const l = lab(n, 1.9, 0.5, { p: gg, size: 0.62 }); l.position.set(0, 3.5, 0);
      const plan = add(new THREE.PlaneGeometry(2.2, 2.6), new THREE.MeshBasicMaterial({ color: P.cob, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }), 0, 1.45, 0, gg, false); plan.rotation.y = Math.PI / 2; return { gx, plan };
    });
    const xia = 12.5, gi = groupe(xia, 0, 0, g); box(0.4, 4.2, 0.4, std(P.vio, 0.3, 0.5, 0.2), 0, 2.1, 1.7, gi); box(0.4, 4.2, 0.4, std(P.vio, 0.3, 0.5, 0.2), 0, 2.1, -1.7, gi);
    const anneau = add(new THREE.TorusGeometry(1.5, 0.12, 14, 60), own(P.vio, 0.25, 0.4, 1.2), 0, 2.4, 0, gi); anneau.rotation.y = Math.PI / 2;
    const li = lab("IA", 1.3, 0.8, { p: gi, bg: P.vio, size: 0.8 }); li.position.set(0, 5.0, 0); const lis = lab("SEULEMENT SI NÉCESSAIRE", 3.6, 0.5, { p: gi, bg: null, fg: P.vio, size: 0.62 }); lis.position.set(0, 4.35, 0);
    const faisc = add(new THREE.ConeGeometry(1.2, 2.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: P.vio, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }), 0, 1.6, 0, gi, false);
    box(26, 0.35, 1.2, std(P.encre, 0.6, 0.3), 3, 0.18, 3.7, g); box(26, 0.55, 0.1, std(P.ver, 0.4, 0.2, 0.4), 3, 0.35, 4.3, g);
    const rej = [-1, 0, 1, -1, 2, 0, -1, 3, 1, -1, 2, -1, -1], its = rej.map((_, i) => mkItem(i % 3, g));
    return (t, R) => {
      const s = S[4], near = gates.map(() => 0); let iaNear = 0;
      its.forEach((m, i) => {
        const ts = s + 0.1 + i * 0.6, xl = -6 + V * (t - ts), rj = rej[i]; let x = xl, z = 0, y = 0.55, vis = t > ts && xl < 16, col = "#ffffff";
        if (i === 0) { const tstop = ts + (xia - 1 + 6) / V; if (t > tstop) x = xl - V * clamp(t - tstop, 0, 1.6); if (t > tstop && t < tstop + 1.6) iaNear = 1; }
        if (rj >= 0) { const gxr = gates[rj].gx, tk = ts + (gxr + 6) / V; if (t > tk - 0.15) col = "#ff8a73"; if (t > tk) { const k = ramp(t, tk, tk + 0.5); x = gxr + 0.6 * k; z = 4.1 * k; y = 0.55 - 0.2 * ramp(t, tk + 0.35, tk + 0.8); } if (t > tk + 1.4) vis = false; near[rj] = Math.max(near[rj], pulse(t, tk - 0.5, tk - 0.1, tk + 0.1, tk + 0.5)); }
        else { if (x > xia + 1.0) col = "#c9f5e3"; gates.forEach((gt, j) => { const d = Math.abs(x - gt.gx); if (d < 0.5) near[j] = Math.max(near[j], 1 - d / 0.5); }); }
        m.visible = vis; m.position.set(x, y, z); m.material.color.set(col); m.scale.setScalar(0.85 * clamp((t - ts) / 0.3 + 0.01));
      });
      gates.forEach((gt, j) => { gt.plan.material.opacity = 0.35 * near[j]; });
      faisc.material.opacity = 0.35 * iaNear; anneau.rotation.x = t * 1.2; anneau.material.emissiveIntensity = 1.2 + 1.8 * iaNear; R.force = 0.2;
    };
  })());

  // ================= 4. ENTRAÎNEMENT =================
  upd.push((() => {
    const g = groupe(X.train, 0, 0); plateau(0, 18, 9);
    const mod = groupe(0, 2.7, 0, g), coeur = sph(1.9, own("#DCE7FF", 0.15, 0.3, 0), 0, 0, 0, mod); coeur.material.emissive.set(P.jade); coeur.material.emissiveIntensity = 0;
    mod.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.95, 2)), new THREE.LineBasicMaterial({ color: P.cob, transparent: true, opacity: 0.55 })));
    box(1.4, 0.9, 1.4, std(P.nuit, 0.4, 0.6), 0, 0.5, 0, g);
    const gel = lab("MODÈLE DE BASE GELÉ", 3.8, 0.55, { p: g, bg: null, fg: P.cob, size: 0.8 }); gel.position.set(0, 5.35, 0);
    const lora = [P.cob, P.jade, P.amb, P.vio].map((c, i) => ({ m: box(1.15, 0.8, 0.12, own(c, 0.3, 0.2, 0.7), 0, 0, 0, mod), d: V3(Math.cos(i * 1.7 + 0.5) * 0.8, 0.45 + (i % 2) * 0.25, Math.sin(i * 1.7 + 0.5)).normalize(), i }));
    const cour = pan(4.2, 2.8, (c, W, H, e) => {
      c.fillStyle = P.encre; rr(c, 0, 0, W, H, 18); c.fill(); c.fillStyle = "#fff"; c.font = `800 ${H * 0.095}px 'Big Shoulders Display'`; c.fillText("SUIVI DES ENTRAÎNEMENTS", W * 0.06, H * 0.13);
      c.strokeStyle = "#2B3D6E"; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(W * 0.06, H * (0.2 + i * 0.15)); c.lineTo(W * 0.94, H * (0.2 + i * 0.15)); c.stroke(); }
      const r = prng(5); [[P.ver, 0], [P.jade, 1]].forEach(([col, up]) => { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); const n = Math.round(60 * e.p); for (let k = 0; k <= n; k++) { const u = k / 60, v = up ? 1 - Math.exp(-u * 3.2) * 0.95 : Math.exp(-u * 3.2) + (r() - 0.5) * 0.04; const x = W * (0.06 + 0.88 * u), y = H * (0.22 + 0.62 * (1 - clamp(v))); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
    }, g, 260); cour.position.set(-7.4, 3.2, 1); cour.rotation.y = 0.35; cour.userData.maj({ p: 0 });
    const banc = pan(3.4, 2.7, (c, W, H, e) => {
      c.fillStyle = P.encre; rr(c, 0, 0, W, H, 18); c.fill(); c.fillStyle = "#fff"; c.font = `800 ${H * 0.095}px 'Big Shoulders Display'`; c.fillText("BANC D'ESSAI", W * 0.07, H * 0.13);
      ["HALLUCINATION", "FUITE DE DONNÉES", "INJECTION", "OUBLI"].forEach((n, i) => { const y = H * (0.3 + i * 0.2); c.fillStyle = "#9FB0D6"; c.font = `600 ${H * 0.062}px 'Work Sans'`; c.fillText(n, W * 0.07, y); c.fillStyle = "#2B3D6E"; c.fillRect(W * 0.07, y + H * 0.03, W * 0.86, H * 0.045); c.fillStyle = P.jade; c.fillRect(W * 0.07, y + H * 0.03, W * 0.86 * e.b[i], H * 0.045); });
    }, g, 260); banc.position.set(7.4, 3.2, 1); banc.rotation.y = -0.35; banc.userData.maj({ b: [0, 0, 0, 0] });
    const proj = ["HALLUCINATION", "FUITE", "INJECTION", "OUBLI"].map((n, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 12), own(P.ver, 0.3, 0.2, 1)); m.rotation.z = Math.PI / 2; g.add(m); return { m, l: lab(n, 1.9, 0.46, { p: g, bg: P.ver, size: 0.7 }), i }; });
    const bouclier = add(new THREE.SphereGeometry(2.35, 32, 20), new THREE.MeshBasicMaterial({ color: P.jade, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), 0, 2.7, 0, g, false);
    const q0 = new THREE.Quaternion();
    return (t, R) => {
      const s = S[5];
      mod.rotation.y = t * 0.25; gel.scale.setScalar(Math.max(0.001, ramp(t, s - 0.2, s + 0.6)));
      lora.forEach(({ m, d, i }) => { const ti = s + 0.6 + i * 0.5, f = ramp(t, ti, ti + 1.1); const pf = V3(-5 + i * 1.2, 2.4 + i * 0.6, 5.0), pd = d.clone().multiplyScalar(2.02); const lp = pf.lerp(pd, f); lp.y += Math.sin(f * Math.PI) * 1.4; m.position.copy(lp); m.quaternion.slerpQuaternions(q0, new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d), f); m.visible = t > ti - 0.3; m.material.emissiveIntensity = 0.7 + 1.2 * pulse(t, ti + 1.1, ti + 1.2, ti + 1.3, ti + 1.9); });
      cour.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 1.0, s + 1.8)))); cour.userData.maj({ p: Math.round(ramp(t, s + 1.8, s + 6.0) * 50) / 50 });
      const bs = [0, 1, 2, 3].map((i) => Math.round(ramp(t, s + 5.4 + i * 0.85 + 0.45, s + 5.4 + i * 0.85 + 1.1) * 0.98 * 25) / 25);
      banc.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 4.4, s + 5.1)))); banc.userData.maj({ b: bs });
      let flash = 0;
      proj.forEach(({ m, l, i }) => { const f = t - (s + 5.4 + i * 0.85), a = ramp(f, 0, 0.45), back = ramp(f, 0.45, 1.1); const p0 = V3(9.5, 2.2 + (i % 2) * 2.2, 0.5 + 0.9 * (i - 1.5)), p1 = V3(2.1, 2.7 + (i % 2) * 0.8, 1.0); const p = p0.lerp(p1, a).add(V3(back * 4, back * 1.5, 0)); m.position.copy(p); l.position.copy(p).add(V3(0.2, 0.8, 0)); const vis = f > -0.05 && f < 1.1; m.visible = l.visible = vis; l.scale.setScalar(Math.max(0.01, 1 - ramp(f, 0.6, 1.1))); m.scale.setScalar(Math.max(0.01, 1 - back)); flash = Math.max(flash, pulse(f, 0.4, 0.5, 0.55, 0.95)); });
      bouclier.material.opacity = 0.4 * flash; bouclier.scale.setScalar(1 + 0.05 * flash); coeur.material.emissiveIntensity = 0.5 * flash; R.force = 0.2;
    };
  })());

  // ================= 5. PORTE DE DÉPLOIEMENT =================
  const conteneur = (g, x) => { const c = groupe(x, 0, 0, g); box(2.6, 1.7, 1.8, std("#F5F8FC", 0.25, 0.5), 0, 1.15, 0, c); for (let i = -2; i <= 2; i++) box(0.06, 1.7, 1.84, std(P.acier, 0.3, 0.8), i * 0.5, 1.15, 0, c); const lid = box(2.7, 0.14, 1.9, std(P.cob, 0.3, 0.4, 0.2), 0, 2.08, 0, c); return { c, lid }; };
  upd.push((() => {
    const g = groupe(X.porte, 0, 0); plateau(0, 18, 8);
    const pil = std(P.nuit, 0.3, 0.7); box(0.4, 4.6, 0.4, pil, 0, 2.3, 2.1, g); box(0.4, 4.6, 0.4, pil, 0, 2.3, -2.1, g); box(0.5, 0.5, 4.6, pil, 0, 4.6, 0, g);
    const lp = lab("PORTE DE DÉPLOIEMENT", 4.8, 0.8, { p: g, size: 0.7 }); lp.position.set(0, 5.6, 0);
    const barre = groupe(0, 1.6, -2.0, g); box(0.2, 0.2, 4.0, std(P.ver, 0.3, 0.2, 0.9), 0, 0, 2.0, barre);
    const jauge = (cMat) => { const j = groupe(0, 0, 1.9, g); box(0.5, 3.2, 0.2, std("#E3E9F2", 0.5, 0.1), 0, 1.7, 0, j); const fill = box(0.34, 1, 0.24, cMat, 0, 0.2, 0, j); fill.geometry.translate(0, 0.5, 0); box(0.8, 0.07, 0.3, std(P.amb, 0.3, 0.1, 0.8), 0, 0.2 + 3 * 0.72, 0, j); return { j, fill }; };
    const mA = sph(0.95, own(P.ver, 0.25, 0.3, 0.2), 0, 1.15, 0, g), mB = sph(0.95, own(P.cob, 0.25, 0.3, 0.2), 0, 1.15, 0, g); const jA = jauge(own(P.ver, 0.3, 0.1, 0.5)), jB = jauge(own(P.jade, 0.3, 0.1, 0.6));
    const ec = lab("SOUS LE SEUIL", 2.8, 0.7, { p: g, bg: P.ver, size: 0.75 }), ok = lab("SEUIL FRANCHI", 2.8, 0.7, { p: g, bg: P.jade, size: 0.75 });
    const cont = conteneur(g, 7.5);
    const sc = pan(1.4, 1.4, (c, W, H) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(W / 2, H / 2, W * 0.47, 0, 7); c.fill(); c.strokeStyle = P.jade; c.lineWidth = W * 0.035; c.beginPath(); c.arc(W / 2, H / 2, W * 0.4, 0, 7); c.stroke(); c.fillStyle = P.jade; c.textAlign = "center"; c.font = `800 ${H * 0.18}px 'Big Shoulders Display'`; c.fillText("CONFORMITÉ", W / 2, H * 0.48); c.font = `700 ${H * 0.085}px 'Work Sans'`; c.fillText("NIS2 · AI ACT", W / 2, H * 0.64); c.lineWidth = W * 0.02; c.lineCap = "round"; c.beginPath(); c.moveTo(W * 0.36, H * 0.74); c.lineTo(W * 0.47, H * 0.82); c.lineTo(W * 0.66, H * 0.68); c.stroke(); }, cont.c, 240); sc.userData.maj(1);
    return (t, R) => {
      const s = S[6];
      const xA = lerp(-9, -1.8, ramp(t, s, s + 1.8)), outA = ramp(t, s + 3.0, s + 3.9), shake = pulse(t, s + 2.0, s + 2.1, s + 2.8, s + 3.0) * Math.sin(t * 60) * 0.08;
      mA.position.set(xA + shake, 1.15 - 0.3 * outA, -3.8 * outA); mA.visible = t < s + 4.0; jA.j.position.x = xA; jA.fill.scale.y = 3 * 0.55 * ramp(t, s + 0.5, s + 2.0); jA.j.visible = t < s + 3.0;
      const xB = lerp(-9, 0, ramp(t, s + 3.7, s + 5.0)) + ramp(t, s + 5.4, s + 6.6) * 7.5;
      mB.position.set(xB, 1.15, 0); mB.visible = t > s + 3.6 && t < s + 6.5; jB.j.position.x = Math.min(xB, 0); jB.fill.scale.y = 3 * 0.92 * ramp(t, s + 4.0, s + 5.0); jB.j.visible = mB.visible && xB < 1;
      barre.position.y = lerp(1.6, 4.1, ramp(t, s + 5.0, s + 5.6));
      ec.position.set(-1.8, 3.9, 2.4); ec.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 2.0, s + 2.5)) * (1 - ramp(t, s + 3.0, s + 3.4)))); ok.position.set(1.8, 3.9, 2.4); ok.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 5.0, s + 5.5)) * (1 - ramp(t, s + 6.4, s + 6.8))));
      cont.lid.position.y = lerp(3.6, 2.08, ramp(t, s + 6.2, s + 6.9)); sc.position.set(0, 1.15, lerp(2.5, 0.93, ramp(t, s + 6.8, s + 7.1))); sc.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s + 6.8, s + 7.3)))); R.force = 0.2;
    };
  })());

  // ================= 6. SITE ISOLÉ + ORCHESTRATEUR =================
  upd.push((() => {
    const g = groupe(X.site, 0, 0); cyl(6.4, 0.2, std("#FFFFFF", 0.3, 0.05), 0, 0.0, 0, g, 64).castShadow = false;
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; const b = box(0.7, 0.1, 0.18, std(P.ver, 0.4, 0.2, 0.7), Math.cos(a) * 7.1, 0.06, Math.sin(a) * 7.1, g); b.rotation.y = -a + Math.PI / 2; }
    const lbl = lab("SITE ISOLÉ", 3.4, 0.95, { p: g, size: 0.8, sub: "AUCUN RÉSEAU" }); lbl.position.set(0, 6.6, -2);
    const cs = conteneur(g, 0);
    for (const sx of [-1, 1]) { const cab = cyl(0.07, 2.2, std(P.encre, 0.5, 0.3), sx * 4.1, 0.28, 0.0, g, 8); cab.rotation.z = Math.PI / 2; sph(0.14, std(P.ver, 0.3, 0.2, 1.2), sx * 3.0, 0.28, 0, g); }
    const hub = add(new THREE.OctahedronGeometry(0.75), own(P.cob, 0.2, 0.4, 0.5), 0, 4.0, 0, g);
    const noms = ["SPÉCIALISTE A", "SPÉCIALISTE B", "SPÉCIALISTE C", "SPÉCIALISTE D", "SPÉCIALISTE E"];
    const nod = [...Array(5)].map((_, i) => { const m = sph(0.45, own([P.jade, P.amb, P.vio, P.cob, P.acier][i], 0.3, 0.2, 0.15), -4.4 + i * 2.2, 2.4 + 0.5 * Math.sin(i * 1.4), -2.6, g); const l = lab(noms[i], 1.9, 0.4, { p: g, bg: null, fg: P.encre, size: 0.8 }); l.position.set(m.position.x, 1.35, -2.6); return { m, l }; });
    const sel = [0, 2, 3];
    const lien = nod.map(() => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), new THREE.MeshBasicMaterial({ color: P.cob, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); g.add(l); return l; });
    const q = lab("QUESTION", 1.8, 0.7, { p: g, size: 0.85 }), rep = lab("RÉPONSE", 1.8, 0.7, { p: g, bg: P.jade, size: 0.85 });
    return (t, R) => {
      const s = S[7];
      hub.rotation.y = t * 1.2; hub.scale.setScalar(1 + 0.12 * pulse(t, s + 1.2, s + 1.4, s + 2.8, s + 3.0));
      const aq = ramp(t, s + 0.2, s + 1.3); q.position.set(lerp(-9, 0, aq), lerp(5.2, 4.1, aq), lerp(2.5, 0.8, aq)); q.scale.setScalar(Math.max(0.001, ramp(t, s + 0.1, s + 0.35) * (1 - ramp(t, s + 1.3, s + 1.7))));
      nod.forEach(({ m }, i) => { const on = sel.includes(i) ? pulse(t, s + 1.5, s + 1.9, s + 3.1, s + 3.5) : 0; m.material.emissiveIntensity = 0.15 + 1.4 * on; m.scale.setScalar(1 + 0.3 * on); const d = V3().subVectors(m.position, hub.position), len = d.length(), k = lien[i]; k.position.copy(hub.position).addScaledVector(d, 0.5); k.scale.set(1, len, 1); k.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); k.material.opacity = 0.85 * on; });
      const ar = ramp(t, s + 3.2, s + 4.4); rep.position.set(lerp(0, 8.5, ar), lerp(4.1, 3.0, ar), lerp(0.8, 2.2, ar)); rep.scale.setScalar(Math.max(0.001, ramp(t, s + 3.1, s + 3.5) * (1 - ramp(t, s + 4.6, s + 5.0))));
      lbl.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s - 0.8, s - 0.1)))); R.force = 0.2;
    };
  })());

  // ================= 7. BOUCLE DES RETOURS =================
  upd.push((() => {
    const g = groupe(X.boucle, 0, 0); plateau(0, 16, 9);
    const mem = groupe(0, 3.6, 0, g), r = prng(21), nds = [...Array(16)].map(() => { const p = V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.7 + r() * 1.3); return { m: sph(0.16 + r() * 0.1, own(P.cob, 0.3, 0.3, 0.05), p.x, p.y, p.z, mem), p }; });
    const ar = []; for (let i = 0; i < nds.length; i++) for (let j = i + 1; j < nds.length; j++) if (nds[i].p.distanceTo(nds[j].p) < 1.35) ar.push(nds[i].p, nds[j].p);
    mem.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ar), new THREE.LineBasicMaterial({ color: P.nuit, transparent: true, opacity: 0.6 })));
    const mt = lab("MÉMOIRE", 2.4, 0.6, { p: g, bg: null, fg: P.cob, size: 0.85 }); mt.position.set(0, 6.0, 0);
    const toks = [...Array(11)].map((_, i) => { const ok = i % 3 !== 1; const e = pan(0.7, 0.5, (c, W, H) => { c.fillStyle = ok ? P.jade : P.amb; rr(c, 0, 0, W, H, 16); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); if (ok) { c.moveTo(W * 0.28, H * 0.52); c.lineTo(W * 0.45, H * 0.7); c.lineTo(W * 0.74, H * 0.3); } else { c.moveTo(W * 0.25, H * 0.75); c.lineTo(W * 0.7, H * 0.25); c.moveTo(W * 0.62, H * 0.2); c.lineTo(W * 0.78, H * 0.36); } c.stroke(); }, g, 200); e.userData.maj(1); return e; });
    const jauge = groupe(5.6, 0, 1, g); box(0.7, 4.2, 0.4, std("#E3E9F2", 0.5, 0.1), 0, 2.2, 0, jauge); const fill = box(0.5, 1, 0.44, std(P.cob, 0.3, 0.1, 0.7), 0, 0.15, 0, jauge); fill.geometry.translate(0, 0.5, 0); box(1.1, 0.08, 0.5, std(P.ver, 0.3, 0.1, 0.8), 0, 4.1, 0, jauge);
    const lj = lab("SEUIL", 1.3, 0.4, { p: jauge, bg: null, fg: P.ver, size: 0.9 }); lj.position.set(1.1, 4.1, 0);
    const onde = add(new THREE.TorusGeometry(1, 0.08, 8, 64), new THREE.MeshBasicMaterial({ color: P.cob, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), 0, 0.3, 0, g, false); onde.rotation.x = Math.PI / 2;
    const re = lab("RÉ-ENTRAÎNEMENT", 3.6, 0.8, { p: g, bg: P.cob, size: 0.75 });
    return (t, R) => {
      const s = S[8]; mem.rotation.y = t * 0.3;
      toks.forEach((e, i) => { const t1 = s + 0.1 + i * 0.34, f = ramp(t, t1, t1 + 1.1), nd = nds[(i * 5) % 16], tgt = nd.p.clone().applyAxisAngle(V3(0, 1, 0), mem.rotation.y).add(mem.position); const p = V3(-6 + (i * 1.3) % 10, 0.5, 2.8 - (i % 3) * 1.2).lerp(tgt, f); p.y += Math.sin(f * Math.PI) * 1.2; e.position.copy(p); e.visible = t > t1 && f < 1; e.scale.setScalar(1 - 0.5 * f); nd.m.material.emissive.set(P.cob); nd.m.material.emissiveIntensity = 0.05 + 1.6 * ramp(t, t1 + 1.0, t1 + 1.4); });
      fill.scale.y = Math.max(0.01, 3.8 * ramp(t, s + 0.5, s + 4.2)); mt.scale.setScalar(Math.max(0.001, ramp(t, s - 0.2, s + 0.4)));
      const tf = s + 4.3, f2 = (t - tf) / 1.2; onde.scale.setScalar(Math.max(0.01, 0.5 + clamp(f2, 0, 1) * 14)); onde.material.opacity = f2 > 0 && f2 < 1 ? 0.7 * (1 - f2) : 0; onde.visible = onde.material.opacity > 0.01;
      const a = ramp(t, tf, s + 5.3); re.position.set(lerp(2, -14, a), lerp(2.6, 3.4, a), 2.6); re.scale.setScalar(Math.max(0.001, ramp(t, tf, tf + 0.3))); R.force = 0.2;
    };
  })());

  // ================= 8. PASSERELLE IA À TROIS NIVEAUX =================
  upd.push((() => {
    const g = groupe(X.passerelle, 0, 0); plateau(2, 20, 11);
    const Z = [-3.4, 0, 3.4], CL = [P.cob, P.amb, P.ver], NM = ["INTERNE", "CONFIDENTIEL", "SECRET"], SB = ["envoi autorisé", "anonymisé puis restauré", "local uniquement"];
    Z.forEach((z, i) => { box(20, 0.05, 2.2, std(CL[i], 0.5, 0.1, 0.18), 2, 0.14, z, g).castShadow = false; const l = lab(NM[i], 3.0, 0.9, { p: g, bg: CL[i], size: 0.7, sub: SB[i] }); l.position.set(-8.2, 1.0, z); });
    const pil = std(P.nuit, 0.3, 0.7); box(0.5, 5.2, 0.5, pil, 0, 2.6, -5, g); box(0.5, 5.2, 0.5, pil, 0, 2.6, 5, g); box(0.6, 0.6, 10.6, pil, 0, 5.3, 0, g);
    const lg = lab("PASSERELLE IA", 4.4, 0.8, { p: g, size: 0.8 }); lg.position.set(0, 6.3, 0);
    const nuage = groupe(9.2, 2.0, -1.4, g); [[0, 0, 0, 1.3], [1.4, -0.2, 0.5, 1.0], [-1.3, -0.3, -0.4, 1.0], [0.4, 0.7, -0.5, 0.9], [0.1, -0.2, -1.0, 0.9]].forEach(([x, y, z, r]) => sph(r, std("#FFFFFF", 0.7, 0), x, y, z, nuage));
    const ln = lab("SERVICE EXTERNE", 2.6, 0.5, { p: g, bg: null, fg: P.acier, size: 0.9 }); ln.position.set(9.2, 4.1, -1.4);
    box(2.2, 1.6, 2.2, std(P.nuit, 0.3, 0.6), 4.0, 0.9, 3.4, g); const cl = lab("LOCAL", 1.6, 0.5, { p: g, bg: null, fg: P.ver, size: 0.9 }); cl.position.set(4.0, 2.4, 3.4);
    box(0.3, 2.4, 2.4, std(P.ver, 0.3, 0.2, 0.9), 6.2, 1.3, 3.4, g);
    const carte = (i) => { const e = pan(1.3, 0.9, (c, W, H, st) => { c.fillStyle = CL[i]; rr(c, 0, 0, W, H, 18); c.fill(); [0.22, 0.42, 0.62].forEach((y, k) => { c.fillStyle = st.m && k < 2 ? P.encre : "rgba(255,255,255,.92)"; c.fillRect(W * 0.12, H * y, W * (0.76 - k * 0.14), H * 0.1); }); }, g, 200); e.userData.maj({ m: 0 }); return e; };
    const cartes = [0, 1, 2].map(carte);
    const reg = pan(6.2, 3.0, (c, W, H, e) => {
      c.fillStyle = P.encre; rr(c, 0, 0, W, H, 20); c.fill(); c.fillStyle = "#fff"; c.font = `800 ${H * 0.14}px 'Big Shoulders Display'`; c.fillText("REGISTRE D'AUDIT", W * 0.04, H * 0.17);
      c.fillStyle = P.jade; c.font = `700 ${H * 0.085}px 'Work Sans'`; c.textAlign = "right"; c.fillText("INSCRIT AVANT ENVOI", W * 0.96, H * 0.17); c.textAlign = "left";
      for (let k = 0; k < e.n; k++) { const y = H * (0.34 + k * 0.2); c.fillStyle = CL[k]; c.beginPath(); c.arc(W * 0.07, y, H * 0.05, 0, 7); c.fill(); c.fillStyle = "#9FB0D6"; c.fillRect(W * 0.13, y - H * 0.03, W * 0.36, H * 0.06); c.fillStyle = "#3B5090"; c.fillRect(W * 0.52, y - H * 0.03, W * 0.2, H * 0.06); c.fillStyle = P.jade; c.fillRect(W * 0.78, y - H * 0.04, W * 0.14, H * 0.08); }
    }, g, 220); reg.position.set(0, 8.2, -1.0); reg.userData.maj({ n: 0 });
    return (t, R) => {
      const s = S[9], tg = [s + 1.6, s + 3.2, s + 4.9];
      reg.userData.maj({ n: tg.filter((x) => t > x - 0.9).length }); reg.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s - 0.4, s + 0.3))));
      { const a = tg[0] - 2.2, x = lerp(-8, 9, ramp(t, a, a + 4.2)); cartes[0].position.set(x, 1.0, Z[0]); cartes[0].visible = t > a && x < 8.2; }
      { const a = tg[1] - 2.2; let x = lerp(-8, 8.6, ramp(t, a, a + 4.0)); const masque = t > tg[1] - 0.15 && t < tg[1] + 2.9 ? 1 : 0, ret = ramp(t, tg[1] + 2.0, tg[1] + 3.6); if (ret > 0) x = lerp(8.6, -2.6, ret); cartes[1].position.set(x, 1.0, Z[1]); cartes[1].visible = t > a; cartes[1].userData.maj({ m: masque }); }
      { const a = tg[2] - 2.2, x = lerp(-8, 4.0, ramp(t, a, a + 2.2)), ent = ramp(t, a + 2.2, a + 2.9); cartes[2].position.set(x, lerp(1.0, 1.6, ent), lerp(Z[2], 3.4, ent)); cartes[2].scale.setScalar(Math.max(0.05, 1 - 0.85 * ent)); cartes[2].visible = t > a; }
      lg.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s - 0.6, s + 0.1)))); R.force = 0.2;
      lg.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, s - 0.6, s + 0.1)))); R.force = 0.2;
    };
  })());

  // ================= 9. VUE D'ENSEMBLE : impulsions le long de la ligne =================
  const impul = [...Array(7)].map(() => sph(0.24, own(P.cob, 0.3, 0.2, 2.0), 0, 0.8, 0, scene));
  upd.push((t) => { const k = ramp(t, S[10] - 0.5, S[10] + 1.5); impul.forEach((m, i) => { m.visible = k > 0.01; m.position.x = 4 + ((t * 14 + i * 19.5) % 137); m.scale.setScalar(Math.max(0.001, k)); }); });
  return { update(t, R) { for (const u of upd) u(t, R); } };
}
