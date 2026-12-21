// Scène 0 (0–4 s) : un robot naît en fil de lumière cyan puis se solidifie ; le titre ATLAS se révèle en métal.
import { buildRobot } from "../robot3d.js";
import { COUL, ramp, lerp, clamp, pulse, bruit } from "../kit.js";

export default function intro({ THREE, scene, kit, X }) {
  const { M, add, groupe, neon, faisceau, sprite, texte3D, ecran } = kit;
  const g = groupe(X.intro, 0, 0);
  // socle
  add(new THREE.CylinderGeometry(1.7, 1.9, 0.3, 64), M.graphite, 0, 0.15, 0, g);
  add(new THREE.CylinderGeometry(1.35, 1.35, 0.02, 64), M.sombre, 0, 0.31, 0, g);
  const anneaux = [1.45, 1.8].map((r, i) => { const m = add(new THREE.TorusGeometry(r, 0.025, 8, 128), neon(COUL.ia, 3), 0, i ? 0.02 : 0.32, 0, g, false); m.rotation.x = Math.PI / 2; return m; });
  const rai = faisceau(COUL.ia, 0.25, 1.7, 10, 0.08, g); rai.position.y = 10.3;
  // robot : solide sous le plan de scan, fil de fer au-dessus
  const pSolide = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), pFilBas = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pFilHaut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const robot = buildRobot(THREE, { accent: COUL.ia, picto: "atome", clip: [pSolide] });
  robot.position.y = 0.31; g.add(robot);
  const fil = robot.userData.fil(COUL.ia); fil.userData.mat.clippingPlanes = [pFilBas, pFilHaut];
  const scan = add(new THREE.TorusGeometry(1.05, 0.02, 8, 96), neon(COUL.ia, 8), 0, 0, 0, g, false); scan.rotation.x = Math.PI / 2;
  const scanHalo = sprite(COUL.ia, 3.2, 0.5, g);
  const eclat = sprite("#ffffff", 1, 1, g); eclat.position.set(0, 0.6, 0);
  const lum = new THREE.PointLight(COUL.ia, 0, 12, 1.6); lum.position.set(0, 2.2, 1.8); g.add(lum);
  // titre
  const pTitre = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const titre = texte3D("ATLAS", 3.0, { profondeur: 0.5, couches: 36, parent: g });
  titre.position.set(0, 6.9, -5.2);
  titre.traverse((o) => { if (o.material) o.material.clippingPlanes = [pTitre]; });
  const trait = add(new THREE.BoxGeometry(0.05, 3.2, 0.05), neon(COUL.ia, 10), 0, 6.9, -4.9, g, false);
  const balayage = new THREE.PointLight("#cfe6ff", 0, 9, 1.4); g.add(balayage);
  const sous = ecran(6.4, 0.5, (c, w, h) => {
    c.fillStyle = COUL.acier; c.font = `500 ${Math.round(h * 0.56)}px 'Work Sans'`; c.textAlign = "center"; c.textBaseline = "middle";
    c.letterSpacing = `${Math.round(h * 0.22)}px`; c.fillText("L'USINE À AGENTS IA", w / 2, h / 2);
  }, { parent: g });
  sous.position.set(0, 5.05, -5.0); sous.userData.maj({});

  return {
    update(t, R) {
      const actif = t < 9;
      g.visible = actif; if (!actif) return;
      // fil de fer qui monte puis solidification
      const hFil = lerp(0.2, 3.9, ramp(t, 0.25, 1.5)), hSol = lerp(0.2, 3.95, ramp(t, 1.2, 2.9));
      pFilBas.constant = -hSol; pFilHaut.constant = hFil; pSolide.constant = hSol;
      fil.userData.mat.opacity = 1 - ramp(t, 2.6, 3.1);
      const scanOn = pulse(t, 1.15, 1.3, 2.75, 3.0);
      scan.position.y = hSol; scan.scale.setScalar(0.001 + scanOn * (1 + 0.15 * Math.sin(hSol * 3)));
      scanHalo.position.y = hSol; scanHalo.material.opacity = scanOn * 0.45;
      eclat.material.opacity = pulse(t, 0.05, 0.15, 0.25, 0.7); eclat.scale.setScalar(lerp(0.4, 4, ramp(t, 0.05, 0.6)));
      lum.intensity = 25 * ramp(t, 0.3, 1.4) + 18 * scanOn;
      robot.userData.yeux.emissiveIntensity = 0.3 + 4.5 * ramp(t, 2.9, 3.2) + 1.5 * pulse(t, 3.2, 3.25, 3.3, 3.5);
      robot.userData.tete.rotation.y = 0.18 * Math.sin(t * 0.9) * ramp(t, 3.2, 4);
      anneaux[0].material.emissiveIntensity = 2 + 2 * ramp(t, 2.6, 3.0) + bruit(t) * 0.3;
      rai.material.opacity = 0.03 + 0.06 * ramp(t, 0.4, 1.6);
      // titre balayé de gauche à droite
      const w = titre.userData.largeur, xr = lerp(-w / 2 - 0.3, w / 2 + 0.3, ramp(t, 2.15, 3.35));
      pTitre.constant = xr; trait.position.x = xr; trait.visible = t > 2.1 && t < 3.45;
      titre.position.y = 6.9 + 0.12 * (1 - ramp(t, 2.1, 3.6));
      titre.userData.mBord.emissiveIntensity = 1.4 + 4 * pulse(t, 3.2, 3.4, 3.5, 4.2);
      balayage.position.set(lerp(-6, 6, ramp(t, 3.0, 4.6)), 7.2, -3.2); balayage.intensity = 60 * pulse(t, 2.9, 3.2, 4.2, 4.8);
      sous.material.opacity = ramp(t, 3.3, 3.9);
      R.force = 0.6 + 0.5 * pulse(t, 0.05, 0.15, 0.3, 0.8);
    },
  };
}
