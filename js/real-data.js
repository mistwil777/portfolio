// « Réalisations » : textes issus de l'audit du code et des précisions de Wilfried (content-realisations.md),
// technologies et exigences liées à chaque projet. Ordre : produire les modèles, les servir et les mesurer,
// fabriquer des agents, puis les produits.
export const INTRO = "De l'infrastructure souveraine jusqu'aux produits utilisés au quotidien, chaque projet est présenté par une courte vidéo.";
export const EX = { sov: ['Souveraineté', '#45dfa8'], cost: ['Coûts mesurés', '#ffd04d'], eval: ['Évaluation', '#63b3ff'], scripts: ["Les scripts d'abord", '#c9ced4'] };
export const PROJ = [
  { id: 'mlops', video: '1 min 36', credit: ['Industrial Cinematic', 'Kevin MacLeod'], t: 'MLOps', ctx: 'Capgemini · R&D', h: 'Une usine à petits modèles souverains, 100 % locaux en production.',
    p: "À partir du besoin, elle cadre l'architecture, ingère des données multiformats et les trie d'abord par des règles déterministes, puis entraîne chaque modèle et le soumet à un banc d'essai de sécurité et de robustesse. Seul un modèle qui franchit la porte de déploiement est livré, dans un paquet autonome avec son rapport de conformité NIS2 / AI Act, servi par un orchestrateur multi-adaptateurs ; les retours du terrain alimentent la mémoire et déclenchent le ré-entraînement. Une passerelle IA à trois niveaux (interne, confidentiel anonymisé, secret local) audite chaque appel avant son envoi.",
    tech: ['LoRA / QLoRA', 'MLX', 'MLflow', 'Qdrant', 'Ollama', 'Docker'], ex: ['sov', 'eval', 'scripts'] },
  { id: 'captain', video: '1 min 17', credit: ['Crash', 'Computer Music All-stars', '4.0'], t: 'CAPTAIN et TRACE', s: 'CAPTAIN · TRACE', ctx: 'Capgemini Engineering', h: "Héberger les modèles, les appeler au bon moment, mesurer leur qualité.",
    p: "CAPTAIN est le harnais qui héberge les modèles en interne derrière une API unique et les appelle selon le service demandé et le niveau de confidentialité de la donnée, avec ses artefacts intégrés. TRACE, indépendant de la production, en mesure la qualité : un golden set rejoué en sandbox isolée, un LLM juge, des alertes et des tableaux de bord.",
    tech: ['FastAPI', 'vLLM', 'Qdrant', 'Graphe de connaissances', 'LLM juge', 'Langfuse'], ex: ['sov', 'cost', 'eval'] },
  { id: 'atlas', video: '1 min 32', credit: ['Lifelike', 'Alexi Action'], t: 'ATLAS', ctx: 'R&D · Agentic Mesh', h: "Une usine qui fabrique des agents et des outils à partir d'un cahier des charges.",
    p: "ATLAS découpe le cahier des charges en blocs, confie chacun à l'agent existant capable de le traiter, puis fabrique et teste ceux qui manquent. Chaque réalisation validée rejoint une mémoire collective : plus ATLAS sert, plus il dispose d'agents réutilisables.",
    tech: ['Multi-agents', 'Graphe de connaissances', 'RAG', 'Qdrant', 'LLM juge'], ex: ['eval', 'scripts'] },
  { id: 'migrator', video: '1 min 18', credit: ['I Am a Robot (Dark Synthwave)', 'Alexi Action'], t: 'Migrator', ctx: 'Capgemini · MVP fonctionnel', h: 'Des agents qui migrent une base de code entière.',
    p: "Une chaîne d'agents spécialisés analyse le dépôt, migre le code, le compile, puis migre et valide les tests jusqu'à la vérification fonctionnelle. Quatre profils sont prêts : Java vers Python, Spring vers Django, C vers Python, Java 11 vers 21.",
    tech: ['Multi-agents', 'LangGraph', 'RAG'], ex: ['eval', 'cost'] },
  { id: 'argos', video: '1 min 25', credit: ['Inception', 'Terminus Void'], t: 'Argos', ctx: 'Veille augmentée', h: "Une veille qui suit votre niveau, celui de l'équipe, jusque dans l'IDE.",
    p: "Argos collecte et trie l'information, puis fait progresser la veille personnelle selon l'avancement et le niveau d'apprentissage de chacun. En équipe, elle s'organise autour d'un projet professionnel, et elle se branche au LLM de l'utilisateur pour qu'il travaille dans son IDE avec les dernières informations.",
    tech: ['MCP', 'RAG', 'FastAPI'], ex: ['cost'] },
  { id: 'declic', video: '1 min 32', credit: ['Perspective (Lofi Hip Hop)', 'Sappheiros'], t: 'Déclic', ctx: 'EdTech · en développement', h: "Un entraînement qui s'adapte à chaque élève, du collège au lycée.",
    p: "Déclic part des cours de l'élève, suit la maîtrise de chaque notion et de ses prérequis, et propose chaque jour un défi avec un retour guidé qui ne donne jamais la réponse d'emblée. Il fait revenir les notions fragiles au bon moment et apprend comment chaque professeur évalue, pour préparer des évaluations blanches ciblées.",
    tech: ['FastAPI', 'RAG', 'Graphe de connaissances', 'Répétition espacée'], ex: ['eval', 'cost'] },
  { id: 'cnl', video: '1 min 26', credit: ['Ghost (Abstract Electronic Drift)', 'Alexi Action'], t: 'CNL Sourcing', ctx: 'Client · en production', h: "Le site et l'outil de gestion sur mesure d'une société de sourcing France – Vietnam.",
    p: "Côté clients : un site en trois langues et un assistant IA qui répond tout de suite sur les services, les délais et la douane, puis oriente vers un devis. Côté fondatrice : un espace unique où l'IA analyse chaque mail et propose la réponse, ajustable d'un mot ou à la voix, avec les demandes, devis, factures et relances, les fiches fournisseurs notées après chaque mission et le suivi des livraisons de Haiphong au Havre. Sept automatisations n8n couvrent le cycle commercial, et le budget IA est suivi chaque mois.",
    tech: ['Next.js', 'Claude', 'RAG', 'n8n'], ex: ['cost'], link: ['cnlsourcing.com', 'https://cnlsourcing.com'] }
];
PROJ.forEach(p => { p.s = p.s || p.t; });

