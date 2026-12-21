// Scènes 3D de la vidéo Déclic (une fonction par plan du storyboard). Chaque scène dépend uniquement de t.
// S[k] = début de la réplique k+1. Aucune couleur en dur : tout vient de theme.js. Données 100 % fictives.
import { ramp, lerp, pulse, easeOutBack, clamp, prng, bruit } from "../kit.js";
import { THEME, C, txt, jp, rrect, construireNeko } from "../theme.js";

const ease = (p) => p * p * (3 - 2 * p);
const TITRE = THEME.police.titre;

// feuille de papier abstraite (barres de texte), avec options de marques de correction
function feuille(g, w, h, { bande = C.rose, barres = 9, graine = 5, marques = false, surlignee = -1, titre = "" } = {}) {
  const r = prng(graine);
  g.fillStyle = C.papier; g.fillRect(0, 0, w, h);
  g.fillStyle = bande; g.fillRect(0, 0, w, h * 0.1);
  if (titre) txt(g, titre, w * 0.07, h * 0.073, h * 0.055, C.encre, { poids: 800 });
  for (let i = 0; i < barres; i++) {
    const y = h * (0.17 + i * (0.74 / barres)), lw = w * (0.5 + r() * 0.4);
    if (i === surlignee) { g.fillStyle = C.ambre + "aa"; g.fillRect(w * 0.05, y - h * 0.012, w * 0.9, h * 0.07); }
    g.fillStyle = "#cfc8e6"; rrect(g, w * 0.08, y, lw, h * 0.028, 6); g.fill();
    g.fillStyle = "#e1dcf2"; rrect(g, w * 0.08, y + h * 0.04, lw * 0.82, h * 0.02, 5); g.fill();
    if (marques && i % 2 === 0) { g.strokeStyle = C.danger; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(w * 0.92, y); g.lineTo(w * 0.94, y + h * 0.04); g.lineTo(w * 0.98, y - h * 0.02); g.stroke(); }
  }
  if (marques) { g.strokeStyle = C.danger; g.lineWidth = w * 0.012; g.beginPath(); g.ellipse(w * 0.4, h * 0.46, w * 0.3, h * 0.045, -0.04, 0, 6.3); g.stroke(); }
}
// carte « papier » façon bulle du site : fond crème, ombre cyan décalée
function bulle(g, w, h, rose = false) {
  g.fillStyle = rose ? C.rose : C.cyan; rrect(g, 14, 14, w - 14, h - 14, 40); g.fill();
  g.fillStyle = C.papier; rrect(g, 0, 0, w - 14, h - 14, 40); g.fill(); g.strokeStyle = C.encre; g.lineWidth = 6; g.stroke();
}
const pos = (o, x, y, z) => { o.position.set(x, y, z); return o; };
// vraies images publiques du site Déclic (assets/site/*.webp, pixel art, aucune donnée d'élève)
const charger = (n) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = `assets/site/${n}.webp`; });
function pixel(THREE, im, h, parent, lum = 1) {
  const tex = new THREE.CanvasTexture(im); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(h * im.width / im.height, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: new THREE.Color(lum, lum, lum), toneMapped: false }));
  parent.add(m); return m;
}

// ───────────────────────────── 1 : ville de nuit, trois enseignes ─────────────────────────────
export async function ville({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, M } = kit, g = groupe(X.ville, 0, 0);
  const defs = [["justifier", -7.6, C.rose, 3.9], ["exploiter", 0, C.cyan, 4.9], ["conclure", 7.6, C.ambre, 5.9]];
  const enseignes = defs.map(([cle, x, col, on]) => {
    const [mot, kan] = THEME.etiquettes[cle];
    add(new THREE.CylinderGeometry(0.07, 0.07, 5.6, 8), M.graphite, x, 2.8, -1.3, g, false);
    const p = ecran(4.8, 1.9, (c, w, h) => {
      c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 36); c.fill(); c.strokeStyle = col; c.lineWidth = 12; rrect(c, 10, 10, w - 20, h - 20, 30); c.stroke();
      txt(c, mot, w / 2, h * 0.62, h * 0.46, col, { fam: TITRE, poids: 800, align: "center" }); jp(c, kan, w / 2, h * 0.88, h * 0.2, C.texte, "center");
    }, { holo: false, parent: g });
    p.userData.maj({}); pos(p, x, 6.1, -1.2);
    const h = sprite(col, 9, 0, g); h.position.set(x, 6.1, -1.4);
    return { p, h, on };
  });
  const dec = [["building-3", -12.5, 12, -2.6], ["building-1", -3.9, 7.5, -2.4], ["building-5", 3.9, 8, -2.4], ["building-2", 12.5, 13, -2.6]];
  for (const [n, x, h, z] of dec) { const m = pixel(THREE, await charger(n), h, g, 1); m.position.set(x, h / 2, z); }
  for (const [n, x, y, h] of [["banner-big", -10, 4.2, 3], ["banner-neon", 10, 3.8, 2.4]]) { const m = pixel(THREE, await charger(n), h, g); m.position.set(x, y, -3.6); }
  // drones lumineux qui traversent la ville
  const r = prng(4), drones = Array.from({ length: 14 }, (_, i) => ({ y: lerp(7, 17, r()), z: lerp(-18, -8, r()), v: lerp(2, 5, r()), o: r() * 280, s: sprite([C.rose, C.cyan, C.ambre][i % 3], 0.9, 0.95, g) }));
  return {
    update(t, R) {
      for (const d of drones) { const x = ((t * d.v + d.o) % 280) - 45; d.s.position.set(x, d.y, d.z); }
      for (const e of enseignes) {
        const u = t - S[0] - e.on; let on = u > 0 ? 1 : 0;
        if (u > -0.6 && u <= 0) on = bruit(t * 3, e.on) > 0.1 ? 0.9 : 0.1; else if (u > 0 && u < 0.5) on = bruit(t * 2.1, e.on) > -0.5 ? 1 : 0.5;
        e.p.material.emissiveIntensity = lerp(0.04, 1.1, on); e.p.material.color.setScalar(lerp(0.1, 1, on)); e.h.material.opacity = on * 0.28;
      }
      R.force = 0.75;
    },
  };
}

