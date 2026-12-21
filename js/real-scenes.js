// Schémas animés des projets : ce que fait chaque projet, dessiné comme un flux (nœuds, chemins, impulsions),
// dans le langage du noyau (traits fins, points de lumière). Chaque schéma tient dans une boîte de 6,4 × 3,6 unités,
// centrée sur l'origine. Les étiquettes sont du HTML projeté sur des ancres 3D : elles restent nettes.
import { THREE, COL } from './fx.js?v=18';

const K = { acc: COL.acc, hot: COL.hot, ink: COL.ink, dim: 0x4a5462, coral: 0xff7a59, amber: 0xffd04d, blue: 0x63b3ff, green: 0x45dfa8, violet: 0xb9a6ff };
export const BOX = { w: 6.4, h: 3.6 };
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const fract = x => x - Math.floor(x);
const basic = (c, op = 1, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: op < 1, opacity: op });
const SPH = new THREE.SphereGeometry(1, 20, 14);
const dot = (r, c, k = 2) => { const m = new THREE.Mesh(SPH, basic(c, 1, k)); m.scale.setScalar(r); return m; };
export const ring = (r, c, op = .75, t = .006) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 120), basic(c, op));
export function node(r, c, k = 2) { const g = new THREE.Group(); g.add(dot(r * .42, c, k), ring(r, c, .8)); g.core = g.children[0]; return g; }
function tube(pts, c = K.dim, op = .7, r = .0065) {
  const curve = pts instanceof THREE.Curve ? pts : new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 24 || 64), r, 5), basic(c, op)); m.curve = curve; return m;
}
const arc = (a, b, bend = .3) => { const m = a.clone().lerp(b, .5); m.y += bend; return new THREE.QuadraticBezierCurve3(a, m, b); };
export function rrect(w, h, r, c, op = .6, dash = 0) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.BufferGeometry().setFromPoints(s.getPoints(16));
  const l = new THREE.LineLoop(g, dash ? new THREE.LineDashedMaterial({ color: c, transparent: true, opacity: op, dashSize: dash, gapSize: dash * .8 }) : new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: op }));
  if (dash) l.computeLineDistances(); return l;
}
// impulsions lumineuses le long d'une courbe
function pulses(curve, n, sp, colors, r = .03, k = 2.4) {
  const g = new THREE.Group(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) g.add(dot(r, colors[i % colors.length], k));
  g.tick = t => g.children.forEach((d, i) => { const u = fract(t * sp + i / n); curve.getPointAt(u, v); d.position.copy(v); d.scale.setScalar(r * Math.min(1, u * 8, (1 - u) * 8)); });
  return g;
}
const L = (t, x, y, k = '') => ({ t, p: V(x, y, 0), k });

