# Lootopia
Out of Cache souhaite étudier la faisabilité de Lootopia, une plateforme numérique dédiée à la création et à la participation à des chasses au trésor. L’ambition est de proposer une expérience mêlant jeu, géolocalisation, cartographie et gamification.

Toute la documentation du projet est centralisée dans le dossier `docs/`.

## Stack technique

| Couche | Technologie | Rôle |
| --- | --- | --- |
| Front-end | React | Interface web de la plateforme |
| Outil de build du front | Vite | Serveur de développement et construction de la version finale du front |
| Mobile | PWA | Application installable depuis le navigateur, sans application native |
| Back-end | Node.js | Environnement d'exécution du serveur |
| Langage | TypeScript | Langage du front-end et du back-end |
| API | Express (API REST) | Exposition des services métier au front-end |
| Sessions | express-session et store PostgreSQL | Connexion gardée par le serveur, fermeture de toutes les sessions d'un compte |
| Validation des données | Zod | Vérification des données reçues par l'API et documentation Swagger |
| Logs | Pino | Logs applicatifs JSON, mots de passe et réponses attendues masqués |
| Tâches planifiées | node-cron | Fermeture automatique des chasses à leur date de fermeture |
| Base de données | PostgreSQL | Stockage des données |
| Accès à la base et migrations | Kysely | Requêtes SQL typées, transactions et migrations |
| Conteneurisation | Docker | Lancement de l'ensemble du projet avec `docker compose up` |
| Tests | Jest, ts-jest, Supertest, React Testing Library | Tests du back-end, de l'API et des composants React |
| Qualité du code | ESLint, Prettier, Husky, lint-staged, SonarQube | Lint, formatage, hooks git et analyse de qualité |
| Intégration continue | GitHub Actions | Tests, lint, formatage, titre des PR, changelog et version |

Les justifications de ces choix sont détaillées dans [ARCHITECTURE.md](ARCHITECTURE.md).