// Station d'exemple : titre métal + photo réelle encadrée (ou panneau holographique si pas de photo) + étincelles.
// Copier ce fichier pour chaque scène du storyboard.
import { COUL, ramp, lerp, pulse, easeOutBack } from "../kit.js";

export default async function exemple({ THREE, kit, S, X }) {
  const { groupe, texte3D, ecran, cadreHolo, sprite } = kit;
  const g = groupe(X.exemple, 0, 0);
  const titre = texte3D("PROJET", 1.6, { parent: g }); titre.position.set(0, 3.75, -1);
  let visuel;
  try { visuel = await kit.photo("assets/images/exemple.webp", 2.6, { parent: g }); }
  catch { visuel = ecran(3.2, 2.0, (c, w, h) => { cadreHolo(c, w, h, COUL.acier); c.fillStyle = COUL.acier; c.font = `600 ${h * 0.12}px 'Work Sans'`; c.fillText("assets/images/exemple.webp", w * 0.08, h * 0.5); }, { parent: g }); visuel.userData.maj({}); }
  visuel.position.set(0, 1.8, 0);
  const halo = sprite(COUL.ia, 6, 0.25, g); halo.position.set(0, 1.8, -0.5);
  return {
    update(t, R) {
      const a = easeOutBack(ramp(t, 0.3, 1.2));
      visuel.scale.setScalar(Math.max(0.001, a)); visuel.rotation.y = 0.15 * Math.sin(t * 0.5);
      titre.rotation.y = 0.1 * Math.sin(t * 0.4);
      R.force = 0.6 + 0.3 * pulse(t, 1.0, 1.2, 1.4, 2.0);
    },
  };
}