// ───────────────────────────── 2 : la leçon se scanne et rejoint la bibliothèque ─────────────────────────────
export async function lecon({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, M, additif, cadreHolo } = kit, g = groupe(X.lecon, 0, 0);
  const f = ecran(2.2, 3.0, (c, w, h) => feuille(c, w, h, { titre: "Ma leçon", graine: 8 }), { holo: false, parent: g }); f.userData.maj({});
  const viseur = ecran(3.0, 3.8, (c, w, h) => { const k = w * 0.12; c.strokeStyle = C.cyan; c.lineWidth = 12; for (const [x, y, a, b] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) { c.beginPath(); c.moveTo(x + a * k, y + b * 4); c.lineTo(x + a * 4, y + b * 4); c.lineTo(x + a * 4, y + b * k); c.stroke(); } }, { parent: g });
  viseur.userData.maj({}); pos(viseur, -1.2, 2.6, 0.45);
  const scan = add(new THREE.PlaneGeometry(2.8, 0.14), additif(C.cyan, 1), 0, 0, 0.1, g, false); const scanHalo = sprite(C.cyan, 3.2, 0.5, g);
  const flash = sprite("#ffffff", 20, 0, g); flash.position.set(-1.2, 2.6, 1);
  // bibliothèque lumineuse
  const bib = groupe(6.2, 0, 0, g); add(new THREE.BoxGeometry(5.2, 5.4, 0.8), M.sombre, 0, 2.9, -0.5, bib, false);
  const r = prng(9), nouveau = [];
  for (let l = 0; l < 4; l++) for (let i = 0; i < 9; i++) {
    const col = THEME.ville.teintes[(l * 3 + i) % 5], h = lerp(0.7, 1.05, r()), last = l === 2 && i === 8;
    const s = add(new THREE.BoxGeometry(0.4, h, 0.55), last ? M.graphite : neon(col, 1.5), -2.05 + i * 0.5, 1.15 + l * 1.12 + h / 2 - 0.5, -0.05, bib, false);
    if (last) nouveau.push(s);
  }
  for (let l = 0; l <= 4; l++) add(new THREE.BoxGeometry(5.0, 0.08, 0.7), neon(C.violet, 1.4), 0, 0.6 + l * 1.12, -0.1, bib, false);
  const ens = ecran(4.4, 1.1, (c, w, h) => { cadreHolo(c, w, h, C.cyan); txt(c, "BIBLIOTHÈQUE", w * 0.06, h * 0.66, h * 0.5, C.cyan, { fam: TITRE, poids: 800 }); jp(c, "図書館", w * 0.94, h * 0.66, h * 0.4, C.texte, "right"); }, { parent: bib });
  ens.userData.maj({}); pos(ens, 0, 6.15, -0.1);
  const lum = sprite(C.cyan, 5, 0, bib); lum.position.set(2.05, 3.4, 0.4);
  const A = [-5.5, 6.4, 2], B = [-1.2, 2.6, 0.4], D = [8.3, 3.4, 0.4];
  return {
    update(t, R) {
      const u = t - S[1];
      const a1 = ease(ramp(u, 0, 0.95)), a2 = ease(ramp(u, 2.75, 3.65));
      let x, y, z, s = 1;
      if (u < 2.75) { x = lerp(A[0], B[0], a1); y = lerp(A[1], B[1], a1) + Math.sin(a1 * Math.PI) * 0.7; z = lerp(A[2], B[2], a1); } else { x = lerp(B[0], D[0] - 6.2 + 6.2, a2) - 0; y = lerp(B[1], D[1], a2) + Math.sin(a2 * Math.PI) * 1.4; z = lerp(B[2], D[2], a2); s = lerp(1, 0.18, a2); }
      f.position.set(x, y, z); f.scale.setScalar(Math.max(0.001, s) * (u < 0 ? 0.001 : 1)); f.rotation.set(0, (1 - a1) * 1.6 + a2 * 3, (1 - a1) * 0.7 - a2 * 0.6);
      f.visible = u > 0 && u < 3.7;
      const vf = pulse(u, 0.85, 1.05, 2.3, 2.7); viseur.scale.setScalar(lerp(1.35, 1, ease(ramp(u, 0.85, 1.2)))); viseur.material.opacity = vf; viseur.visible = vf > 0.01;
      const ps = ramp(u, 1.25, 2.55); scan.visible = scanHalo.visible = ps > 0 && ps < 1; scan.position.set(B[0], lerp(4.2, 1.0, ps), 0.5); scanHalo.position.copy(scan.position);
      flash.material.opacity = pulse(u, 1.1, 1.18, 1.2, 1.55) * 0.8;
      f.material.emissiveIntensity = 0.3 + ramp(u, 1.2, 2.6) * 0.25;
      const on = ramp(u, 3.6, 3.75); nouveau.forEach((m) => { m.material = on > 0.5 ? neon(C.cyan, 5) : M.graphite; }); lum.material.opacity = pulse(u, 3.6, 3.8, 4.0, 4.6) * 0.9;
      R.force = 0.7 + 0.3 * pulse(u, 1.1, 1.2, 1.3, 1.8);
    },
  };
}

