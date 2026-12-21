// Contenu de « Qui je suis » : les rôles tenus et les compétences qu'ils apportent à un projet IA.
// Uniquement des faits déjà validés (texte du site et LinkedIn).
// Familles de compétences : la couleur d'un mot-clé dit de quelle famille il relève.
export const FAM = { terrain: 'Terrain', gestion: 'Gestion', humain: 'Humain', transmission: 'Transmission', technique: 'Technique' };

// Chaque rôle : ce qu'il m'a apporté, en mots-clés propres à ce poste.
export const ROLES = [
  { t: 'Exécutant', d: '2004 – 2010', p: 'Menuiserie apprise chez les Compagnons du Devoir, puis manœuvre et ouvrier qualifié en intérim dans le BTP.',
    k: [['Rigueur du compagnonnage', 'transmission'], ['Lire un plan, respecter une cote', 'terrain'], ['Sécurité sur chantier', 'terrain'], ['Le geste juste avant la vitesse', 'terrain'], ["S'adapter à chaque mission d'intérim", 'humain']] },
  { t: 'Entrepreneur', d: '2010 – 2021', p: "Commerces de textile en France et au Vietnam, cocréation d'un restaurant japonais, import-export.",
    k: [["Créer une activité de zéro", 'gestion'], ['Achats, marges et trésorerie', 'gestion'], ['Négocier avec les fournisseurs', 'gestion'], ['Logistique import-export', 'terrain'], ['Affaires en interculturel', 'humain']] },
  { t: 'Formateur', d: '2010 – 2027', p: "Professeur de français à Hanoï, formateur dans le secteur de l'animation, puis auteur d'un site de formation déployé dans tout Capgemini France.",
    k: [['Expliquer simplement le complexe', 'transmission'], ['Adapter le cours au niveau de chacun', 'transmission'], ['Former des animateurs', 'transmission'], ['Concevoir un parcours de formation', 'transmission'], ['Déployer un outil auprès des utilisateurs', 'technique']] },
  { t: 'Encadrant', d: '2017 – 2022', p: 'Animateur puis adjoint de direction en centres de loisirs, puis adjoint de magasin chez Carrefour.',
    k: [['Planifier les équipes et les horaires', 'humain'], ['Gestion des stocks et des rayons', 'gestion'], ['Écoute et service client', 'humain'], ['Relayer les décisions de la direction', 'humain']] },
  { t: 'Dirigeant', d: '2017 – 2021', p: 'Directeur de centres de loisirs et de colonies de vacances.',
    k: [['Responsabilité de mineurs', 'terrain'], ['Recruter et diriger une équipe', 'humain'], ['Construire un budget de séjour', 'gestion'], ['Gérer les imprévus', 'humain'], ['Relation avec les familles', 'humain']] },
  { t: 'Ingénieur IA', d: 'Depuis 2024', p: 'Alternance en R&D chez Capgemini, master IA en cours, fin en octobre 2027.', ia: true,
    k: [['Systèmes multi-agents', 'technique'], ['Fine-tuning LoRA / QLoRA', 'technique'], ['Souveraineté des données', 'technique'], ['Coûts mesurés par appel', 'gestion'], ['Évaluation systématique', 'technique']] }
];

export const LEAD = "Vingt ans de terrain m'ont fait passer par tous les rôles d'une entreprise, de l'exécution à la direction. C'est ce qui me permet aujourd'hui de concevoir une IA que chacun, dans votre équipe, comprend et utilise.";

// Une couleur par famille.
export const PAL = { vive: { terrain: '#ff7a59', gestion: '#ffd04d', humain: '#45dfa8', transmission: '#b9a6ff', technique: '#63b3ff' } };

// Panneau d'information (texte HTML net)
export const roleHTML = (r, pal) => `<time>${r.d}</time><h3>${r.t}</h3><p>${r.p}</p><div class="chips">${r.k.map(([t, f]) => `<span class="chip" style="--c:${pal[f]}" title="${FAM[f]}">${t}</span>`).join('')}</div>`;
