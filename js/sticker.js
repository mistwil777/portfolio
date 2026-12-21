// Badges façon autocollant : contour blanc épais, liseré sombre, ombre douce, texte net.
// Dessinés en 2D sur un canevas haute résolution, puis plaqués en texture.
import { THREE } from './fx.js?v=18';

const F1 = "800 {s}px 'Big Shoulders Display'", F2 = "600 {s}px 'Work Sans'", F3 = "{s}px 'Libre Caslon Text'";
const font = (f, s) => f.replace('{s}', s);
export const fontsReady = () => Promise.all([font(F1, 40), font(F2, 20), font(F3, 16)].map(f => document.fonts.load(f))).then(() => document.fonts.ready);

// Pictogrammes vectoriels (trait), dans un carré de 24 unités
const ICONS = {
  loupe: c => { c.arc(10, 10, 6.5, 0, 7); c.moveTo(15, 15); c.lineTo(21, 21); },
  bulle: c => { c.moveTo(4, 5); c.lineTo(20, 5); c.quadraticCurveTo(21, 5, 21, 6); c.lineTo(21, 15); c.quadraticCurveTo(21, 16, 20, 16); c.lineTo(11, 16); c.lineTo(6, 20); c.lineTo(7, 16); c.lineTo(4, 16); c.quadraticCurveTo(3, 16, 3, 15); c.lineTo(3, 6); c.quadraticCurveTo(3, 5, 4, 5); },
  piece: c => { c.arc(12, 12, 8.5, 0, 7); c.moveTo(15.5, 8.5); c.bezierCurveTo(12, 6, 8, 8.5, 8.5, 12); c.bezierCurveTo(8, 15.5, 12, 18, 15.5, 15.5); c.moveTo(6.5, 11); c.lineTo(12.5, 11); c.moveTo(6.5, 13.5); c.lineTo(12.5, 13.5); },
  equipe: c => { c.arc(8, 8, 3.2, 0, 7); c.moveTo(19.2, 8); c.arc(16, 8, 3.2, 0, 7); c.moveTo(2.5, 20); c.quadraticCurveTo(8, 11, 13.5, 20); c.moveTo(10.5, 20); c.quadraticCurveTo(16, 11, 21.5, 20); },
  globe: c => { c.arc(12, 12, 8.5, 0, 7); c.moveTo(3.5, 12); c.lineTo(20.5, 12); c.moveTo(12, 3.5); c.bezierCurveTo(7, 8, 7, 16, 12, 20.5); c.moveTo(12, 3.5); c.bezierCurveTo(17, 8, 17, 16, 12, 20.5); },
  eclair: c => { c.moveTo(13.5, 2.5); c.lineTo(5, 13.5); c.lineTo(11.5, 13.5); c.lineTo(10, 21.5); c.lineTo(19, 10); c.lineTo(12.5, 10); c.closePath(); }
};

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

// Construit le canevas d'un badge. size = hauteur en pixels écran ; renvoie { canvas, w, h } en pixels écran.
export function drawSticker(o, size, dpr) {
  const k = dpr, pad = Math.round(size * .22), bw = Math.max(4, size * .07);
  const m = document.createElement('canvas').getContext('2d');
  let w, h = size, lines = null;
  if (o.kind === 'role') {
    m.font = font(F1, size * .5); const tw = m.measureText(o.t).width;
    m.font = font(F3, size * .2); const dw = m.measureText(o.d).width;
    w = Math.max(tw, dw) + size * .9;
  } else {
    const fs = size * .2; m.font = font(F2, fs);
    const words = o.t.split(' '); lines = ['']; // deux lignes au plus
    const max = size * 1.9;
    for (const wd of words) { const tst = (lines.at(-1) + ' ' + wd).trim(); if (m.measureText(tst).width > max && lines.at(-1) && lines.length < 2) lines.push(wd); else lines[lines.length - 1] = tst; }
    w = size * .95 + Math.max(...lines.map(l => m.measureText(l).width)) + size * .32;
  }
  const W = w + pad * 2, H = h + pad * 2;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k);
  const c = cv.getContext('2d'); c.scale(k, k);
  const r = o.kind === 'role' ? h / 2 : h * .32;
  // contour blanc
  rr(c, pad - bw / 2, pad - bw / 2, w + bw, h + bw, r + bw / 2); c.fillStyle = '#f6f4ef'; c.fill();
  // liseré sombre puis fond
  rr(c, pad + bw * .35, pad + bw * .35, w - bw * .7, h - bw * .7, Math.max(2, r - bw * .35)); c.fillStyle = '#121418'; c.fill();
  rr(c, pad + bw * .6, pad + bw * .6, w - bw * 1.2, h - bw * 1.2, Math.max(2, r - bw * .6)); c.fillStyle = o.fill; c.fill();
  // reflet en haut
  const g = c.createLinearGradient(0, pad, 0, pad + h * .55); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  rr(c, pad + bw * .6, pad + bw * .6, w - bw * 1.2, h * .5, Math.max(2, r - bw * .6)); c.fillStyle = g; c.fill();
  c.fillStyle = o.ink; c.strokeStyle = o.ink; c.textBaseline = 'alphabetic';
  if (o.kind === 'role') {
    c.font = font(F3, size * .2); c.globalAlpha = .8; c.fillText(o.d, pad + size * .45, pad + h * .36); c.globalAlpha = 1;
    c.font = font(F1, size * .5); c.fillText(o.t, pad + size * .45, pad + h * .8);
  } else {
    const s = size * .5 / 24; c.save(); c.translate(pad + size * .28, pad + (h - 24 * s) / 2); c.scale(s, s);
    c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); ICONS[o.ic](c);
    if (o.ic === 'eclair') c.fill(); else c.stroke(); c.restore();
    const fs = size * .2; c.font = font(F2, fs); const lh = fs * 1.18;
    const y0 = pad + h / 2 - (lines.length * lh) / 2 + fs * .85;
    lines.forEach((l, i) => c.fillText(l, pad + size * .95, y0 + i * lh));
  }
  return { canvas: cv, w: W, h: H };
}

// Badge 3D : plan texturé, net (anisotropie, mipmaps), légèrement transparent sur les bords.
export function stickerMesh(o, size, dpr, pxPerUnit, ren) {
  const d = drawSticker(o, size, dpr);
  const tex = new THREE.CanvasTexture(d.canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = ren.capabilities.getMaxAnisotropy();
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaToCoverage: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(d.w / pxPerUnit, d.h / pxPerUnit), mat);
  mesh.userData.size = { w: (d.w - size * .44) / pxPerUnit, h: (d.h - size * .44) / pxPerUnit };
  return mesh;
}
