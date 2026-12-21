# Déclic — histoire et storyboard (v3, validé)

**Durée visée** : ~90 s · voix Denise · musique libre + bruitages · plan-séquence 3D.
**Source** : dépôt `mistwil777/declic` (branche `main`, déc. 2026), code et 29 décisions d'architecture (le README est en retard : il annonce SvelteKit, le site est en React) ; site https://declic-topaz.vercel.app.
**Univers visuel** : celui du site, nuit néon façon ville japonaise en pixel art, accents rose et cyan, mascotte **Neko-sensei** (le chat professeur du site), étiquettes en japonais. Pas de robots.

## Ce que fait réellement Déclic (audit approfondi du code, 54 modules)
- **Génère de vrais cours** : pour chaque chapitre, une fiche de cours classique qui suit la leçon, avec exemples résolus et visuels adaptés à la matière (courbes calculées par le code, donc jamais fausses ; illustrations libres Wikimedia), puis une série d'exercices sur de vrais documents (Wikisource, Insee). Questions de cadrage avant la génération.
- **Cours modifiables** : l'élève peut demander d'ajuster ou de remplacer un document ; la modification n'est appliquée que si tous les exercices restent valides, l'ancienne version est conservée.
- **Identifie les faiblesses** : maîtrise suivie par notion du programme officiel (6e → terminale), prérequis d'abord ; besoins détectés sur les critères de méthode (justifier, citer, conclure, éléments attendus).
- **Propose quoi travailler** : vise l'évaluation à venir la plus proche saisie par l'élève ; sans évaluation, la notion suivante du programme officiel ; conseil du jour ; évaluations blanches sur les notions récentes, les plus faibles d'abord.
- **S'adapte au rythme** : temps passé mesuré par matière ; le nombre de questions d'un chapitre est calculé selon le temps que met l'élève ; attente estimée affichée pendant la génération.
- **Retour guidé qui ne donne jamais la réponse** : le modèle classe seulement ; texte fait de messages fixes, d'indices et de citations de l'élève ; renvoi au passage exact de sa leçon ; garde-fou contre dates et chiffres inventés ; corrigé et rappel de cours à la demande.
- **Révision espacée** (FSRS) des notions fragiles.
- **Profil interne de chaque professeur**, appris de ses copies corrigées, pour des évaluations blanches à sa manière.
- **Bibliothèque** : les bons documents sont réutilisés, recherche hybride plein texte + vecteurs.
- **Espace parent** (progression, journal, sans note) ; **console d'administration** (santé, coûts, erreurs) ; budget d'environ 10 € d'IA par mois, coût réel de chaque appel.

