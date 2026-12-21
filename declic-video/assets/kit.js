// Boîte à outils 3D partagée par les stations : temps, hasard à graine, matériaux, néons,
// hologrammes, faisceaux, étincelles, texte « métal » extrudé. Tout est fonction de t.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t, a, b) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); };
export const lerp = (a, b, p) => a + (b - a) * p;
export const pulse = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
export const easeOutBack = (p) => { const c = 1.9; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; };
export const vis = (o, on) => { o.visible = on; };
export function prng(seed) { // mulberry32
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
export const bruit = (t, s = 0) => Math.sin(t * 12.9 + s) * 0.5 + Math.sin(t * 31.7 + s * 2.3) * 0.3 + Math.sin(t * 57.1 + s * 4.1) * 0.2;

export const COUL = {
  fond: "#0B0D10", graphite: "#15181C", acier: "#9DB8DC", encre: "#E6E8EB", gris: "#9AA1A9",
  ia: "#35D6FF", code: "#FFB03A", qualite: "#9B6BFF", memoire: "#9DB8DC", rouge: "#FF3B5C", vert: "#3DFFA0",
};

export function makeKit(THREE, scene) {
  const C = (c) => new THREE.Color(c);
  const M = {
    sol: new THREE.MeshStandardMaterial({ color: "#0E1114", roughness: 0.22, metalness: 0.55 }),
    graphite: new THREE.MeshStandardMaterial({ color: "#20252C", roughness: 0.32, metalness: 0.6 }),
    acier: new THREE.MeshStandardMaterial({ color: "#6B7480", roughness: 0.26, metalness: 0.92 }),
    chrome: new THREE.MeshStandardMaterial({ color: "#C9D2DC", roughness: 0.12, metalness: 1.0 }),
    sombre: new THREE.MeshStandardMaterial({ color: "#0A0C0F", roughness: 0.4, metalness: 0.3 }),
    nacre: new THREE.MeshPhysicalMaterial({ color: "#E6E8EB", roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 }),
  };
  const neonCache = new Map();
  const neon = (c, i = 3) => { const k = c + i; if (!neonCache.has(k)) neonCache.set(k, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return neonCache.get(k); };
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, ombre = true) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = ombre; parent.add(m); return m;
  };
  const groupe = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // matériau additif pour lumière « dans l'air »
  const additif = (c, opacity = 1, map = null) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, map, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

  // texture dégradé vertical (faisceaux, halos)
  const degrade = (() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 256; const g = c.getContext("2d");
    const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(0.25, "rgba(255,255,255,0.55)"); l.addColorStop(1, "rgba(255,255,255,1)");
    g.fillStyle = l; g.fillRect(0, 0, 4, 256); return new THREE.CanvasTexture(c);
  })();
  const halo = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.2, "rgba(255,255,255,0.5)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();

  // faisceau conique de lumière volumétrique (pointe en haut)
  const faisceau = (c, rHaut, rBas, h, opacity = 0.18, parent = scene) => {
    const m = add(new THREE.CylinderGeometry(rHaut, rBas, h, 48, 1, true), additif(c, opacity, degrade), 0, 0, 0, parent, false);
    m.geometry.translate(0, -h / 2, 0); m.renderOrder = 5; return m;
  };
  const sprite = (c, taille, opacity = 1, parent = scene) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    s.scale.setScalar(taille); s.renderOrder = 6; parent.add(s); return s;
  };

  // panneau canvas redessiné seulement si son état change
  const ecran = (w, h, dessiner, { px = 320, holo = true, parent = scene } = {}) => {
    const c = document.createElement("canvas"); c.width = Math.round(w * px); c.height = Math.round(h * px);
    const g = c.getContext("2d"), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = holo ? additif("#ffffff", 1, tex) : new THREE.MeshStandardMaterial({ color: "#a9a9b4", map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.3, roughness: 0.5 });
    const m = add(new THREE.PlaneGeometry(w, h), mat, 0, 0, 0, parent, false); m.renderOrder = 7;
    let cle = null;
    m.userData.maj = (etat) => { const k = JSON.stringify(etat); if (k === cle) return; cle = k; g.clearRect(0, 0, c.width, c.height); dessiner(g, c.width, c.height, etat); tex.needsUpdate = true; };
    return m;
  };
  // décor holographique commun : cadre, coins, lignes de balayage
  const cadreHolo = (g, w, h, coul, alpha = 1) => {
    g.save(); g.globalAlpha = alpha;
    g.fillStyle = coul + "22"; g.fillRect(0, 0, w, h);
    g.strokeStyle = coul; g.lineWidth = Math.max(3, w / 300); g.strokeRect(6, 6, w - 12, h - 12);
    const k = Math.min(w, h) * 0.08; g.lineWidth *= 2.4;
    for (const [x, y, sx, sy] of [[6, 6, 1, 1], [w - 6, 6, -1, 1], [6, h - 6, 1, -1], [w - 6, h - 6, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * k, y); g.lineTo(x, y); g.lineTo(x, y + sy * k); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.05)"; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
    g.restore();
  };

  // texte « métal » extrudé : pile de plans découpés (police réelle, chanfrein lumineux)
  const texte3D = (txt, hauteur, { police = "800 {px}px 'Big Shoulders Display'", profondeur = 0.35, couches = 28, face = "#E6E8EB", flanc = "#3A4350", bord = COUL.acier, parent = scene } = {}) => {
    const px = 256, c = document.createElement("canvas"), g = c.getContext("2d");
    g.font = police.replace("{px}", px); const larg = Math.ceil(g.measureText(txt).width) + 40;
    c.width = larg; c.height = Math.round(px * 1.15);
    g.font = police.replace("{px}", px); g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "center"; g.fillText(txt, larg / 2, c.height / 2 + px * 0.04);
    const alpha = new THREE.CanvasTexture(c);
    const w = hauteur * larg / c.height, grp = groupe(0, 0, 0, parent), geo = new THREE.PlaneGeometry(w, hauteur);
    const mk = (col, opts) => new THREE.MeshStandardMaterial({ color: col, alphaMap: alpha, alphaTest: 0.5, side: THREE.DoubleSide, ...opts });
    const mFace = mk(face, { roughness: 0.18, metalness: 0.85 }), mFlanc = mk(flanc, { roughness: 0.3, metalness: 0.9 }), mBord = mk(bord, { emissive: bord, emissiveIntensity: 2.2 });
    for (let i = 0; i <= couches; i++) {
      const z = -profondeur * i / couches, mat = i === 0 ? mFace : i === 2 ? mBord : mFlanc;
      const m = add(geo, mat, 0, 0, z, grp); m.castShadow = true;
    }
    grp.userData = { largeur: w, mFace, mBord };
    return grp;
  };

  // gerbe d'étincelles balistiques déterministes
  const etincelles = (n, coul, { seed = 7, vie = 0.7, vitesse = 3.2, gravite = 9, cadence = 90, taille = 0.06, parent = scene } = {}) => {
    const r = prng(seed), dirs = [];
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.25 + r() * 0.9, v = vitesse * (0.4 + r() * 0.8); dirs.push([Math.cos(a) * Math.cos(e) * v, Math.sin(e) * v, Math.sin(a) * Math.cos(e) * v, r()]); }
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: taille, vertexColors: true, map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 8; parent.add(pts);
    const base = C(coul), chaud = C("#ffffff");
    pts.userData.maj = (t, origine, intensite = 1) => {
      for (let i = 0; i < n; i++) {
        const [vx, vy, vz, ph] = dirs[i], age = ((t * cadence / n + ph) % 1) * vie, actif = intensite > ph * 0.999 ? 1 : 0;
        pos[i * 3] = origine.x + vx * age; pos[i * 3 + 1] = origine.y + vy * age - 0.5 * gravite * age * age; pos[i * 3 + 2] = origine.z + vz * age;
        const f = (1 - age / vie) * actif * 6, k = clamp(age / vie * 2.5);
        col[i * 3] = lerp(chaud.r, base.r, k) * f; col[i * 3 + 1] = lerp(chaud.g, base.g, k) * f; col[i * 3 + 2] = lerp(chaud.b, base.b, k) * f;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    };
    return pts;
  };

  // nuage de particules flottantes (poussière lumineuse) dans une boîte
  const poussiere = (n, [x0, x1], [y0, y1], [z0, z1], coul = "#9DB8DC", { seed = 3, taille = 0.05, force = 1.4 } = {}) => {
    const r = prng(seed), base = [], pos = new Float32Array(n * 3), col = new Float32Array(n * 3), cc = C(coul);
    for (let i = 0; i < n; i++) { base.push([lerp(x0, x1, r()), lerp(y0, y1, r()), lerp(z0, z1, r()), r() * 6.28, 0.3 + r()]); const f = force * (0.3 + r() * 0.7); col.set([cc.r * f, cc.g * f, cc.b * f], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: taille, vertexColors: true, map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    pts.frustumCulled = false; scene.add(pts);
    pts.userData.maj = (t) => { for (let i = 0; i < n; i++) { const [x, y, z, p, s] = base[i]; pos[i * 3] = x + Math.sin(t * 0.21 * s + p) * 0.6; pos[i * 3 + 1] = y + Math.sin(t * 0.33 * s + p * 2) * 0.4 + t * 0.05 * s % 1; pos[i * 3 + 2] = z + Math.cos(t * 0.17 * s + p) * 0.6; } geo.attributes.position.needsUpdate = true; };
    return pts;
  };

  // photo réelle (webp/jpg dans assets/images) → plan 3D éclairé ; à attendre avant le premier rendu
  const photo = async (url, hauteur, { parent = scene, cadre = COUL.acier } = {}) => {
    const tex = await new THREE.TextureLoader().loadAsync(url); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const w = hauteur * tex.image.width / tex.image.height, g = groupe(0, 0, 0, parent);
    add(new THREE.PlaneGeometry(w, hauteur), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.35 }), 0, 0, 0, g, false);
    add(new THREE.BoxGeometry(w + 0.08, hauteur + 0.08, 0.04), neon(cadre, 2), 0, 0, -0.03, g, false);
    g.userData.largeur = w; return g;
  };

  return { M, neon, add, photo, groupe, additif, faisceau, sprite, ecran, cadreHolo, texte3D, etincelles, poussiere, halo, degrade };
}
