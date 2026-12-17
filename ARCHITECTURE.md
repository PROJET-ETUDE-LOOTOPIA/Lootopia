# Architecture et justification de la stack

## Table des matières

- [1. Objet et statut du document](#1-objet-et-statut-du-document)
- [2. Vue d'ensemble](#2-vue-densemble)
- [3. Contraintes qui guident les choix](#3-contraintes-qui-guident-les-choix)
- [4. Justification des choix](#4-justification-des-choix)
  - [4.1 TypeScript](#41-typescript)
  - [4.2 React](#42-react)
  - [4.3 PWA pour le mobile](#43-pwa-pour-le-mobile)
  - [4.4 Node.js](#44-nodejs)
  - [4.5 API REST avec Express](#45-api-rest-avec-express)
  - [4.6 PostgreSQL](#46-postgresql)
  - [4.7 Docker](#47-docker)
- [5. Organisation du code côté backend](#5-organisation-du-code-côté-backend)
- [6. Organisation du code côté frontend](#6-organisation-du-code-côté-frontend)
- [7. Services externes](#7-services-externes)
  - [7.1 Solution de remplacement de Mailjet](#71-solution-de-remplacement-de-mailjet--brevo)
- [8. Outils de test déjà en place](#8-outils-de-test-déjà-en-place)
- [9. Outillage CI et qualité](#9-outillage-ci-et-qualité)
- [10. Choix techniques complémentaires](#10-choix-techniques-complémentaires)
  - [10.1 Garder l'utilisateur connecté](#101-garder-lutilisateur-connecté--express-session)
  - [10.2 Communiquer avec la base de données](#102-communiquer-avec-la-base-de-données--kysely)
  - [10.3 Vérifier les données reçues](#103-vérifier-les-données-reçues--zod)
  - [10.4 Écrire les logs](#104-écrire-les-logs--pino)
  - [10.5 Lancer les tâches planifiées](#105-lancer-les-tâches-planifiées--node-cron)
- [11. Références](#11-références)

## 1. Objet et statut du document

Ce document explique pourquoi la stack de Lootopia a été retenue et comment ses composants s'articulent.

**La stack a été décidée par l'équipe au jalon 2**  : React, Node.js, TypeScript, API Express, PostgreSQL, Docker et PWA pour le mobile.

## 2. Vue d'ensemble

```mermaid
flowchart LR
    Navigateur["Navigateur ou PWA installée<br/>React + TypeScript"]
    API["API REST<br/>Node.js + Express + TypeScript"]
    BDD[("PostgreSQL")]
    Mailjet["Mailjet<br/>(e-mails)"]
    Google["Google<br/>(connexion OAuth)"]

    Navigateur -- "HTTPS, JSON" --> API
    API -- "SQL" --> BDD
    API -- "API d'envoi" --> Mailjet
    Navigateur -- "Connexion Google" --> Google
    API -- "Vérification de l'identité" --> Google
```

Le projet contient deux applications TypeScript : `frontend/` et `backend/`. Elles communiquent seulement par l'API REST. Tout se lance avec `docker compose up`.

Le front-end ne contient aucune règle métier. La validation des étapes et la comparaison des réponses se font via le serveur.

## 3. Contraintes qui guident les choix

| Contrainte | Origine | Conséquence sur la stack |
| --- | --- | --- |
| Le Joueur utilise surtout un mobile, l'Organisateur surtout un ordinateur | Cahier des charges, section des rôles | Une seule interface qui s'adapte à tous les écrans |
| Pas d'application native, le web responsive suffit (PWA possible) | Cahier des charges, périmètre exclu | Choix d'une PWA |
| Aucune géolocalisation dans le MVP | Cahier des charges, exigences de sécurité et RGPD | Aucun besoin d'API native du téléphone |
| Un tiers installe et lance le prototype en moins de 15 minutes avec le seul README | Cahier des charges 5.5 et critère « Reproductibilité » (Q12) | Conteneurisation et lancement en une commande |
| Hébergement gratuit ou local, facile à déployer n'importe où | Q3 | Docker, aucune dépendance à un hébergeur particulier |
| Le code doit pouvoir être repris par une autre équipe | Cahier des charges, contrainte technique | Langage typé, code organisé, API documentée |
| Qualité prouvée par des tests, couverture d'au moins 70 % sur les modules critiques | Cahier des charges, critère « Qualité » | Écosystème de test des deux côtés |
| API REST documentée par Swagger (OpenAPI) | Q10 | Framework HTTP simple et complet |
| Une règle métier, un service côté serveur | Q11 | Architecture en services, indépendante du framework |
| Opérations atomiques de suppression de compte, de bannissement et de fermeture de chasse | Modèle de données, section 5 | Base relationnelle transactionnelle |
| Accessibilité WCAG 2.1 AA et Lighthouse accessibilité d'au moins 90 | Cahier des charges, section UX | Composants HTML maîtrisés côté front |

## 4. Justification des choix

### 4.1 TypeScript

**Rôle.** Langage unique du front-end et du back-end.

**Pourquoi.**

- Un seul langage pour toute l'équipe : chacun peut relire et coder des deux côtés.
- Les types rendent les règles plus claires. Par exemple, les statuts d'une chasse (`draft`, `published`, `closing`, `closed`) deviennent un type vérifié par le compilateur.
- Un code typé est plus facile à reprendre par une autre équipe.
- Les outils de test sont déjà configurés pour TypeScript (section 8).
- Toute l'équipe connaît déjà TypeScript.

**Point d'attention.** Les types ne sont vérifiés qu'à la compilation. Les données reçues par l'API sont donc aussi vérifiées à l'exécution, avec Zod.

### 4.2 React

**Rôle.** Construction de l'interface web.

**Pourquoi.**

- L'interface se découpe en composants réutilisables : liste de chasses, écran de jeu, éditeur d'étape, suivi des participants. Un même écran a plusieurs états (chargement, erreur, liste vide), ce que les composants gèrent bien.
- Bibliothèque très répandue, avec beaucoup d'outils de test et d'accessibilité.
- Fonctionne bien avec une PWA (4.3) et avec TypeScript.
- React Testing Library est déjà installé dans le dépôt.
- Le front est lancé et construit avec Vite (`frontend/vite.config.mts`). En développement, Vite transmet au back-end toutes les demandes qui commencent par `/api`.

**Point d'attention.** React ne gère ni le routage ni l'état partagé. Ces outils ne sont pas encore choisis.

### 4.3 PWA pour le mobile

**Rôle.** Fournir une expérience mobile sans développer d'application native.

**Pourquoi.**

- Le MVP n'utilise aucune fonction native du téléphone, donc rien ne justifie le coût de développement d'une application native.
- Pas de mode hors-ligne pour l'application.
- Un seul code source pour mobile et ordinateur, un seul déploiement, aucune publication sur une boutique d'applications.

**Points d'attention.**

- Une PWA exige un accès HTTPS en production.

### 4.4 Node.js

**Rôle.** Environnement d'exécution du serveur.

**Pourquoi.**

- Permet d'écrire le serveur en TypeScript, donc d'avoir le même langage que le front-end (voir 4.1).
- Adapté à une API qui passe l'essentiel de son temps à attendre la base de données ou un service externe (Mailjet, Google), ce qui correspond à l'usage de Lootopia.
- Large écosystème de bibliothèques pour tout ce que le projet doit faire : accès à PostgreSQL, hachage de mots de passe, envoi d'e-mails, limitation de débit, tâches planifiées.
- Léger à conteneuriser avec Docker.

**Point d'attention.** Les opérations de calcul lourdes sont à éviter dans le serveur mais ce n'est pas un risque pour le MVP car les traitements prévus (comparaison d'une réponse normalisée, mise à jour d'un compteur de temps) sont légers.

### 4.5 API REST avec Express

**Rôle.** Exposer les services métier au front-end sous forme d'API REST.

**Pourquoi.**

- Express ne fait que le routage et les middlewares. Les règles métier restent dans des services séparés, et les routes ne font que les appeler (décision Q11 : « une règle métier, un service »).
- Nos besoins se branchent comme des middlewares : authentification, contrôle des droits, limitation du débit (Q16).
- Les tests de l'API sont déjà outillés avec Supertest (section 8). Un test vérifiera qu'aucune réponse de l'API ne contient la réponse attendue d'une étape (Q23).

**Point d'attention.** Express impose très peu de structure donc l'organisation doit venir de l'équipe.

### 4.6 PostgreSQL

**Rôle.** Stockage des comptes, chasses, étapes, participations, tentatives, badges, signalements et jetons.

**Pourquoi.**

- Les données de Lootopia sont liées entre elles : une chasse a des étapes, une participation a des tentatives et un badge. Une base relationnelle convient donc bien aux besoins.
- Certaines règles s'écrivent directement en base, par exemple une seule participation par joueur et par chasse.
- Les types utiles existent déjà : `uuid`, dates avec fuseau (`timestamptz`), énumérations.
- Les transactions sont indispensables car une suppression de compte ou un bannissement doit réussir entièrement ou pas du tout.
- La base gère la suppression en cascade.
- Gratuit, avec une image Docker officielle.

**Point d'attention.** L'accès à la base et les migrations passent par Kysely (voir 10.2).

### 4.7 Docker

**Rôle.** Empaqueter et lancer l'ensemble du projet, avec `docker compose up`.

**Pourquoi.**

- Exigence du cahier des charges : un tiers lance le prototype en moins de 15 minutes avec le seul README.
- Un conteneur se déploie n'importe où, sans dépendre d'un hébergeur.
- Le même environnement (version de Node.js, de PostgreSQL) pour tous les développeurs, pour la CI et pour la démonstration..
- PostgreSQL tourne dans un conteneur, sans installation sur la machine.
- Un serveur SMTP de test local peut être ajouté à la composition afin de ne jamais envoyer de vrai e-mail ni utiliser la clé Mailjet en développement ou en CI.
**Point d'attention.** L'instance de démonstration accessible à l'évaluateur n'a pas encore d'hébergeur désigné. Ce n'est pas un problème à ce stade car Docker permet de faire tourner l'application plus ou moins n'importe où.

## 5. Organisation du code côté backend

Deux décisions d'équipe structurent le back-end, conformément aux règles du cahier des charges :

- **Une règle métier = un service (Q11) :** Un tiers doit retrouver facilement où modifier une règle. Les routes vérifient l'entrée, appellent un service et renvoient la réponse.
- **Un fichier = une responsabilité :** Chaque fichier et chaque fonction ont une seule responsabilité.

Pour l'organisation des dossiers, nous partons sur un dossier par feature avec un possible regroupement en domaine dans le cas d'une utilisation commune d'un repository (par exemple la gestion des comptes). Un dossier shared pour les modules partagés entre plusieurs features. Voici un exemple d'architecture correspondante :

```
backend/
└── src/
    ├── app.ts
    ├── server.ts
    │
    ├── config/
    │   ├── env.ts
    │   ├── database.ts
    │   └── swagger.ts
    │
    ├── db/
    │   └── migrations/
    │
    ├── shared/
    │   ├── middleware/
    │   │   ├── authenticate.ts
    │   │   ├── requireRole.ts
    │   │   ├── rateLimiter.ts
    │   │   └── errorHandler.ts
    │   ├── services/
    │   │   ├── session.service.ts
    │   │   └── password.service.ts
    │   ├── types/
    │   │   ├── hunt.types.ts
    │   │   ├── account.types.ts
    │   │   └── participation.types.ts
    │   ├── errors/
    │   │   ├── AppError.ts
    │   │   ├── NotFoundError.ts
    │   │   ├── ForbiddenError.ts
    │   │   └── ValidationError.ts
    │   └── utils/
    │       ├── normalizeAnswer.ts
    │       └── pagination.ts
    │
    └── features/
        │
        ├── compte/                              
        │   ├── compte.repository.ts             
        │   ├── inscription/
        │   │   ├── inscription.router.ts
        │   │   ├── inscription.service.ts
        │   │   └── inscription.service.test.ts
        │   ├── connexion/
        │   │   ├── connexion.router.ts
        │   │   ├── connexion.service.ts
        │   │   └── connexion.service.test.ts
        │   ├── reinitialisation-mot-de-passe/
        │   │   ├── reinitialisation.router.ts
        │   │   ├── reinitialisation.service.ts
        │   │   └── reinitialisation.service.test.ts
        │   └── gestion/                         
        │       ├── gestion.router.ts
        │       ├── gestion.service.ts
        │       ├── gestion.service.test.ts
        │       └── gestion.router.test.ts
        │
        ├── jeton/                               
        │   ├── jeton.repository.ts
        │   └── jeton.service.ts
        │
        ├── email/
        │   ├── email.service.ts
        │   └── email.service.test.ts
        │
        ├── chasse/
        │   ├── chasse.repository.ts
        │   ├── chasse.router.ts
        │   ├── chasse.service.ts
        │   ├── chasse.service.test.ts
        │   └── chasse.router.test.ts
        │
        ├── etape/
        │   ├── etape.repository.ts
        │   ├── etape.router.ts
        │   ├── etape.service.ts
        │   ├── etape.service.test.ts
        │   └── etape.router.test.ts
        │
        ├── participation/
        │   ├── participation.repository.ts
        │   ├── participation.router.ts
        │   ├── participation.service.ts
        │   ├── participation.service.test.ts
        │   └── participation.router.test.ts
        │
        ├── tentative/
        │   ├── tentative.repository.ts
        │   ├── tentative.router.ts
        │   ├── tentative.service.ts
        │   ├── tentative.service.test.ts
        │   └── tentative.router.test.ts
        │
        ├── badge/
        │   ├── badge.repository.ts
        │   ├── badge.router.ts
        │   ├── badge.service.ts
        │   └── badge.service.test.ts
        │
        └── signalement/
            ├── signalement.repository.ts
            ├── signalement.router.ts
            ├── signalement.service.ts
            ├── signalement.service.test.ts
            └── signalement.router.test.ts
```

## 6. Organisation du code côté frontend

Un dossier par domaine ou feature, chaque feature découpée en sous-feature qui ont chacun leur page et leurs composants, et chaque composant isolé dans son propre dossier avec son CSS et son test.

```
frontend/
└── src/
    ├── app/
    │   ├── App.tsx
    │   ├── router.tsx
    │   └── providers.tsx
    │
    ├── shared/
    │   ├── components/
    │   │   └── Button/
    │   │       ├── Button.tsx
    │   │       ├── Button.module.css
    │   │       └── Button.test.tsx
    │   ├── hooks/
    │   │   └── useHttpClient.ts
    │   ├── types/
    │   └── utils/
    │
    └── features/
        └── compte/
            ├── api/
            │   └── compte.api.ts
            ├── hooks/
            │   └── useCompte.ts
            └── inscription/
                ├── InscriptionPage.tsx
                ├── InscriptionPage.module.css
                └── components/
                    └── FormulaireInscription/
                        ├── FormulaireInscription.tsx
                        ├── FormulaireInscription.module.css
                        └── FormulaireInscription.test.tsx
```

## 7. Services externes

| Service | Usage | Pourquoi | Limites |
| --- | --- | --- | --- |
| Mailjet | E-mails : confirmation d'adresse, mot de passe oublié, fermeture d'une chasse, bannissement | Gratuit, hébergé dans l'UE, gère la sécurité de l'envoi (Q2) | 200 e-mails par jour et 6 000 par mois. Le fournisseur voit le contenu des e-mails, d'où des jetons à usage unique et de courte durée. |
| Google | Connexion par compte Google (OAuth) | Connexion simple pour l'utilisateur, sécurité gérée par Google | Aucune solution de remplacement nécessaire car la connexion par e-mail et mot de passe reste disponible. |

Règles pour Mailjet :

- la clé d'API est dans une variable d'environnement
- elle ne sert qu'à envoyer des e-mails
- le compte est protégé par une double authentification

Les identifiants Google ne sont jamais fournis à l'IA (politique d'usage de l'IA).

### 7.1 Solution de remplacement de Mailjet : Brevo

| Service | Offre gratuite | Données dans l'UE | Avis |
| --- | --- | --- | --- |
| Mailjet | 200 e-mails par jour | Oui | Service actuel |
| **Brevo** | 300 e-mails par jour, mention « Sent with Brevo » dans chaque e-mail | Oui | **Retenu** |
| Resend | 100 e-mails par jour | Pas confirmé pour l'offre gratuite | Écarté |
| SendGrid | Plus d'offre gratuite depuis 2025 | Non étudié | Écarté |

**Brevo est retenu** : il envoie au moins autant d'e-mails que Mailjet et garde les données dans l'UE. La mention « Sent with Brevo » est acceptable pour une démonstration.

Pour que le remplacement reste simple, tous les envois passent par `email.service.ts`. L'adresse du serveur d'envoi et la clé sont lues dans les variables d'environnement. Il suffit de les changer, puis de refaire les réglages de sécurité sur le nouveau compte.

Sources : [Mailjet, tarifs](https://www.mailjet.com/pricing/), [Mailjet, sécurité des données](https://www.mailjet.com/fr/products/data-security-and-privacy/), [Brevo, offre gratuite](https://help.brevo.com/hc/en-us/articles/208580669), [Brevo, emplacement des données](https://help.brevo.com/hc/en-us/articles/360001005510), [Resend, tarifs](https://resend.com/docs/knowledge-base/what-is-resend-pricing), [Resend, régions](https://resend.com/docs/dashboard/domains/regions), [SendGrid, fin de l'offre gratuite](https://www.twilio.com/en-us/changelog/sendgrid-free-plan).

## 8. Outils de test déjà en place

| Côté | Outils |
| --- | --- |
| Back-end | Jest, ts-jest, Supertest |
| Front-end | Jest, ts-jest, React Testing Library |

Les tests s'exécutent par `npm test` à la racine. Le détail se trouve dans [Structure des tests](docs/tests/structure-des-tests.md) et [Pipelines CI](docs/ci/pipelines.md).

## 9. Outillage CI et qualité

| Outil | Rôle | Documentation |
| --- | --- | --- |
| Husky | Hooks git : vérification du message de commit (Conventional Commits) et du nom de branche avant push | [Git hooks](docs/ci/hooks.md) |
| GitHub Actions | Pipelines CI : tests, lint, formatage, vérification du titre des PR, changelog et tag de version | [Pipelines CI](docs/ci/pipelines.md) |
| ESLint | Analyse statique et vérification des conventions de nommage du code, configuré selon les règles de [CONTRIBUTING.md](CONTRIBUTING.md) | [Lint et formatage](docs/ci/pipelines.md#lint-et-formatage) |
| Prettier | Formatage automatique du code, vérifié en CI par `npm run format:check`. `eslint-config-prettier` évite les conflits avec ESLint | [Lint et formatage](docs/ci/pipelines.md#lint-et-formatage) |
| lint-staged | Lance ESLint et Prettier sur les seuls fichiers indexés, depuis le hook `pre-commit` | [Lint et formatage avant commit](docs/ci/hooks.md#lint-et-formatage-avant-commit) |
| SonarQube | Analyse de la qualité et de la sécurité du code à chaque PR vers `develop` ou `main` (workflow `sonar.yml`). Quality Gate temporairement non bloquant | [Sonar](docs/ci/pipelines.md#sonar) |

## 10. Choix techniques complémentaires

Cette section complète la stack de base avec cinq outils :

| Besoin | Outil retenu | Section |
| --- | --- | --- |
| Garder l'utilisateur connecté | `express-session`, sessions stockées dans PostgreSQL | [10.1](#101-garder-lutilisateur-connecté--express-session) |
| Lire et écrire dans la base | Kysely | [10.2](#102-communiquer-avec-la-base-de-données--kysely) |
| Vérifier les données reçues | Zod | [10.3](#103-vérifier-les-données-reçues--zod) |
| Écrire les logs | Pino | [10.4](#104-écrire-les-logs--pino) |
| Lancer les tâches planifiées | `node-cron` | [10.5](#105-lancer-les-tâches-planifiées--node-cron) |

Critères utilisés pour choisir :

- Cohérence avec TypeScript, Express, PostgreSQL et le schéma déjà écrit (`deploiement/sql/schema.sql`).
- Simplicité : l'équipe compte cinq personnes, environ 3 h par semaine chacune.
- Exigences du cahier des charges : sécurité, documentation Swagger, code repris par une autre équipe, aucun service payant.
- Outil maintenu : version récente et documentation à jour.

### 10.1 Garder l'utilisateur connecté : express-session

**Besoin :** La session doit expirer et la déconnexion doit la fermer (US-1.2). Il faut aussi pouvoir fermer toutes les sessions d'un compte :

- après la réinitialisation du mot de passe (US-1.6)
- après la suppression du compte (US-1.4)
- après un bannissement (US-7.3)

**Choix retenu.** La session est gardée par le serveur, dans PostgreSQL, avec `express-session` et le store `connect-pg-simple`. Le navigateur garde seulement l'identifiant de session, dans un cookie.

**Pourquoi :**

- Fermer toutes les sessions d'un compte revient à supprimer des lignes en base.
- Le front et l'API sont sur la même adresse (`/api`) donc un cookie suffit.
- La connexion Google reste simple. Le serveur vérifie l'identité avec `google-auth-library`, puis ouvre une session normale.

**Options écartées :**

| Option | Raison |
| --- | --- |
| Jeton JWT | Un JWT reste valable jusqu'à son expiration. Pour le fermer avant, il faut une liste de jetons révoqués en base donc on perd son intérêt. |
| JWT court et jeton de renouvellement | Fonctionne mais demande deux jetons et plus de code pour le même résultat. |

**Réglages :**

- Cookie `HttpOnly` (illisible par JavaScript), `Secure` (HTTPS uniquement) et `SameSite=Lax`.
- Durée de session : 7 jours ([document de sécurité](docs/conception/securite.md), section 3.1).
- Nouvel identifiant de session à chaque connexion (`regenerate`).
- L'identifiant du compte est rangé dans la session. On peut ainsi supprimer toutes ses sessions en une requête.
- La table `sessions` est décrite dans le [modèle de données](docs/conception/modele-de-donnees.md).

`connect-pg-simple` n'a pas eu de nouvelle version depuis septembre 2024. S'il pose problème, on peut écrire notre propre store car `express-session` n'attend que trois méthodes (`get`, `set`, `destroy`).

Sources : [OWASP, JWT](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet), [OWASP, sessions](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [express-session](https://www.npmjs.com/package/express-session), [Google, vérifier le jeton d'identité](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

### 10.2 Communiquer avec la base de données : Kysely

**Besoin :**

- Lire et écrire dans PostgreSQL depuis TypeScript.
- Faire chaque suppression de compte, bannissement et fermeture de chasse dans une seule transaction.
- Faire évoluer la base par des migrations.
- Garder le schéma déjà écrit en SQL
**Choix retenu.** Kysely, avec le pilote `pg`. Kysely écrit des requêtes proches du SQL, vérifiées par TypeScript.

**Pourquoi :**

- La première migration reprend `schema.sql` tel quel, sans le réécrire.
- Une faute dans un nom de table ou de colonne est détectée à la compilation.
- Les requêtes ressemblent au SQL donc pas de nouveau langage à apprendre.
- Un seul outil pour les requêtes, les transactions et les migrations.

**Options écartées :**

| Option | Raison |
| --- | --- |
| Prisma | Le schéma serait à réécrire dans son propre format.|
| Knex | Moins bien typé que Kysely. |
| `pg` seul | Aucune vérification des requêtes donc une erreur n'apparaît qu'à l'exécution. |

**Risque :** Kysely est en version 0.x et peut encore changer. Sa version est donc fixée dans `package.json`. Tout l'accès à la base reste dans les fichiers `*.repository.ts`.

**En pratique :**

- Les migrations sont rangées dans `backend/src/db/migrations/` (dossier déjà prévu en section 5). La première reprend `schema.sql`.
- Les types des tables sont écrits dans `shared/types/` ou générés depuis la base : à décider au jalon 3.

Sources : [Kysely, migrations](https://kysely.dev/docs/migrations), [Prisma, fonctions non gérées](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/unsupported-database-features), [Drizzle, contraintes](https://orm.drizzle.team/docs/indexes-constraints).

### 10.3 Vérifier les données reçues : Zod

**Besoin :** Toutes les saisies sont vérifiées par le serveur (5.1) : longueur du titre, format de l'e-mail, règles du mot de passe (US-1.1), etc. Les erreurs sont renvoyées champ par champ ([api.md](docs/conception/api.md), section 2). L'API doit aussi avoir une documentation Swagger (5.5).

**Choix retenu :** Zod, avec `zod-to-openapi` pour la documentation Swagger.

**Pourquoi :** Un même schéma Zod sert trois fois :

- il vérifie la requête
- il donne le type TypeScript des données
- il produit la documentation Swagger

**Options écartées :**

| Option | Raison |
| --- | --- |
| Joi | Les types TypeScript sont à écrire en double. |
| express-validator | Types à écrire en double, et validation liée aux routes Express. |

**En pratique :**

- Un middleware commun (`shared/middleware/validate.ts`) applique le schéma de chaque route.
- Une erreur de validation renvoie `VALIDATION_ERROR`, au format commun de l'API.
- Un champ inconnu est refusé (erreur 400).
- Les messages d'erreur sont en français, sans détail technique (TR-1).

Sources : [Zod](https://www.npmjs.com/package/zod), [zod-to-openapi](https://github.com/asteasolutions/zod-to-openapi).

### 10.4 Écrire les logs : Pino

**Besoin :** Les logs tracent les événements techniques et les erreurs (D-013). Ils ne doivent jamais contenir de mot de passe ni de réponse attendue (5.1). Le détail d'une erreur reste dans les logs et n'est jamais montré à l'utilisateur (TR-1).

**Choix retenu :** Pino, avec `pino-http` pour journaliser chaque requête.

**Pourquoi :**

- L'option `redact` masque des champs avant l'écriture. On déclare une seule fois les champs interdits : `password`, `newPassword`, `token`, `expectedAnswer` et les cookies de session.
- Les logs sortent en JSON. Docker les récupère directement (`docker compose logs`), sans fichier à gérer.
- Une seule bibliothèque pour tous les logs.

**Options écartées :**

| Option | Raison |
| --- | --- |
| Winston | Plus de réglages, et le masquage est à écrire soi-même. |
| `console.log` | Pas de niveaux de log ni de masquage : on risque d'écrire un mot de passe par erreur. |

**En pratique :**

- Un seul logger, créé dans `shared/` et utilisé partout.
- Le middleware d'erreur (`errorHandler.ts`) écrit le détail dans les logs et renvoie un message simple à l'utilisateur.
- Chaque PR qui touche aux logs est relue pour vérifier qu'aucune donnée sensible n'y est écrite.

Sources : [Pino, masquage](https://unpkg.com/pino@10.4.0/docs/redaction.md), [Pino](https://www.npmjs.com/package/pino).

### 10.5 Lancer les tâches planifiées : node-cron

**Besoin :** Une tâche chaque minute les chasses dont la date de fermeture est dépassée (RM15, D-022).

**Choix retenu :** `node-cron`, lancé dans le serveur. Chaque tâche est une fonction, dans un service dédié.

**Pourquoi :** Rien d'autre à installer, et le MVP n'a qu'un seul serveur. Si la tâche tourne deux fois, ce n'est pas grave car elle ne touche que les chasses pas encore fermées.

**Options écartées :**

| Option | Raison |
| --- | --- |
| `pg-boss` | Plus complexe. Utile seulement si on possède plusieurs serveurs. |
| Cron du système | Configuration Docker en plus, et code métier appelé de l'extérieur. |

À revoirsi le serveur tourne un jour en plusieurs exemplaires.

Sources : [node-cron](https://www.npmjs.com/package/node-cron), [pg-boss](https://pgboss.io/api/scheduling).

## 11. Références

- [Cahier des charges](docs/cadrage/cahier-des-charges.md)
- [Journal des décisions](docs/cadrage/journal-des-decisions.md)
- [Analyse des risques](docs/cadrage/analyse-des-risques.md)