## Vu dans l'application en ligne (compte élève, consultation seule)
- **Accueil** : Neko-sensei donne le conseil du jour ; méthode en 4 étapes affichée (J'affirme · Je prouve avec le document · « Donc » · Je conclus) ; « Pas de contrôle à venir : je te propose la suite du programme… » ; « À réviser aujourd'hui » (questions à refaire de mémoire) ; contrôle passé → ranger le chapitre en bibliothèque.
- **Chapitre** : vraie leçon d'abord (L'essentiel, schéma, tableau, À retenir, Méthode, Exemples résolus « Je vois / Je sais / Je relie / Je conclus », Pièges), « le chrono ne tourne pas » pendant la lecture ; puis exercices chronométrés (20 min pour le chapitre) ; sélectionner un passage du document pour le citer ; « Demander une meilleure version », « Signaler une erreur ».
- **Nouveau chapitre** : matière, thème, ce que dit le cours, photo ou PDF du cours (10 pages), relu par l'élève ; « Proposer un cours » préremplit la suite du programme.
- **Mes contrôles** : prochains contrôles + « ce que le professeur attend » ; copies corrigées en photo (la note et le nom ne sont jamais gardés) ; évaluation blanche chronométrée, sans indice, bilan à la fin.
- **Ma fiche** : classe 6e → terminale, centres d'intérêt (exemples choisis selon ce que l'élève aime), durée de séance préférée, indices « seulement si je bloque » ou « dès le début », rappels de révision, **aménagements dys / PAP / PPS** (temps majoré d'un tiers, texte plus grand) ; établissement, ville et besoins particuliers **jamais envoyés à l'IA**.
- **Mon parcours** : chaque essai de chaque question, sans note. **Bibliothèque** : chapitres rangés, nouveaux exercices sur la même leçon. **Espace parent** protégé par ses propres identifiants, fermeture auto après 15 min.

## Script (voix off Denise, ~210 mots, ~95 s)
1. Au lycée comme au collège, il ne suffit plus de savoir : il faut justifier, exploiter un document, conclure.
2. Déclic part de la leçon photographiée par l'élève, et en fait un vrai cours : l'essentiel, des schémas, des exemples résolus, les pièges à éviter.
3. Puis une série d'exercices sur d'authentiques documents. Un passage ne convient pas ? L'élève le fait modifier, sans rien casser.
4. Une évaluation approche ? Déclic la prépare en priorité. Sinon, il suit le programme officiel, notion après notion.
5. Il s'adapte à chacun : son rythme, ses centres d'intérêt, ses aménagements. Et rien de ce qui l'identifie n'est jamais confié à l'IA.
6. L'élève répond. Déclic ne donne jamais la réponse : il pointe ce qui manque, cite sa phrase, et le renvoie au bon passage de sa leçon. Aucun chiffre inventé ne passe.
7. Chaque notion est suivie avec ses prérequis : les faiblesses sont repérées, et reviennent au bon moment, avant d'être oubliées.
8. Il apprend comment chaque professeur interroge et corrige, pour des évaluations blanches à sa manière.
9. Les parents suivent les progrès, sans note et sans pression. Le tout pour une dizaine d'euros d'IA par mois.
10. Déclic. Un vrai professeur particulier, qui apprend à raisonner.

## Plans
| # | Temps | Image | Son |
|---|---|---|---|
| 0 | 0–4 s | Intro « DÉCLIC » | impact |
| 1 | 4–10 s | Ville néon (images du site) ; enseignes « Justifier », « Exploiter », « Conclure » | néons |
| 2 | 10–20 s | Une leçon photographiée se déplie en fiche de cours 3D : titres, exemple résolu, courbe qui se trace | scan, tracé |
| 3 | 20–28 s | Cartes d'exercices sur documents réels ; un document est remplacé, les exercices restent cochés verts | papier, coche |
| 4 | 28–35 s | Calendrier : « Contrôle jeudi » s'allume et tire un chapitre ; sinon un chemin de notions du programme officiel | carillon |
| 5 | 35–43 s | Fiche élève : chrono de séance qui s'ajuste, bulles d'intérêts (manga, cuisine…) qui colorent les exemples, texte qui s'agrandit (aménagement) ; un cadenas garde nom et établissement hors de l'IA | tic-tac, verrou |
| 6 | 41–53 s | Réponse, éléments verts / manque en pointillés, citation surlignée, fil vers la leçon ; un chiffre inventé bloqué | coches, buzzer |
| 7 | 53–62 s | Graphe de notions 3D ; faiblesses rouges, prérequis dessous ; horloge, retour, passage au vert | montée |
| 8 | 62–70 s | Copie corrigée → profil professeur → évaluation blanche | tampon |
| 9 | 70–80 s | Espace parent, courbes douces sans note ; compteur ≈ 10 €/mois | carillon doux |
| 10 | 80–90 s | Neko-sensei et les plats du site ; carte de fin | impact final |

## Décisions
- Validé : Neko-sensei en personnage, données fictives uniquement, fiche portfolio inchangée.
- D'autres univers visuels viendront pour que chaque élève ait le sien : la vidéo ne le promet pas (pas encore codé), mais ses couleurs et décors sont regroupés dans un seul fichier de thème pour pouvoir en tourner une variante plus tard sans tout refaire.
