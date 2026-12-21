// Scène 4 : trois voies pour les outils — catalogue, open source, génération — puis rangement au catalogue.
import { COUL, ramp, lerp, clamp, pulse, prng, easeOutBack, bruit } from "../kit.js";

export function puce(THREE, kit, coul, icone, parent) {
  // « puce-outil » hexagonale avec icône lumineuse
  const { add, groupe, neon } = kit;
  const g = groupe(0, 0, 0, parent);
  const corps = add(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 6), kit.M.graphite, 0, 0, 0, g); corps.rotation.x = Math.PI / 2;
  const bord = add(new THREE.TorusGeometry(0.5, 0.025, 6, 6), neon(coul, 4), 0, 0, 0.0, g, false); bord.rotation.z = Math.PI / 2;
  const cv = document.createElement("canvas"); cv.width = cv.height = 128; const k = cv.getContext("2d");
  k.strokeStyle = "#fff"; k.fillStyle = "#fff"; k.lineWidth = 9; k.lineCap = "round"; k.translate(64, 64);
  if (icone === "cle") { k.scale(1.1, 1.1); k.translate(-50, -50); k.lineWidth = 8; k.stroke(new Path2D("M16 84L51 49M81.4 31.3A18 18 0 1 1 68.7 18.6L66 29 72 34Z")); }
  if (icone === "engrenage") { k.beginPath(); k.arc(0, 0, 22, 0, 7); k.stroke(); for (let i = 0; i < 8; i++) { k.save(); k.rotate(i * Math.PI / 4); k.fillRect(-6, -42, 12, 14); k.restore(); } }
  if (icone === "eclair") { k.beginPath(); k.moveTo(8, -44); k.lineTo(-22, 6); k.lineTo(2, 6); k.lineTo(-8, 44); k.lineTo(24, -8); k.lineTo(0, -8); k.closePath(); k.fill(); }
  const tex = new THREE.CanvasTexture(cv);
  add(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: coul, map: tex, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 0, 0.085, g, false);
  return g;
}

