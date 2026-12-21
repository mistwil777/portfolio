// Scène 3 : le bloc interroge la mémoire d'agents (un agent est réutilisé), puis un nouvel agent
// est fabriqué : châssis, soudure, tête posée, et quatre modules (code, prompts, tests, contrat).
import { buildRobot } from "../robot3d.js";
import { COUL, ramp, lerp, clamp, pulse, bruit, easeOutBack } from "../kit.js";

export default function fabrique({ THREE, kit, S, X }) {
  const { M, add, groupe, neon, faisceau, sprite, ecran, cadreHolo, etincelles } = kit;
  const t0 = S[2]; // 20.47 « Pour chaque bloc, il interroge sa mémoire… »
  const v = new THREE.Vector3();

  // ===== mur de mémoire ======================================================
  const mur = groupe(X.memoire, 0, -3.2);
  add(new THREE.BoxGeometry(7.6, 5.2, 0.3), M.graphite, 0, 3.0, -0.2, mur);
  const cases = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const id = r * 5 + c, carte = ecran(1.25, 1.35, (g, w, h, e) => {
      cadreHolo(g, w, h, e.coul, e.a);
      g.save(); g.globalAlpha = e.a; g.fillStyle = e.coul; g.translate(w / 2, h * 0.44); const k = w / 7;
      g.beginPath(); g.roundRect(-k * 1.3, -k * 1.9, k * 2.6, k * 1.7, k * 0.4); g.fill();   // tête
      g.beginPath(); g.roundRect(-k * 1.1, k * 0.05, k * 2.2, k * 1.7, k * 0.4); g.fill();   // corps
      g.fillStyle = "#000"; g.fillRect(-k * 0.75, -k * 1.2, k * 0.35, k * 0.35); g.fillRect(k * 0.4, -k * 1.2, k * 0.35, k * 0.35);
      g.restore(); g.globalAlpha = e.a; g.fillStyle = e.coul; g.font = `600 ${Math.round(h * 0.09)}px 'Work Sans'`; g.textAlign = "center";
      g.fillText(e.nom, w / 2, h * 0.88);
    }, { parent: mur, px: 200 });
    carte.position.set((c - 2) * 1.42, 1.25 + (2 - r) * 1.5, 0.02);
    cases.push({ carte, id, nom: ["lecteur-pdf", "routeur", "résumé", "extraction", "traduction", "classement", "veille", "planning", "devis", "qualité", "facturation", "support", "analyse", "rapport", "recherche"][id] });
  }
  const barre = add(new THREE.PlaneGeometry(0.12, 5), kit.additif(COUL.ia, 0.9), 0, 3, 0.1, mur, false);
  const barreHalo = add(new THREE.PlaneGeometry(1.6, 5), kit.additif(COUL.ia, 0.25, kit.halo), 0, 3, 0.08, mur, false);
  const requete = ecran(5.2, 0.62, (g, w, h, e) => {
    cadreHolo(g, w, h, e.coul);
    g.fillStyle = e.coul; g.font = `600 ${Math.round(h * 0.42)}px 'Work Sans'`; g.textBaseline = "middle"; g.fillText(e.txt, h * 0.4, h / 2);
  }, { parent: mur, px: 220 });
  requete.position.set(0, 5.95, 0.3);
  const bloc = add(new THREE.BoxGeometry(0.55, 0.55, 0.55), neon(COUL.ia, 2.2), 0, 0, 0, undefined, false);
  const blocHalo = sprite(COUL.ia, 2.2, 0.6);
  const lumMur = new THREE.PointLight(COUL.ia, 0, 10, 1.5); lumMur.position.set(0, 3, 2); mur.add(lumMur);
  const reuse = 6; // case qui correspond (agent réutilisé)

  // ===== chaîne d'assemblage =================================================
  const ch = groupe(X.fabrique, 0, 0);
  add(new THREE.CylinderGeometry(1.6, 1.8, 0.5, 64), M.graphite, 0, 0.25, 0, ch);
  const plateau = add(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 64), M.acier, 0, 0.53, 0, ch);
  const rainure = add(new THREE.TorusGeometry(1.5, 0.03, 8, 128), neon(COUL.code, 3), 0, 0.51, 0, ch, false); rainure.rotation.x = Math.PI / 2;
  // tapis d'arrivée et de sortie
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(6, 0.4, 1.8), M.graphite, s * 5, 0.3, 0, ch);
    for (let i = 0; i < 12; i++) { const r = add(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 16), M.chrome, s * 5 - 2.75 + i * 0.5, 0.55, 0, ch); r.rotation.x = Math.PI / 2; }
    add(new THREE.BoxGeometry(6, 0.03, 0.05), neon(COUL.code, 2), s * 5, 0.52, 0.93, ch, false);
  }
  // portique de soudure + deux bras articulés
  const portiqueG = groupe(0, 0, -1.9, ch);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.35, 6.2, 0.35), M.graphite, s * 3.2, 3.1, 0, portiqueG);
  add(new THREE.BoxGeometry(6.8, 0.4, 0.5), M.graphite, 0, 6.2, 0, portiqueG);
  add(new THREE.BoxGeometry(6.4, 0.05, 0.05), neon(COUL.code, 4), 0, 5.98, 0.26, portiqueG, false);
  const lampe = faisceau(COUL.code, 0.3, 2.2, 5.6, 0.05, ch); lampe.position.set(0, 6.0, 0);
  const bras = [-1, 1].map((s) => {
    const base = groupe(s * 3.0, 0, 0, ch);
    add(new THREE.CylinderGeometry(0.5, 0.6, 0.6, 32), M.acier, 0, 0.3, 0, base);
    const pivot = groupe(0, 0.6, 0, base);
    add(new THREE.SphereGeometry(0.34, 24, 16), M.chrome, 0, 0, 0, pivot);
    const seg1 = groupe(0, 0, 0, pivot);
    add(new THREE.BoxGeometry(0.34, 1.9, 0.34), M.nacre, 0, 0.95, 0, seg1);
    add(new THREE.BoxGeometry(0.05, 1.5, 0.05), neon(COUL.code, 3), 0.18 * s, 0.95, 0.17, seg1, false);
    const coude = groupe(0, 1.9, 0, seg1);
    add(new THREE.SphereGeometry(0.27, 24, 16), M.chrome, 0, 0, 0, coude);
    const seg2 = groupe(0, 0, 0, coude);
    add(new THREE.BoxGeometry(0.26, 1.5, 0.26), M.nacre, 0, 0.75, 0, seg2);
    const outil = groupe(0, 1.5, 0, seg2);
    add(new THREE.CylinderGeometry(0.12, 0.05, 0.4, 16), M.acier, 0, 0.2, 0, outil);
    const pointe = add(new THREE.SphereGeometry(0.05, 12, 8), neon("#ffffff", 8), 0, 0.42, 0, outil, false);
    return { s, pivot, seg1, coude, outil, pointe };
  });
  const gerbes = bras.map((b, i) => etincelles(320, COUL.code, { seed: 11 + i, vitesse: 4.2, vie: 0.75, cadence: 420, taille: 0.13 }));
  const flash = bras.map(() => { const l = new THREE.PointLight(COUL.code, 0, 6, 1.8); ch.add(l); return l; });
  const flashHalo = bras.map(() => sprite("#ffd9a0", 0.9, 0));
  // l'agent fabriqué
  const agent = buildRobot(THREE, { accent: COUL.ia, picto: "atome" });
  agent.position.set(0, 0.56, 0); ch.add(agent);
  const { tete, torse } = agent.userData;
  // squelette lumineux visible avant les pièces
  const ossature = agent.userData.fil(COUL.code); ossature.userData.mat.opacity = 0.6;
  // modules : code, prompts, tests, contrat
  const modules = [["CODE", COUL.code], ["PROMPTS", COUL.ia], ["TESTS", COUL.vert], ["CONTRAT", COUL.qualite]].map(([nom, c], i) => {
    const m = groupe(0, 0, 0, ch);
    add(new THREE.BoxGeometry(0.5, 0.5, 0.5), neon(c, 1.6), 0, 0, 0, m, false);
    add(new THREE.BoxGeometry(0.56, 0.56, 0.56), kit.additif(c, 0.18), 0, 0, 0, m, false);
    const e = ecran(1.5, 0.34, (g, w, h) => { g.fillStyle = c; g.font = `800 ${Math.round(h * 0.78)}px 'Big Shoulders Display'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(nom, w / 2, h / 2); }, { parent: m, px: 200 });
    e.position.y = 0.55; e.userData.maj({});
    const halo = sprite(c, 1.6, 0.6, m);
    const depart = new THREE.Vector3([-2.4, -0.9, 0.9, 2.4][i], 3.0 + (i % 2) * 0.4, 1.8);
    return { m, c, depart, halo, e, flashT: 0 };
  });
  const onde = add(new THREE.TorusGeometry(1, 0.03, 8, 96), kit.additif(COUL.ia, 1), 0, 1.7, 0.6, ch, false);
  const lumAgent = new THREE.PointLight(COUL.ia, 0, 8, 1.6); lumAgent.position.set(0, 2, 2.2); ch.add(lumAgent);

  return {
    update(t, R) {
      const actif = t > t0 - 6 && t < t0 + 16;
      mur.visible = ch.visible = bloc.visible = blocHalo.visible = actif;
      for (const s of [...gerbes, ...flashHalo]) s.visible = actif;
      if (!actif) return;
      // --- recherche en mémoire (t0+0 → t0+5) ---
      const balaye1 = ramp(t, t0 + 0.8, t0 + 2.6), trouve = ramp(t, t0 + 2.7, t0 + 3.0), balaye2 = ramp(t, t0 + 4.2, t0 + 5.3);
      const xb = t < t0 + 3.6 ? lerp(-3.9, lerp(-3.9, 3.9, 0.55), balaye1) + (trouve > 0 ? 0 : 0) : lerp(-3.9, 3.9, balaye2);
      barre.position.x = barreHalo.position.x = xb; barre.visible = barreHalo.visible = (t > t0 + 0.7 && t < t0 + 3.0) || (t > t0 + 4.1 && t < t0 + 5.4);
      for (const k of cases) {
        const passe = Math.abs(k.carte.position.x - xb) < 0.7 && barre.visible;
        const vert = k.id === reuse && t > t0 + 2.7 && t < t0 + 4.4;
        k.carte.userData.maj({ coul: vert ? COUL.vert : passe ? "#ffffff" : COUL.acier, a: vert ? 1 : passe ? 1 : 0.55, nom: k.nom });
        k.carte.scale.setScalar(vert ? 1 + 0.12 * easeOutBack(ramp(t, t0 + 2.7, t0 + 3.1)) : 1);
      }
      const etat = t < t0 + 2.7 ? { txt: "MÉMOIRE › recherche d'un agent compatible…", coul: COUL.ia }
        : t < t0 + 4.1 ? { txt: "✓ AGENT TROUVÉ › réutilisé tel quel", coul: COUL.vert }
          : t < t0 + 5.4 ? { txt: "BLOC SUIVANT › recherche…", coul: COUL.ia } : { txt: "AUCUN AGENT › fabrication lancée", coul: COUL.code };
      requete.userData.maj(etat); requete.material.opacity = ramp(t, t0 + 0.3, t0 + 0.7) * (1 - ramp(t, t0 + 7.5, t0 + 8));
      lumMur.intensity = 14 + 10 * trouve * (1 - ramp(t, t0 + 4, t0 + 4.4)); lumMur.color.set(t > t0 + 2.7 && t < t0 + 4.1 ? COUL.vert : COUL.ia);
      // le bloc cyan : se présente devant le mur puis file vers la chaîne
      const vers = ramp(t, t0 + 5.4, t0 + 6.6);
      v.set(lerp(X.memoire, X.fabrique, vers), lerp(2.2 + 0.1 * Math.sin(t * 2), 1.6, vers) + Math.sin(vers * Math.PI) * 1.4, lerp(-1.2, 0, vers));
      bloc.position.copy(v); bloc.rotation.set(t * 0.7, t * 1.1, 0); blocHalo.position.copy(v);
      const fondre = ramp(t, t0 + 6.4, t0 + 6.9);
      bloc.scale.setScalar(Math.max(0.001, ramp(t, t0 - 0.4, t0 + 0.3) * (1 - fondre))); blocHalo.material.opacity = 0.6 * (1 - fondre) * ramp(t, t0 - 0.4, t0 + 0.3);
      // --- fabrication (t0+6.5 → t0+12) ---
      const f0 = t0 + 6.4;
      const corps = ramp(t, f0, f0 + 0.6);
      ossature.userData.mat.opacity = 0.7 * ramp(t, f0 - 0.2, f0 + 0.3) * (1 - ramp(t, f0 + 1.6, f0 + 2.2));
      torse.scale.setScalar(Math.max(0.001, easeOutBack(corps)));
      for (const o of agent.children) if (o !== tete && o !== torse && o !== ossature) o.visible = t > f0 + 0.25;
      const poseTete = ramp(t, f0 + 1.5, f0 + 2.3);
      tete.position.y = 2.35 + 2.6 * (1 - poseTete); tete.visible = t > f0 + 0.9; tete.rotation.y = (1 - poseTete) * 2.2;
      const soude = pulse(t, f0 + 0.4, f0 + 0.6, f0 + 2.3, f0 + 2.6);
      bras.forEach((b, i) => {
        const ph = t * 2.3 + i * 1.7, actifB = soude;
        b.pivot.rotation.y = -b.s * 0.12 * Math.sin(ph * 0.5) * actifB;
        b.seg1.rotation.z = b.s * lerp(0.1, 0.35 + 0.05 * Math.sin(ph), actifB);
        b.coude.rotation.z = b.s * lerp(0.3, 1.75 + 0.1 * Math.sin(ph * 1.3), actifB);
        b.outil.rotation.z = b.s * 0.3;
        b.pointe.getWorldPosition(v);
        const crepite = actifB * (0.55 + 0.45 * Math.abs(bruit(t * 3, i)));
        gerbes[i].userData.maj(t, v, crepite);
        flash[i].position.copy(v).sub(ch.position); flash[i].intensity = 16 * crepite * (0.6 + 0.4 * Math.abs(bruit(t * 5, i + 3)));
        flashHalo[i].position.copy(v); flashHalo[i].material.opacity = crepite * 0.9; flashHalo[i].scale.setScalar(0.6 + 0.5 * Math.abs(bruit(t * 4, i)));
      });
      lampe.material.opacity = 0.025 + 0.04 * soude;
      // modules insérés dans le torse, un par un, sur « code, prompts, tests et contrat »
      const cible = new THREE.Vector3(0, 1.68, 0.5);
      modules.forEach((mo, i) => {
        const a = f0 + 2.1 + i * 0.7, apparait = ramp(t, a - 0.9, a - 0.6), va = ramp(t, a, a + 0.55);
        mo.m.position.lerpVectors(mo.depart, cible, va); mo.m.position.y += Math.sin(va * Math.PI) * 0.5 + 0.06 * Math.sin(t * 3 + i);
        mo.m.rotation.set(t * 0.8 + i, t * 1.2, 0);
        mo.m.scale.setScalar(Math.max(0.001, apparait * (1 - ramp(t, a + 0.45, a + 0.6))));
        mo.halo.material.opacity = 0.6;
        mo.e.quaternion.copy(mo.m.quaternion).invert(); // l'étiquette reste face caméra (approx.)
      });
      const finit = ramp(t, f0 + 4.8, f0 + 5.2);
      agent.userData.yeux.emissiveIntensity = 0.4 + 5 * finit + 0;
      onde.scale.setScalar(0.5 + 3.5 * ramp(t, f0 + 4.9, f0 + 5.8)); onde.material.opacity = pulse(t, f0 + 4.9, f0 + 5.0, f0 + 5.3, f0 + 5.8);
      lumAgent.intensity = 4 + 30 * pulse(t, f0 + 4.9, f0 + 5.0, f0 + 5.2, f0 + 6.0);
      plateau.rotation.y = t * 0.25;
      rainure.material.emissiveIntensity = 2 + 3 * soude;
      R.force = Math.max(R.force, 0.6 + 0.25 * soude);
    },
  };
}
