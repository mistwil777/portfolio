# ATLAS — script voix off et storyboard (v3, à valider)

Durée cible 60 s · 16:9 · voix off synthétique FR · animations schématiques · ~133 mots (≈ 2,4 mots/s)
Angle : ATLAS = **usine à agents**. Les agents sont représentés par de **petits robots** au trait.

| # | Temps | Voix off | Image (schéma animé) |
|---|---|---|---|
| 0 | 0–2 s | *(silence)* | **Intro gabarit** : carton « ATLAS » + « Usine à agents IA ». Réutilisé pour les 6 autres projets. |
| 1 | 2–7 s | Vous avez un besoin, décrit dans un cahier des charges. | Une feuille « Cahier des charges » au centre, grande typo. |
| 2 | 7–15 s | ATLAS est une usine à agents. Il lit votre cahier des charges et le découpe en tâches, IA ou code. | La feuille entre dans une usine stylisée ; elle ressort en blocs qui se rangent en deux colonnes « IA » / « Code ». |
| 3 | 15–25 s | Pour chaque tâche, il cherche d'abord un agent qui existe déjà. S'il n'en trouve pas, il en fabrique un nouveau, puis le teste. | Une étagère de petits robots : un robot existant est pris pour une tâche ; pour une autre, l'étagère est vide → un robot s'assemble sur un tapis → coche « Testé ». |
| 4 | 25–33 s | Même logique pour les outils : réutiliser l'existant, recommander une bibliothèque open source, et ne créer qu'en dernier recours. | Trois portes en cascade : « Catalogue » → « Open source » → « Création ». Une clé à molette passe par la première porte qui convient. |
| 5 | 33–39 s | Chaque agent produit est évalué, puis mémorisé : le catalogue grandit à chaque projet. | Le nouveau robot passe devant une balance (note), puis rejoint l'étagère, qui s'allonge. |
| 6 | 39–45 s | Résultat : des agents et des outils indépendants, utilisables seuls ou en équipe. | Un robot seul, puis trois robots reliés en équipe. |
| 7 | 45–55 s | Et cette bibliothèque est ouverte : n'importe qui peut y piocher un agent ou un outil, et le télécharger pour ses propres projets. | Plan large : la bibliothèque de robots et d'outils ; une personne (silhouette au trait) s'approche, choisit un robot et une clé à molette, qui partent dans une boîte avec une flèche de téléchargement vers « Mon projet ». |
| 8 | 55–60 s | ATLAS : votre cahier des charges devient une équipe d'agents. | **Outro gabarit** : « ATLAS », baseline, signature « Wilfried Leroulier · Ingénieur IA ». |

Total voix off : 133 mots.

## Sources (dépôt ATLAS)
- Découpage IA/code, recherche d'agent existant : cdc-router
- Fabrication d'agent : agent-forge · test : contract-validator (ex agent-tester)
- Outils « catalogue → open source → génération » : agent-forge (`_find_open_source`), tool-forge
- Évaluation : atlas-judge · mémoire/capitalisation : atlas-memory
- Agents = packages indépendants, installables seuls, composables via atlas-bus

## Style (charte du site, validée)
- Couleurs : EN ATTENTE (fuchsia ou menthe adoucis, choix de Wilfried). Lilas #B8B0FF/noir/blanc utilisés pour les planches v1 uniquement.
- Polices : titres Big Shoulders Display 800 · texte Work Sans · accents (légendes) Libre Caslon Text (Google Fonts).
- Rendu final bloqué tant que la palette n'est pas transmise.
- Grandes typos, aplats pleine largeur ; schémas au trait noir sur lilas, ou blanc/lilas sur noir.
- Robots : petits, géométriques, au trait, tous sur le même modèle (variation par un picto sur le torse).