// Plans de métro : une ligne colorée par flux, des stations nommées, une légende. Fond qui change d'un projet à l'autre.
// L : [couleur, tracé SVG] · S : [x, y, nom, précision, position du nom (t b r l tr), couleur, grande station]
// N : [x, y, texte, couleur] · G : légende [[couleur, texte]] et sa position
const C = { g: '#1f2a37', o: '#e07b12', f: '#d6336c', b: '#2f6fde', t: '#0f9a80', v: '#7b5cd6' };
const FONDS = ['#d8f3e7', '#fbe1ee', '#e6ebff'];
const MAP = {
  mlops: { L: [[C.b, 'M930 150V300H300V150'], [C.f, 'M800 150v60H675v-60'], [C.g, 'M50 150h880']],
    S: [[50, 150, 'Cahier', 'des charges'], [175, 150, 'Adaptateurs', 'proposés'], [300, 150, 'Données', 'brutes'], [425, 150, 'Tri,', 'nettoyage'], [550, 150, 'Paires', "d'entraînement"], [675, 150, 'Fine-tuning', 'LoRA'], [800, 150, 'Évaluation', 'suivi MLflow'], [930, 150, 'Paquet', 'RAG + graphe', 't', C.g, 1]],
    N: [[737, 232, 'version après version', C.f], [615, 326, 'Retours de production → ré-entraînement', C.b]], G: [[[C.g, "Chaîne d'entraînement"], [C.f, 'Évaluation continue'], [C.b, 'Ré-entraînement']], 20, 268] },
  captain: { L: [[C.v, 'M676 128H800V195H930M676 270H800V195'], [C.b, 'M340 190V270H660'], [C.o, 'M356 190V136H660'], [C.f, 'M340 190V120H660'], [C.g, 'M70 190H340']],
    S: [[70, 190, 'Services', 'demandes métier', 'b'], [260, 190, 'CAPTAIN', 'harnais + artefacts', 't', C.g, 1], [660, 128, 'Modèles locaux', '', 'tr', C.g, 1], [660, 270, 'Cloud', 'données anonymisées', 'b'], [800, 195, 'TRACE', 'performances · retours · usage', 'l', C.v, 1], [930, 195, 'ROI', 'comité de direction', 'b', C.v]],
    N: [], G: [[[C.f, 'Donnée confidentielle'], [C.o, 'Donnée interne'], [C.b, 'Donnée publique'], [C.v, 'Mesure par TRACE']], 20, 290] },
  atlas: { L: [[C.b, 'M760 120V58H540v62'], [C.f, 'M860 250v80H600v-80'], [C.o, 'M540 120l60 60v70h260v-90l-40-40h-60'], [C.g, 'M85 120h845']],
    S: [[85, 120, 'Cahier des charges', '', 'b'], [220, 120, 'Lecture', 'PDF · web · images'], [380, 120, 'Découpage', 'blocs IA / code'], [540, 120, 'Mémoire', '', 'tr', C.g, 1], [760, 120, "Équipe d'agents", '', 'b'], [930, 120, 'Bibliothèque', 'ouverte à tous', 't', C.g, 1], [600, 250, 'Fabrication', '', 'b', C.o], [730, 250, 'Outils', '', 'b', C.o], [860, 250, 'Juge LLM', '', 'r', C.o], [730, 330, '', '', 't', C.f]],
    N: [[650, 40, 'Chaque agent validé rejoint la mémoire', C.b], [730, 366, 'Note < 4/5 → cause analysée, régénéré', C.f]], G: [[[C.g, 'Flux principal'], [C.o, 'Bloc sans agent : on le crée'], [C.f, 'Boucle qualité'], [C.b, 'Capitalisation']], 20, 290] },
  migrator: { L: [[C.f, 'M800 150V250H350V150'], [C.g, 'M80 150h840']],
    S: [[80, 150, 'Dépôt source', 'Java · C · Spring', 'b', C.g, 1], [200, 150, 'Analyse', 'du dépôt'], [350, 150, 'Migration', 'du code'], [500, 150, 'Compilation'], [650, 150, 'Migration', 'des tests'], [800, 150, 'Vérification', 'fonctionnelle'], [920, 150, 'Code cible', 'Python · Django · Java 21', 'b', C.g, 1]],
    N: [[575, 276, 'Échec → l\u2019agent concerné reprend', C.f], [500, 340, '4 profils : Java → Python · Spring → Django · C → Python · Java 11 → 21', C.g]], G: [[[C.g, "Chaîne d'agents"], [C.f, 'Boucle de reprise']], 20, 40] },
  argos: { L: [[C.t, 'M500 150L560 90H760L820 150'], [C.o, 'M500 150L560 210H760L820 150'], [C.g, 'M60 150H500M820 150H940']],
    S: [[60, 150, 'Sources', '', 'b', C.g, 1], [200, 150, 'Collecte'], [340, 150, 'Tri par LLM'], [460, 150, 'Validation', 'humaine', 'b', C.g, 1], [650, 90, 'Veille personnelle', 'selon votre niveau', 't', C.t], [650, 210, "Veille d'équipe", 'autour d\u2019un projet', 'b', C.o], [820, 150, 'MCP', '', 'b', C.g, 1], [940, 150, "Dans l'IDE", 'votre LLM à jour', 't', C.g, 1]],
    N: [], G: [[[C.g, 'Collecte et tri'], [C.t, 'Progression individuelle'], [C.o, 'Veille partagée']], 20, 270] },
  declic: { L: [[C.v, 'M230 150V60H880'], [C.f, 'M860 150V260H420V150'], [C.g, 'M60 150H860']],
    S: [[60, 150, 'Ses cours', '', 'b', C.g, 1], [230, 150, 'Notions', 'et prérequis', 'b'], [420, 150, 'Défi du jour'], [560, 150, 'Un indice'], [700, 150, 'Un autre'], [860, 150, 'La réponse', 'en dernier', 't', C.g, 1], [880, 60, 'Évaluation blanche ciblée', '', 't', C.v, 1]],
    N: [[555, 88, 'Le style d\u2019évaluation de chaque professeur', C.v], [640, 286, 'Les notions fragiles reviennent au bon moment', C.f]], G: [[[C.g, 'Défi guidé'], [C.f, 'Révision espacée'], [C.v, 'Préparation aux évaluations']], 20, 270] },
  cnl: { L: [[C.v, 'M530 150V60H830'], [C.o, 'M530 150V260H930'], [C.t, 'M80 150H530'], [C.g, 'M530 150H830']],
    S: [[80, 150, 'Site', 'FR · EN · VI', 't', C.t], [230, 150, 'Assistant IA', 'réponse immédiate', 't', C.t], [380, 150, 'Demande', 'de devis', 't', C.t], [530, 150, "Espace d'Anna", '', 'tr', C.g, 1], [680, 150, 'Devis', '', 'b'], [830, 150, 'Facture', 'relance auto', 'b', C.g, 1],
      [680, 60, 'Boîte mail', 'analyse IA, réponse proposée', 'b', C.v], [830, 60, 'Budget IA', 'suivi mensuel', 'r', C.v], [650, 260, 'Fournisseurs', 'notés par mission', 'b', C.o], [790, 260, 'Haiphong', '', 'b', C.o], [930, 260, 'Le Havre', '', 'b', C.o, 1]],
    N: [], G: [[[C.t, 'Côté clients'], [C.g, 'Gestion'], [C.v, 'IA'], [C.o, 'Fournisseurs et transport']], 20, 270] }
};
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const schemaSVG = (p, i = 0) => {
  const m = MAP[p.id]; if (!m) return '';
  const lab = ([x, y, t, sub = '', pos = 't']) => { if (!t) return '';
    const [lx, ly, an] = { t: [x, y - (sub ? 42 : 22), 'middle'], b: [x, y + 32, 'middle'], r: [x + 22, y + 6, 'start'], l: [x - 22, y + 6, 'end'], tr: [x + 18, y - 22, 'start'] }[pos];
    const sy = pos === 't' ? y - 22 : ly + 19;
    return `<text x="${lx}" y="${ly}" text-anchor="${an}">${esc(t)}</text>${sub ? `<text class="s" x="${lx}" y="${sy}" text-anchor="${an}">${esc(sub)}</text>` : ''}`; };
  const st = ([x, y, , , , c = C.g, big]) => big ? `<rect x="${x - 15}" y="${y - 15}" width="30" height="30" rx="15" stroke="${c}" stroke-width="5"/>` : `<circle cx="${x}" cy="${y}" r="11" stroke="${c}"/>`;
  const [items, gx, gy] = m.G;
  return `<svg class="schema metro" style="background:${FONDS[i % FONDS.length]}" viewBox="0 0 1000 400" role="img" aria-label="Plan des flux de ${esc(p.t)} : ${esc(m.S.filter(s => s[2]).map(s => s[2]).join(', '))}">`
    + `<g fill="none" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">${m.L.map(([c, d]) => `<path stroke="${c}" d="${d}"/>`).join('')}</g>`
    + `<g fill="#fff" stroke-width="4">${m.S.map(st).join('')}</g><g class="lb">${m.S.map(lab).join('')}</g>`
    + m.N.map(([x, y, t, c]) => `<text class="n" x="${x}" y="${y}" fill="${c}">${esc(t)}</text>`).join('')
    + `<g class="lg">${items.map(([c, t], k) => `<rect x="${gx}" y="${gy + k * 24}" width="14" height="14" rx="3" fill="${c}"/><text x="${gx + 22}" y="${gy + k * 24 + 12}">${esc(t)}</text>`).join('')}</g></svg>`;
};
export const TECH = [...new Set(PROJ.flatMap(p => p.tech))];