// ───────────────────────────── 3 : Neko-sensei et le défi du jour ─────────────────────────────
export async function defi({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, faisceau, add, neon, M } = kit, g = groupe(X.defi, 0, 0);
  const neko = construireNeko({ THREE, kit }, g, { echelle: 1.25 }); neko.groupe.position.set(-1.0, 0, 0.6); neko.groupe.rotation.y = 0.3;
  const sol = add(new THREE.TorusGeometry(1.6, 0.05, 8, 64), neon(C.rose, 1.6), -1.0, 0.05, 0.6, g, false).rotation.x = Math.PI / 2;
  const imChat = await charger("cat"), imTako = await charger("takoyaki"), imOni = await charger("onigiri");
  const carte = ecran(1.7, 2.3, (c, w, h) => {
    bulle(c, w, h, true); c.imageSmoothingEnabled = false; c.drawImage(imChat, w * 0.62, h * 0.5, w * 0.3, w * 0.3); c.fillStyle = C.rose; rrect(c, 28, 28, w - 70, h * 0.12, 18); c.fill();
    txt(c, "Exercices", w * 0.5 - 7, h * 0.255, h * 0.1, C.papier, { fam: TITRE, poids: 800, align: "center" });
    jp(c, "演習", w * 0.5 - 7, h * 0.46, h * 0.1, C.encre, "center");
    c.fillStyle = C.cyan + "55"; for (let i = 0; i < 4; i++) { rrect(c, w * 0.12, h * (0.55 + i * 0.08), w * (0.62 - i * 0.04), h * 0.03, 8); c.fill(); }
    c.fillStyle = C.citron; rrect(c, w * 0.12, h * 0.88, w * 0.4, h * 0.07, 16); c.fill();
  }, { holo: false, parent: g }); carte.userData.maj({});
  const doc = ecran(4.4, 3.1, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#e9d8a6"); gr.addColorStop(1, "#c9ab6b"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#5b3e1c"; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
    c.strokeStyle = "#5b8aa6aa"; c.lineWidth = 3; for (let y = 50; y < h - 40; y += 16) { c.beginPath(); c.moveTo(40, y); for (let x = 40; x < w - 40; x += 40) c.quadraticCurveTo(x + 10, y - 6, x + 20, y); c.stroke(); }
    c.fillStyle = "#b99863"; c.strokeStyle = "#5b3e1c"; c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.25, h * 0.9); c.bezierCurveTo(w * 0.2, h * 0.5, w * 0.45, h * 0.25, w * 0.6, h * 0.32); c.bezierCurveTo(w * 0.8, h * 0.4, w * 0.85, h * 0.7, w * 0.78, h * 0.9); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#6b2d1c"; for (const [x, y] of [[0.52, 0.5], [0.58, 0.55], [0.47, 0.58], [0.62, 0.46]]) c.fillRect(w * x, h * y, 18, 18);
    c.strokeStyle = "#6b2d1c"; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(w * 0.52, h * 0.5); c.lineTo(w * 0.58, h * 0.55); c.lineTo(w * 0.47, h * 0.58); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#3d2a14"; c.beginPath(); const cx = w * 0.86, cy = h * 0.2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 22 : 54; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.fill();
    c.fillStyle = "#efe0b4"; rrect(c, w * 0.07, h * 0.07, w * 0.3, h * 0.12, 12); c.fill(); c.strokeStyle = "#5b3e1c"; c.lineWidth = 4; c.stroke(); c.fillStyle = "#3d2a14"; for (let i = 0; i < 3; i++) c.fillRect(w * 0.1, h * (0.1 + i * 0.03), w * (0.24 - i * 0.04), 7);
  }, { holo: false, parent: g }); doc.userData.maj({});
  const cadre = add(new THREE.BoxGeometry(4.6, 3.3, 0.06), neon(C.ambre, 2.2), 0, 0, -0.05, doc, false);
  const rec = [[imTako, 1.4, 1.1], [imOni, 6.0, 4.4]].map(([im, x, y], i) => { const m = pixel(THREE, im, 1.1, g); m.position.set(x, y, 1.6); return m; });
  const beam = faisceau(C.ambre, 0.4, 2.6, 6.5, 0.12, g); beam.position.set(3.6, 6.8, 0.2);
  const hal = sprite(C.ambre, 8, 0.25, g); hal.position.set(3.6, 2.8, -0.5);
  return {
    update(t, R) {
      const u = t - S[2], pop = easeOutBack(ramp(u, 0.1, 0.9));
      neko.groupe.scale.setScalar(Math.max(0.001, pop) * 1.0); neko.pose(t, { tend: ramp(u, 0.9, 1.5) * (1 - ramp(u, 4.6, 5.2) * 0.6), regard: -0.15 + 0.4 * ramp(u, 2.4, 3.2) });
      const a = easeOutBack(ramp(u, 1.1, 1.9)); carte.visible = u > 1.1; carte.scale.setScalar(Math.max(0.001, a));
      pos(carte, -3.9 + 0.5 * a, 2.2 + Math.sin(t * 2) * 0.06, 1.7); carte.rotation.y = lerp(1.6, 0.18, ease(ramp(u, 1.1, 1.9))); carte.rotation.z = -0.07;
      const d = easeOutBack(ramp(u, 2.5, 3.4)); doc.visible = u > 2.5; doc.scale.setScalar(Math.max(0.001, d)); pos(doc, 3.6, 2.9 + Math.sin(t * 1.4) * 0.05, 0); doc.rotation.y = -0.18;
      rec.forEach((m, i) => { m.visible = u > 3.6 + i * 0.3; m.position.y = [3.7, 4.9][i] + Math.sin(t * 2 + i) * 0.12; });
      beam.material.opacity = ramp(u, 2.5, 3.3) * 0.18; hal.material.opacity = ramp(u, 2.5, 3.4) * 0.3;
      R.force = 0.75;
    },
  };
}


// ───────────────────────────── 4 : calendrier — contrôle à venir sinon programme officiel ─────────────────────────────
export async function calendrier({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon } = kit, g = groupe(X.calendrier, 0, 0);
  const JOURS = ["L", "M", "M", "J", "V", "S", "D"];
  const cal = ecran(4.6, 3.5, (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 36); c.fill(); c.strokeStyle = C.cyan; c.lineWidth = 8; rrect(c, 8, 8, w - 16, h - 16, 30); c.stroke();
    txt(c, "Mes contrôles", w * 0.06, h * 0.13, h * 0.085, C.texte, { fam: TITRE, poids: 800 }); jp(c, "予定", w * 0.94, h * 0.13, h * 0.07, C.doux, "right");
    for (let i = 0; i < 28; i++) {
      const x = w * (0.06 + (i % 7) * 0.128), y = h * (0.24 + Math.floor(i / 7) * 0.17), jeudi = i === 17;
      c.fillStyle = jeudi && e.on ? C.rose : C.ligne; rrect(c, x, y, w * 0.11, h * 0.14, 14); c.fill();
      if (jeudi && e.on) txt(c, "Contrôle", x + w * 0.055, y + h * 0.09, h * 0.043, C.papier, { poids: 800, align: "center" });
      else txt(c, String(i + 1), x + w * 0.055, y + h * 0.09, h * 0.05, C.doux, { align: "center" });
    }
  }, { parent: g, holo: false });
  const chap = ecran(2.3, 1.5, (c, w, h) => {
    c.fillStyle = C.papier; rrect(c, 0, 0, w, h, 26); c.fill(); c.fillStyle = C.rose; rrect(c, 14, 14, w - 28, h * 0.22, 14); c.fill();
    txt(c, "Chapitre prioritaire", w / 2, h * 0.31, h * 0.13, C.papier, { poids: 800, align: "center" });
    c.fillStyle = C.encre + "55"; for (let i = 0; i < 3; i++) { rrect(c, w * 0.1, h * (0.5 + i * 0.14), w * (0.8 - i * 0.15), h * 0.06, 8); c.fill(); }
  }, { parent: g, holo: false });
  chap.userData.maj({});
  const chem = ecran(3.6, 3.5, (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 36); c.fill(); c.strokeStyle = C.ambre; c.lineWidth = 8; rrect(c, 8, 8, w - 16, h - 16, 30); c.stroke();
    txt(c, "Sinon : le programme", w * 0.06, h * 0.13, h * 0.075, C.texte, { fam: TITRE, poids: 800 }); jp(c, "教育課程", w * 0.94, h * 0.2, h * 0.06, C.doux, "right");
    ["Notion 1", "Notion 2", "Notion 3", "Notion 4"].forEach((t, i) => {
      const y = h * (0.3 + i * 0.17), on = e.n > i; if (i) { c.strokeStyle = on ? C.ambre : C.ligne; c.lineWidth = 8; c.beginPath(); c.moveTo(w * 0.16, y - h * 0.09); c.lineTo(w * 0.16, y - h * 0.03); c.stroke(); }
      c.fillStyle = on ? C.ambre : C.ligne; c.beginPath(); c.arc(w * 0.16, y + h * 0.03, h * 0.045, 0, 7); c.fill();
      txt(c, t, w * 0.28, y + h * 0.05, h * 0.07, on ? C.texte : C.doux, { poids: 700 });
    });
  }, { parent: g, holo: false });
  pos(cal, -2.9, 3.2, 0); pos(chem, 3.9, 3.2, 0); const hal = sprite(C.rose, 5, 0, g); hal.position.set(-1.0, 3.5, 0.3);
  return {
    update(t, R) {
      const u = t - S[3], a = easeOutBack(ramp(u, 0.1, 0.8)); cal.scale.setScalar(Math.max(0.001, a)); cal.userData.maj({ on: u > 1.2 });
      const ch = ramp(u, 2.0, 3.0); chap.visible = ch > 0; pos(chap, lerp(-1.8, 0.5, ease(ch)), lerp(3.9, 1.1, ease(ch)), 0.5); chap.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 2.0, 2.6))));
      hal.material.opacity = 0.3 * pulse(u, 1.2, 1.5, 3.0, 3.5);
      chem.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 4.6, 5.4)))); chem.userData.maj({ n: u < 5.4 ? 0 : Math.min(4, 1 + Math.floor((u - 5.4) / 0.7)) });
      R.force = 0.75;
    },
  };
}

