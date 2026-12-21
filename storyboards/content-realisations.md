# Réalisations : descriptions révisées après audit du code et précisions de Wilfried (20/12/2026)

Sources : les 8 dépôts GitHub, lus le 20/12/2026. Ne figurent pas sur le site : le secteur Défense, le matériel GPU, les URL internes, le nom de la dirigeante de CNL.

## mlOps — Une usine à petits modèles spécialisés, de bout en bout
On part d'un besoin client exprimé en texte libre (le CDC). L'usine propose une architecture d'adaptateurs LoRA spécialisés. Elle ingère ensuite les données brutes du client et les rend immuables, puis les trie, les nettoie et les transforme en paires d'entraînement.
Avant tout entraînement, chaque paire passe cinq contrôles, des plus simples aux plus coûteux : schéma, syntaxe, qualité du texte, doublons, puis jugement par un LLM. Des correcteurs automatiques réparent les défauts récurrents. Une analyse de couverture indique les données qui manquent.
Le fine-tuning se fait en LoRA ou en QLoRA, chaque run est tracé dans MLflow, et aucun modèle ne sort sans évaluation comparée à un modèle de référence. La progression ou la régression est suivie version après version. Les retours des utilisateurs en production réalimentent une mémoire corrective.
Le livrable est un paquet conteneurisé, déployable sans connexion : le modèle de base, les adaptateurs appelés selon la tâche, un index RAG pré-chargé et un routeur. Le tout sert ensuite aux ré-entraînements.
Stack : MLX-LM, MLflow, DVC, Qdrant, Ollama, FastAPI, SvelteKit.

## CAPTAIN — Le harnais qui héberge les modèles et les appelle au bon moment
CAPTAIN est la couche d'infrastructure, pas un assistant. Il expose une API compatible OpenAI devant n'importe quel modèle hébergé en interne : changer de modèle ne demande aucune modification des services qui l'utilisent.
Chaque requête porte un niveau de confidentialité, et le routage le fait respecter :
- confidentiel : modèle local uniquement ;
- interne : modèle local par défaut, cloud seulement sur données anonymisées ;
- non confidentiel : arbitrage coût/qualité.
Une règle tient l'ensemble : le coût total doit rester inférieur à celui d'un usage 100 % cloud.
Les services métier se branchent comme des « skills ». Chaque service dispose de son RAG et d'un graphe de connaissances. Un catalogue de près de 200 artefacts internes (skills, hooks, modèles) est intégré au harnais. Les boucles d'agents longues tournent en tâches asynchrones.
Stack : FastAPI, Celery/RabbitMQ, Redis, PostgreSQL, Qdrant, NetworkX→Neo4j, vLLM, React.

## TRACE — Mesurer, détecter les dérives, piloter
TRACE est un service séparé de CAPTAIN, relié par un contrat de quatre points d'accès : métriques, retours utilisateurs, alertes, bac à sable. Il ne fait pas partie de la chaîne d'inférence.
Il collecte en temps réel les métriques d'exécution et les retours utilisateurs, anonymisés dès la source.
- Un LLM juge note la qualité sur un échantillon du trafic et en continu sur un jeu de référence (golden set).
- Les scores RAGAS mesurent le risque d'hallucination.
- Une alerte se déclenche à la moindre dérive critique.
- Un tableau de bord par domaine affiche le volume, la latence, le taux d'erreur et la satisfaction.
- Un bac à sable isolé permet de rejouer les échecs et de comparer des versions d'adaptateurs.
Il suit aussi l'usage des artefacts et le nombre de réussites et d'échecs, et produit les indicateurs de ROI pour le comité de direction.

## ATLAS — Une usine à fabriquer des agents et des outils à partir d'un CDC
Un cahier des charges entre et ATLAS le découpe en blocs : ce qui relève de l'IA, ce qui relève du code classique. Chaque bloc va vers l'agent existant capable de le traiter, retrouvé grâce au graphe de connaissances.
S'il n'existe pas, agent-forge ou tool-forge le génère, agent-tester le valide sur trois niveaux (contrat structurel, contrats de prompt, tests de comportement), puis il rejoint le maillage.
Les agents sont des paquets indépendants, découverts automatiquement et exécutés en isolation. Une mémoire collective (RAG et graphe) indexe chaque expérience validée, et un juge évalue chaque sortie. Plus ATLAS sert, plus il a d'agents réutilisables : il capitalise.

## Argos — Une veille qui suit l'apprenant et l'équipe, jusque dans l'IDE
Argos collecte des sources RSS, GitHub, web et API, avec une navigation sans API payante grâce à un navigateur et un moteur de recherche auto-hébergés. Il classe chaque contenu par LLM, avec validation humaine.
Il transforme ensuite la veille en contenus structurés : cours, synthèses, guides, checklists.
- Espaces de travail par projet ou par équipe.
- Assistant RAG sur le corpus.
- Tendances et briefing quotidien.
Tout est exposé en outils MCP : le LLM de l'utilisateur travaille dans son IDE avec les informations les plus récentes.
La veille personnelle progresse avec l'utilisateur : elle s'ajuste à son avancement et à son niveau d'apprentissage. La veille d'équipe s'organise autour d'un projet professionnel.

## Déclic — Un entraînement qui s'adapte à chaque élève, du collège au lycée
Déclic part des cours et des devoirs de l'élève (de la 6e à la terminale) pour proposer 15 à 20 minutes de pratique par jour, avec un retour guidé. L'élève n'a jamais la réponse complète d'emblée, et n'a ni note ni classement.
- Il suit la maîtrise de chaque notion et ses prérequis, et revient sur les notions fragiles par répétition espacée (FSRS).
- Il apprend comment chaque professeur construit et corrige ses évaluations, pour générer des évaluations blanches ciblées.
- Il respecte le rythme de l'élève par matière.
- Un garde-fou vérifie qu'aucun fait inventé (date, nombre) n'apparaît, et chaque élément de corrigé cite la leçon mot pour mot.
- Un espace parents suit la progression, et un banc d'essai évalue la qualité des retours.

## Migrator — Des agents qui migrent une base de code entière (Capgemini, MVP fonctionnel)
Une chaîne d'agents spécialisés prend en charge chaque étape :
1. ingestion du dépôt ;
2. analyse, détection du langage et du framework, dépendances ;
3. migration ;
4. compilation ;
5. migration puis validation des tests, couverture, vérification fonctionnelle.
Des profils de migration couvrent Java → Python, Spring → Django, C → Python et Java 11 → 21. Un RAG enrichit les règles de migration et une tour de contrôle suit l'avancement.
Projet Capgemini, aujourd'hui en pause ; le MVP est pleinement fonctionnel.

## CNL Sourcing — La plateforme d'une société de sourcing Vietnam → France (en production)
- Site en trois langues (français, anglais, vietnamien).
- Chatbot IA qui s'appuie sur la documentation métier (RAG), avec deux modèles selon la tâche (rapide ou analyse).
- Formulaires de devis analysés automatiquement.
- Sept automatisations n8n : analyse des demandes, articles LinkedIn, blog SEO, digest hebdomadaire, alertes sectorielles, relances par e-mail, newsletter.
- Coût de chaque appel IA journalisé, cache et limitation des requêtes.
- Déployé en Docker sur un VPS, avec intégration continue.

## À ne pas oublier
- Vidéo ATLAS : la musique « Lifelike » (Alexi Action) est sous licence CC BY 3.0. Le crédit est obligatoire sur la fiche ATLAS quand la vidéo sera intégrée (après validation de Wilfried).
