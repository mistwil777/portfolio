# mlOps — histoire et storyboard (v1, validé)

**Durée visée** : ~100 s · voix et style uniques (à choisir, différents des autres vidéos) · musique libre + bruitages · plan-séquence 3D.
**Source** : dépôt `mistwil777/mlOps`, branche la plus récente `chore/domain-agnostic` (23 nov. 2026, 118 commits), ~90 modules Python, 22 routeurs FastAPI, 18 pages SvelteKit, 14 commandes Claude Code, docs internes.
**Agnostique** : mlOps n'est lié à aucun domaine ni langage.
**Confidentialité Capgemini** : aucun code lisible, aucun nom de client ni de secteur client précis ; on parle de « données sensibles » et de « sites isolés ».

## Ce que fait réellement mlOps (relevé dans le code)
Une **usine à modèles souverains** : à partir d'un besoin client, elle produit des petits modèles spécialisés qui tournent 100 % en local, sans aucun appel cloud en production.

1. **Cadrage (Advisor)** : le besoin en texte libre ou un cahier des charges (PDF, DOCX) → architecture d'adaptateurs LoRA recommandée, sources de données validées (catalogue, pas d'URL inventée), alternatives, détection des chevauchements et des manques, paramètres suggérés selon le matériel réellement mesuré (benchmark tokens/s et latence).
2. **Ingestion multiformat** : code, PDF (tableaux), DOCX, images via OCR avec score de confiance ; agent `pair-forge` (extraire → nettoyer → générer → juger → mémoriser → corriger). Le brut est **immuable**.
3. **Qualité des données, le déterministe d'abord** : schéma, syntaxe (tree-sitter), qualité du texte (entropie, boilerplate), déduplication exacte puis sémantique, pertinence notée par un petit modèle et un second avis du grand seulement en zone grise ; clustering de couverture → recommandations ciblées de données manquantes.
4. **Correcteurs déterministes** : registre de correcteurs logiciels chargés selon le domaine et la tâche (agnostique) ; juge sémantique ; augmentation de données qui préserve le sens ; génération synthétique acceptée seulement si le logiciel la valide.
5. **Entraînement** : QLoRA / LoRA avec MLX sur Apple Silicon, chaque run tracé dans MLflow, suivi en direct, chien de garde des runs bloqués, file Celery + Redis, journal durable des jobs.
6. **Évaluation sans complaisance** : évaluateurs par domaine (exécution réelle du code > AST > ROUGE), comparaison à une référence cloud, tests statistiques (intervalles de confiance, McNemar), KPI de **sécurité** (hallucinations, fuite de données personnelles, résistance aux injections), de **robustesse** (stabilité selon la température, oubli catastrophique), de **conformité**.
7. **Porte de déploiement** : un modèle ne passe de « staging » à « production » que s'il franchit les seuils du projet ; sinon il ne sert pas.
8. **Livraison souveraine** : paquet Docker (Ollama + adaptateurs chargés à la demande + Qdrant préchargé + routeur), ou export embarqué pour site isolé ; rapport de conformité **NIS2 / AI Act / OIV** généré sans IA.
9. **Orchestrateur multi-adaptateurs** : une question → routage vers les bons spécialistes, appels en parallèle, synthèse.
10. **La boucle se referme** : retours de production (pouce, corrections) → RAG → au-delà d'un seuil, ré-entraînement déclenché ; mémoire corrective (SQLite + graphe Kuzu + Qdrant) qui rend le cadrage plus juste à chaque projet.
11. **Passerelle IA unique** : chaque appel est vérifié selon la classification du projet : interne → cloud autorisé ; confidentiel → anonymisé puis restauré localement ; secret → local uniquement. Chaque appel est audité **avant** d'être envoyé.
12. **Garde-fous d'architecture** : tests qui bloquent toute régression (domaine codé en dur, etc.), y compris pour l'IA qui code.

## Script (voix off, ~230 mots)
1. Certaines données ne doivent jamais quitter l'entreprise. Pourtant, ces équipes veulent aussi leur IA.
2. mlOps est une usine à modèles souverains : des petits modèles spécialisés, entraînés et servis entièrement en local.
3. Tout part du besoin du client. L'usine propose les spécialistes à entraîner, les sources de données fiables, et les réglages adaptés au matériel.
4. Code, PDF, documents scannés : tout est ingéré, et le brut n'est jamais modifié.
5. Puis la donnée est passée au crible, le déterministe d'abord : syntaxe, doublons, qualité. L'IA n'intervient que là où elle apporte vraiment.
6. Chaque modèle est entraîné, tracé, comparé à une référence, et mis à l'épreuve : hallucinations, fuites de données, injections, oubli.
7. Sous le seuil, il ne sort pas. Au-dessus, il est livré dans un paquet autonome, avec son rapport de conformité.
8. En production, un orchestrateur répond en appelant les bons spécialistes.
9. Et chaque retour du terrain enrichit la mémoire, jusqu'à déclencher un nouvel entraînement.
10. Même pendant la fabrication, chaque appel à une IA est filtré selon le niveau de confidentialité, et tracé avant d'être envoyé.
11. mlOps. L'IA sur mesure, sans rien céder sur la souveraineté.

## Plans
| # | Temps | Image | Son |
|---|---|---|---|
| 0 | 0–4 s | Intro « mlOps » | impact |
| 1 | 4–10 s | Un coffre-fort de données verrouillé ; des requêtes cloud lumineuses rebondissent sur sa paroi | souffle, choc sourd |
| 2 | 10–16 s | Le coffre s'ouvre sur une usine 3D compacte, ligne de production en lumière | machine qui démarre |
| 3 | 16–25 s | Un cahier des charges entre ; un plan d'architecture se déplie : 3 ou 4 modules-spécialistes, des sources validées s'accrochent, une jauge matériel règle les paramètres | papier, clics |
| 4 | 25–31 s | Fichiers de toutes formes (code, PDF, page scannée) descendent sur un tapis ; le bac « brut » se scelle sous verre | tapis, scellé |
| 5 | 31–43 s | Série de portiques déterministes (schéma, syntaxe, doublons, qualité) qui écartent les rebuts ; un seul portique « IA » plus loin | portiques, rejets, outil |
| 6 | 43–55 s | Chambre d'entraînement : les petites matrices LoRA se greffent sur un grand modèle gelé ; courbes MLflow ; banc d'essai qui bombarde le modèle (hallucination, fuite, injection, oubli) | montée, impacts |
| 7 | 55–63 s | Porte de déploiement : un modèle sous le seuil reste bloqué, un autre passe au vert et entre dans un conteneur avec un sceau « Conformité » | buzzer / validation |
| 8 | 63–71 s | Conteneur déployé sur un site isolé ; une question arrive, l'orchestrateur allume 2 ou 3 spécialistes en parallèle, réponse synthétisée | ping, accord |
| 9 | 71–80 s | Retours du terrain remontent en pouces et corrections vers une mémoire (graphe), une jauge se remplit et relance l'usine | boucle, carillon |
| 10 | 80–92 s | Passerelle à trois voies : interne → cloud ; confidentiel → texte masqué puis restauré ; secret → reste local ; un registre inscrit chaque appel avant envoi | trois tons, tampon |
| 11 | 92–100 s | Vue d'ensemble de l'usine qui tourne seule ; carte de fin | impact final |

## Décisions
- Validé par Wilfried : ~100 s ; vidéo générique (ni secteur client, ni référence cloud nommée) ; fiche portfolio à réécrire (souveraineté, passerelle à 3 niveaux, banc d'essai sécurité, porte de déploiement, conformité NIS2 / AI Act).
