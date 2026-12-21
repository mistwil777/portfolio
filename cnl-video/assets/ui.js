// Aides de dessin pour les écrans (canvas) de la vidéo CNL Sourcing. Données fictives uniquement.
import { COUL } from "./kit.js";
export const SANS = (px, w = 500) => `${w} ${Math.round(px)}px 'Work Sans'`;
export const DISP = (px) => `800 ${Math.round(px)}px 'Big Shoulders Display'`;
export const C2 = { vertEau: "#5FE0C0", violet: "#9B6BFF", orange: "#FFB03A", rouge: "#E2483A", fond: "#0E1218", fond2: "#171E28", fond3: "#202937", encre: "#E6E8EB", gris: "#9AA1A9" };

export function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function coupe(g, txt, maxW) {
  const mots = txt.split(" "), L = []; let cur = "";
  for (const m of mots) { const t = cur ? cur + " " + m : m; if (g.measureText(t).width > maxW && cur) { L.push(cur); cur = m; } else cur = t; }
  if (cur) L.push(cur); return L;
}
// écrit un texte découpé en lignes ; n = nombre de caractères visibles (effet de frappe)
export function ecrit(g, txt, x, y, maxW, lh, n = 1e9) {
  const L = coupe(g, txt, maxW); let reste = n;
  for (let i = 0; i < L.length; i++) { if (reste <= 0) break; g.fillText(L[i].slice(0, reste), x, y + i * lh); reste -= L[i].length + 1; }
  return L.length;
}
export function pastille(g, x, y, w, h, fond, txtc, txt, px) {
  g.fillStyle = fond; rr(g, x, y, w, h, h / 2); g.fill(); g.fillStyle = txtc; g.font = SANS(px, 600); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x + w / 2, y + h / 2 + 1); g.textAlign = "left"; g.textBaseline = "alphabetic";
}
// écran plein (non additif) avec fond sombre et cadre néon ; dessiner(g, W, H, état)
export function fenetre(kit, w, h, dessiner, { parent, accent = COUL.acier, px = 200 } = {}) {
  const e = kit.ecran(w, h, (g, W, H, et) => {
    g.fillStyle = C2.fond; rr(g, 0, 0, W, H, W * 0.012); g.fill();
    g.strokeStyle = accent; g.lineWidth = Math.max(4, W / 200); rr(g, 3, 3, W - 6, H - 6, W * 0.012); g.stroke();
    dessiner(g, W, H, et);
  }, { holo: false, px, parent });
  e.material.transparent = true; return e;
}