// ───────────────────────────── 5 : fiche élève — rythme, intérêts, aménagements, confidentialité ─────────────────────────────
export async function fiche({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, M } = kit, g = groupe(X.fiche, 0, 0);
  const fi = ecran(4.4, 3.4, (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 36); c.fill(); c.strokeStyle = C.violet; c.lineWidth = 8; rrect(c, 8, 8, w - 16, h - 16, 30); c.stroke();
    txt(c, "Ma fiche", w * 0.06, h * 0.13, h * 0.09, C.texte, { fam: TITRE, poids: 800 }); jp(c, "設定", w * 0.94, h * 0.13, h * 0.07, C.doux, "right");
    txt(c, "Séance", w * 0.06, h * 0.3, h * 0.06, C.doux, { poids: 700 }); txt(c, e.min + " min", w * 0.06, h * 0.43, h * 0.11, C.cyan, { fam: TITRE, poids: 800 });
    c.fillStyle = C.ligne; rrect(c, w * 0.06, h * 0.5, w * 0.4, h * 0.035, 10); c.fill(); c.fillStyle = C.cyan; rrect(c, w * 0.06, h * 0.5, w * 0.4 * (e.min - 10) / 30, h * 0.035, 10); c.fill();
    txt(c, "Texte", w * 0.56, h * 0.3, h * 0.06, C.doux, { poids: 700 }); txt(c, "Aa", w * 0.56, h * 0.5, h * (0.08 + 0.06 * e.gr), C.ambre, { poids: 800 });
    txt(c, "Mes intérêts", w * 0.06, h * 0.68, h * 0.06, C.doux, { poids: 700 });
  }, { parent: g, holo: false });
  pos(fi, -1.2, 3.3, 0);
  const puces = [["manga", C.rose, 0.4], ["cuisine", C.ambre, 0.4], ["foot", C.cyan, 0.4]].map(([t, col], i) => {
    const m = ecran(0.95, 0.4, (c, w, h) => { c.fillStyle = col; rrect(c, 0, 0, w, h, h / 2); c.fill(); txt(c, t, w / 2, h * 0.66, h * 0.5, C.encre, { poids: 800, align: "center" }); }, { parent: g, holo: false }); m.userData.maj({}); return m;
  });
  const cad = groupe(5.2, 2.6, 0.2, g);
  add(new THREE.BoxGeometry(1.5, 1.2, 0.5), neon(C.ok, 1.6), 0, 0, 0, cad, false);
  const anse = add(new THREE.TorusGeometry(0.46, 0.11, 10, 32, Math.PI), neon(C.ok, 1.6), 0, 0.6, 0, cad, false);
  const ia = ecran(2.4, 0.7, (c, w, h) => { c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 20); c.fill(); c.strokeStyle = C.danger; c.lineWidth = 6; rrect(c, 5, 5, w - 10, h - 10, 16); c.stroke(); txt(c, "Nom · établissement", w / 2, h * 0.43, h * 0.26, C.texte, { poids: 700, align: "center" }); txt(c, "jamais envoyés à l'IA", w / 2, h * 0.8, h * 0.22, C.danger, { poids: 700, align: "center" }); }, { parent: g, holo: false });
  ia.userData.maj({}); pos(ia, 5.2, 0.9, 0.2);
  return {
    update(t, R) {
      const u = t - S[4]; fi.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 0.1, 0.8))));
      fi.userData.maj({ min: Math.round(lerp(15, 25, ease(ramp(u, 1.0, 2.6)))), gr: Math.round(ramp(u, 4.2, 5.2) * 6) / 6 });
      puces.forEach((m, i) => { const a = ramp(u, 2.8 + i * 0.35, 3.4 + i * 0.35); m.visible = a > 0; m.scale.setScalar(Math.max(0.001, easeOutBack(a))); pos(m, -2.6 + i * 1.1 + 0.9, 2.0 + Math.sin(t * 2 + i) * 0.05, 0.2); });
      const k = ramp(u, 5.6, 6.3); cad.visible = ia.visible = k > 0; cad.scale.setScalar(Math.max(0.001, easeOutBack(k))); ia.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 6.0, 6.7))));
      anse.position.y = 0.6 + 0.35 * (1 - ramp(u, 6.3, 6.9));
      R.force = 0.75;
    },
  };
}

