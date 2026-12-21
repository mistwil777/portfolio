# ATLAS — script v4 (90 s) et storyboard, à valider

Format : 90 s · 16:9 · plan-séquence 3D · voix neuronale gratuite · musique électronique + bruitage complet
Couleurs : charte (anthracite #0E1013, bleu acier #9DB8DC, encre #E6E8EB) + lumières vives par étape : **cyan** = IA, **ambre** = code, **violet** = contrôle qualité, **bleu acier** = mémoire.
Effets : halos lumineux (bloom), particules, faisceaux volumétriques, profondeur de champ, flous de mouvement de caméra, hologrammes, étincelles de soudure.

| # | Temps | Voix off | Image 3D | Son |
|---|---|---|---|---|
| 0 | 0–4 s | — | Noir. Une étincelle cyan s'allume, trace la silhouette d'un robot en fil lumineux, qui se solidifie. Titre ATLAS en 3D métal, reflet qui balaie. | Montée de synthé, impact grave sur le titre |
| 1 | 4–12 s | Un besoin métier, c'est souvent un cahier des charges : des PDF, des pages web, des images. ATLAS commence par tout lire. | PDF, page web et image flottent en hologrammes ; scannés par un faisceau, ils se dissolvent en flux de particules vers un noyau lumineux. | Whoosh, scan électronique |
| 2 | 12–21 s | Il découpe le besoin en blocs, sépare ce qui relève de l'IA de ce qui relève du code, et vérifie qu'aucun bloc ne fait doublon. | Le noyau éclate en cubes : cyan (IA) et ambre (code) qui se rangent en deux rails lumineux ; deux cubes identiques fusionnent avec un flash. | Clics mécaniques rythmés, « ding » de fusion |
| 3 | 21–32 s | Pour chaque bloc, il interroge sa mémoire. Un agent existe déjà ? Il le réutilise. Sinon, ATLAS le fabrique : code, prompts, tests et contrat inclus. | Un cube cyan interroge un mur d'agents (balayage de recherche). Pas de résultat : chaîne d'assemblage, bras robotisés, étincelles de soudure, pièces qui s'emboîtent, quatre modules lumineux (code, prompts, tests, contrat) insérés dans le torse. | Servomoteurs, soudure, verrouillage |
| 4 | 32–42 s | Même rigueur pour les outils : réutiliser le catalogue, recommander une bibliothèque open source, ou générer l'outil, puis le ranger au catalogue. | Trois portails ; un outil teste chaque voie, le bon portail s'illumine ; l'outil créé rejoint une vitrine de catalogue. | Trois « pings » montants, porte qui s'ouvre |
| 5 | 42–56 s | Vient le contrôle qualité. Un juge relit le code, évalue l'agent sur des cas réels et le note sur cinq. En dessous de quatre, ATLAS analyse la cause, régénère, et recommence. | Portique violet : le robot est scanné, une note holographique « 3/5 » s'affiche en rouge, diagnostic en lignes de texte, le robot repart sur la chaîne, repasse : « 4,6/5 » vert. | Bourdon de scan, buzzer d'échec, puis carillon de réussite |
| 6 | 56–66 s | Les agents validés sont ensuite testés ensemble, sur le pipeline complet. Si la chaîne casse, ATLAS identifie l'agent fautif. Tout est tracé dans un tableau de bord. | Les robots se relient en chaîne par des faisceaux ; un maillon clignote en rouge puis se répare. Recul : écrans holographiques du tableau de bord (scores, courbes, historique). | Impulsions électriques, alarme brève, interface |
| 7 | 66–76 s | Chaque expérience validée enrichit une mémoire partagée, recherche sémantique et graphe de connaissances : à chaque projet, ATLAS s'améliore. | Plongée dans un cerveau-graphe : nœuds et liens bleu acier qui s'allument et se densifient, des souvenirs (agents, scores) s'y ancrent. | Nappe large, scintillements |
| 8 | 76–86 s | Le résultat : des agents indépendants, isolés, installables seuls ou en équipe. Et une bibliothèque ouverte, où chacun peut piocher pour ses propres projets. | Travelling arrière vertigineux sur une immense bibliothèque d'agents et d'outils ; une main/curseur en sélectionne un, qui part dans un colis vers « Mon projet ». | Montée musicale, whoosh final |
| 9 | 86–90 s | ATLAS. Votre cahier des charges devient une équipe d'agents, prête pour la production. | Outro : ATLAS en 3D, baseline, signature Wilfried Leroulier · Ingénieur IA. | Impact final, résonance |

Voix off : ~215 mots.

## Sources (dépôt ATLAS, code et docs)
- Lecture multiformat (PDF, HTML, images, texte) : platform/atlas-ingest
- Découpage IA/code : cdc-router · détection des doublons : atlas-coherence
- Fabrication du scaffold complet et contrat (check, init, install, tools.py, smoke tests) : agent-forge, contract-validator
- Outils catalogue → open source → génération → stockage catalogue : docs/e2e-pipeline.html, agent-forge, tool-forge
- Juge : test statique (lecture du code sans exécution), évaluation sur input réel, seuil 4/5, analyse LLM de la cause, re-génération : docs/e2e-pipeline.html, atlas-judge, improvement-advisor
- Test du pipeline complet, agent fautif, prêt pour production : docs/e2e-pipeline.html
- Tableau de bord (scores, diagnostics, historique) : tools/atlas-dashboard
- Mémoire RAG (Qdrant) + graphe de connaissances (NetworkX) : atlas-memory
- Agents indépendants, isolés (subprocess), composables : atlas-bus, README

Volontairement **non cités** car pas encore implémentés : boucle conversationnelle client (spec approuvée), confiance évolutive de la mémoire (en cours).