// ---------------------------------------------------------------- les sept schémas
const box = (s, c, op = .7) => new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s, s, s)), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: op }));
function doc(w, h, c = K.ink) { const g = new THREE.Group(); g.add(rrect(w, h, .06, c, .6)); for (let i = 0; i < 4; i++) { const y = h / 2 - .14 - i * (h - .24) / 3.4; g.add(tube([V(-w / 2 + .1, y), V(w / 2 - .1 - (i % 2) * .12, y)], c, .45, .005)); } return g; }
function live(N, x0, w, y0, f, c = K.blue) { // une courbe qui défile
  const tp = new Float32Array(N * 3), tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
  const l = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6), transparent: true }));
  l.tick = t => { for (let i = 0; i < N; i++) { const x = i / (N - 1); tp.set([x0 + x * w, y0 + f(x, t), 0], i * 3); } tg.attributes.position.needsUpdate = true; };
  return l;
}
const dashed = (a, b, c = K.ink, op = .45) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineDashedMaterial({ color: c, dashSize: .06, gapSize: .05, transparent: true, opacity: op })); l.computeLineDistances(); return l; };
const SCENES = {
  // CDC → adaptateurs proposés → données brutes → paires → fine-tuning → évaluation → paquet conteneurisé, et la boucle de ré-entraînement
  mlops() {
    const g = new THREE.Group(), tk = [], Y = .2, X = [-2.8, -1.86, -.93, 0, .93, 1.86, 2.8];
    const path = new THREE.CatmullRomCurve3(X.map(x => V(x, Y))); g.add(tube(path, K.dim, .7));
    const pu = pulses(path, 5, .07, [K.hot, K.acc], .03); g.add(pu); tk.push(pu.tick);
    const cdc = doc(.46, .6); cdc.position.set(X[0], Y, 0); g.add(cdc);
    const ad = [K.violet, K.blue, K.green].map((c, i) => { const m = node(.09, c, 1.8); m.position.set(X[1], Y + .28 - i * .28, 0); g.add(m); return m; });
    tk.push(t => ad.forEach((m, i) => { const on = Math.floor(t * 1.2) % 3 === i; m.core.scale.setScalar(.038 * (on ? 1.6 : 1)); }));
    const n = 70, pos = new Float32Array(n * 3), sd = Float32Array.from({ length: n }, (_, i) => ((i * 7919) % 997) / 997), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: new THREE.Color(K.ink).multiplyScalar(1.2), size: 2.2, sizeAttenuation: false, transparent: true })));
    tk.push(t => { for (let i = 0; i < n; i++) { const a = sd[i] * 40 + t * (.2 + sd[i] * .3), r = .12 + sd[i] * .26; pos.set([X[2] + Math.cos(a) * r, Y + Math.sin(a * 1.3) * r, 0], i * 3); } pg.attributes.position.needsUpdate = true; });
    for (let i = 0; i < 3; i++) { const y = Y + .26 - i * .26; const a = dot(.032, K.violet, 2), b = dot(.032, K.green, 2); a.position.set(X[3] - .16, y, 0); b.position.set(X[3] + .16, y, 0); g.add(a, b, tube([a.position, b.position], K.ink, .5, .004)); }
    const ft = new THREE.Group(); [.15, .22, .29].forEach((r, i) => ft.add(ring(r, K.acc, .8 - i * .2))); ft.add(dot(.06, K.acc, 2)); ft.position.set(X[4], Y, 0); g.add(ft);
    tk.push(t => ft.children.forEach((m, i) => { m.rotation.x = t * (.5 + i * .2); m.rotation.y = t * (.3 + i * .15); }));
    const ev = rrect(.62, .5, .05, K.blue, .5); ev.position.set(X[5], Y, 0); g.add(ev);
    g.add(dashed(V(X[5] - .25, Y - .05), V(X[5] + .25, Y - .05), K.ink, .5));
    const cv = live(40, X[5] - .25, .5, Y - .12, (x, t) => x * .26 + Math.sin(x * 9 + t * 1.6) * .03); g.add(cv); tk.push(cv.tick);
    const pk = new THREE.Group(); pk.add(box(.46, K.green, .8), dot(.06, K.hot, 2)); [[-.1, .1], [.1, .08], [0, -.11]].forEach(([x, y]) => { const d = dot(.026, K.acc, 2); d.position.set(x, y, .05); pk.add(d); }); pk.position.set(X[6], Y, 0); g.add(pk);
    tk.push(t => { pk.rotation.y = t * .5; pk.rotation.x = .35; });
    const back = new THREE.CatmullRomCurve3([V(X[6], Y - .36), V(2.3, -1.05), V(.9, -1.28), V(-.4, -1.05), V(X[2], Y - .36)]);
    const bt = tube(back, K.green, .35); g.add(bt); const pb = pulses(back, 3, .09, [K.green], .026); g.add(pb); tk.push(pb.tick);
    return { g, tk, labels: [L('Cahier des charges', X[0], Y + .64), L('Adaptateurs proposés', X[1], Y - .6), L('Données brutes', X[2], Y + .64), L("Paires d'entraînement", X[3], Y - .6), L('Fine-tuning LoRA', X[4], Y + .64), L('Évaluation', X[5], Y - .6), L('Paquet conteneurisé', X[6], Y + .64), L('Retours de production → ré-entraînement', .9, -1.55, 's')] };
  },
  // Services → harnais CAPTAIN (routage par confidentialité, artefacts) → modèles locaux ou cloud anonymisé ; TRACE mesure tout
  captain() {
    const g = new THREE.Group(), tk = [], cols = [K.coral, K.amber, K.blue];
    const sv = [.95, .3, -.35].map((y, i) => { const m = node(.12, K.ink, 1.3); m.position.set(-2.8, y, 0); g.add(m); return m; });
    const hx = -1.05, hy = .3, hw = 1.25, hh = 1.55;
    const hf = rrect(hw, hh, .1, K.acc, .55); hf.position.set(hx, hy, 0); g.add(hf);
    const rt = node(.2, K.acc); rt.position.set(hx, hy + .3, 0); g.add(rt); const rr = ring(.28, K.acc, .3); rr.position.copy(rt.position); g.add(rr); tk.push(t => { rr.rotation.x = t * .9; rr.rotation.y = t * .6; });
    const art = []; for (let i = 0; i < 12; i++) { const q = rrect(.11, .11, .02, K.ink, .45); q.position.set(hx - .3 + (i % 6) * .12, hy - .38 - Math.floor(i / 6) * .14, 0); g.add(q); art.push(q); }
    tk.push(t => art.forEach((q, i) => { q.material.opacity = i === Math.floor(t * 2.3) % 12 ? 1 : .35; }));
    const lf = rrect(1.05, 1.95, .1, K.green, .5, .06); lf.position.set(1.05, .3, 0); g.add(lf);
    const ms = [.95, .3, -.35].map((y, i) => { const m = node(.13, K.green, 1.6); m.position.set(1.05, y, 0); g.add(m); return m; });
    const cl = node(.15, K.dim, 1.1); cl.position.set(2.75, .3, 0); g.add(cl);
    sv.forEach((s, i) => { const c = tube(arc(s.position, V(hx - hw / 2, rt.position.y), 0), K.dim, .6); g.add(c); const p = pulses(c.curve, 2, .3, [cols[i]]); g.add(p); tk.push(t => p.tick(t + i * .4)); });
    ms.forEach((m, i) => { const c = tube(arc(rt.position, m.position, 0), K.dim, .55); g.add(c); const p = pulses(c.curve, 2, .3, [cols[i], cols[(i + 1) % 2]]); g.add(p); tk.push(t => p.tick(t + i * .7)); });
    const cc = tube(arc(rt.position, cl.position, .55), K.dim, .5); g.add(cc); const pc = pulses(cc.curve, 1, .22, [K.blue]); g.add(pc); tk.push(pc.tick);
    const tr = rrect(5.2, .62, .08, K.violet, .55); tr.position.set(.05, -1.3, 0); g.add(tr);
    [V(hx, hy - hh / 2), V(1.05, -.7)].forEach(a => g.add(dashed(a, V(a.x, -.99), K.violet, .5)));
    const q = live(60, -1.6, 1.9, -1.38, (x, t) => { const u = x * 9 + t * 1.4; return Math.sin(u) * .07 + Math.sin(u * 2.3) * .03 - Math.max(0, Math.sin(u * .31 - 1)) ** 8 * .14; }, K.violet); g.add(q); tk.push(q.tick);
    const bars = [0, 1, 2, 3, 4].map(i => { const b = new THREE.Mesh(new THREE.PlaneGeometry(.12, 1), basic(K.violet, .85, 1.4)); b.position.set(.5 + i * .24, -1.5, 0); g.add(b); return b; });
    tk.push(t => bars.forEach((b, i) => { const h = .12 + .22 * (.5 + .5 * Math.sin(t * .8 + i * 1.3)) + i * .02; b.scale.y = h; b.position.y = -1.52 + h / 2; }));
    return { g, tk, labels: [L('<i style="color:#ff7a59">●</i> confidentiel <i style="color:#ffd04d">●</i> interne <i style="color:#63b3ff">●</i> public', -3.05, 1.66, 's l'), L('Services', -2.8, 1.33), L('Harnais CAPTAIN', hx, 1.33), L('Artefacts', hx, hy - .86, 's'), L('Modèles locaux', 1.05, 1.5), L('Cloud', 2.75, .78), L('données anonymisées', 2.75, -.16, 's'), L('TRACE', -2.3, -1.3, 'm'), L("qualité · retours · ROI", 2.05, -1.3, "s l")] };
  },
  // Cahier des charges → découpage en blocs → agents existants, ou fabriqués puis testés → mémoire collective
  atlas() {
    const g = new THREE.Group(), tk = [];
    const cdc = doc(.5, .66); cdc.position.set(-2.8, .25, 0); g.add(cdc);
    const ro = node(.17, K.acc); ro.position.set(-1.75, .25, 0); g.add(ro); g.add(tube([V(-2.5, .25), V(-1.93, .25)], K.dim, .6));
    const C = V(1.25, .3, 0), RX = 1.55, RY = 1.0, n = 7;
    const mem = new THREE.Group(); mem.add(dot(.1, K.hot, 2.2), ring(.22, K.acc, .6), ring(.3, K.acc, .3)); mem.position.copy(C); g.add(mem);
    tk.push(t => { mem.children[1].rotation.x = t * .7; mem.children[2].rotation.y = t * .5; });
    const ag = [...Array(n)].map((_, i) => { const a = Math.PI * .5 + i / n * Math.PI * 2, m = node(.12, [K.violet, K.blue, K.green, K.amber][i % 4], 1.6); m.position.set(C.x + Math.cos(a) * RX, C.y + Math.sin(a) * RY, 0); g.add(m); g.add(tube([m.position, C], K.dim, .3, .004)); return m; });
    const NEW = 3, slot = ag[NEW]; const ghost = ring(.12, K.ink, .5, .004); ghost.position.copy(slot.position); g.add(ghost);
    const fg = rrect(.9, .42, .1, K.amber, .7); fg.position.set(-.45, -1.2, 0); g.add(fg);
    const toForge = new THREE.CatmullRomCurve3([ro.position, V(-1.2, -.6), V(-.45, -1.0)]), fromForge = new THREE.CatmullRomCurve3([V(0, -1.2), V(.4, -1.1), slot.position]);
    g.add(tube(toForge, K.dim, .4), tube(fromForge, K.dim, .4));
    const routes = ag.map(m => new THREE.QuadraticBezierCurve3(ro.position, V(-.4, ro.position.y + (m.position.y - ro.position.y) * .5 + .3, 0), m.position));
    const blocks = [...Array(6)].map((_, i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(.11, .11), basic(i % 2 ? K.amber : K.violet, 1, 1.6)); g.add(b); return b; });
    const v = new THREE.Vector3(), P = 7;
    tk.push(t => {
      const c = fract(t / P) * P;
      blocks.forEach((b, i) => {
        const tgt = [0, 1, NEW, 5, 2, 6][i], u = (c - i * .55) / 1.6; b.visible = u > 0 && u < 1;
        if (!b.visible) return;
        if (tgt === NEW) { if (u < .5) toForge.getPointAt(u * 2, v); else fromForge.getPointAt((u - .5) * 2, v); } else routes[tgt].getPoint(u, v);
        b.position.copy(v); b.rotation.z = u * 3;
      });
      const born = (c - 2 * .55) / 1.6 >= 1, grow = Math.min(1, Math.max(0, ((c - 2 * .55) / 1.6 - 1) / .25));
      slot.visible = born; slot.scale.setScalar(Math.max(.01, grow)); ghost.material.opacity = born ? 0 : .5;
      fg.material.opacity = (c > 1.1 + .55 && c < 1.1 + 1.4) ? 1 : .55;
      ag.forEach((m, k) => { if (k !== NEW) m.core.scale.setScalar(.05 * (1 + .6 * blocks.some(b => b.visible && b.position.distanceTo(m.position) < .2))); });
    });
    return { g, tk, labels: [L('Cahier des charges', -2.8, -.33), L('Découpage', -1.75, -.2), L('<i style="color:#b9a6ff">■</i> IA <i style="color:#ffd04d">■</i> code', -1.75, 1.0, 's'), L('Agents existants', C.x, C.y + RY + .38), L('Mémoire collective', C.x, C.y - .5), L('Fabrication + tests', -.45, -1.62), L('Nouvel agent', slot.position.x + .62, slot.position.y - .1, 's l')] };
  },
  // Dépôt → analyse → migration → compilation → tests migrés et validés → base de code cible
  migrator() {
    const g = new THREE.Group(), tk = [], cols = 3, rows = 5, N = cols * rows, sq = .2, gap = .08;
    const cell = (i, x0) => V(x0 + (i % cols) * (sq + gap), .5 - Math.floor(i / cols) * (sq + gap), 0);
    const SX = [-1.25, -.42, .42, 1.25];
    const st = SX.map((x, i) => { const m = node(.15, [K.acc, K.violet, K.amber, K.green][i]); m.position.set(x, 0, 0); g.add(m); return m; });
    const L0 = [], R0 = [], fly = [];
    for (let i = 0; i < N; i++) {
      const a = rrect(sq, sq, .03, K.ink, .55); a.position.copy(cell(i, -2.95)); g.add(a); L0.push(a);
      const b = rrect(sq, sq, .03, K.blue, .0); b.position.copy(cell(i, 2.39)); g.add(b); R0.push(b);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(sq * .7, sq * .7), basic(K.ink, 1, 1.2)); f.visible = false; g.add(f); fly.push(f);
    }
    const path = new THREE.CatmullRomCurve3([V(-2.1, 0), ...st.map(s => s.position), V(2.1, 0)]); g.add(tube(path, K.dim, .7));
    const T = .55, CY = N * T + 2.5, cA = new THREE.Color(K.ink).multiplyScalar(1.2), cB = new THREE.Color(K.blue).multiplyScalar(1.6), cG = new THREE.Color(K.green).multiplyScalar(1.8), v = new THREE.Vector3();
    tk.push(t => {
      const c = fract(t / CY) * CY;
      for (let i = 0; i < N; i++) {
        const u = (c - i * T) / 1.6, f = fly[i];
        L0[i].material.opacity = u < 0 ? .55 : .12; R0[i].material.opacity = u > 1 ? .85 : .08;
        f.visible = u > 0 && u < 1;
        if (f.visible) {
          const s = u < .12 ? 0 : u > .88 ? 1 : (u - .12) / .76;
          if (u < .12) v.lerpVectors(cell(i, -2.95), V(-2.1, 0), u / .12); else if (u > .88) v.lerpVectors(V(2.1, 0), cell(i, 2.39), (u - .88) / .12); else path.getPointAt(s, v);
          f.position.copy(v); f.material.color.copy(s < .45 ? cA : s < .8 ? cB : cG);
        }
      }
      st.forEach(m => m.core.scale.setScalar(.063 * (1 + .5 * fly.some(f => f.visible && Math.abs(f.position.x - m.position.x) < .12))));
    });
    return { g, tk, labels: [L('Java · C · Spring', -2.67, 1.0), L('Python · Django · Java 21', 2.67, 1.0), L('Analyse', SX[0], -.42), L('Migration', SX[1], .42), L('Compilation', SX[2], -.42), L('Tests validés', SX[3], .42), L('Quatre profils de migration', 0, -1.25, 's')] };
  },
  // Sources → tri par LLM, validé par un humain → veille personnelle par niveaux / veille d'équipe → dans l'IDE, via MCP
  argos() {
    const g = new THREE.Group(), tk = [];
    const src = [.85, .2, -.45].map((y, i) => { const m = node(.11, [K.coral, K.amber, K.blue][i], 1.5); m.position.set(-2.85, y, 0); g.add(m); return m; });
    const cl = node(.18, K.acc); cl.position.set(-1.65, .2, 0); g.add(cl);
    src.forEach((s, i) => { const c = tube(arc(s.position, cl.position, 0), K.dim, .55); g.add(c); const p = pulses(c.curve, 2, .3, [[K.coral, K.amber, K.blue][i]], .026); g.add(p); tk.push(t => p.tick(t + i * .5)); });
    const lv = [0, 1, 2].map(i => { const m = node(.1, K.violet, 1.5); m.position.set(-.35 + i * .48, .55 + i * .3, 0); g.add(m); return m; });
    g.add(tube(new THREE.CatmullRomCurve3([cl.position, V(-.75, .45), ...lv.map(m => m.position)]), K.dim, .55));
    const tm = node(.14, K.green, 1.6); tm.position.set(.1, -.75, 0); g.add(tm);
    const sat = [0, 1, 2].map(i => { const d = dot(.035, K.green, 1.8); g.add(d); return d; });
    tk.push(t => sat.forEach((d, i) => { const a = t * .7 + i * 2.09; d.position.set(tm.position.x + Math.cos(a) * .34, tm.position.y + Math.sin(a) * .22, 0); }));
    g.add(tube(arc(cl.position, tm.position, 0), K.dim, .55));
    tk.push(t => lv.forEach((m, i) => { const on = i <= Math.floor(t * .5) % 3; m.core.scale.setScalar(.042 * (on ? 1.5 : 1)); m.children[1].material.opacity = on ? .95 : .3; }));
    const ide = new THREE.Group(); ide.add(rrect(1.35, 1.25, .08, K.ink, .6)); ide.add(tube([V(-.67, .44), V(.67, .44)], K.ink, .35, .004));
    [.22, .06, -.1, -.26].forEach((y, i) => ide.add(tube([V(-.52 + (i % 2) * .12, y), V(.4 - i * .08, y)], [K.acc, K.ink, K.violet, K.ink][i], .55, .005)));
    ide.position.set(2.45, .05, 0); g.add(ide);
    const m1 = new THREE.CatmullRomCurve3([lv[2].position, V(1.35, .8), V(1.78, .2)]), m2 = new THREE.CatmullRomCurve3([tm.position, V(1.2, -.5), V(1.78, -.1)]);
    [m1, m2].forEach((c, i) => { g.add(tube(c, K.dim, .55)); const p = pulses(c, 2, .25, [K.hot], .028); g.add(p); tk.push(t => p.tick(t + i * 1.1)); });
    return { g, tk, labels: [L('Sources', -2.85, 1.3), L('Tri par LLM,<br>validé par un humain', -1.65, -.38), L('Veille personnelle,<br>selon le niveau', .15, 1.5), L("Veille d'équipe", .1, -1.24), L('MCP', 1.45, .25, 's'), L("Dans l'IDE", 2.45, -.88)] };
  },
  // Les cours de l'élève → notions et prérequis → défi du jour → indices, réponse en dernier → révision espacée
  declic() {
    const g = new THREE.Group(), tk = [];
    const cd = doc(.8, 1.05); cd.position.set(-2.7, .15, 0); g.add(cd);
    const NP = [[-1.55, .75], [-1.05, .2], [-1.65, -.25], [-.6, .7], [-.95, -.55]], st = [1, 0, 0, 1, 2];
    const nt = NP.map(([x, y]) => { const m = node(.1, K.green, 1.6); m.position.set(x, y, 0); g.add(m); return m; });
    [[0, 1], [2, 1], [1, 3], [1, 4], [0, 3]].forEach(([a, b]) => g.add(tube([nt[a].position, nt[b].position], K.dim, .5, .004)));
    const cWeak = new THREE.Color(K.coral).multiplyScalar(1.6), cMid = new THREE.Color(K.amber).multiplyScalar(1.6), cOk = new THREE.Color(K.green).multiplyScalar(1.6);
    tk.push(t => nt.forEach((m, i) => { const s = (st[i] + Math.floor(t * .25 + i * .3)) % 3; m.core.material.color.copy([cWeak, cMid, cOk][s]); m.children[1].material.color.copy([cWeak, cMid, cOk][s]); }));
    g.add(tube([V(-2.28, .15), V(-1.65, .15)], K.dim, .55));
    const day = new THREE.Group(); day.position.set(.3, .1, 0); g.add(day);
    const ticks = [...Array(7)].map((_, i) => { const a = Math.PI * (.5 - i / 7 * 2), m = dot(.03, K.dim, 1.2); m.position.set(Math.cos(a) * .36, Math.sin(a) * .36, 0); day.add(m); return m; });
    day.add(node(.17, K.acc));
    const steps = [[1.15, .6, K.amber], [1.9, .1, K.amber], [2.65, -.4, K.green]].map(([x, y, c]) => { const m = node(.13, c, 1.6); m.position.set(x, y, 0); g.add(m); return m; });
    const path = new THREE.CatmullRomCurve3([V(-.6, .5), V(-.1, .2), V(.3, .1), V(.75, .35), ...steps.map(s => s.position)]); g.add(tube(path, K.dim, .7));
    const pu = pulses(path, 1, .14, [K.hot], .036); g.add(pu); tk.push(pu.tick);
    const back = new THREE.CatmullRomCurve3([V(2.65, -.62), V(1.8, -1.25), V(.2, -1.38), V(-.95, -.8)]); g.add(tube(back, K.violet, .4));
    const pb = [0, 1, 2].map(() => { const d = dot(.03, K.violet, 2.2); g.add(d); return d; }), v = new THREE.Vector3();
    tk.push(t => {
      const u = fract(t * .14); path.getPointAt(u, v);
      steps.forEach(s => { const on = v.x > s.position.x - .05; s.core.scale.setScalar(.055 * (on ? 1.6 : 1)); s.children[1].material.opacity = on ? 1 : .35; });
      ticks.forEach((m, i) => { const on = i === Math.floor(t * .14) % 7; m.material.color.set(on ? K.hot : K.dim).multiplyScalar(on ? 2 : 1.2); m.scale.setScalar(on ? .045 : .03); });
      pb.forEach((d, i) => { const w = fract(t * .09 - i * (.12 + i * .1)); back.getPointAt(w, v); d.position.copy(v); d.visible = w < .98; });
    });
    return { g, tk, labels: [L('Ses cours', -2.7, -.62), L('Notions et prérequis', -1.15, 1.18), L('Défi du jour', .3, -.5), L('Un indice', 1.15, .98), L('Puis un autre', 1.9, .48), L('La réponse en dernier', 2.65, -.78), L('Révision espacée des notions fragiles', .6, -1.62, 's')] };
  },
  // Le cycle commercial France – Vietnam : site trilingue, chatbot métier, automatisations n8n
  cnl() {
    const g = new THREE.Group(), tk = [], rx = 2.35, ry = 1.05;
    const loop = new THREE.EllipseCurve(0, 0, rx, ry, 0, Math.PI * 2), pts = loop.getPoints(160).map(p => V(p.x, p.y, 0));
    const c3 = new THREE.CatmullRomCurve3(pts, true); g.add(tube(c3, K.dim, .7));
    const p = pulses(c3, 7, .06, [K.coral, K.amber, K.blue, K.green, K.violet, K.hot, K.acc], .032); g.add(p); tk.push(p.tick);
    const at = a => V(Math.cos(a) * rx, Math.sin(a) * ry, 0);
    const fr = node(.2, K.blue); fr.position.copy(at(Math.PI)); const vn = node(.2, K.coral); vn.position.copy(at(0)); g.add(fr, vn);
    const site = node(.14, K.amber); site.position.copy(at(Math.PI * .5)); g.add(site);
    const bot = node(.14, K.green); bot.position.copy(at(Math.PI * 1.5)); g.add(bot);
    const waves = [0, 1, 2].map(() => { const r = ring(.2, K.green, 0, .004); r.position.copy(bot.position); g.add(r); return r; });
    tk.push(t => waves.forEach((w, i) => { const u = fract(t * .6 + i / 3); w.scale.setScalar(1 + u * 1.8); w.material.opacity = (1 - u) * .7; }));
    const wf = [...Array(7)].map((_, i) => { const d = dot(.03, K.violet, 1.8); d.position.set(-.9 + i * .3, -.2, 0); g.add(d); return d; });
    tk.push(t => wf.forEach((d, i) => d.scale.setScalar(i === Math.floor(t * 1.5) % 7 ? .05 : .028)));
    return { g, tk, labels: [L('France', fr.position.x, -.42), L('Vietnam', vn.position.x, -.42), L('Site en trois langues', 0, ry + .36), L('Chatbot qui connaît le métier', 0, -ry - .42), L('Sept automatisations n8n', 0, .18)] };
  }
};

