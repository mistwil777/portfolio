// Scène 6 : les agents validés testés ensemble sur le pipeline complet. Un maillon casse, l'agent fautif
// est ciblé puis réparé ; recul sur le tableau de bord (scores, historique, diagnostics).
import { buildRobot } from "../robot3d.js";
import { COUL, ramp, lerp, clamp, pulse, prng, easeOutBack, bruit } from "../kit.js";

export default function pipeline({ THREE, kit, S, X }) {
  const { M, add, groupe, neon, sprite, ecran, cadreHolo, additif } = kit;
  const t6 = S[5]; // 54.47
  const g = groupe(X.pipeline, 0, 0);
  const accents = [COUL.ia, COUL.code, COUL.qualite, COUL.ia, COUL.acier], pictos = ["loupe", "cle", "atome", "balance", "loupe"];
  const FAUTIF = 2;
  const agents = accents.map((c, i) => {
    const x = (i - 2) * 3.0, z = -Math.abs(i - 2) * 0.7;
    add(new THREE.CylinderGeometry(0.95, 1.05, 0.24, 48), M.graphite, x, 0.12, z, g);
    const bague = add(new THREE.TorusGeometry(1.0, 0.025, 8, 96), neon(c, 3), x, 0.25, z, g, false); bague.rotation.x = Math.PI / 2;
    const r = buildRobot(THREE, { accent: c, picto: pictos[i] }); r.scale.setScalar(0.62); r.position.set(x, 0.25, z); g.add(r);
    return { r, x, z, c, bague };
  });
  // liens entre agents : tubes lumineux
  const liens = agents.slice(0, -1).map((a, i) => {
    const b = agents[i + 1], A = new THREE.Vector3(a.x, 1.05, a.z + 0.3), B = new THREE.Vector3(b.x, 1.05, b.z + 0.3);
    const d = B.clone().sub(A), m = add(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), new THREE.MeshStandardMaterial({ color: COUL.acier, emissive: COUL.acier, emissiveIntensity: 3 }), 0, 0, 0, g, false);
    m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { m, A, B, len: d.length() - 1.0 };
  });
  const impulsion = sprite("#ffffff", 1.0, 0, g);
  // ciblage de l'agent fautif
  const cible = groupe(agents[FAUTIF].x, 1.3, agents[FAUTIF].z + 0.4, g);
  const viseur = [0, 1].map((k) => { const m = add(new THREE.RingGeometry(1.15 + k * 0.25, 1.2 + k * 0.25, 4, 1, 0, Math.PI * 2), additif(COUL.rouge, 1), 0, 0, 0, cible, false); return m; });
  const alerte = ecran(2.8, 0.5, (k, w, h, e) => { cadreHolo(k, w, h, e.c); k.fillStyle = e.c; k.font = `700 ${Math.round(h * 0.34)}px 'Work Sans'`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(e.txt, w / 2, h / 2); }, { parent: g, px: 220 });
  alerte.position.set(agents[FAUTIF].x, 2.45, agents[FAUTIF].z + 0.4);
  const lumAlerte = new THREE.PointLight(COUL.rouge, 0, 8, 1.6); lumAlerte.position.set(agents[FAUTIF].x, 2.2, 1.6); g.add(lumAlerte);

  // tableau de bord holographique
  const tb = groupe(0, 4.6, -2.6, g);
  const r = prng(61), histo = Array.from({ length: 18 }, (_, i) => 0.35 + 0.5 * (i / 17) + (r() - 0.5) * 0.14);
  const panneaux = [
    ["SCORES DES AGENTS", (k, w, h, e) => {
      ["lecteur", "routeur", "rédacteur", "contrôleur", "export"].forEach((n, i) => {
        const v = [4.7, 4.4, 4.6, 4.8, 4.5][i] / 5 * e.p, y = h * (0.26 + i * 0.14);
        k.fillStyle = "rgba(255,255,255,0.12)"; k.fillRect(w * 0.36, y, w * 0.55, h * 0.07);
        k.fillStyle = accents[i]; k.fillRect(w * 0.36, y, w * 0.55 * v, h * 0.07);
        k.fillStyle = COUL.encre; k.font = `500 ${Math.round(h * 0.06)}px 'Work Sans'`; k.fillText(n, w * 0.07, y + h * 0.06);
      });
    }],
    ["HISTORIQUE QUALITÉ", (k, w, h, e) => {
      k.strokeStyle = COUL.vert; k.lineWidth = 6; k.beginPath();
      const n = Math.max(2, Math.floor(histo.length * e.p));
      for (let i = 0; i < n; i++) { const x = w * (0.08 + 0.84 * i / (histo.length - 1)), y = h * (0.9 - 0.62 * histo[i]); i ? k.lineTo(x, y) : k.moveTo(x, y); }
      k.stroke(); k.fillStyle = "rgba(61,255,160,0.12)"; k.lineTo(w * (0.08 + 0.84 * (n - 1) / (histo.length - 1)), h * 0.9); k.lineTo(w * 0.08, h * 0.9); k.fill();
    }],
    ["DIAGNOSTICS", (k, w, h, e) => {
      [["pipeline complet", "✓", COUL.vert], ["agent fautif : rédacteur", "réparé", COUL.code], ["contrats", "✓", COUL.vert], ["prêt pour production", "✓", COUL.vert]]
        .slice(0, Math.ceil(4 * e.p)).forEach(([a, b, c], i) => { k.font = `500 ${Math.round(h * 0.065)}px 'Work Sans'`; k.fillStyle = COUL.encre; k.fillText(a, w * 0.07, h * (0.32 + i * 0.15)); k.fillStyle = c; k.textAlign = "right"; k.fillText(b, w * 0.93, h * (0.32 + i * 0.15)); k.textAlign = "left"; });
    }],
  ].map(([titre, dessin], i) => {
    const e = ecran(3.6, 2.3, (k, w, h, et) => { cadreHolo(k, w, h, COUL.acier); k.fillStyle = COUL.acier; k.font = `700 ${Math.round(h * 0.075)}px 'Work Sans'`; k.fillText(titre, w * 0.07, h * 0.13); dessin(k, w, h, et); }, { parent: tb, px: 260 });
    e.position.set((i - 1) * 3.9, (i === 1 ? 0.35 : 0), i === 1 ? -0.3 : 0); e.rotation.y = (1 - i) * 0.2;
    return e;
  });
  const titreTb = ecran(6, 0.6, (k, w, h) => { k.fillStyle = COUL.acier; k.font = `800 ${Math.round(h * 0.75)}px 'Big Shoulders Display'`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("TABLEAU DE BORD ATLAS", w / 2, h / 2 + 2); }, { parent: tb, px: 200 });
  titreTb.position.set(0, 1.85, -0.3); titreTb.userData.maj({});
  const V = new THREE.Vector3();

  return {
    update(t, R) {
      const actif = t > t6 - 4 && t < t6 + 13;
      g.visible = actif; if (!actif) return;
      const L = (a) => t6 + a;
      // l'impulsion parcourt la chaîne ; elle bute sur le lien 1→2 (vers le fautif) jusqu'à réparation
      const casse = t > L(3.8) && t < L(7.4), repare = t >= L(7.4);
      let u = ramp(t, L(1.0), L(3.8)) * 1.45; // jusqu'au lien cassé
      if (repare) u = 1.45 + ramp(t, L(7.4), L(9.2)) * 2.55;
      const k = Math.min(3, Math.floor(u)), f = u - k, lien = liens[Math.min(k, 3)];
      V.lerpVectors(lien.A, lien.B, k >= 4 ? 1 : f);
      impulsion.position.copy(V); impulsion.material.opacity = (t > L(1.0) && t < L(9.3)) ? (casse ? 0.4 + 0.4 * Math.abs(Math.sin(t * 14)) : 1) : 0;
      impulsion.material.color.set(casse ? COUL.rouge : "#ffffff");
      liens.forEach((l, i) => {
        const allume = u > i ? 1 : 0.25, rouge = casse && i === 1;
        l.m.material.emissive.set(rouge ? COUL.rouge : repare && u > i ? COUL.vert : COUL.acier); l.m.material.color.copy(l.m.material.emissive);
        l.m.material.emissiveIntensity = rouge ? 2 + 4 * Math.abs(Math.sin(t * 12)) : 1 + 3 * allume;
        l.m.scale.set(1, Math.max(0.001, rouge ? 0.45 + 0.1 * Math.sin(t * 30) : l.len), 1);
      });
      agents.forEach((a, i) => {
        const vise = casse && i === FAUTIF;
        a.r.userData.yeux.emissive.set(vise ? COUL.rouge : a.c); a.r.userData.yeux.color.set(vise ? COUL.rouge : a.c);
        a.r.userData.yeux.emissiveIntensity = vise ? 3 + 3 * Math.abs(Math.sin(t * 10)) : 3;
        a.r.userData.tete.rotation.y = 0.3 * Math.sin(t * 0.9 + i);
        a.r.position.y = 0.25 + (repare && i === FAUTIF ? 0.15 * pulse(t, L(7.4), L(7.6), L(7.8), L(8.3)) : 0);
        a.bague.material.emissiveIntensity = 2 + 3 * (u > i - 0.5 ? 1 : 0);
      });
      const ciblage = pulse(t, L(4.0), L(4.4), L(7.2), L(7.6));
      cible.rotation.z = t * 1.2; cible.scale.setScalar(0.001 + ciblage * (1 + 0.6 * (1 - ramp(t, L(4.0), L(4.6)))));
      viseur.forEach((m) => { m.material.opacity = ciblage; });
      alerte.userData.maj(t < L(7.4) ? { txt: "AGENT FAUTIF IDENTIFIÉ", c: COUL.rouge } : { txt: "✓ RÉPARÉ · CHAÎNE VALIDÉE", c: COUL.vert });
      alerte.material.opacity = pulse(t, L(4.2), L(4.5), L(9.0), L(9.5));
      lumAlerte.intensity = 18 * ciblage * (0.6 + 0.4 * Math.abs(Math.sin(t * 8)));
      // tableau de bord
      const tbOn = ramp(t, L(8.6), L(9.4));
      tb.visible = tbOn > 0; tb.scale.setScalar(Math.max(0.001, easeOutBack(tbOn)));
      panneaux.forEach((p, i) => { const pp = ramp(t, L(8.8 + i * 0.3), L(10.2 + i * 0.3)); p.userData.maj({ p: Math.round(pp * 30) / 30 }); p.material.opacity = 0.9 * tbOn; });
      titreTb.material.opacity = tbOn;
      R.force = Math.max(R.force, 0.6 + 0.2 * ciblage);
    },
  };
}