const chips = p => `<div class="chips">${p.ex.map(k => `<span class="chip" style="--c:${EX[k][1]}">${EX[k][0]}</span>`).join('')}${p.tech.map(t => `<span class="chip o">${t}</span>`).join('')}</div>`;
const meta = p => `<p class="meta">${p.link ? `<a href="${p.link[1]}" target="_blank" rel="noopener">${p.link[0]}</a>${p.video ? '' : ' · '}` : ''}${p.video ? vthumb(p) : 'Vidéo en préparation'}</p>`;
// Vignette cliquable : rend la vidéo visible au premier coup d'œil
const vthumb = p => `<button type="button" class="vbtn vthumb" data-video="${p.id}" aria-label="Lire la vidéo de présentation de ${p.t} (${p.video})"><span class="vimg"><img src="assets/video/${p.id}-thumb-400.webp" srcset="assets/video/${p.id}-thumb-400.webp 400w, assets/video/${p.id}-thumb-800.webp 800w" sizes="300px" width="400" height="225" loading="lazy" decoding="async" alt=""><span class="vplay" aria-hidden="true"></span></span><span class="vcap">▶ Voir la vidéo · ${p.video}</span></button>`;
// Fiche HTML (prototypes) et bloc de texte de la version retenue
export const ficheHTML = (p, i) => `<small>${String(i + 1).padStart(2, '0')} / ${String(PROJ.length).padStart(2, '0')} · ${p.ctx}</small><h3>${p.t}</h3><p>${p.h}</p>${chips(p)}${meta(p)}`;
export const textHTML = (p, i) => `${schemaSVG(p, i)}<small>${String(i + 1).padStart(2, '0')} / ${String(PROJ.length).padStart(2, '0')} · ${p.ctx}</small><h3>${p.t}</h3><p class="h">${p.h}</p><p class="d" id="rd-${p.id}">${p.p}</p><button class="rmore" type="button" aria-expanded="false" aria-controls="rd-${p.id}">En savoir plus</button>${p.video ? `${chips(p)}<div class="side v">${meta(p)}</div>` : `<div class="side">${chips(p)}${meta(p)}</div>`}`;