// ───────────────────────────── 6 : retour guidé (éléments verts, manquant en pointillés, citation, fil) ─────────────────────────────
export async function retour({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, additif } = kit, g = groupe(X.retour, 0, 0);
  const bub = ecran(3.7, 2.5, (c, w, h, e) => {
    bulle(c, w, h); txt(c, "Ma réponse", w * 0.07, h * 0.15, h * 0.075, C.violet, { poids: 800 });
    const L = ["La carte montre un port au bord de la mer.", "Les routes relient la ville au marché.", "Donc la ville est riche."];
    L.forEach((s, i) => { if (i >= e.n) return; const y = h * (0.34 + i * 0.22); if (i === 1 && e.hl) { c.fillStyle = C.ambre + "cc"; c.fillRect(w * 0.05, y - h * 0.1, w * 0.84, h * 0.14); } txt(c, s, w * 0.07, y, h * 0.062, C.encre, { poids: 600 }); });
  }, { holo: false, parent: g });
  pos(bub, -3.7, 3.1, 0.3); bub.rotation.y = 0.32;
  const list = ecran(3.5, 2.7, (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 36); c.fill(); c.strokeStyle = C.violet; c.lineWidth = 8; rrect(c, 8, 8, w - 16, h - 16, 30); c.stroke();
    txt(c, "Ce qu'on attend", w * 0.08, h * 0.15, h * 0.075, C.doux, { poids: 700 });
    const T = ["Document situé", "Une idée relevée", "Une conclusion"];
    T.forEach((s, i) => {
      const y = h * (0.36 + i * 0.25), manque = i === 2, vu = (i === 0 && e.a) || (i === 1 && e.b);
      c.lineWidth = 8;
      if (manque) { if (!e.c) return; c.setLineDash([16, 12]); c.strokeStyle = C.ambre; rrect(c, w * 0.07, y - h * 0.09, w * 0.86, h * 0.18, 20); c.stroke(); c.setLineDash([]); txt(c, "À ajouter : " + s.toLowerCase(), w * 0.2, y + h * 0.03, h * 0.065, C.ambre, { poids: 700 }); txt(c, "?", w * 0.12, y + h * 0.035, h * 0.1, C.ambre, { poids: 800, align: "center" }); return; }
      if (!vu) return; c.fillStyle = C.ok + "33"; rrect(c, w * 0.07, y - h * 0.09, w * 0.86, h * 0.18, 20); c.fill(); c.strokeStyle = C.ok; rrect(c, w * 0.07, y - h * 0.09, w * 0.86, h * 0.18, 20); c.stroke();
      c.strokeStyle = C.ok; c.lineWidth = 12; c.beginPath(); c.moveTo(w * 0.1, y); c.lineTo(w * 0.135, y + h * 0.04); c.lineTo(w * 0.17, y - h * 0.04); c.stroke(); txt(c, s, w * 0.22, y + h * 0.03, h * 0.07, C.texte, { poids: 700 });
    });
  }, { parent: g, holo: false });
  pos(list, 0.1, 3.1, 0);
  const lecon = ecran(2.6, 3.4, (c, w, h, e) => { feuille(c, w, h, { titre: "Ma leçon", graine: 3, surlignee: e.p ? 4 : -1, bande: C.violet }); }, { holo: false, parent: g });
  pos(lecon, 4.7, 3.1, -0.4); lecon.rotation.y = -0.3;
  const neko = construireNeko({ THREE, kit }, g, { echelle: 0.62 }); neko.groupe.position.set(0.2, 0, 2.2);
  // fil lumineux de la citation vers le passage de la leçon
  const courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.1, 2.65, 0.6), new THREE.Vector3(-1.6, 5.3, 1.4), new THREE.Vector3(1.8, 5.6, 1.4), new THREE.Vector3(4.2, 3.0, 0.1)]);
  const geo = new THREE.TubeGeometry(courbe, 80, 0.05, 8, false), fil = new THREE.Mesh(geo, additif(C.ambre, 1)); fil.renderOrder = 8; g.add(fil);
  const tete = sprite(C.ambre, 1.1, 0, g);
  const total = geo.index.count;
  return {
    update(t, R) {
      const u = t - S[5];
      bub.visible = u > 0.5; bub.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 0.5, 1.2)))); bub.userData.maj({ n: u > 1.6 ? (u > 2.4 ? 3 : 2) : u > 1.1 ? 1 : 0, hl: u > 5.4 });
      list.visible = u > 2.6; list.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 2.6, 3.3)))); list.userData.maj({ a: u > 3.5, b: u > 4.3, c: u > 5.0 });
      lecon.visible = u > 6.0; lecon.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 6.0, 6.7)))); lecon.userData.maj({ p: u > 7.9 });
      const p = ramp(u, 6.5, 7.9); geo.setDrawRange(0, Math.floor(p * 80) * 48); fil.visible = p > 0;
      const q = courbe.getPoint(clamp(p)); tete.position.copy(q); tete.material.opacity = p > 0 && p < 1 ? 1 : 0;
      neko.groupe.scale.setScalar(0.62 * Math.max(0.001, ramp(u, 0, 0.7))); neko.pose(t, { regard: Math.sin(t * 0.5) * 0.3 });
      R.force = 0.7 + 0.35 * pulse(u, 3.4, 3.5, 3.6, 4.0) + 0.3 * pulse(u, 5.3, 5.4, 5.6, 6.0);
    },
  };
}

