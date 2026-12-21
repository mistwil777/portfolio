// Scène 5 : le portique violet du juge. Relecture, cas réels, note 3/5 (rouge), diagnostic,
// régénération de l'agent, nouvelle évaluation 4,6/5 (vert).
import { buildRobot } from "../robot3d.js";
import { COUL, ramp, lerp, clamp, pulse, bruit, easeOutBack, prng } from "../kit.js";

export default function juge({ THREE, kit, S, X }) {
  const { M, add, groupe, neon, faisceau, sprite, ecran, cadreHolo, etincelles, additif, halo } = kit;
  const j = S[4]; // 42.07 « Vient le contrôle qualité… »
  const g = groupe(X.juge, 0, 0);
  const V = new THREE.Vector3();

  // --- portique et socle -----------------------------------------------------
  add(new THREE.CylinderGeometry(2.0, 2.2, 0.36, 8), M.graphite, 0, 0.18, 0, g);
  const bordSocle = add(new THREE.TorusGeometry(2.05, 0.03, 6, 8), neon(COUL.qualite, 3), 0, 0.37, 0, g, false); bordSocle.rotation.set(Math.PI / 2, 0, Math.PI / 8);
  const arche = add(new THREE.TorusGeometry(2.9, 0.22, 16, 8), M.graphite, 0, 2.3, -0.4, g); arche.rotation.z = Math.PI / 8;
  const archeNeon = add(new THREE.TorusGeometry(2.62, 0.04, 8, 8), neon(COUL.qualite, 4), 0, 2.3, -0.25, g, false); archeNeon.rotation.z = Math.PI / 8;
  const archeNeon2 = add(new THREE.TorusGeometry(3.15, 0.03, 8, 8), neon(COUL.qualite, 2.5), 0, 2.3, -0.55, g, false); archeNeon2.rotation.z = Math.PI / 8;
  const rai = faisceau(COUL.qualite, 0.4, 2.0, 9, 0.06, g); rai.position.y = 9.4;
  // anneau scanner horizontal + nappe laser
  const scanner = groupe(0, 1, 0, g);
  const anneau = add(new THREE.TorusGeometry(1.35, 0.05, 8, 96), neon(COUL.qualite, 6), 0, 0, 0, scanner, false); anneau.rotation.x = Math.PI / 2;
  const nappe = add(new THREE.CircleGeometry(1.33, 64), additif(COUL.qualite, 0.22), 0, 0, 0, scanner, false); nappe.rotation.x = -Math.PI / 2;
  const lumScan = new THREE.PointLight(COUL.qualite, 0, 7, 1.5); scanner.add(lumScan);
  const lumJuge = new THREE.PointLight(COUL.qualite, 0, 14, 1.4); lumJuge.position.set(0, 3.5, 2.5); g.add(lumJuge);

  // --- l'agent évalué, régénérable ---------------------------------------------
  const pSol = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10), pFilBas = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pFilHaut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const agent = buildRobot(THREE, { accent: COUL.ia, picto: "atome", clip: [pSol] });
  agent.position.y = 0.37; g.add(agent);
  const fil = agent.userData.fil(COUL.code); fil.userData.mat.clippingPlanes = [pFilBas, pFilHaut];
  const gerbe = etincelles(220, COUL.code, { seed: 23, vitesse: 2.6, vie: 0.7, cadence: 260, gravite: 4, taille: 0.06 });
  const anneauRegen = add(new THREE.TorusGeometry(1.1, 0.025, 8, 96), neon(COUL.code, 8), 0, 0, 0, g, false); anneauRegen.rotation.x = Math.PI / 2;

  // --- panneaux holographiques -------------------------------------------------------
  const r = prng(5), lignes = Array.from({ length: 22 }, () => [r() * 0.25, 0.25 + r() * 0.6, r()]);
  const gauche = ecran(2.5, 2.1, (c, w, h, e) => {
    cadreHolo(c, w, h, e.coul);
    c.fillStyle = e.coul; c.font = `700 ${Math.round(h * 0.075)}px 'Work Sans'`; c.fillText(e.titre, w * 0.07, h * 0.13);
    if (e.mode === "relecture") { // lignes abstraites (aucun code lisible à l'écran) + curseur de lecture
      lignes.forEach(([x, l, k], i) => {
        const y = h * 0.22 + i * h * 0.034, lue = i < e.n;
        c.fillStyle = lue ? (k > 0.82 ? COUL.code : COUL.qualite) : "rgba(255,255,255,0.18)"; c.fillRect(w * (0.07 + x), y, w * l * 0.8, h * 0.016);
      });
      c.fillStyle = "#ffffff"; c.fillRect(w * 0.04, h * 0.215 + e.n * h * 0.034, w * 0.92, h * 0.006);
    } else { // note sur 5
      c.textAlign = "center"; c.font = `800 ${Math.round(h * 0.42)}px 'Big Shoulders Display'`; c.fillText(e.note, w / 2, h * 0.58);
      for (let i = 0; i < 5; i++) { const x = w * (0.18 + i * 0.13), p = clamp(e.valeur - i); c.fillStyle = "rgba(255,255,255,0.14)"; c.fillRect(x, h * 0.72, w * 0.11, h * 0.07); c.fillStyle = e.coul; c.fillRect(x, h * 0.72, w * 0.11 * p, h * 0.07); }
      c.font = `600 ${Math.round(h * 0.068)}px 'Work Sans'`; c.fillText(e.sous, w / 2, h * 0.92);
    }
  }, { parent: g, px: 300 });
  gauche.position.set(-3.0, 2.9, 0.9); gauche.rotation.y = 0.38;
  const droite = ecran(2.6, 2.1, (c, w, h, e) => {
    cadreHolo(c, w, h, e.coul);
    c.fillStyle = e.coul; c.font = `700 ${Math.round(h * 0.075)}px 'Work Sans'`; c.fillText(e.titre, w * 0.07, h * 0.13);
    c.font = `500 ${Math.round(h * 0.068)}px 'Work Sans'`;
    e.lignes.forEach(([txt, col], i) => { c.fillStyle = col; c.fillText(txt, w * 0.07, h * (0.3 + i * 0.13)); });
  }, { parent: g, px: 300 });
  droite.position.set(3.0, 2.9, 0.9); droite.rotation.y = -0.38;
  // cartes « cas réels » en orbite
  const cas = [0, 1, 2, 3].map((i) => {
    const ok = i !== 2;
    const e = ecran(0.9, 0.5, (c, w, h) => { cadreHolo(c, w, h, ok ? COUL.vert : COUL.rouge); c.fillStyle = ok ? COUL.vert : COUL.rouge; c.font = `700 ${Math.round(h * 0.3)}px 'Work Sans'`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`CAS ${i + 1}  ${ok ? "✓" : "✗"}`, w / 2, h / 2); }, { parent: g, px: 240 });
    e.userData.maj({}); return e;
  });
  // éclats de réussite
  const rr = prng(9), eclats = Array.from({ length: 26 }, () => { const s = sprite(COUL.vert, 0.25, 0, g); s.userData.d = new THREE.Vector3(rr() - 0.5, rr() * 0.9, rr() - 0.5).normalize().multiplyScalar(2 + rr() * 2.5); return s; });
  const onde = add(new THREE.TorusGeometry(1, 0.035, 8, 96), additif(COUL.vert, 1), 0, 0.45, 0, g, false); onde.rotation.x = Math.PI / 2;

  return {
    update(t, R) {
      const actif = t > j - 5 && t < j + 16;
      g.visible = gerbe.visible = actif; if (!actif) return;
      const L = (a) => j + a; // temps local
      const echec = t > L(5.5) && t < L(11.0), succes = t >= L(11.0);
      const ton = succes ? COUL.vert : echec ? COUL.rouge : COUL.qualite;
      // lumière d'ambiance
      lumJuge.color.set(ton); lumJuge.intensity = 26 + 8 * pulse(t, L(5.5), L(5.6), L(5.8), L(6.4)) + 10 * pulse(t, L(11), L(11.1), L(11.4), L(12.5));
      for (const n of [archeNeon, archeNeon2, bordSocle]) n.material.emissiveIntensity = 2.5 + 1.5 * Math.abs(bruit(t * 0.5));
      archeNeon.rotation.z = Math.PI / 8 + t * 0.15; archeNeon2.rotation.z = Math.PI / 8 - t * 0.1;
      // scanner : balayage pendant la relecture, l'évaluation et la seconde passe
      const scanOn = pulse(t, L(1.4), L(1.7), L(5.2), L(5.5)) + pulse(t, L(10.1), L(10.25), L(10.9), L(11.05));
      scanner.position.y = 0.6 + 3.0 * (0.5 + 0.5 * Math.sin(t * 2.4));
      scanner.scale.setScalar(0.001 + scanOn); lumScan.intensity = 10 * scanOn;
      // panneau gauche : relecture puis note
      const nLues = Math.floor(lerp(0, 22, ramp(t, L(1.6), L(3.6))));
      let eg;
      if (t < L(5.4)) eg = { mode: "relecture", titre: "RELECTURE DU CODE", n: nLues, coul: COUL.qualite };
      else if (!succes) eg = { mode: "note", titre: "NOTE DU JUGE", note: "3/5", valeur: 3 * ramp(t, L(5.4), L(5.9)), coul: COUL.rouge, sous: "SEUIL 4/5 NON ATTEINT" };
      else eg = { mode: "note", titre: "NOTE DU JUGE", note: "4,6/5", valeur: 4.6 * ramp(t, L(11.0), L(11.5)), coul: COUL.vert, sous: "AGENT VALIDÉ" };
      if (eg.valeur !== undefined) eg.valeur = Math.round(eg.valeur * 20) / 20;
      gauche.userData.maj(eg);
      gauche.material.opacity = ramp(t, L(1.2), L(1.7)) * (0.85 + 0.15 * Math.abs(bruit(t * 2, 1)));
      gauche.scale.setScalar(1 + 0.08 * easeOutBack(pulse(t, L(5.4), L(5.6), L(5.8), L(6.0))) + 0.08 * pulse(t, L(11), L(11.15), L(11.3), L(11.6)));
      // panneau droit : cas réels, diagnostic, verdict
      let ed;
      const ok = (i) => [`Cas réel ${i + 1}`, i === 2 ? COUL.rouge : COUL.vert];
      if (t < L(6.6)) ed = { titre: "ÉVALUATION · CAS RÉELS", coul: COUL.qualite, lignes: [0, 1, 2, 3].filter((i) => t > L(3.4 + i * 0.45)).map((i) => [ok(i)[0] + (i === 2 ? "   ✗ échec" : "   ✓ réussi"), ok(i)[1]]) };
      else if (!succes) {
        const L1 = [["Cause identifiée :", COUL.encre], ["cas limite non géré", COUL.code], ["Correctif :", COUL.encre], ["prompt + tests renforcés", COUL.code], ["Régénération…", COUL.code]];
        ed = { titre: "ANALYSE DE LA CAUSE", coul: COUL.code, lignes: L1.slice(0, 1 + Math.floor(ramp(t, L(6.7), L(9.2)) * 4.99)) };
      } else ed = { titre: "VERDICT", coul: COUL.vert, lignes: [["4 cas réels sur 4 ✓", COUL.vert], ["Contrat respecté ✓", COUL.vert], ["Prêt pour l'équipe", COUL.encre]] };
      droite.userData.maj(ed);
      droite.material.opacity = ramp(t, L(3.0), L(3.5)) * (0.85 + 0.15 * Math.abs(bruit(t * 2, 2)));
      // cartes de cas en orbite autour de l'agent
      cas.forEach((c, i) => {
        const a = t * 0.9 + i * Math.PI / 2, on = pulse(t, L(3.3 + i * 0.45), L(3.6 + i * 0.45), L(6.2), L(6.6));
        c.position.set(Math.cos(a) * 1.9, 1.4 + i * 0.42, Math.sin(a) * 1.9); c.lookAt(V.set(c.position.x * 3, c.position.y, c.position.z * 3).add(g.position));
        c.scale.setScalar(0.001 + on); c.material.opacity = on;
      });
      // régénération : dissolution vers le bas puis reconstruction
      const descend = ramp(t, L(7.6), L(8.6)), remonte = ramp(t, L(8.9), L(10.2));
      const hSol = 0.37 + 3.6 * (1 - descend + remonte * 1.0);
      pSol.constant = t < L(7.6) ? 10 : hSol;
      pFilBas.constant = -hSol; pFilHaut.constant = t > L(7.5) && t < L(10.4) ? 4.2 : -10;
      fil.userData.mat.opacity = pulse(t, L(7.5), L(7.7), L(10.2), L(10.5));
      const regenOn = pulse(t, L(7.6), L(7.7), L(10.1), L(10.3));
      anneauRegen.position.y = hSol; anneauRegen.scale.setScalar(0.001 + regenOn);
      gerbe.userData.maj(t, V.set(X.juge + Math.cos(t * 9) * 1.0, hSol, Math.sin(t * 9) * 1.0), regenOn);
      agent.userData.yeux.emissiveIntensity = (echec ? 1.5 : 4) + (succes ? 3 * pulse(t, L(11), L(11.1), L(11.3), L(12)) : 0);
      agent.userData.yeux.color.set(echec ? COUL.rouge : COUL.ia); agent.userData.yeux.emissive.set(echec ? COUL.rouge : COUL.ia);
      agent.userData.tete.rotation.y = 0.25 * Math.sin(t * 0.8);
      // célébration
      const b = ramp(t, L(11), L(12.2));
      eclats.forEach((s) => { s.position.copy(s.userData.d).multiplyScalar(b).add(V.set(0, 2 + b * b * -0.6, 0)); s.material.opacity = (t > L(11) ? 1 : 0) * (1 - b); });
      onde.scale.setScalar(0.5 + 4 * b); onde.material.opacity = (t > L(11) ? 1 : 0) * (1 - b);
      R.force = Math.max(R.force, 0.6 + 0.4 * pulse(t, L(11), L(11.1), L(11.3), L(12)));
    },
  };
}