// Étiquettes courtes, utilisées quand le schéma est affiché petit
const SHORT = {
  'Cahier des charges': 'CDC', 'Adaptateurs proposés': 'Adaptateurs', 'Données brutes': 'Données', "Paires d'entraînement": 'Paires', 'Fine-tuning LoRA': 'LoRA', 'Évaluation': 'Éval.', 'Paquet conteneurisé': 'Paquet', 'Retours de production → ré-entraînement': 'Ré-entraînement',
  'Harnais CAPTAIN': 'CAPTAIN', 'Modèles locaux': 'SLM locaux', 'données anonymisées': 'anonymisé', 'qualité · retours · ROI': 'ROI',
  'Fabrication + tests': 'Forge + tests', 'Mémoire collective': 'Mémoire', 'Agents existants': 'Agents', 'Nouvel agent': 'Nouveau', 'Découpage': 'Découpe',
  'Python · Django · Java 21': 'Python · Java 21', 'Compilation': 'Compil.', 'Quatre profils de migration': '4 profils',
  'Tri par LLM,<br>validé par un humain': 'Tri LLM + humain', 'Veille personnelle,<br>selon le niveau': 'Veille perso.', "Veille d'équipe": 'Équipe', "Dans l'IDE": 'IDE',
  'Notions et prérequis': 'Notions', 'Un indice': 'Indice', 'Puis un autre': 'Indice', 'La réponse en dernier': 'Réponse', 'Révision espacée des notions fragiles': 'Révision espacée', 'Défi du jour': 'Défi',
  'Site en trois langues': 'Site trilingue', 'Chatbot qui connaît le métier': 'Chatbot métier', 'Sept automatisations n8n': '7 automatisations n8n'
};
// Fondu : chaque matériau garde son opacité de base ; à chaque image on la rétablit, les animations la modulent, puis on applique l'alpha du schéma.
export function makeScene(id) {
  const s = SCENES[id](); s.g.userData.id = id;
  s.labels.forEach(l => { if (SHORT[l.t]) l.sh = SHORT[l.t]; if (/^<i/.test(l.t)) l.sh = l.t.replace(/ (confidentiel|interne|public)/g, ''); });
  const mats = []; s.g.traverse(o => { if (o.material) { o.material.transparent = true; o.material.userData.op = o.material.opacity; mats.push(o.material); } });
  s.alpha = 1;
  let faded = false;
  s.tick = t => { if (faded) mats.forEach(m => { m.opacity = m.userData.op; }); s.tk.forEach(f => f(t)); faded = s.alpha < 1; if (faded) mats.forEach(m => { m.opacity *= s.alpha; }); };
  return s;
}