// ───────────────────────────── 5 : un chiffre inventé est bloqué par un portique rouge ─────────────────────────────
export async function portique({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, texte3D, etincelles, additif } = kit, g = groupe(X.portique, 0, 0);
  add(new THREE.BoxGeometry(18, 0.06, 1.2), neon(C.violet, 1.4), 0, 0.04, 0, g, false);
  for (const z of [-1.0, 1.0]) { add(new THREE.BoxGeometry(0.4, 4.2, 0.4), neon(C.danger, 1.6), 2.2, 2.1, z, g, false); }
  add(new THREE.BoxGeometry(0.5, 0.4, 2.6), neon(C.danger, 2.2), 2.2, 4.3, 0, g, false);
  const rideau = add(new THREE.PlaneGeometry(2.0, 4.0), additif(C.cyan, 0.2), 2.2, 2.1, 0, g, false); rideau.rotation.y = Math.PI / 2; rideau.renderOrder = 6;
  const halo = sprite(C.danger, 7, 0, g); halo.position.set(2.2, 2.4, 0.2);
  const jetonA = texte3D("1 624", 1.3, { face: C.papier, bord: C.ok, flanc: "#1b4a34", profondeur: 0.18, couches: 8, parent: g });
  const jetonB = texte3D("1 847", 1.3, { face: C.papier, bord: C.ambre, flanc: "#4a3410", profondeur: 0.18, couches: 8, parent: g });
  const sp = etincelles(70, C.danger, { seed: 5, vie: 0.8, vitesse: 3.2, cadence: 160, taille: 0.14, parent: g });
  const verif = ecran(2.7, 1.1, (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 28); c.fill(); c.strokeStyle = e.ok ? C.ok : C.doux; c.lineWidth = 7; if (!e.ok) c.setLineDash([18, 12]); rrect(c, 8, 8, w - 16, h - 16, 22); c.stroke(); c.setLineDash([]);
    if (e.ok) { txt(c, "1 624  ✓", w / 2, h * 0.43, h * 0.28, C.ok, { align: "center", poids: 800 }); txt(c, "vérifié", w / 2, h * 0.8, h * 0.2, C.doux, { align: "center" }); } else jp(c, "検証待ち", w / 2, h * 0.6, h * 0.28, C.doux, "center");
  }, { holo: false, parent: g }); pos(verif, 6.0, 2.5, 0);
  const croix = ecran(1.6, 1.6, (c, w, h) => { c.strokeStyle = C.danger; c.lineWidth = 34; c.lineCap = "round"; c.beginPath(); c.moveTo(w * 0.2, h * 0.2); c.lineTo(w * 0.8, h * 0.8); c.moveTo(w * 0.8, h * 0.2); c.lineTo(w * 0.2, h * 0.8); c.stroke(); }, { parent: g }); pos(croix, 0.3, 3.3, 0.4);
  const etiq = ecran(3.2, 0.8, (c, w, h) => { txt(c, "Chiffre non vérifié : bloqué", w / 2, h * 0.65, h * 0.5, C.danger, { align: "center", poids: 800 }); }, { parent: g }); pos(etiq, -1.4, 1.1, 0.9);
  return {
    update(t, R) {
      const u = t - S[6];
      const xa = lerp(-5.5, 8.5, ease(ramp(u, 0.5, 2.9))); jetonA.position.set(xa, 1.3, 0); jetonA.visible = u > 0.45;
      const imp = ramp(u, 2.75, 3.0), reb = ramp(u, 3.0, 3.6);
      const xb = u < 3.0 ? lerp(-5.5, 0.35, ease(ramp(u, 2.2, 3.0))) : lerp(0.35, -1.9, 1 - (1 - reb) * (1 - reb));
      jetonB.position.set(xb + (u > 3.0 && u < 3.5 ? bruit(t * 5) * 0.08 : 0), 1.3 + (u > 3.0 ? Math.sin(reb * 3) * 0.2 : 0), 0); jetonB.visible = u > 2.15;
      const rouge = u > 3.0; jetonB.userData.mFace.color.set(rouge ? C.danger : C.papier); jetonB.userData.mBord.color.set(rouge ? C.danger : C.ambre); jetonB.userData.mBord.emissive.set(rouge ? C.danger : C.ambre);
      rideau.material.color.set(rouge ? C.danger : C.cyan); rideau.material.opacity = rouge ? 0.5 + 0.25 * bruit(t * 8) : 0.18 + 0.4 * pulse(u, 1.5, 2.0, 2.2, 2.7);
      halo.material.opacity = rouge ? 0.5 * (1 - ramp(u, 3.0, 5.0) * 0.5) : 0;
      sp.visible = u > 3.0 && u < 4.2; sp.userData.maj(t - S[6] - 3.0, new THREE.Vector3(1.9, 1.5, 0), 1);
      verif.userData.maj({ ok: u > 2.1 }); croix.visible = etiq.visible = rouge; croix.scale.setScalar(easeOutBack(ramp(u, 3.0, 3.5))); etiq.scale.setScalar(Math.max(0.001, ramp(u, 3.2, 3.6)));
      R.force = 0.7 + 0.8 * pulse(u, 3.0, 3.05, 3.1, 3.8);
    },
  };
}

// ───────────────────────────── 6 : graphe de notions, révision espacée ─────────────────────────────
export async function graphe({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, additif, cadreHolo } = kit, g = groupe(X.graphe, 0, 0), rot = groupe(0, 0, 0, g);
  const N = [[-4.5, 1.2, 0], [-1.5, 1.2, 0.9], [1.5, 1.2, -0.9], [4.5, 1.2, 0.3], [-3, 3.0, 0.3], [0, 3.0, -0.5], [3, 3.0, 0.4], [-1.5, 4.8, 0], [1.5, 4.8, 0.2]];
  const E = [[0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 6], [4, 7], [5, 7], [5, 8], [6, 8]];
  const niveau = (i) => (i < 4 ? 0 : i < 7 ? 1 : 2), FRAGILE = 5;
  const noeuds = N.map(([x, y, z], i) => {
    const m = add(new THREE.SphereGeometry(0.34, 28, 20), neon(C.cyan, 1.6), x, y, z, rot, false); m.material = m.material.clone();
    const h = sprite(C.cyan, 2.1, 0.35, rot); h.position.set(x, y, z); return { m, h, x, y, z, i };
  });
  const aretes = E.map(([a, b]) => {
    const A = new THREE.Vector3(...N[a]), B = new THREE.Vector3(...N[b]), L = A.distanceTo(B);
    const c = add(new THREE.CylinderGeometry(0.03, 0.03, L, 6), additif(C.violet, 0.9), 0, 0, 0, rot, false); c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return { c, a, b };
  });
  const horloge = groupe(N[FRAGILE][0] + 1.5, N[FRAGILE][1] + 0.3, N[FRAGILE][2] + 1.4, rot);
  add(new THREE.TorusGeometry(0.62, 0.055, 12, 48), neon(C.rose, 2.4), 0, 0, 0, horloge, false);
  const aig = add(new THREE.BoxGeometry(0.06, 0.5, 0.04), neon(C.texte, 2), 0, 0, 0.02, horloge, false); aig.geometry.translate(0, 0.25, 0);
  const aig2 = add(new THREE.BoxGeometry(0.06, 0.32, 0.04), neon(C.texte, 2), 0, 0, 0.03, horloge, false); aig2.geometry.translate(0, 0.16, 0);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; add(new THREE.BoxGeometry(0.03, 0.09, 0.03), neon(C.rose, 2), Math.sin(a) * 0.52, Math.cos(a) * 0.52, 0, horloge, false); }
  const titre = ecran(4.6, 1.0, (c, w, h) => { cadreHolo(c, w, h, C.cyan); txt(c, "RÉVISION ESPACÉE", w * 0.05, h * 0.68, h * 0.5, C.cyan, { fam: TITRE, poids: 800 }); jp(c, "復習", w * 0.95, h * 0.66, h * 0.4, C.texte, "right"); }, { parent: g }); pos(titre, 0, 6.7, 0.4);
  return {
    update(t, R) {
      const u = t - S[7]; rot.rotation.y = Math.sin(t * 0.35) * 0.32;
      noeuds.forEach((n) => { const d = 0.15 + niveau(n.i) * 0.0 + n.i * 0.1, a = easeOutBack(ramp(u, d, d + 0.6)); n.m.scale.setScalar(Math.max(0.001, a)); n.h.scale.setScalar(2.1 * Math.max(0.001, a)); n.m.material.emissiveIntensity = 1.6 + 0.6 * Math.sin(t * 2 + n.i); });
      aretes.forEach((e) => { e.c.scale.set(1, 1, 1); e.c.visible = u > 0.9 + e.a * 0.05; e.c.material.opacity = 0.9 * ramp(u, 0.9, 1.6); });
      const f = noeuds[FRAGILE];
      let col = C.cyan, k = 1.6, sc = 1;
      if (u > 3.0 && u < 4.1) { col = (Math.sin(u * 14) > 0) ? C.ambre : C.danger; k = 3.5; }
      else if (u >= 4.1 && u < 5.3) { col = C.doux; k = 0.35; sc = 0.85; } else if (u >= 5.3) { col = C.ok; k = 3.2 - ramp(u, 5.3, 6.4) * 1.5; sc = 1 + 0.35 * pulse(u, 5.3, 5.5, 5.55, 6.0); }
      f.m.material.color.set(col); f.m.material.emissive.set(col); f.m.material.emissiveIntensity = k; f.h.material.color.set(col); f.m.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 0.65, 1.25))) * sc);
      horloge.visible = u > 4.0 && u < 5.5; horloge.scale.setScalar(easeOutBack(ramp(u, 4.0, 4.4))); aig.rotation.z = -(u - 4.0) * 9; aig2.rotation.z = -(u - 4.0) * 0.75; horloge.lookAt && horloge.rotation.set(0, -0.25, 0);
      titre.visible = u > 3.1; titre.scale.setScalar(Math.max(0.001, ramp(u, 3.1, 3.7)));
      R.force = 0.75 + 0.5 * pulse(u, 5.3, 5.4, 5.5, 6.2);
    },
  };
}

