// Scène 7 : la mémoire partagée — un graphe de connaissances qui se densifie ; une requête sémantique
// le parcourt ; un compteur montre qu'ATLAS s'améliore à chaque projet.
import { COUL, ramp, lerp, clamp, pulse, prng } from "../kit.js";

export default function graphe({ THREE, scene, kit, S, X }) {
  const { add, groupe, sprite, ecran, cadreHolo, halo } = kit;
  const t7 = S[6]; // 65.96
  const C0 = new THREE.Vector3(X.graphe, 6, -2);
  const g = groupe(C0.x, C0.y, C0.z);
  const r = prng(88), N = 340, noeuds = [];
  for (let i = 0; i < N; i++) {
    // nuage en grappes (thèmes) pour un graphe crédible
    const grappe = i % 7, a = grappe * 0.9 + 0.4, c = new THREE.Vector3(Math.cos(a) * 3.2, Math.sin(a * 1.7) * 1.8, Math.sin(a) * 3.2);
    const p = c.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(3.2));
    noeuds.push({ p, apparait: r(), grappe, taille: 0.06 + r() * 0.09 + (i < 7 ? 0.18 : 0) });
  }
  const aretes = [];
  for (let i = 0; i < N; i++) {
    const proches = noeuds.map((n, j) => [n.p.distanceToSquared(noeuds[i].p), j]).filter(([d, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [, j] of proches) if (j > i) aretes.push([i, j]);
  }
  // points
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), tai = new Float32Array(N);
  noeuds.forEach((n, i) => pos.set([n.p.x, n.p.y, n.p.z], i * 3));
  const gp = new THREE.BufferGeometry(); gp.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gp.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(gp, new THREE.PointsMaterial({ size: 0.45, vertexColors: true, map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  pts.frustumCulled = false; g.add(pts);
  // arêtes
  const lpos = new Float32Array(aretes.length * 6), lcol = new Float32Array(aretes.length * 6);
  aretes.forEach(([a, b], k) => lpos.set([...noeuds[a].p.toArray(), ...noeuds[b].p.toArray()], k * 6));
  const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.BufferAttribute(lpos, 3)); gl.setAttribute("color", new THREE.BufferAttribute(lcol, 3));
  const lignes = new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  lignes.frustumCulled = false; g.add(lignes);
  // chemin de la requête sémantique : suite d'arêtes voisines
  const chemin = [0]; { const vu = new Set([0]); for (let s = 0; s < 14; s++) { const cur = chemin[chemin.length - 1]; const nx = aretes.filter(([a, b]) => a === cur || b === cur).map(([a, b]) => (a === cur ? b : a)).find((j) => !vu.has(j)); if (nx === undefined) break; vu.add(nx); chemin.push(nx); } }
  const requete = sprite(COUL.ia, 1.2, 0, g);
  // souvenirs qui s'ancrent : agents et scores
  const souvenirs = [["agent · lecteur-pdf", COUL.ia], ["note 4,6/5", COUL.vert], ["outil · export", COUL.code], ["diagnostic résolu", COUL.qualite]].map(([txt, c], i) => {
    const e = ecran(2.2, 0.42, (k, w, h) => { cadreHolo(k, w, h, c); k.fillStyle = c; k.font = `600 ${Math.round(h * 0.48)}px 'Work Sans'`; k.textBaseline = "middle"; k.fillText(txt, h * 0.35, h / 2); }, { parent: g, px: 220 });
    e.userData.maj({}); e.userData.cible = noeuds[i * 2 + 1].p.clone(); return e;
  });
  const compteur = ecran(3.4, 1.0, (k, w, h, e) => {
    cadreHolo(k, w, h, COUL.acier); k.fillStyle = COUL.acier; k.font = `600 ${Math.round(h * 0.2)}px 'Work Sans'`; k.fillText("MÉMOIRE PARTAGÉE", w * 0.06, h * 0.3);
    k.fillStyle = COUL.encre; k.font = `800 ${Math.round(h * 0.5)}px 'Big Shoulders Display'`; k.fillText(`${e.n} expériences`, w * 0.06, h * 0.82);
  }, { parent: g, px: 220 });
  compteur.position.set(-3.6, -2.3, 2.6);
  const ca = new THREE.Color(COUL.memoire), ci = new THREE.Color(COUL.ia), cw = new THREE.Color("#ffffff"), cc = [COUL.ia, COUL.code, COUL.qualite, COUL.memoire, COUL.vert, COUL.memoire, COUL.ia].map((c) => new THREE.Color(c));

  return {
    update(t, R) {
      const actif = t > t7 - 3 && t < t7 + 11;
      g.visible = actif; if (!actif) return;
      const L = (a) => t7 + a;
      g.rotation.y = (t - t7) * 0.05;
      const croissance = ramp(t, L(-1.5), L(6.5)); // le graphe se densifie
      const q = ramp(t, L(3.0), L(5.2)), iq = q * (chemin.length - 1), surQ = new Set(chemin.slice(0, Math.floor(iq) + 1));
      const brille = pulse(t, L(5.4), L(5.6), L(5.9), L(7.0));
      noeuds.forEach((n, i) => {
        const on = ramp(croissance, n.apparait * 0.8, n.apparait * 0.8 + 0.15);
        const c = surQ.has(i) ? cw : cc[n.grappe].clone().lerp(ca, 0.45);
        const f = on * (1.4 + 2.5 * brille + (surQ.has(i) ? 2 : 0));
        col.set([c.r * f, c.g * f, c.b * f], i * 3);
      });
      aretes.forEach(([a, b], k) => {
        const on = ramp(croissance, Math.max(noeuds[a].apparait, noeuds[b].apparait) * 0.8 + 0.1, Math.max(noeuds[a].apparait, noeuds[b].apparait) * 0.8 + 0.25);
        const ia = chemin.indexOf(a), ib = chemin.indexOf(b), sur = ia >= 0 && ib >= 0 && Math.abs(ia - ib) === 1 && Math.max(ia, ib) <= iq;
        const c = sur ? ci : ca, f = on * (sur ? 3 : 0.7 + 0.8 * brille);
        lcol.set([c.r * f, c.g * f, c.b * f, c.r * f, c.g * f, c.b * f], k * 6);
      });
      gp.attributes.color.needsUpdate = gl.attributes.color.needsUpdate = true;
      // tête de requête
      const k = Math.min(chemin.length - 2, Math.floor(iq)), f = iq - k;
      requete.position.lerpVectors(noeuds[chemin[k]].p, noeuds[chemin[k + 1]].p, f); requete.material.opacity = pulse(t, L(2.9), L(3.1), L(5.2), L(5.5));
      // souvenirs : arrivent de l'extérieur et se fixent sur leur nœud
      souvenirs.forEach((e, i) => {
        const a = ramp(t, L(0.6 + i * 0.45), L(1.8 + i * 0.45));
        e.position.copy(e.userData.cible).add(new THREE.Vector3(-6 + i, -3, 6).multiplyScalar(1 - a)).add(new THREE.Vector3(0.4, 0.35, 0));
        e.material.opacity = a * (1 - ramp(t, L(7.2), L(8)));
        e.rotation.set(0, -g.rotation.y, 0);
      });
      compteur.rotation.y = 0.35 - g.rotation.y;
      compteur.userData.maj({ n: Math.round(lerp(128, 214, ramp(t, L(5.6), L(7.6)))) });
      compteur.material.opacity = ramp(t, L(5.4), L(5.9)) * (1 - ramp(t, L(8.2), L(8.8)));
      R.force = Math.max(R.force, 0.65 + 0.25 * brille);
    },
  };
}
