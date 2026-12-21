# CAPTAIN · TRACE — histoire et storyboard (v1, validé)

**Durée visée** : ~80 s · voix et style uniques (différents des 6 autres vidéos) · musique libre + bruitages · plan-séquence 3D.
**Sources** : `mistwil777/captain-harness` (main, 16 déc. 2026, 41 commits, 145 tests) et `mistwil777/trace` (main, 2 déc. 2026, 8 commits). Wilfried signale que les derniers commits ne sont peut-être pas poussés.
**Confidentialité Capgemini** : aucun code lisible, aucun nom de client ni d'infrastructure précise (« serveurs GPU internes »), noms internes d'artefacts non affichés.

## Ce que font réellement les deux briques (relevé dans le code)
**CAPTAIN** : le harnais qui héberge les petits modèles en interne et les rend utilisables par tous les services.
- **API unique, agnostique** (compatible OpenAI) devant n'importe quel modèle interne : changer de modèle ne change rien pour les services.
- **Routage à trois niveaux** : un outil logiciel si la demande est une action connue (convertir, extraire, fusionner…) ; sinon le petit modèle interne si la base documentaire répond avec assez de confiance ; sinon le cloud. **Règle absolue** : une donnée confidentielle ne quitte jamais le réseau. Invariant affiché : coût total < coût du tout-cloud.
- **Confidentialité effective** = le niveau le plus strict entre la requête, la session et le projet ; plafond par clé d'API ; blocage tracé.
- **Barrières de sécurité** : authentification par clé, détection de contenu sensible, validation RGPD (données personnelles refusées), RBAC.
- **RAG** par service (Qdrant) + **graphe de connaissances** (entités et relations extraites des documents) ; boucle agent RAG → graphe → modèle, exécutée en tâches asynchrones, état en base.
- **Catalogue d'artefacts IA** (~190 compétences prêtes : revue, présentation, analyse d'impact, gestion de tickets…) branchés dynamiquement.
- **Interface** : projets, corpus, prompts, réglages du routage, bac à sable, page TRACE.
- Chaque exécution pousse vers TRACE ses métriques de qualité (score RAG, risque d'hallucination, raison d'arrêt, latence, jetons).

**TRACE** : la couche de mesure et d'amélioration, indépendante de la production.
- **Observation** des métriques et des retours utilisateurs, anonymisés à la source (identifiants hachés, conservation limitée).
- **Golden set** par domaine (questions de référence), rejoué dans une **sandbox isolée** de la production.
- **LLM juge** : fidélité, exactitude, ancrage dans les sources → verdict réussite / échec.
- **Alertes recalculées en temps réel** : latence, taux d'erreur (avertissement / critique).
- **Tableau de bord** par domaine : volumes 24 h / 7 j, latence moyenne et p95, erreurs, satisfaction, alertes ; rapport de contexte (scores RAGAS) ; traces Langfuse.
- **TRACE ne touche jamais la production directement** (contrat d'API).

## Script (voix off, ~190 mots)
1. Une grande entreprise d'ingénierie veut l'IA partout, sans qu'une seule donnée sensible ne sorte de ses murs.
2. CAPTAIN est le harnais qui rend cela possible : il héberge les modèles en interne, derrière une seule porte d'entrée.
3. Chaque demande est aiguillée au plus juste : un simple outil quand il suffit, le modèle interne quand il sait, le cloud seulement quand c'est permis.
4. Car une donnée confidentielle ne quitte jamais le réseau. Le niveau le plus strict s'applique, toujours.
5. Avant même d'atteindre un modèle, les données personnelles et les contenus sensibles sont arrêtés.
6. Pour répondre, CAPTAIN s'appuie sur les documents de chaque service et sur un graphe qui relie leurs connaissances. Près de deux cents compétences prêtes s'y branchent.
7. Et chaque réponse laisse une trace. TRACE observe tout, sans jamais toucher la production.
8. Des questions de référence sont rejouées à l'écart, notées par un juge : fidèle, exacte, appuyée sur ses sources.
9. Au moindre décrochage, une alerte se lève. Les tableaux de bord montrent ce qui marche, et ce qui doit progresser.
10. CAPTAIN et TRACE. Une IA souveraine, mesurée, qui s'améliore.

## Plans
| # | Temps | Image | Son |
|---|---|---|---|
| 0 | 0–4 s | Intro « CAPTAIN · TRACE » | impact |
| 1 | 4–10 s | Un campus d'ingénierie en volume, des dizaines de services lumineux ; une enceinte transparente l'entoure | ambiance, bourdon |
| 2 | 10–16 s | Au centre, une tour-harnais s'élève ; une seule porte d'entrée où convergent les demandes | montée mécanique |
| 3 | 16–26 s | Aiguillage à trois voies en rails lumineux : outil (court), modèle interne (moyen), cloud (sort par une écluse) | aiguillages, whoosh |
| 4 | 26–32 s | Une demande « confidentielle » tente l'écluse cloud : la porte se verrouille, elle repart vers le modèle interne | verrou lourd |
| 5 | 32–38 s | Portiques de sécurité : des fragments personnels sont interceptés et dissous | scanner, rejet |
| 6 | 38–48 s | Bibliothèque de documents + graphe 3D de connaissances ; une constellation de ~190 petites tuiles-compétences vient s'emboîter sur la tour | carillons, clics |
| 7 | 48–54 s | Chaque réponse émet un fil lumineux vers un observatoire à l'écart : TRACE ; une vitre sépare les deux mondes | ping, verre |
| 8 | 54–64 s | Dans un bac à sable isolé, des questions de référence sont rejouées ; un juge affiche trois jauges (fidélité, exactitude, ancrage) et un verdict | tic, tampon |
| 9 | 64–74 s | Courbes de latence et d'erreurs ; une courbe franchit un seuil, alerte rouge ; tableau de bord par domaine | alarme brève, tableau |
| 10 | 74–80 s | Vue d'ensemble tour + observatoire reliés ; carte de fin | impact final |

## Décisions
- Validé par Wilfried sans réponse aux points ouverts, donc par défaut : pas de ROI (absent du code poussé) ni dans la vidéo ni dans la fiche ; catalogue cité en nombre (~190), aucun nom affiché ; production sur le code poussé.
