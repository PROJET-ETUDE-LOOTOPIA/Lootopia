# Lootopia
Out of Cache souhaite étudier la faisabilité de Lootopia, une plateforme numérique dédiée à la création et à la participation à des chasses au trésor. L’ambition est de proposer une expérience mêlant jeu, géolocalisation, cartographie et gamification.

Toute la documentation du projet est centralisée dans le dossier `docs/`.

## Lancer le projet

Seul Docker (avec Docker Compose) est nécessaire : ni Node.js, ni PostgreSQL à installer sur la machine.

1. Cloner le dépôt puis se placer à sa racine.
2. Lancer tout le projet : `docker compose up --build`
3. Attendre la ligne `API Lootopia démarrée` dans les logs (la première fois, la construction prend quelques minutes).

| Service | Adresse | À quoi il sert |
| --- | --- | --- |
| Site (front-end) | http://localhost:5173 | Interface web |
| API (back-end) | http://localhost:3000/api/health | Doit répondre `{"status":"ok"}` |
| Mailpit | http://localhost:8025 | Boîte de réception des e-mails de test : aucun vrai e-mail n'est envoyé (serveur SMTP `localhost:1025`) |
| PostgreSQL | `localhost:5432` | Base de données (utilisateur, mot de passe et base : `lootopia`) |

Au démarrage, le back-end applique d'abord les migrations de la base (création des tables décrites dans `deploiement/sql/schema.sql`), puis lance le serveur. Le code de `backend/src/` et de `frontend/src/` est relu à chaque modification, sans relancer Docker.

Commandes utiles :

| Commande | Effet |
| --- | --- |
| `docker compose up --build` | Lance le projet (et reconstruit les images si `package.json` a changé) |
| `docker compose down` | Arrête le projet, les données de la base sont conservées |
| `docker compose down -v` | Arrête le projet et efface les données de la base (elle est recréée au prochain lancement) |
| `docker compose logs -f backend` | Suit les logs du back-end |
| `docker compose exec backend npm run migrate` | Applique les migrations en attente |

Si un port est déjà utilisé sur la machine (par exemple un autre PostgreSQL sur le 5432), copier `.env.example` vers `.env` et changer le port concerné (`DB_PORT`, `BACKEND_PORT`, `FRONTEND_PORT`, `SMTP_PORT`, `MAILPIT_UI_PORT`).

### Modifier la base de données

Chaque changement de la base passe par une migration Kysely : un nouveau fichier dans `backend/src/db/migrations/`, nommé avec un numéro croissant (`m002-nom-de-la-migration.ts`) et contenant les fonctions `up` (appliquer) et `down` (annuler). La première migration, `m001-schema-initial.ts`, exécute `deploiement/sql/schema.sql`. Une migration déjà appliquée ne doit plus être modifiée : on en ajoute une nouvelle.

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