// ───────────────────────────── 7 : copie corrigée → profil du professeur → évaluation blanche ─────────────────────────────
export async function prof({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, additif, cadreHolo, etincelles } = kit, g = groupe(X.prof, 0, 0);
  const copie = ecran(2.4, 3.2, (c, w, h) => feuille(c, w, h, { marques: true, graine: 12, bande: C.danger }), { holo: false, parent: g }); copie.userData.maj({}); pos(copie, -6.3, 2.8, 0); copie.rotation.y = 0.35;
  const profil = ecran(3.8, 3.8, (c, w, h, e) => {
    c.fillStyle = C.panneau; c.fillRect(0, 0, w, h); cadreHolo(c, w, h, C.violet); txt(c, "Profil du professeur", w * 0.5, h * 0.085, h * 0.07, C.violet, { align: "center", poids: 800 }); jp(c, "教師の癖", w * 0.5, h * 0.15, h * 0.05, C.doux, "center");
    const cx = w * 0.5, cy = h * 0.6, R0 = w * 0.27, v = [0.8, 0.55, 0.9, 0.65, 0.75];
    c.strokeStyle = C.violet + "88"; c.lineWidth = 3; for (const k of [0.33, 0.66, 1]) { c.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; c.lineTo(cx + Math.cos(a) * R0 * k, cy + Math.sin(a) * R0 * k); } c.stroke(); }
    c.fillStyle = C.rose + "66"; c.strokeStyle = C.rose; c.lineWidth = 8; c.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5, k = v[i % 5] * e.p; c.lineTo(cx + Math.cos(a) * R0 * k, cy + Math.sin(a) * R0 * k); } c.fill(); c.stroke();
    ["questions", "indices", "rigueur", "barème", "style"].forEach((s, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; txt(c, s, cx + Math.cos(a) * R0 * 1.27, cy + Math.sin(a) * R0 * 1.27 + 8, h * 0.05, C.texte, { align: "center", poids: 600 }); });
  }, { parent: g, holo: false });
  pos(profil, 0, 3.0, 0); profil.scale.set(1, 1, 1);
  const eva = ecran(2.4, 3.2, (c, w, h, e) => { feuille(c, w, h, { graine: 21, bande: C.cyan, titre: "Évaluation" }); if (e.tampon) { c.save(); c.translate(w * 0.5, h * 0.62); c.rotate(-0.22); c.strokeStyle = C.rose; c.fillStyle = C.rose; c.lineWidth = 12; rrect(c, -w * 0.4, -h * 0.09, w * 0.8, h * 0.18, 14); c.stroke(); txt(c, "ÉVALUATION BLANCHE", 0, h * 0.02, h * 0.043, C.rose, { align: "center", poids: 800 }); c.restore(); } }, { holo: false, parent: g });
  pos(eva, 6.3, 2.8, 0); eva.rotation.y = -0.35;
  const flux = (de, vers, col, n, seed) => { const r = prng(seed), pts = []; for (let i = 0; i < n; i++) pts.push([r(), r() * 0.8 - 0.4, r() - 0.5, 0.5 + r()]); const geo = new THREE.BufferGeometry(); const p = new Float32Array(n * 3); geo.setAttribute("position", new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.16, color: col, map: kit.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.frustumCulled = false; g.add(m); return { m, maj(t, a) { for (let i = 0; i < n; i++) { const f = ((t * 0.9 * pts[i][3] + pts[i][0]) % 1); p[i * 3] = lerp(de[0], vers[0], f); p[i * 3 + 1] = lerp(de[1], vers[1], f) + Math.sin(f * 3.14) * pts[i][1]; p[i * 3 + 2] = pts[i][2] * 0.9; } geo.attributes.position.needsUpdate = true; m.material.opacity = a; } }; };
  const f1 = flux([-4.9, 2.8], [-2.1, 3.0], C.rose, 70, 3), f2 = flux([2.1, 3.0], [5.0, 2.8], C.cyan, 70, 4);
  const sp = etincelles(60, C.rose, { seed: 8, vie: 0.6, vitesse: 3, cadence: 140, taille: 0.13, parent: g });
  return {
    update(t, R) {
      const u = t - S[8];
      copie.visible = u > 0.2; copie.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 0.2, 1.0)))); copie.position.y = 2.8 + Math.sin(t * 1.3) * 0.07;
      const a1 = pulse(u, 1.2, 1.6, 3.6, 4.2); f1.m.visible = a1 > 0.01; f1.maj(u, a1);
      profil.visible = u > 1.8; profil.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 1.8, 2.6)))); profil.userData.maj({ p: Math.round(ramp(u, 2.4, 4.2) * 20) / 20 }); profil.rotation.y = Math.sin(t * 0.7) * 0.1;
      const a2 = pulse(u, 4.1, 4.5, 6.0, 6.5); f2.m.visible = a2 > 0.01; f2.maj(u, a2);
      eva.visible = u > 4.5; const tamp = u > 5.4; eva.userData.maj({ tampon: tamp }); eva.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 4.5, 5.2)))) ; eva.scale.multiplyScalar(1 + 0.08 * pulse(u, 5.4, 5.45, 5.5, 5.8)); eva.position.y = 2.8 + Math.sin(t * 1.3 + 1) * 0.07;
      sp.visible = u > 5.4 && u < 6.4; sp.userData.maj(u - 5.4, new THREE.Vector3(6.3, 2.3, 0.4), 1);
      R.force = 0.7 + 0.5 * pulse(u, 5.4, 5.45, 5.5, 6.0);
    },
  };
}

