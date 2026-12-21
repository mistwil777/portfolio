# Migrator — histoire et storyboard (v2, validé)

**Durée visée** : ~65 s · voix Henri · musique libre + bruitages · plan-séquence 3D.
**Source** : audit du dépôt `mistwil777/migrator`, branche la plus récente `refactor/docker-api-architecture` (janv. 2026), code lu au-delà du README.

## Ce que fait réellement Migrator (relevé dans le code)
- **Un graphe LangGraph de 10 étapes**, chacune confiée à un agent manager : scan → analyse → dépendances → ingestion → contrat fonctionnel → couverture de tests → migration des tests → validation des tests → migration du code → compilation.
- **Le jumeau numérique (phase 0)** : chaque fichier source devient un « digital twin » (classe, imports, framework de test, nombre de tests, complexité). Tout le pipeline travaille sur ces jumeaux.
- **Outils déterministes d'abord** : javalang (arbre syntaxique), Checkstyle et PMD (qualité), NetworkX (graphe de dépendances qui fixe l'ordre de migration : `User` avant `UserService`), `ast.parse` (compilation), Maven / Gradle / pytest (tests), correcteur d'imports.
- **IA ciblée** : génération et correction du code (AWS Bedrock, Nova Pro pour les corrections ; Groq), enrichies par une mémoire RAG (Weaviate) propre à chaque profil.
- **Filet de sécurité** : tests générés si absents ; contrat fonctionnel extrait de l'application par un crawler.
- **Boucle de correction** : les rapports d'erreur réécrivent la consigne, l'agent retente.
- **Harnais de conformité** : tests Java d'origine et tests Python migrés exécutés puis comparés.
- **Tour de contrôle** (Streamlit) : jumeaux, comparaison Java → Python, taux de succès, tentatives moyennes, motifs d'erreurs, mémoire RAG.
- **4 profils** : Java → Python, Spring → Django, C → Python, Java 11 → 21.

## Script (voix off, ~140 mots)
1. Migrer une application entière, c'est des mois de travail et un risque à chaque ligne.
2. Migrator commence par en créer le jumeau numérique : chaque classe, ses dépendances, ses tests, sa complexité.
2 bis. Puis il parcourt l'application en marche et en relève le contrat fonctionnel : chaque page, chaque formulaire, chaque bouton. C'est la promesse à tenir.
3. Un graphe LangGraph orchestre ensuite dix agents, de l'analyse à la compilation.
4. Partout où une règle suffit, ce sont des outils déterministes : analyse syntaxique, graphe de dépendances qui fixe l'ordre de migration, compilation, exécution des tests.
5. L'IA n'intervient que pour écrire et corriger le code, guidée par une mémoire propre à chaque migration.
6. Pas de tests ? Ils sont générés avant de migrer. Une erreur ? Le rapport réécrit la consigne, et l'agent recommence.
7. À la fin, deux preuves : les tests d'origine et les tests migrés donnent le même résultat, et le contrat fonctionnel est respecté. Même comportement, ou rien ne passe.
8. Java vers Python, Spring vers Django, C vers Python, Java 11 vers 21. Migrator.

## Plans
| # | Temps | Image | Son |
|---|---|---|---|
| 0 | 0–4 s | Intro : « MIGRATOR », « Des agents qui migrent une application entière » | impact |
| 1 | 4–9 s | Ville sombre aux bâtiments ambre (classes), rues enchevêtrées (dépendances) | grondement |
| 2 | 9–17 s | Balayage cyan : chaque bâtiment se dédouble en fil de lumière avec une fiche (classe, imports, tests, complexité) = jumeau numérique | scan |
| 2 bis | 17–24 s | Un faisceau doré parcourt la façade de la ville (pages, formulaires, boutons) et grave un sceau « Contrat fonctionnel » qui reste en orbite au-dessus de la ville | balayage, sceau |
| 3 | 24–29 s | Au-dessus, un graphe de 10 nœuds s'allume en chaîne (LangGraph) | ticks |
| 4 | 23–32 s | Faisceaux blancs nets (outils déterministes) : les rues se réordonnent en arbre numéroté 1, 2, 3… (ordre de migration) | clics secs |
| 5 | 32–38 s | Faisceaux violets plus rares (IA) qui reconstruisent un bâtiment en bleu acier, nourris par une colonne de mémoire | nappe |
| 6 | 38–46 s | Un bâtiment sans fondations reçoit des tests (blocs verts) ; un autre vire au rouge → fiche d'erreur → reconstruit | buzzer, carillon |
| 7 | 46–55 s | Deux colonnes face à face (tests d'origine / tests migrés), coches identiques ; puis le sceau doré redescend sur la ville migrée et chaque page, formulaire, bouton s'allume en vert : badge « Contrat respecté » | double ding, sceau |
| 8 | 53–60 s | Ville entière bleu acier, 4 panneaux de profils ; carte de fin | impact final |

## À trancher
- Langfuse retiré (absent du dépôt), validé par Wilfried.
- Montrer la tour de contrôle ? Laissée hors script pour tenir les 60 s.
