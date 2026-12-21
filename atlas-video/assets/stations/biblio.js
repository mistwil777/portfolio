// Scène 8 : agents indépendants et isolés (capsules), seuls ou en équipe ; puis recul sur l'immense
// bibliothèque ouverte où l'on pioche un agent pour son propre projet.
import { buildRobot } from "../robot3d.js";
import { COUL, ramp, lerp, clamp, pulse, prng, easeOutBack } from "../kit.js";

export default function biblio({ THREE, scene, kit, S, X }) {
  const { M, add, groupe, neon, sprite, ecran, cadreHolo, additif } = kit;
  const t8 = S[7]; // 74.56
  const g = groupe(X.biblio, 0, 0);

  // --- capsules d'isolement ---------------------------------------------------------
  const verre = new THREE.MeshPhysicalMaterial({ color: "#bcd3ea", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const capsules = [COUL.ia, COUL.code, COUL.qualite].map((c, i) => {
    const x = -9 + i * 2.6, cg = groupe(x, 0, 2, g);
    add(new THREE.CylinderGeometry(1.05, 1.15, 0.22, 48), M.graphite, 0, 0.11, 0, cg);
    const bas = add(new THREE.TorusGeometry(1.02, 0.03, 8, 96), neon(c, 4), 0, 0.24, 0, cg, false); bas.rotation.x = Math.PI / 2;
    const cloche = groupe(0, 0, 0, cg);
    add(new THREE.CylinderGeometry(0.95, 0.95, 2.5, 48, 1, true), verre, 0, 1.5, 0, cloche, false);
    const haut = add(new THREE.TorusGeometry(0.97, 0.03, 8, 96), neon(c, 4), 0, 2.75, 0, cloche, false); haut.rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 48), M.graphite, 0, 2.8, 0, cloche);
    const r = buildRobot(THREE, { accent: c, picto: ["loupe", "cle", "balance"][i] }); r.scale.setScalar(0.62); r.position.y = 0.22; cg.add(r);
    return { cg, cloche, r, c, x };
  });
  const liensEquipe = [0, 1].map(() => add(new THREE.CylinderGeometry(0.03, 0.03, 1, 10), neon(COUL.acier, 5), 0, 0, 0, g, false));

  // --- la grande bibliothèque (instanciée) -------------------------------------------
  const centre = new THREE.Vector3(0, 0, 6), R0 = 22, RANGS = 16, COLS = 44, A0 = -1.15, A1 = 1.15;
  const slots = [];
  for (let rg = 0; rg < RANGS; rg++) for (let c = 0; c < COLS; c++) {
    const a = lerp(A0, A1, c / (COLS - 1)), y = 0.5 + rg * 1.25;
    slots.push({ a, y, rg, c, x: centre.x + Math.sin(a) * R0, z: centre.z - Math.cos(a) * R0, puce: (rg * 7 + c * 3) % 5 === 0 });
  }
  const nA = slots.filter((s) => !s.puce).length, nP = slots.length - nA;
  const mk = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; g.add(m); return m; };
  const corps = mk(new THREE.BoxGeometry(0.42, 0.36, 0.3), M.nacre, nA), tete = mk(new THREE.BoxGeometry(0.5, 0.34, 0.36), M.nacre, nA);
  const visiere = mk(new THREE.BoxGeometry(0.4, 0.17, 0.02), M.sombre, nA);
  const yeux = mk(new THREE.BoxGeometry(0.28, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), nA);
  const hex = mk(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 6), M.graphite, nP);
  const hexBord = mk(new THREE.TorusGeometry(0.28, 0.02, 4, 6), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), nP);
  const etageres = mk(new THREE.BoxGeometry(0.98, 0.06, 0.6), M.acier, slots.length);
  const O = new THREE.Object3D(), coulA = [COUL.ia, COUL.code, COUL.qualite, COUL.vert, COUL.acier].map((c) => new THREE.Color(c).multiplyScalar(3));
  let ia = 0, ip = 0;
  slots.forEach((s, k) => {
    O.position.set(s.x, s.y - 0.06, s.z); O.rotation.set(0, -s.a, 0); O.scale.setScalar(1); O.updateMatrix(); etageres.setMatrixAt(k, O.matrix);
    const col = coulA[(s.rg * 3 + s.c * 7) % 5];
    if (s.puce) {
      O.position.set(s.x, s.y + 0.33, s.z); O.rotation.set(Math.PI / 2, -s.a, 0, "YXZ"); O.updateMatrix(); hex.setMatrixAt(ip, O.matrix);
      O.rotation.set(0, -s.a, Math.PI / 2, "YXZ"); O.position.set(s.x - Math.sin(s.a) * 0.06, s.y + 0.33, s.z + Math.cos(s.a) * 0.06); O.updateMatrix(); hexBord.setMatrixAt(ip, O.matrix); hexBord.setColorAt(ip, col); ip++;
    } else {
      const f = (dy, dz, m) => { O.rotation.set(0, -s.a, 0); O.position.set(s.x - Math.sin(s.a) * dz, s.y + dy, s.z + Math.cos(s.a) * dz); O.updateMatrix(); m.setMatrixAt(ia, O.matrix); };
      s.idx = ia;
      f(0.2, 0, corps); f(0.6, 0, tete); f(0.6, 0.18, visiere); f(0.6, 0.195, yeux); yeux.setColorAt(ia, col); ia++;
    }
  });
  // néons de rangées
  for (let rg = 0; rg <= RANGS; rg++) {
    const pts = []; for (let i = 0; i <= 60; i++) { const a = lerp(A0 - 0.02, A1 + 0.02, i / 60); pts.push(new THREE.Vector3(centre.x + Math.sin(a) * (R0 - 0.32), 0.5 + rg * 1.25 - 0.03, centre.z - Math.cos(a) * (R0 - 0.32))); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.022, 4), neon(COUL.acier, 2.2), 0, 0, 0, g, false);
  }
  // agent pioché
  const choix = slots.find((s) => !s.puce && s.rg === 4 && s.c === 25);
  const choisi = buildRobot(THREE, { accent: COUL.ia, picto: "atome" }); g.add(choisi);
  const boite = groupe(0, 0, 0, g);
  add(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshPhysicalMaterial({ color: "#9DB8DC", transparent: true, opacity: 0.22, roughness: 0.1, clearcoat: 1, depthWrite: false }), 0, 0, 0, boite, false);
  add(new THREE.BoxGeometry(1.12, 1.12, 1.12), new THREE.MeshBasicMaterial({ color: COUL.ia, wireframe: true, toneMapped: false }), 0, 0, 0, boite, false);
  const traine = sprite(COUL.ia, 2.2, 0, g);
  const rayon = kit.faisceau(COUL.ia, 0.05, 0.7, 14, 0.0, g);
  const anneauChoix = add(new THREE.TorusGeometry(0.7, 0.03, 8, 64), additif(COUL.ia, 1), 0, 0, 0, g, false);
  // portail « MON PROJET »
  const portail = groupe(4, 0, 6, g); portail.rotation.y = -0.2;
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.25, 3.4, 0.3), M.graphite, s * 1.6, 1.7, 0, portail);
  add(new THREE.BoxGeometry(3.45, 0.3, 0.3), M.graphite, 0, 3.4, 0, portail);
  const cadreP = neon(COUL.ia, 0.5).clone();
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 3.2, 0.05), cadreP, s * 1.42, 1.7, 0.17, portail, false);
  add(new THREE.BoxGeometry(2.9, 0.05, 0.05), cadreP, 0, 3.22, 0.17, portail, false);
  const voile = add(new THREE.PlaneGeometry(2.8, 3.1), additif(COUL.ia, 0.06), 0, 1.65, 0.05, portail, false);
  const nomP = ecran(3.4, 0.6, (k, w, h) => { k.fillStyle = COUL.encre; k.font = `800 ${Math.round(h * 0.72)}px 'Big Shoulders Display'`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("MON PROJET", w / 2, h / 2 + 2); }, { parent: portail, px: 220 });
  nomP.position.set(0, 4.0, 0.1); nomP.userData.maj({});
  const entree = sprite(COUL.ia, 5, 0, g);
  const lumP = new THREE.PointLight(COUL.ia, 0, 12, 1.5); portail.add(lumP); lumP.position.set(0, 1.8, 1.5);
  const titreB = ecran(8, 0.9, (k, w, h) => { k.fillStyle = COUL.acier; k.font = `800 ${Math.round(h * 0.75)}px 'Big Shoulders Display'`; k.textAlign = "center"; k.textBaseline = "middle"; k.letterSpacing = `${Math.round(h * 0.1)}px`; k.fillText("BIBLIOTHÈQUE OUVERTE · AGENTS & OUTILS", w / 2, h / 2 + 2); }, { parent: g, px: 200 });
  titreB.position.set(0, 0.5 + RANGS * 1.25 + 1.1, centre.z - R0 + 0.4); titreB.scale.setScalar(2.2); titreB.userData.maj({});
  const A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3();

  return {
    update(t, R) {
      const actif = t > t8 - 1.6;
      g.visible = actif; if (!actif) return;
      const L = (a) => t8 + a;
      // capsules : isolées, puis ouvertes (seul), puis reliées (équipe)
      const ouvre = ramp(t, L(2.9), L(3.7)), equipe = ramp(t, L(3.9), L(4.6));
      capsules.forEach((c, i) => {
        c.cloche.position.y = 2.6 * ouvre; c.r.userData.tete.rotation.y = 0.3 * Math.sin(t + i);
        c.r.userData.yeux.emissiveIntensity = 3 + 2 * pulse(t, L(3.7 + i * 0.15), L(3.8 + i * 0.15), L(3.9 + i * 0.15), L(4.3 + i * 0.15));
      });
      liensEquipe.forEach((l, j) => {
        A.set(capsules[j].x + 0.4, 1.0, 2.3); B.set(capsules[j + 1].x - 0.4, 1.0, 2.3);
        l.position.lerpVectors(A, B, 0.5); l.rotation.z = Math.PI / 2; l.scale.set(1, Math.max(0.001, equipe * A.distanceTo(B)), 1);
      });
      // sélection dans la bibliothèque
      P.set(choix.x, choix.y, choix.z);
      const vise = pulse(t, L(5.9), L(6.3), L(7.0), L(7.4)), sort = ramp(t, L(6.6), L(7.4)), emballe = ramp(t, L(7.3), L(7.8)), vol = ramp(t, L(7.7), L(9.3));
      rayon.position.set(P.x, P.y + 14.6, P.z); rayon.material.opacity = 0.35 * vise;
      anneauChoix.position.set(P.x - Math.sin(choix.a) * 0.4, P.y + 0.5, P.z + Math.cos(choix.a) * 0.4); anneauChoix.rotation.y = -choix.a; anneauChoix.scale.setScalar(0.001 + vise * (1 + 0.3 * Math.sin(t * 8))); anneauChoix.material.opacity = vise;
      A.set(P.x - Math.sin(choix.a) * 2.5, P.y + 0.3, P.z + Math.cos(choix.a) * 2.5);
      B.set(4, 1.6, 6);
      const ici = new THREE.Vector3().lerpVectors(P, A, sort);
      ici.lerp(B, vol); ici.y += Math.sin(vol * Math.PI) * 3.5;
      choisi.position.copy(ici).add(A.set(0, -0.45, 0)); choisi.scale.setScalar(Math.max(0.001, (t > L(6.6) ? lerp(0.32, 0.42, sort) : 0.001) * (1 - ramp(t, L(9.2), L(9.4)))));
      choisi.rotation.y = -choix.a * (1 - sort) + vol * Math.PI * 2;
      boite.position.copy(ici); boite.rotation.set(vol * 2, t * 1.2, 0); boite.scale.setScalar(Math.max(0.001, emballe * (1 - ramp(t, L(9.2), L(9.4)))));
      traine.position.copy(ici); traine.material.opacity = 0.7 * emballe * (1 - ramp(t, L(9.2), L(9.4)));
      const arrive = pulse(t, L(9.2), L(9.3), L(9.4), L(10.2));
      entree.position.set(4, 1.7, 6.2); entree.material.opacity = arrive; entree.scale.setScalar(3 + 4 * ramp(t, L(9.2), L(10.2)));
      cadreP.emissiveIntensity = 1.5 + 2 * ramp(t, L(7.4), L(8.0)) + 5 * arrive; voile.material.opacity = 0.06 + 0.3 * arrive; lumP.intensity = 8 + 30 * arrive;
      titreB.material.opacity = ramp(t, L(4.6), L(5.6));
      R.force = Math.max(R.force, 0.6 + 0.4 * arrive);
    },
  };
}
