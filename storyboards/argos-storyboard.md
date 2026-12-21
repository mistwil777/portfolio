# Argos — histoire et storyboard (v2, validé)

**Durée visée** : ~78 s · voix Henri · musique libre + bruitages · plan-séquence 3D.
**Source** : audit du dépôt `mistwil777/Argos`, branche `main` (oct. 2026), 5 branches comparées.
**Univers visuel** : Argos, le géant aux cent yeux de la mythologie, qui veille sans dormir. Une constellation d'yeux lumineux au-dessus d'un océan d'information sombre ; ce qui est retenu monte en lumière, le bruit retombe. Pas de robots.

## Ce que fait réellement Argos (relevé dans le code)
- **Calibration par entretien** : on décrit son besoin (ou on dépose le cahier des charges d'un projet) ; un agent l'analyse, pose des questions pour combler les lacunes, situe le niveau (novice → expert) et crée l'arborescence des sujets avec leurs sources.
- **Découverte de sources** : l'intention est décomposée en axes de recherche ; des sources sont trouvées sur le web et validées.
- **Pipeline automatique, chaque étape déclenche la suivante** : collecte (flux RSS, API, sites surveillés, navigateur sans tête) → classification → score → synthèse → mémoire RAG.
- **Score de pertinence sans IA, à coût zéro** (similarité, lisibilité, réputation du domaine), plus un **score de fiabilité** par domaine et par article, et un **filtre de pertinence projet** calibré sur le bilan du projet.
- **Synthèses contrôlées** : chaque article devient une synthèse lisible ; un **juge IA** la note de 1 à 5 sur la fidélité (rien d'inventé), la complétude et la pertinence.
- **Veille ou apprentissage** : chaque passage est étiqueté selon le niveau et les objectifs d'apprentissage du lecteur.
- **Graphe de connaissances** enrichi à chaque nouvel article ; **audit nocturne** qui fusionne les doublons et réaffecte les articles mal classés.
- **Hygiène automatique** : doublons, sources mortes, articles jamais consultés sont nettoyés ; les cas douteux sont soumis à un humain.
- **Assistant, aussi à la voix** : un routeur décide de répondre depuis la base ou, si elle ne sait pas, de partir chercher de nouvelles sources.
- **Équipe** : projets partagés, membres, propositions de sources, briefings.
- **Dans l'IDE via MCP** : `search_veille`, `get_briefing`, `argos_ask`… le LLM du développeur consulte la veille à jour pendant qu'il code.
- Interface « cockpit » : briefing, veille, tendances, graphe de connaissances, librairie, projets.

## Script (voix off, ~160 mots)
1. Chaque jour, des milliers d'articles. Impossible de tout lire, dangereux de rater l'essentiel.
2. Argos commence par un entretien : vos sujets, votre niveau, vos objectifs. Ou le cahier des charges de votre projet.
3. Il trouve lui-même les sources, puis les surveille jour et nuit.
4. Chaque article est trié et noté : pertinence, fiabilité de la source, utilité pour le projet. Le bruit est écarté avant d'atteindre l'IA.
5. Les articles retenus deviennent des synthèses, qu'un juge vérifie : rien d'inventé, rien d'essentiel oublié.
6. Tout rejoint une mémoire et un graphe de connaissances, qui se nettoient et se réorganisent chaque nuit.
7. Votre veille suit votre progression : ce que vous maîtrisez déjà s'efface, ce qui vous fait avancer remonte.
8. Une question ? Posez-la, même à voix haute. Si la réponse n'est pas encore dans la base, Argos part chercher de nouvelles sources.
8 bis. En équipe, la veille s'organise autour du projet, avec un briefing commun.
9. Et grâce à MCP, l'IA de votre éditeur de code interroge directement cette veille à jour, pendant que vous codez.
10. Argos. Une veille qui ne dort jamais.

## Plans
| # | Temps | Image | Son |
|---|---|---|---|
| 0 | 0–4 s | Intro : « ARGOS », « La veille augmentée » | impact |
| 1 | 4–10 s | Un océan sombre de fragments (titres flous, flux) qui déferlent ; vertige | rumeur, flux |
| 2 | 10–17 s | Une bulle de dialogue ; questions et réponses s'empilent ; une jauge de niveau (novice → expert) se règle ; des branches de sujets poussent comme un arbre | pops, déclic |
| 3 | 17–23 s | Des yeux lumineux s'ouvrent un à un au-dessus de l'océan, chacun fixé sur une source | ouverture des yeux, nappe |
| 4 | 23–32 s | Les fragments passent trois portiques (pertinence, fiabilité, projet) : la majorité retombe en gris, quelques-uns montent en lumière | portiques, tri |
| 5 | 32–40 s | Un article retenu se condense en fiche ; un sceau violet « 4/5 · fidèle » s'y appose | condensation, tampon |
| 6 | 40–48 s | Les fiches rejoignent un graphe de connaissances 3D ; nuit : des nœuds doublons fusionnent, des fiches mortes s'éteignent | ambiance nocturne, fusions |
| 7 | 48–54 s | Un fil personnel : les nœuds maîtrisés pâlissent, les prochains à apprendre s'illuminent | montée |
| 8 | 54–60 s | Une onde vocale ; la question frappe le graphe : pas de réponse → de nouveaux yeux s'ouvrent au loin, de nouvelles sources arrivent, la réponse s'affiche | onde, ouverture des yeux |
| 8 bis | 60–65 s | Plusieurs silhouettes reliées au même projet ; un briefing commun s'affiche | carillon |
| 9 | 65–72 s | Un éditeur de code abstrait (lignes floues, jamais lisibles) ; un faisceau MCP le relie au graphe ; une réponse sourcée apparaît en marge | connexion, ding |
| 10 | 72–78 s | Les cent yeux restent ouverts sur la nuit ; carte de fin | impact final |

## Décisions
- Mythe d'Argos validé ; n8n retiré de la fiche ; assistant vocal ajouté (réplique 8).
