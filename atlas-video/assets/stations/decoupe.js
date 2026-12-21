// Scène 2 : le noyau éclate en blocs, triés sur deux rails (IA cyan / code ambre) ;
// deux blocs identiques sont détectés et fusionnés.
import { COUL, ramp, lerp, clamp, pulse, prng, easeOutBack } from "../kit.js";

export default function decoupe({ THREE, kit, S, X, noyau }) {
  const { M, add, groupe, neon, sprite, ecran, cadreHolo, additif } = kit;
  const t2 = S[1]; // 12.85
  const g = groupe(X.decoupe, 0, 0);
  const ORIGINE = new THREE.Vector3(X.decoupe - 2.5, 2.6, 0);

  // rails
  const rails = [[1.4, COUL.ia, "IA"], [-1.4, COUL.code, "CODE"]].map(([z, c, nom]) => {
    add(new THREE.BoxGeometry(12, 0.3, 1.0), M.graphite, 3.5, 0.75, z, g);
    add(new THREE.BoxGeometry(12, 0.04, 0.04), neon(c, 4), 3.5, 0.92, z + 0.5, g, false);
    add(new THREE.BoxGeometry(12, 0.04, 0.04), neon(c, 4), 3.5, 0.92, z - 0.5, g, false);
    const e = ecran(1.6, 0.55, (k, w, h) => { cadreHolo(k, w, h, c); k.fillStyle = c; k.font = `800 ${Math.round(h * 0.62)}px 'Big Shoulders Display'`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(nom, w / 2, h / 2 + 2); }, { parent: g, px: 220 });
    e.position.set(-1.6, 1.5, z); e.userData.maj({});
    return { z, c, e };
  });

  // blocs étiquetés
  const defs = [["résumé", 1], ["extraction", 1], ["classement", 1], ["réponse client", 1], ["recherche", 1],
    ["export PDF", 0], ["connecteur API", 0], ["base de données", 0], ["export PDF", 0], ["planning", 0]];
  const r = prng(17);
  const blocs = defs.map(([nom, ia], i) => {
    const c = ia ? COUL.ia : COUL.code;
    const tex = (() => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 256; const k = cv.getContext("2d");
      k.fillStyle = "#0b0d10"; k.fillRect(0, 0, 256, 256); k.strokeStyle = c; k.lineWidth = 14; k.strokeRect(7, 7, 242, 242);
      k.fillStyle = c; k.font = "800 64px 'Big Shoulders Display'"; k.textAlign = "center"; k.fillText(ia ? "IA" : "CODE", 128, 100);
      k.font = "600 30px 'Work Sans'"; k.fillText(nom, 128, 170);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 1.4, roughness: 0.35, metalness: 0.3 });
    const m = add(new THREE.BoxGeometry(0.72, 0.72, 0.72), mat, 0, 0, 0, undefined, true);
    const rang = defs.slice(0, i).filter((d) => d[1] === ia).length;
    const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(1.5 + r() * 0.6);
    return { m, mat, ia, c, dir, rang, ph: r() * 6 };
  });
  const [dA, dB] = [5, 8]; // le doublon « export PDF »
  const fusion = sprite("#ffffff", 3, 0); const anneau = add(new THREE.TorusGeometry(0.8, 0.04, 8, 64), additif(COUL.code, 1), 0, 0, 0, undefined, false);
  const tag = ecran(4.6, 0.5, (k, w, h, e) => { cadreHolo(k, w, h, e.c); k.fillStyle = e.c; k.font = `700 ${Math.round(h * 0.46)}px 'Work Sans'`; k.textBaseline = "middle"; k.fillText(e.txt, h * 0.4, h / 2); }, { parent: g, px: 220 });
  const lum = new THREE.PointLight(COUL.ia, 0, 10, 1.6); g.add(lum); lum.position.set(2, 3, 2.5);
  const P = new THREE.Vector3(), Q = new THREE.Vector3();

  return {
    update(t, R) {
      const actif = t > t2 - 2 && t < t2 + 9;
      g.visible = fusion.visible = anneau.visible = actif;
      for (const b of blocs) b.m.visible = actif && t > t2 + 0.75;
      if (!actif) return;
      // le noyau quitte la lecture et rejoint le point d'éclatement
      if (t > t2 - 0.6) {
        const v = ramp(t, t2 - 0.6, t2 + 0.6);
        noyau.position.lerpVectors(noyau.position, ORIGINE, v);
        noyau.scale.multiplyScalar(1 + 0.4 * pulse(t, t2 + 0.5, t2 + 0.7, t2 + 0.7, t2 + 0.8));
        if (t > t2 + 0.8) noyau.visible = false;
      }
      const eclate = easeOutBack(ramp(t, t2 + 0.75, t2 + 1.5)), tri = ramp(t, t2 + 2.1, t2 + 3.9), part = ramp(t, t2 + 6.4, t2 + 7.6);
      blocs.forEach((b, i) => {
        P.copy(ORIGINE).addScaledVector(b.dir, eclate);
        P.y += 0.1 * Math.sin(t * 2 + b.ph);
        const z = b.ia ? 1.4 : -1.4;
        Q.set(X.decoupe + 1.2 + b.rang * 1.05, 1.35, z);
        P.lerp(Q, ramp(t, t2 + 2.1 + i * 0.08, t2 + 3.4 + i * 0.08));
        // doublon : B rejoint A puis disparaît dans un flash
        if (i === dB) { const a = blocs[dA]; const vA = new THREE.Vector3(X.decoupe + 1.2 + a.rang * 1.05, 1.35, -1.4); P.lerp(vA, ramp(t, t2 + 5.2, t2 + 5.9)); }
        P.x += part * 10;
        b.m.position.copy(P);
        b.m.rotation.set((1 - tri) * (t + b.ph), (1 - tri) * (t * 1.3 + b.ph), 0);
        const doublon = (i === dA || i === dB) ? pulse(t, t2 + 4.6, t2 + 4.7, t2 + 5.9, t2 + 6.1) : 0;
        b.mat.emissiveIntensity = 1.2 + 2.5 * doublon * (0.5 + 0.5 * Math.sin(t * 18));
        const s = i === dB ? 1 - ramp(t, t2 + 5.8, t2 + 6.0) : 1;
        b.m.scale.setScalar(Math.max(0.001, s * eclate * (1 - ramp(t, t2 + 7.0, t2 + 7.6))));
      });
      const pA = blocs[dA].m.position;
      fusion.position.copy(pA); fusion.material.opacity = pulse(t, t2 + 5.85, t2 + 5.95, t2 + 6.0, t2 + 6.5); fusion.scale.setScalar(1 + 3 * ramp(t, t2 + 5.85, t2 + 6.5));
      anneau.position.copy(pA); anneau.scale.setScalar(0.5 + 2.5 * ramp(t, t2 + 5.9, t2 + 6.6)); anneau.material.opacity = pulse(t, t2 + 5.9, t2 + 6.0, t2 + 6.1, t2 + 6.6);
      tag.position.set(pA.x - X.decoupe + 1.2, 2.55, -1.4);
      tag.userData.maj(t < t2 + 5.95 ? { txt: "⚠ DOUBLON DÉTECTÉ · export PDF ×2", c: COUL.rouge } : { txt: "✓ FUSIONNÉ · un seul bloc", c: COUL.vert });
      tag.material.opacity = pulse(t, t2 + 4.6, t2 + 4.9, t2 + 6.9, t2 + 7.3);
      rails.forEach((rl) => { rl.e.material.opacity = ramp(t, t2 + 1.8, t2 + 2.3) * (1 - part); });
      lum.intensity = 14 * ramp(t, t2 + 0.7, t2 + 1.2); lum.color.set(t > t2 + 4.6 && t < t2 + 6 ? COUL.code : COUL.ia);
      R.force = Math.max(R.force, 0.6 + 0.4 * pulse(t, t2 + 0.7, t2 + 0.8, t2 + 0.9, t2 + 1.4) + 0.3 * pulse(t, t2 + 5.85, t2 + 5.95, t2 + 6.0, t2 + 6.5));
    },
  };
}