// ───────────────────────────── 8 : espace parent, sans note ─────────────────────────────
export async function parent({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon, poussiere } = kit, g = groupe(X.parent, 0, 0);
  const dessin = (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 50); c.fill(); c.strokeStyle = C.cyan; c.lineWidth = 8; rrect(c, 10, 10, w - 20, h - 20, 44); c.stroke();
    txt(c, "Espace parent", w * 0.06, h * 0.13, h * 0.085, C.texte, { fam: TITRE, poids: 800 }); jp(c, "保護者", w * 0.94, h * 0.13, h * 0.07, C.doux, "right");
    const cols = [C.cyan, C.rose, C.citron];
    cols.forEach((col, k) => {
      c.strokeStyle = col; c.lineWidth = 11; c.lineCap = "round"; c.beginPath();
      const n = Math.floor(e.p * 60);
      for (let i = 0; i <= n; i++) { const f = i / 60, x = w * (0.08 + f * 0.84), y = h * (0.78 - 0.1 * k - (0.08 + 0.12 * k) * f * 1.3 - 0.04 * Math.sin(f * 9 + k * 2) * f); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    });
    if (e.m) txt(c, "Sans note, sans pression", w / 2, h * 0.93, h * 0.058, C.citron, { align: "center", poids: 700 });
  };
  const p = ecran(6.0, 3.6, dessin, { parent: g, holo: false }); pos(p, 0, 3.0, 0);
  const halo = sprite(C.cyan, 11, 0.16, g); halo.position.set(0, 3, -0.6);
  const pous = poussiere(220, [-6, 6], [0.5, 6], [-2, 2], C.cyan, { seed: 14, taille: 0.07, force: 0.8 }); g.add(pous);
  return {
    update(t, R) {
      const u = t - S[9];
      p.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 0.1, 0.8)))); p.userData.maj({ p: Math.round(ramp(u, 0.6, 2.8) * 30) / 30, m: u > 2.5 }); p.rotation.y = Math.sin(t * 0.5) * 0.06;
      pous.userData.maj(t); R.force = 0.65;
    },
  };
}

// ───────────────────────────── 9 : compteur ≈ 10 € / mois ─────────────────────────────
export async function cout({ THREE, kit, S, X }) {
  const { groupe, ecran, sprite, add, neon } = kit, g = groupe(X.cout, 0, 0);
  const L = [["Exercices", "0,004"], ["Retour guidé", "0,006"], ["Vérification des chiffres", "0,001"], ["Révision espacée", "0,002"], ["Évaluation blanche", "0,012"], ["Conseil du jour", "0,003"]];
  const pan = ecran(5.2, 3.6, (c, w, h, e) => {
    c.fillStyle = C.panneau; rrect(c, 0, 0, w, h, 50); c.fill(); c.strokeStyle = C.ambre; c.lineWidth = 8; rrect(c, 10, 10, w - 20, h - 20, 44); c.stroke();
    jp(c, "今月の費用", w * 0.94, h * 0.12, h * 0.06, C.doux, "right"); txt(c, "Coût réel de chaque appel", w * 0.06, h * 0.12, h * 0.06, C.doux, { poids: 600 });
    for (let i = 0; i < 4; i++) { const j = e.l + i - 3; if (j < 0) continue; const [a, b] = L[j % L.length], y = h * (0.26 + i * 0.1); c.globalAlpha = 0.4 + 0.2 * i; txt(c, a, w * 0.06, y, h * 0.052, C.texte, { poids: 600 }); txt(c, b + " €", w * 0.94, y, h * 0.052, C.ambre, { align: "right", poids: 700 }); } c.globalAlpha = 1;
    c.fillStyle = C.ligne; rrect(c, w * 0.06, h * 0.7, w * 0.88, h * 0.05, 14); c.fill(); c.fillStyle = C.ambre; rrect(c, w * 0.06, h * 0.7, w * 0.88 * e.v / 10, h * 0.05, 14); c.fill();
    txt(c, "≈ " + e.v.toFixed(e.v >= 10 ? 0 : 1).replace(".", ",") + " € / mois", w / 2, h * 0.92, h * 0.16, C.ambre, { fam: TITRE, poids: 800, align: "center" });
  }, { parent: g, holo: false }); pos(pan, 0, 2.9, 0);
  const halo = sprite(C.ambre, 10, 0.18, g); halo.position.set(0, 3, -0.6);
  return {
    update(t, R) {
      const u = t - S[10]; pan.scale.setScalar(Math.max(0.001, easeOutBack(ramp(u, 0.1, 0.8)))); pan.rotation.y = Math.sin(t * 0.6) * 0.08;
      pan.userData.maj({ v: Math.round(ramp(u, 0.8, 3.2) * 100) / 10, l: Math.floor(u * 3.2) }); R.force = 0.7 + 0.4 * pulse(u, 3.2, 3.3, 3.5, 4.0);
    },
  };
}

// ───────────────────────────── 10 : Neko-sensei salue devant la ville ─────────────────────────────
export async function fin({ THREE, kit, S, X }) {
  const { groupe, sprite, add, neon, etincelles } = kit, g = groupe(X.fin, 0, 0);
  const neko = construireNeko({ THREE, kit }, g, { echelle: 2.3 }); neko.groupe.position.set(6.4, 0, 1); neko.groupe.rotation.y = -0.35;
  add(new THREE.TorusGeometry(2.4, 0.06, 8, 64), neon(C.rose, 1.8), 6.4, 0.06, 1, g, false).rotation.x = Math.PI / 2;
  const ims = []; for (const [n, x, y] of [["cat", 2.4, 3.9], ["bento", 4.2, 2.2], ["takoyaki", 9.4, 3.9], ["tempura", 10.6, 2.2]]) { const m = pixel(THREE, await charger(n), 1.9, g); m.position.set(x, y, 0.2); ims.push(m); }
  const sp = etincelles(90, C.cyan, { seed: 2, vie: 1.2, vitesse: 2.4, gravite: 2, cadence: 40, taille: 0.12, parent: g });
  return {
    update(t, R) {
      const u = t - S[11]; const a = easeOutBack(ramp(u, 0, 0.7)); neko.groupe.scale.setScalar(Math.max(0.001, a)); neko.pose(t, { salut: ramp(u, 0.3, 0.9), regard: 0.3 });
      ims.forEach((m, i) => { m.visible = u > 0.6 + i * 0.2; m.position.y += (Math.sin(t * 2 + i) * 0.003); });
      sp.userData.maj(t, new THREE.Vector3(6.4, 0.5, 1.2), 0.55 * ramp(u, 0.2, 1.0)); R.force = 0.8;
    },
  };
}