export default function outils({ THREE, kit, S, X }) {
  const { M, add, groupe, neon, sprite, ecran, cadreHolo, additif, etincelles } = kit;
  const t4 = S[3]; // 32.87
  const g = groupe(X.outils, 0, 0);
  const voies = [["1 · CATALOGUE", "réutiliser", COUL.acier, "cle", t4 + 1.4], ["2 · OPEN SOURCE", "recommander", COUL.ia, "engrenage", t4 + 3.2], ["3 · GÉNÉRATION", "créer", COUL.code, "eclair", t4 + 5.2]]
    .map(([nom, verbe, c, icone, quand], i) => {
      const p = groupe((i - 1) * 4.2, 0, 0, g);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.3, 4.4, 0.4), M.graphite, s * 1.5, 2.2, 0, p);
      add(new THREE.BoxGeometry(3.3, 0.35, 0.4), M.graphite, 0, 4.4, 0, p);
      const cadre = neon(c, 0.4).clone();
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 4.1, 0.05), cadre, s * 1.32, 2.15, 0.22, p, false);
      add(new THREE.BoxGeometry(2.7, 0.05, 0.05), cadre, 0, 4.2, 0.22, p, false);
      const voile = add(new THREE.PlaneGeometry(2.6, 4.1), additif(c, 0), 0, 2.15, 0.05, p, false);
      const e = ecran(3.0, 0.56, (k, w, h) => { k.fillStyle = c; k.font = `800 ${Math.round(h * 0.6)}px 'Big Shoulders Display'`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(nom, w / 2, h / 2 + 2); }, { parent: p, px: 220 });
      e.position.set(0, 5.0, 0.1); e.userData.maj({});
      const pu = puce(THREE, kit, c, icone, p);
      const lum = new THREE.PointLight(c, 0, 8, 1.6); lum.position.set(0, 2.2, 1.6); p.add(lum);
      return { p, c, cadre, voile, pu, lum, quand };
    });
  // forge de la puce générée : étincelles
  const gerbe = etincelles(240, COUL.code, { seed: 31, vitesse: 3, vie: 0.6, cadence: 300, gravite: 6, taille: 0.09 });
  // vitrine « catalogue d'outils »
  const vit = groupe(10.5, 0, -1.2, g);
  add(new THREE.BoxGeometry(5.4, 5.2, 0.4), M.graphite, 0, 2.6, -0.3, vit);
  add(new THREE.BoxGeometry(5.6, 0.05, 0.05), neon(COUL.acier, 3), 0, 5.25, -0.05, vit, false);
  const titreVit = ecran(5.0, 0.5, (k, w, h) => { k.fillStyle = COUL.acier; k.font = `800 ${Math.round(h * 0.7)}px 'Big Shoulders Display'`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("CATALOGUE D'OUTILS", w / 2, h / 2 + 2); }, { parent: vit, px: 220 });
  titreVit.position.set(0, 5.75, 0); titreVit.userData.maj({});
  const icones = ["cle", "engrenage", "eclair"], rr = prng(77), rangees = [];
  for (let r = 0; r < 3; r++) {
    add(new THREE.BoxGeometry(5.0, 0.08, 0.6), M.acier, 0, 0.9 + r * 1.5, 0, vit);
    add(new THREE.BoxGeometry(5.0, 0.03, 0.03), neon(COUL.acier, 2.5), 0, 0.95 + r * 1.5, 0.31, vit, false);
    for (let c = 0; c < 4; c++) {
      if (r === 1 && c === 2) continue; // place libre pour la nouvelle puce
      const coul = [COUL.acier, COUL.ia, COUL.code][Math.floor(rr() * 3)];
      const pu = puce(THREE, kit, coul, icones[Math.floor(rr() * 3)], vit); pu.position.set(-1.8 + c * 1.2, 1.55 + r * 1.5, 0); pu.scale.setScalar(0.85);
      rangees.push(pu);
    }
  }
  const place = new THREE.Vector3(X.outils + 10.5 - 1.8 + 2 * 1.2, 1.55 + 1.5, -1.2);
  const range = sprite(COUL.code, 2.4, 0);
  const V = new THREE.Vector3();

  return {
    update(t, R) {
      const actif = t > t4 - 3 && t < t4 + 12;
      g.visible = gerbe.visible = range.visible = actif; if (!actif) return;
      voies.forEach((v, i) => {
        const on = ramp(t, v.quand, v.quand + 0.35), flash = pulse(t, v.quand, v.quand + 0.1, v.quand + 0.2, v.quand + 0.8);
        v.cadre.emissiveIntensity = 0.4 + 3.6 * on + 4 * flash;
        v.voile.material.opacity = 0.05 * on + 0.25 * flash;
        v.lum.intensity = 14 * on + 20 * flash;
        // la puce jaillit du portail
        const sort = easeOutBack(ramp(t, v.quand + 0.2, v.quand + 0.9));
        v.pu.position.set(0, 2.2 + 0.1 * Math.sin(t * 2 + i), lerp(-0.5, 1.3, sort));
        v.pu.rotation.y = (1 - sort) * 3 + 0.25 * Math.sin(t * 1.4 + i);
        let s = sort;
        if (i === 2) { // la puce générée se forge puis part au catalogue
          const forge = ramp(t, v.quand + 0.2, v.quand + 1.6);
          s = forge;
          v.pu.rotation.y = (1 - forge) * 8;
          v.pu.getWorldPosition(V);
          gerbe.userData.maj(t, V, pulse(t, v.quand + 0.2, v.quand + 0.3, v.quand + 1.4, v.quand + 1.7));
          const vol = ramp(t, t4 + 7.0, t4 + 8.4);
          if (vol > 0) {
            const depart = V.clone();
            V.lerpVectors(depart, place, vol); V.y += Math.sin(vol * Math.PI) * 1.6;
            v.pu.position.copy(V).sub(v.p.getWorldPosition(new THREE.Vector3()));
            v.pu.scale.setScalar(lerp(1, 0.85, vol));
            v.pu.rotation.y = vol * Math.PI * 2;
          }
          range.position.copy(place).add(V.set(0, 0, 0.3)); range.material.opacity = pulse(t, t4 + 8.3, t4 + 8.4, t4 + 8.5, t4 + 9.2);
          if (vol > 0) return;
        }
        v.pu.scale.setScalar(Math.max(0.001, s));
      });
      R.force = Math.max(R.force, 0.6 + 0.3 * pulse(t, t4 + 8.3, t4 + 8.4, t4 + 8.5, t4 + 9.2));
    },
  };
}