// Étiquettes HTML projetées sur les ancres des schémas, calées au pixel près
// Étiquettes HTML nettes, projetées depuis la 3D. Elles restent dans l'écran, s'écartent si elles se chevauchent,
// et se masquent quand le schéma est affiché trop petit pour les porter (le texte à côté prend le relais).
export function labeler(box, cam, minW = 300) {
  const items = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), dpr = devicePixelRatio || 1, rd = x => Math.round(x * dpr) / dpr;
  const hide = it => { if (it.el.style.opacity !== '0') it.el.style.opacity = 0; };
  return {
    items,
    add(scene, opacity = () => 1) {
      scene.labels.forEach(l => { const el = document.createElement('span'); el.className = 'sl ' + l.k; el.innerHTML = `<b>${l.t}</b>`; box.append(el); items.push({ s: scene, l, el, opacity, cur: l.t, left: /(^| )l( |$)/.test(l.k), small: !/(^| )[tk]( |$)/.test(l.k) }); });
    },
    update(w, h) {
      const placed = [], px = new Map();
      for (const it of items) {
        const vis = it.s.g.visible && it.s.g.parent?.visible !== false ? it.opacity(it) : 0;
        if (vis <= .02) { hide(it); continue; }
        let pw = px.get(it.s); // largeur du schéma à l'écran
        if (pw === undefined) { a.set(-BOX.w / 2, 0, 0).applyMatrix4(it.s.g.matrixWorld).project(cam); b.set(BOX.w / 2, 0, 0).applyMatrix4(it.s.g.matrixWorld).project(cam); pw = Math.abs(b.x - a.x) / 2 * w; px.set(it.s, pw); }
        if (it.small) {
          if (pw < minW) { hide(it); continue; }
          const want = it.l.sh && pw < 520 ? it.l.sh : it.l.t;
          if (want !== it.cur) { it.cur = want; it.el.firstChild.innerHTML = want; it.bw = 0; }
          const z = Math.round(Math.min(1, Math.max(.86, pw / 600)) * 50) / 50; // le texte rétrécit un peu avec le schéma, sans passer sous 12 px
          if (z !== it.z) { it.z = z; it.el.firstChild.style.zoom = z; it.bw = 0; }
        }
        v.copy(it.l.p).applyMatrix4(it.s.g.matrixWorld).project(cam);
        if (v.z > 1 || Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3) { hide(it); continue; }
        if (!it.bw) { const r = it.el.firstChild.getBoundingClientRect(); it.bw = r.width; it.bh = r.height; }
        let x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
        const bw = it.bw || 0, bh = it.bh || 16;
        let x0 = it.left ? x : x - bw / 2; const c0 = Math.min(Math.max(x0, 6), w - bw - 6); x += c0 - x0; x0 = c0;
        let best = 0;
        for (const dy of [0, bh + 2, -(bh + 2), 2 * (bh + 2), -2 * (bh + 2)]) {
          const y0 = y + dy - bh / 2;
          if (!placed.some(r => x0 < r[2] && x0 + bw > r[0] && y0 < r[3] && y0 + bh > r[1])) { best = dy; break; }
        }
        y += best; placed.push([x0 - 3, y - bh / 2 - 1, x0 + bw + 3, y + bh / 2 + 1]);
        it.el.style.opacity = vis.toFixed(3);
        it.el.style.transform = `translate(${rd(x)}px,${rd(y)}px)`;
      }
    }
  };
}
