// Horaires de la vidéo ATLAS v2, dérivés des durées mesurées de la voix Henri (assets/voice2).
// VO[i] = [début, durée] de la réplique i+1. Toute animation se cale sur ces débuts.
const ECART = 0.47;
const DUREES = [8.424, 7.152, 12.0, 8.736, 12.0, 11.064, 8.184, 9.72, 5.904];
export const VO = [];
let t = 4.0;
for (const d of DUREES) { VO.push([+t.toFixed(2), d]); t += d + ECART; }
export const S = VO.map((v) => v[0]); // début de chaque scène 1..9 (index 0..8)
export const DURATION = 92.5;
