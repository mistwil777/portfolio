// Écrans de l'espace d'Anna (scènes 3 à 8 et 10) : site, assistant, accueil, mail IA, fournisseurs, devis/facture/relance, budget IA.
// Toutes les données affichées sont fictives.
import { COUL, ramp, lerp, pulse, easeOutBack } from "../kit.js";
import { C2, SANS, DISP, rr, ecrit, pastille, fenetre } from "../ui.js";

export const ZR = -14;
export const CX = { site: 12, chat: 25, accueil: 38, mail: 51, demande: 64, devis: 77, budget: -2 };
const q = (v, n = 20) => Math.round(v * n) / n;

export default async function bureau({ THREE, kit, S, camera }) {
  const { groupe, sprite, ecran, additif } = kit;
  const s = (k) => S[k - 1];
  const gens = [];
  // station : groupe + lumière + halo ; visible autour de sa réplique
  const station = (cx, k, coul, build) => {
    const g = groupe(cx, 0, ZR), lum = new THREE.PointLight(coul, 0, 16, 1.5); lum.position.set(0, 4.5, 4); g.add(lum);
    const hl = sprite(coul, 14, 0.1, g); hl.position.set(0, 3.2, -0.8);
    const sol = kit.add(new THREE.CircleGeometry(6.8, 64), additif(coul, 0.07), 0, 0.03, 0.5, g, false); sol.rotation.x = -Math.PI / 2;
    const upd = build(g, coul);
    const t0 = s(k), t1 = s(k + 1);
    gens.push((t, R) => {
      const on = t > t0 - 2.0 && t < t1 + 1.0; g.visible = on; if (!on) return;
      const a = Math.max(0.001, easeOutBack(ramp(t, t0 - 1.9, t0 - 0.9)) * (1 - ramp(t, t1 + 0.1, t1 + 0.9)));
      g.scale.setScalar(a); lum.intensity = 28 * Math.min(1, a);
      upd(t - t0, R, t);
    });
  };
  const place = (e, x, y, z = 0, ry = 0) => { e.position.set(x, y, z); e.rotation.y = ry; return e; };

  // ─────────── 3 · site en trois langues
  station(CX.site, 3, C2.vertEau, (g, coul) => {
    const T = {
      FR: ["Le sourcing au Vietnam, accessible aux PME", "Usines vérifiées · négociation en vietnamien · suivi jusqu'au Havre", "Demander un devis", ["Usines vérifiées", "Négociation en vietnamien", "Suivi jusqu'au Havre"]],
      EN: ["Sourcing in Vietnam, made simple for SMEs", "Verified factories · negotiation in Vietnamese · tracking to Le Havre", "Request a quote", ["Verified factories", "Negotiation in Vietnamese", "Tracking to Le Havre"]],
      VI: ["Tìm nguồn hàng tại Việt Nam cho doanh nghiệp vừa và nhỏ", "Nhà máy được kiểm chứng · đàm phán bằng tiếng Việt · theo dõi đến Le Havre", "Yêu cầu báo giá", ["Nhà máy kiểm chứng", "Đàm phán tiếng Việt", "Theo dõi đến Le Havre"]],
    };
    const ecr = fenetre(kit, 8.2, 5.4, (c, W, H, e) => {
      const u = W / 100, [h1, h2, btn, chips] = T[e.l];
      c.fillStyle = "#1A212C"; c.fillRect(0, 0, W, u * 5.2);
      ["#E2483A", "#FFB03A", "#5FE0C0"].forEach((cc, i) => { c.fillStyle = cc; c.beginPath(); c.arc(u * 2.6 + i * u * 2.4, u * 2.6, u * 0.7, 0, 7); c.fill(); });
      c.fillStyle = "#0A0E14"; rr(c, u * 14, u * 1.1, u * 46, u * 3, u * 1.5); c.fill(); c.fillStyle = C2.gris; c.font = SANS(u * 1.7); c.fillText("cnlsourcing.com/" + e.l.toLowerCase(), u * 17, u * 3.2);
      c.fillStyle = C2.encre; c.font = DISP(u * 3.6); c.fillText("CNL SOURCING", u * 4, u * 11);
      ["FR", "EN", "VI"].forEach((l, i) => pastille(c, u * (74 + i * 8.2), u * 7, u * 7, u * 4.4, l === e.l ? coul : "#263040", l === e.l ? "#08110e" : C2.gris, l, u * 2.1));
      c.fillStyle = C2.encre; c.font = DISP(u * 6.4); const n = ecrit(c, h1.toUpperCase(), u * 5, u * 23, u * 88, u * 6.4);
      c.fillStyle = C2.gris; c.font = SANS(u * 2.3); ecrit(c, h2, u * 5, u * 23 + n * u * 6.4 + u * 1.5, u * 78, u * 3.4);
      pastille(c, u * 5, u * 46, u * 24, u * 6.2, C2.rouge, "#fff", btn, u * 2.5);
      chips.forEach((ch, i) => { c.fillStyle = "#202937"; rr(c, u * (5 + i * 31), u * 55, u * 29, u * 8, u * 1.2); c.fill(); c.fillStyle = coul; c.fillRect(u * (5 + i * 31), u * 55, u * 0.9, u * 8); c.fillStyle = C2.encre; c.font = SANS(u * 1.9, 600); ecrit(c, ch, u * (7.2 + i * 31), u * 60.2, u * 25, u * 2.8); });
    }, { parent: g, accent: coul, px: 200 });
    place(ecr, 0, 3.1);
    return (t) => {
      const l = t < 3.2 ? "FR" : t < 3.95 ? "EN" : "VI";
      ecr.userData.maj({ l });
      const sq = Math.max(pulse(t, 3.05, 3.2, 3.2, 3.38), pulse(t, 3.8, 3.95, 3.95, 4.1));
      ecr.scale.x = 1 - 0.85 * sq; ecr.rotation.y = 0.08 * Math.sin(t * 0.8);
    };
  });

  // ─────────── 3 bis · assistant IA (réplique 4)
  station(CX.chat, 4, C2.violet, (g, coul) => {
    const Q = "Paie-t-on des droits de douane ?", REP = "Souvent 0 % grâce à l'accord de libre-échange UE–Vietnam (EVFTA). Je vous oriente vers une demande de devis.";
    const ecr = fenetre(kit, 5.4, 4.5, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = "#1A212C"; c.fillRect(7, 7, W - 14, u * 9); c.fillStyle = coul; c.beginPath(); c.arc(u * 5, u * 4.5, u * 1.6, 0, 7); c.fill();
      c.fillStyle = C2.encre; c.font = SANS(u * 3.4, 700); c.fillText("Assistant CNL Sourcing", u * 9, u * 5.6);
      if (e.q) { c.fillStyle = "#2B3A52"; rr(c, u * 36, u * 13, u * 58, u * 9.5, u * 2.5); c.fill(); c.fillStyle = C2.encre; c.font = SANS(u * 3.3, 500); c.fillText(Q, u * 39, u * 19.5); }
      if (e.pt) { c.fillStyle = "#2a2146"; rr(c, u * 6, u * 28, u * 18, u * 8, u * 3); c.fill(); c.fillStyle = coul; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(u * (10 + i * 4), u * 32 + Math.sin(e.pt * 3 + i) * u * 0.8, u * 0.9, 0, 7); c.fill(); } }
      if (e.n > 0) { c.fillStyle = "#2a2146"; rr(c, u * 6, u * 28, u * 74, u * 28, u * 3); c.fill(); c.fillStyle = C2.encre; c.font = SANS(u * 3.5, 500); ecrit(c, REP, u * 9.5, u * 35.5, u * 67, u * 5.4, e.n); }
      if (e.b > 0) { c.globalAlpha = e.b; c.fillStyle = e.b > 0.99 ? C2.rouge : "#6b2a25"; rr(c, u * 6, u * 60, u * 40, u * 9.5, u * 4.5); c.fill(); c.fillStyle = "#fff"; c.font = SANS(u * 3.5, 700); c.fillText("Demander un devis", u * 11.5, u * 66.3); c.globalAlpha = 1; }
      c.fillStyle = "#0A0E14"; rr(c, u * 4, u * 73, u * 92, u * 9, u * 4.5); c.fill(); c.fillStyle = C2.gris; c.font = SANS(u * 3, 500); c.fillText("Posez votre question…", u * 9, u * 78.8);
    }, { parent: g, accent: coul, px: 190 });
    place(ecr, -2.7, 3.2);
    const cartes = ["SERVICES", "EVFTA", "DÉLAIS"].map((nom, i) => {
      const e = fenetre(kit, 2.5, 1.0, (c, W, H, et) => { c.fillStyle = et.on ? coul + "55" : "#0000"; c.fillRect(6, 6, W - 12, H - 12); c.fillStyle = et.on ? "#fff" : "#566275"; c.font = DISP(H * 0.42); c.fillText(nom, W * 0.1, H * 0.62); c.fillStyle = et.on ? coul : "#2a3342"; c.fillRect(W * 0.1, H * 0.76, W * 0.8, H * 0.05); }, { parent: g, accent: coul, px: 140 });
      return place(e, 1.5, 4.55 - i * 1.25, 0.1, -0.12);
    });
    const doc = ecran(3.2, 0.4, (c, w, h) => { c.fillStyle = "#9fb0c8"; c.font = SANS(h * 0.62, 500); c.fillText("documentation d'Anna", w * 0.08, h * 0.75); }, { parent: g, px: 130 }); doc.position.set(1.5, 5.45, 0.1); doc.userData.maj({});
    const inbox = fenetre(kit, 2.4, 1.7, (c, W, H, e) => {
      c.fillStyle = "#9fb0c8"; c.font = DISP(H * 0.2); c.fillText("ESPACE D'ANNA", W * 0.08, H * 0.24);
      if (e.on) { c.fillStyle = "#2a2146"; rr(c, W * 0.06, H * 0.36, W * 0.88, H * 0.52, H * 0.06); c.fill(); c.fillStyle = C2.rouge; c.beginPath(); c.arc(W * 0.14, H * 0.62, H * 0.06, 0, 7); c.fill(); c.fillStyle = C2.encre; c.font = SANS(H * 0.105, 600); c.fillText("Nouvelle demande", W * 0.22, H * 0.66); }
    }, { parent: g, accent: COUL.acier, px: 140 });
    place(inbox, 4.3, 2.6, 0.1, -0.2);
    const pk = sprite("#ffffff", 0.9, 0, g), bpos = new THREE.Vector3(-4.5, 2.2, 0.2), ipos = new THREE.Vector3(4.3, 2.7, 0.2);
    return (t) => {
      const n = Math.floor(REP.length * ramp(t, 4.4, 8.3));
      ecr.userData.maj({ q: t > 0.6, pt: t > 2.2 && t < 4.4 ? t - 2.2 : 0, n, b: q(ramp(t, 8.5, 9.1)) });
      cartes.forEach((c, i) => c.userData.maj({ on: t > 3.9 + i * 1.3 ? 1 : 0 }));
      inbox.userData.maj({ on: t > 10.1 });
      const f = ramp(t, 9.3, 10.1); pk.position.lerpVectors(bpos, ipos, f); pk.position.y += Math.sin(f * Math.PI) * 1.3; pk.material.opacity = f > 0 && f < 1 ? 1 : 0;
    };
  });

  // ─────────── 4 · accueil d'Anna (réplique 5)
  station(CX.accueil, 5, C2.orange, (g, coul) => {
    const cartes = [["ACTIONS URGENTES", 3, "", C2.rouge], ["DEVIS EN COURS", 7, "", C2.orange], ["PAIEMENTS ATTENDUS", 12400, " €", C2.vertEau]];
    const ecr = fenetre(kit, 8.2, 5.4, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = C2.encre; c.font = DISP(u * 5.2); c.fillText("BONJOUR ANNA", u * 5, u * 9); c.fillStyle = C2.gris; c.font = SANS(u * 2.2); c.fillText("Voici l'essentiel de votre matinée", u * 5, u * 14);
      cartes.forEach(([nom, v, suf, coul2], i) => {
        const x = u * (5 + i * 31.5), p = e.p[i];
        if (p <= 0) return;
        c.globalAlpha = Math.min(1, p * 2); c.fillStyle = "#1A212C"; rr(c, x, u * 19 + (1 - Math.min(1, p * 2)) * u * 4, u * 29, u * 27, u * 2); c.fill(); c.fillStyle = coul2; c.fillRect(x, u * 19 + (1 - Math.min(1, p * 2)) * u * 4, u * 29, u * 1.2);
        c.fillStyle = C2.gris; c.font = SANS(u * 2.1, 600); c.fillText(nom, x + u * 2.5, u * 27);
        c.fillStyle = coul2; c.font = DISP(u * (suf ? 8 : 11)); const val = Math.round(v * Math.min(1, p)).toLocaleString("fr-FR");
        c.fillText(val + suf, x + u * 2.5, u * 41); c.globalAlpha = 1;
      });
      // chiffre d'affaires du mois : barres
      c.fillStyle = "#1A212C"; rr(c, u * 5, u * 49, u * 90, u * 15, u * 2); c.fill(); c.fillStyle = C2.gris; c.font = SANS(u * 2.1, 600); c.fillText("CHIFFRE D'AFFAIRES DU MOIS", u * 7.5, u * 54.5);
      const bars = [0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.72, 0.9]; bars.forEach((b, i) => { const hh = u * 7 * b * e.b; c.fillStyle = i === 7 ? C2.vertEau : "#3a4a62"; c.fillRect(u * (8 + i * 10.4), u * 62 - hh, u * 7, hh); });
    }, { parent: g, accent: coul, px: 200 });
    place(ecr, 0, 3.1);
    return (t) => ecr.userData.maj({ p: [q(ramp(t, 1.6, 3.2)), q(ramp(t, 3.0, 4.6)), q(ramp(t, 4.6, 6.2))], b: q(ramp(t, 5.0, 6.5)) });
  });

  // ─────────── 5 · mail analysé par l'IA (réplique 6)
  station(CX.mail, 6, C2.violet, (g, coul) => {
    const BR1 = "Bonjour M. Girard, merci pour votre demande. Nous pouvons vous proposer 50 chaises en bois, livrées au Havre sous six semaines. Devis en pièce jointe.";
    const BR2 = "Bonjour Monsieur Girard, nous vous remercions de votre demande. Nous avons l'honneur de vous proposer 50 chaises en bois massif, livrables au Havre sous six semaines. Veuillez trouver ci-joint notre devis. Cordialement, Anna.";
    const mail = fenetre(kit, 4.4, 3.8, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = C2.gris; c.font = SANS(u * 3.3, 500); c.fillText("De : M. Girard · Atelier Girard", u * 6, u * 10); c.fillStyle = C2.encre; c.font = SANS(u * 4.4, 700); c.fillText("Devis chaises en bois · 50 unités", u * 6, u * 19);
      c.fillStyle = C2.gris; c.font = SANS(u * 3.6, 400); ecrit(c, "Bonjour, nous cherchons 50 chaises en bois massif, finition naturelle, à livrer au Havre pour mars. Pouvez-vous nous établir un devis ?", u * 6, u * 30, u * 88, u * 5.6);
      if (e.tags > 0) [["Demande de devis", coul], ["Priorité haute", C2.rouge], ["Mobilier · bois", C2.orange]].slice(0, e.tags).forEach(([tx, cc], i) => pastille(c, u * (6 + i * 31), u * 66, u * 29, u * 8.5, cc + "33", cc, tx, u * 2.7));
      if (e.scan > 0 && e.scan < 1) { const y = u * 20 + e.scan * u * 48; const gr = c.createLinearGradient(0, y - u * 8, 0, y + u * 1); gr.addColorStop(0, "#9B6BFF00"); gr.addColorStop(1, "#9B6BFFcc"); c.fillStyle = gr; c.fillRect(0, y - u * 8, W, u * 9); c.fillStyle = "#d6c2ff"; c.fillRect(0, y, W, u * 0.6); }
      if (e.scan > 0 && e.scan < 1) { c.fillStyle = coul; c.font = SANS(u * 2.6, 700); c.fillText("ANALYSE IA…", u * 6, u * 94); }
    }, { parent: g, accent: coul, px: 190 });
    place(mail, -3.0, 3.2, 0, 0.12);
    const brouillon = fenetre(kit, 4.8, 4.1, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = coul; c.font = DISP(u * 5); c.fillText("BROUILLON IA", u * 6, u * 10);
      c.fillStyle = C2.encre; c.font = SANS(u * 3.7, 500); ecrit(c, e.f ? BR2 : BR1, u * 6, u * 21, u * 88, u * 5.6, e.n);
      pastille(c, u * 6, u * 68, u * 26, u * 9, e.f ? coul : "#2a2146", e.f ? "#fff" : coul, "Plus formel", u * 3.2);
      pastille(c, u * 35, u * 68, u * 26, u * 9, "#2a2146", coul, "Plus court", u * 3.2);
      // onde vocale (dictée)
      if (e.v > 0) { c.fillStyle = C2.vertEau; for (let i = 0; i < 22; i++) { const hh = u * (1 + 4 * Math.abs(Math.sin(e.v * 9 + i * 0.9)) * (0.4 + 0.6 * Math.sin(i * 0.4 + 1)**2)); c.fillRect(u * (64 + i * 1.5), u * 72.5 - hh / 2, u * 0.9, hh); } c.fillStyle = C2.vertEau; c.font = SANS(u * 2.6, 600); c.fillText("Dictée", u * 64, u * 81); }
    }, { parent: g, accent: coul, px: 190 });
    place(brouillon, 2.8, 3.1, 0, -0.12);
    const lien = sprite(coul, 1.1, 0, g);
    return (t) => {
      mail.userData.maj({ scan: q(ramp(t, 0.5, 2.4), 40), tags: t > 3.0 ? 3 : t > 2.7 ? 2 : t > 2.45 ? 1 : 0 });
      const f = t > 5.35, n = f ? Math.floor(BR2.length * ramp(t, 5.4, 6.5)) : Math.floor(BR1.length * ramp(t, 2.9, 4.8));
      brouillon.userData.maj({ f, n, v: t > 6.0 ? q(t - 6.0, 30) + 0.01 : 0 });
      brouillon.scale.y = 1 + 0.03 * pulse(t, 5.2, 5.4, 5.4, 5.7);
      const a = ramp(t, 2.0, 2.8); lien.position.set(lerp(-1.0, 0.6, ramp(t, 2.4, 3.0)), 3.2, 0.2); lien.material.opacity = a * (1 - ramp(t, 3.0, 3.4));
    };
  });

  // ─────────── 6 · demande + fournisseurs (réplique 7)
  station(CX.demande, 7, C2.rouge, (g, coul) => {
    const dem = fenetre(kit, 2.5, 3.4, (c, W, H) => {
      c.fillStyle = C2.gris; c.font = DISP(H * 0.07); c.fillText("DEMANDE", W * 0.1, H * 0.1); c.fillStyle = C2.encre; c.font = SANS(H * 0.062, 700); ecrit(c, "Chaises en bois · 50 unités", W * 0.1, H * 0.2, W * 0.8, H * 0.075);
      c.fillStyle = C2.gris; c.font = SANS(H * 0.05, 500); c.fillText("Atelier Girard", W * 0.1, H * 0.46); c.fillText("Secteur : mobilier", W * 0.1, H * 0.54); c.fillText("Livraison : Le Havre", W * 0.1, H * 0.62);
      pastille(c, W * 0.1, H * 0.74, W * 0.8, H * 0.1, "#3a1d1b", coul, "à associer", H * 0.045);
    }, { parent: g, accent: coul, px: 150 });
    place(dem, -4.7, 3.1, 0, 0.18); dem.userData.maj({});
    const F = [["Atelier Bắc Ninh", "50", "VI · EN", "4,6", "Finitions soignées, réactif."], ["Hưng Yên Wood", "30", "VI · EN · ZH", "4,8", "Visité en 2024, très fiable."], ["Đồng Nai Mobilier", "100", "VI", "4,2", "Gros volumes, délais longs."]];
    const cartes = F.map(([nom, moq, lang, note, txt], i) => {
      const e = fenetre(kit, 2.55, 3.4, (c, W, H, et) => {
        c.fillStyle = et.best ? coul + "33" : "#0000"; c.fillRect(6, 6, W - 12, H - 12);
        c.fillStyle = et.best ? "#fff" : C2.encre; c.font = SANS(H * 0.062, 700); ecrit(c, nom, W * 0.09, H * 0.1, W * 0.84, H * 0.075);
        [["MOQ", moq + " pièces"], ["Langues", lang], ["Note terrain", "★ " + note + " / 5"]].forEach(([k, v], j) => { c.fillStyle = C2.gris; c.font = SANS(H * 0.042, 500); c.fillText(k, W * 0.09, H * (0.28 + j * 0.15)); c.fillStyle = C2.encre; c.font = SANS(H * 0.06, 600); c.fillText(v, W * 0.09, H * (0.28 + j * 0.15 + 0.065)); });
        c.fillStyle = C2.gris; c.font = SANS(H * 0.045, 400); ecrit(c, "« " + txt + " »", W * 0.09, H * 0.78, W * 0.82, H * 0.06);
        if (et.best) pastille(c, W * 0.09, H * 0.9, W * 0.82, H * 0.07, coul, "#fff", "Meilleure association", H * 0.04);
      }, { parent: g, accent: i === 1 ? coul : "#566275", px: 150 });
      return place(e, -1.9 + i * 2.8, 3.1, 0, 0);
    });
    // lien tendu vers la meilleure usine
    const lienA = new THREE.Vector3(-3.4, 3.1, 0.05), lienB = new THREE.Vector3(-0.4, 3.1, 0.05);
    const lien = kit.add(new THREE.CylinderGeometry(0.035, 0.035, 1, 10), additif("#ffd0c8", 0.9), 0, 0, 0, g, false);
    return (t) => {
      cartes.forEach((e, i) => { const a = easeOutBack(ramp(t, 1.5 + i * 0.9, 2.4 + i * 0.9)); e.scale.setScalar(Math.max(0.001, a)); e.position.x = -1.9 + i * 2.8 + (1 - ramp(t, 1.5 + i * 0.9, 2.5 + i * 0.9)) * 3; e.userData.maj({ best: i === 1 && t > 4.9 }); });
      const f = ramp(t, 4.3, 5.0), d = lienB.clone().sub(lienA); lien.visible = f > 0;
      lien.position.copy(lienA).addScaledVector(d, 0.5 * f); lien.scale.set(1 + 2 * pulse(t, 4.9, 5.0, 5.2, 5.6), Math.max(0.001, d.length() * f), 1 + 2 * pulse(t, 4.9, 5.0, 5.2, 5.6));
      lien.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); dem.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, 0.2, 1.1))));
    };
  });

  // ─────────── 7 · devis, facture, relance (réplique 8)
  station(CX.devis, 8, C2.orange, (g, coul) => {
    const LG = [["Chaises bois massif ×50", "3 250 €"], ["Contrôle qualité sur site", "300 €"], ["Transport Haïphong → Le Havre", "1 450 €"]];
    const devis = fenetre(kit, 3.3, 4.2, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = coul; c.font = DISP(u * 11); c.fillText("DEVIS", u * 7, u * 15); c.fillStyle = C2.gris; c.font = SANS(u * 4.2, 500); c.fillText("Atelier Girard · FOB Haïphong", u * 7, u * 22);
      LG.slice(0, e.l).forEach(([a, b], i) => { c.fillStyle = C2.encre; c.font = SANS(u * 4.3, 500); c.fillText(a, u * 7, u * (38 + i * 11)); c.textAlign = "right"; c.fillText(b, u * 93, u * (38 + i * 11)); c.textAlign = "left"; c.fillStyle = "#2a3342"; c.fillRect(u * 7, u * (41 + i * 11), u * 86, u * 0.4); });
      if (e.tot) { c.fillStyle = C2.gris; c.font = SANS(u * 4.2, 500); c.fillText("Total HT", u * 7, u * 77); c.fillText("Total TTC", u * 7, u * 87); c.textAlign = "right"; c.fillStyle = C2.encre; c.fillText("5 000 €", u * 93, u * 77); c.fillStyle = coul; c.font = SANS(u * 5, 700); c.fillText("6 000 €", u * 93, u * 87); c.textAlign = "left"; }
      if (e.env) pastille(c, u * 58, u * 4, u * 36, u * 9, C2.vertEau + "33", C2.vertEau, "✓ Envoyé", u * 4.4);
    }, { parent: g, accent: coul, px: 150 });
    place(devis, -4.2, 3.1, 0, 0.14);
    const fact = fenetre(kit, 3.3, 4.2, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = C2.encre; c.font = DISP(u * 11); c.fillText("FACTURE", u * 7, u * 15); c.fillStyle = C2.gris; c.font = SANS(u * 4.2, 500); c.fillText("N° 2025-014 · 6 000 € TTC", u * 7, u * 22);
      c.fillStyle = e.late ? C2.rouge : C2.gris; c.beginPath(); c.arc(u * 50, u * 55, u * 17, 0, 7); c.lineWidth = u * 1.6; c.strokeStyle = c.fillStyle; c.stroke();
      const ang = -Math.PI / 2 + e.h * Math.PI * 2; c.beginPath(); c.moveTo(u * 50, u * 55); c.lineTo(u * 50 + Math.cos(ang) * u * 13, u * 55 + Math.sin(ang) * u * 13); c.stroke();
      c.font = SANS(u * 5, 700); c.textAlign = "center"; c.fillText(e.late ? "En retard · J+7" : "Échéance", u * 50, u * 86); c.textAlign = "left";
    }, { parent: g, accent: "#566275", px: 150 });
    place(fact, 0, 3.1, 0, 0);
    const rel = fenetre(kit, 3.3, 4.2, (c, W, H, e) => {
      const u = W / 100;
      c.fillStyle = coul; c.font = DISP(u * 10); c.fillText("RELANCE", u * 7, u * 15); c.fillStyle = C2.gris; c.font = SANS(u * 4.2, 500); c.fillText("Automatique · orange", u * 7, u * 22);
      c.fillStyle = C2.encre; c.font = SANS(u * 4.2, 500); ecrit(c, "Bonjour M. Girard, sauf erreur de notre part, la facture 2025-014 reste à régler. Pouvez-vous nous confirmer son paiement ?", u * 7, u * 38, u * 86, u * 6.4);
      pastille(c, u * 7, u * 80, u * 52, u * 10, e.sent ? C2.vertEau + "33" : coul + "33", e.sent ? C2.vertEau : coul, e.sent ? "✓ Relance envoyée" : "Envoi programmé", u * 4.3);
    }, { parent: g, accent: coul, px: 150 });
    place(rel, 4.2, 3.1, 0, -0.14);
    const av = sprite("#ffffff", 0.9, 0, g);
    return (t) => {
      const e1 = easeOutBack(ramp(t, 0.0, 0.7)), e2 = easeOutBack(ramp(t, 3.0, 3.8)), e3 = easeOutBack(ramp(t, 4.5, 5.3));
      devis.scale.setScalar(Math.max(0.001, e1)); fact.scale.setScalar(Math.max(0.001, e2)); rel.scale.setScalar(Math.max(0.001, e3));
      devis.userData.maj({ l: t > 1.9 ? 3 : t > 1.3 ? 2 : t > 0.7 ? 1 : 0, tot: t > 2.1, env: t > 2.7 });
      fact.userData.maj({ late: t > 5.0, h: q(ramp(t, 3.8, 5.0), 40) });
      rel.userData.maj({ sent: t > 5.6 });
      const f = ramp(t, 2.5, 3.2), g2 = ramp(t, 5.0, 5.6);
      av.position.set(lerp(-2.6, -1.4, f) + g2 * 5.5, 3.1 + Math.sin(f * Math.PI) * 0.6, 0.3); av.material.opacity = (f > 0 && f < 1) ? 1 : 0;
    };
  });

  // ─────────── 9 · budget IA (réplique 10)
  station(CX.budget, 10, C2.orange, (g, coul) => {
    const LIG = [["Analyse du mail", "0,011 €"], ["Brouillon de réponse", "0,018 €"], ["Assistant du site", "0,006 €"]];
    const jauge = fenetre(kit, 4.6, 3.9, (c, W, H, e) => {
      const u = W / 100, cx = u * 50, cy = u * 52, r = u * 27;
      c.fillStyle = C2.gris; c.font = DISP(u * 6.5); c.textAlign = "center"; c.fillText("BUDGET IA CE MOIS", cx, u * 12);
      c.lineWidth = u * 7; c.lineCap = "round"; c.strokeStyle = "#263040"; c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15); c.stroke();
      const col = e.p > 0.8 ? C2.orange : C2.vertEau; c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * e.p)); c.stroke();
      c.fillStyle = C2.encre; c.font = DISP(u * 17); c.fillText(Math.round(e.p * 100) + " %", cx, cy + u * 3); c.fillStyle = C2.gris; c.font = SANS(u * 4.4, 500); c.fillText((e.p * 10).toFixed(2).replace(".", ",") + " € / 10 €", cx, cy + u * 12);
      if (e.al) { c.fillStyle = C2.orange + "33"; rr(c, u * 8, u * 72, u * 84, u * 9, u * 2); c.fill(); c.fillStyle = C2.orange; c.font = SANS(u * 4.4, 700); c.fillText("⚠ Alerte : 80 % du budget atteint", cx, u * 78.4); }
      c.textAlign = "left";
    }, { parent: g, accent: coul, px: 150 });
    place(jauge, 1.7, 3.1);
    const bulles = LIG.map(([a, b], i) => {
      const e = fenetre(kit, 2.7, 1.0, (c, W, H) => { c.fillStyle = C2.violet + "33"; c.fillRect(6, 6, W - 12, H - 12); c.fillStyle = C2.encre; c.font = SANS(H * 0.2, 600); c.fillText(a, W * 0.07, H * 0.42); c.fillStyle = C2.orange; c.font = SANS(H * 0.28, 700); c.fillText(b, W * 0.07, H * 0.8); }, { parent: g, accent: C2.violet, px: 140 });
      e.userData.maj({}); return place(e, -3.5, 4.5 - i * 1.3, 0, 0.18);
    });
    return (t) => {
      const p = ramp(t, 0.4, 3.3) * 0.82;
      jauge.userData.maj({ p: q(p, 100), al: t > 3.4 });
      bulles.forEach((b, i) => { b.scale.setScalar(Math.max(0.001, easeOutBack(ramp(t, 0.5 + i * 0.6, 1.2 + i * 0.6)))); });
      jauge.scale.setScalar(1 + 0.025 * pulse(t, 3.4, 3.5, 3.6, 4.2));
    };
  });

  return { update(t, R) { gens.forEach((f) => f(t, R)); } };
}
