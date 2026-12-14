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
  - [10.1 Garder l'utilisateur connecté](#101-garder-lutilisateur-connecté--session-gardée-par-le-serveur)
  - [10.2 Communiquer avec la base de données](#102-communiquer-avec-la-base-de-données--kysely)
  - [10.3 Vérifier les données envoyées](#103-vérifier-les-données-envoyées-par-lutilisateur--zod)
  - [10.4 Écrire les logs](#104-écrire-les-logs--pino)
  - [10.5 Lancer les tâches planifiées](#105-lancer-les-tâches-planifiées--node-cron)
- [11. Références](#11-références)

## 1. Objet et statut du document

Ce document explique pourquoi la stack de Lootopia a été retenue et comment ses composants s'articulent.

**La stack a été décidée par l'équipe lors du jalon 2** (réponses Q9 à Q12 de la synthèse du jalon 2) : React, Node, TypeScript, API Express, PostgreSQL, Docker, et PWA pour le mobile.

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

Le projet est organisé en deux applications TypeScript indépendantes, `frontend/` et `backend/`, qui communiquent uniquement par l'API REST. Tout est destiné à être lancé par `docker compose up`.

Le front-end ne porte pas les règles métier, la validation des étapes et la comparaison des réponses se font côté serveur.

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

- Un seul langage pour toute l'équipe, ce qui simplifie les revues de code et permet à chaque membre d'intervenir des deux côtés.
- Le typage statique rend les règles du projet plus explicites : statuts d'une chasse (`draft`, `published`, `closing`, `closed`), de compte (`active`, `deleted`, `banned`) et de participation sont des ensembles de valeurs que le compilateur peut vérifier. Le modèle de données définit ces énumérations, elles se traduisent directement en types.
- La contrainte de reprise du code par une autre équipe est mieux servie par un code dont les entrées et sorties sont décrites par des types.
- Les outils de test sont déjà configurés pour TypeScript dans le dépôt (voir la section 8).
- Enfin, TypeScript est connu et plus ou moins maitrisé par tous les membres de l'équipe.

**Point d'attention.** Le typage n'existe qu'à la compilation. Les données reçues par l'API restent à valider à l'exécution : elles sont validées avec Zod (voir 10.3).

### 4.2 React

**Rôle.** Construction de l'interface web.

**Pourquoi.**

- L'interface se décompose naturellement en composants réutilisables : liste de chasses, écran de jeu, éditeur d'étape, tableau de suivi des participants, formulaire de signalement. Le cahier des charges décrit plusieurs états pour un même écran (chargement, erreur, liste vide, chasse en fermeture), que l'architecture en composants gère bien.
- C'est une bibliothèque très répandue, avec un écosystème d'outils de test et d'accessibilité assez large.
- React s'intègre sans difficulté avec une PWA (voir 4.3) et avec TypeScript.
- Les outils de test des composants (React Testing Library) sont déjà installés dans le dépôt.
- Le front est lancé en développement et construit pour la production avec Vite (`frontend/vite.config.mts`). En développement, Vite relaie vers le backend toute demande qui commence par `/api`, ce qui permet au front d'appeler l'API sans connaître son adresse.

**Point d'attention.** React ne fournit pas à lui seul le routage, ni la gestion de l'état partagé. Ces choix complémentaires ne sont pas encore faits.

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

- Express est un framework qui se limite au routage et aux middlewares. Cela permet d'organiser facilement le code et convient donc à la décision Q11 (« une règle métier, un service »), car les règles métier restent dans des services indépendants du framework HTTP, et les routes ne font que les appeler.
- Les mécanismes dont le projet a besoin se branchent comme des middlewares : authentification, contrôle des droits, limitation du débit des tentatives de réponse (Q16) et des envois d'e-mails.
- Les tests d'intégration de l'API sont déjà outillés avec Supertest (section 8). Un test doit en particulier parcourir toutes les réponses de l'API pour vérifier qu'aucune ne contient la réponse attendue d'une étape (Q23).

**Point d'attention.** Express impose très peu de structure donc l'organisation doit venir de l'équipe.

### 4.6 PostgreSQL

**Rôle.** Stockage des comptes, chasses, étapes, participations, tentatives, badges, signalements et jetons.

**Pourquoi.**

- Le modèle de données de Lootopia est relationnel : une chasse a des étapes, un joueur a des participations, une participation a des tentatives et au plus un badge. Les liens entre ces entités sont des clés étrangères.
- Les règles du modèle s'expriment directement en base (unicité d'une participation par couple chasse/joueur...).
- Les types dont le modèle a besoin sont natifs : identifiants `uuid`, dates avec fuseau `timestamptz`, énumérations pour les statuts.
- Les transactions sont indispensables. La suppression volontaire d'un compte et le bannissement sont chacun une suite d'opérations qui doit réussir ou échouer entièrement. Le modèle de données impose une transaction par service.
- La suppression en cascade est gérée par la base.
- Gratuit, ouvert et disponible dans une image Docker officielle, ce qui répond à la contrainte d'un lancement en une commande.

**Point d'attention.** L'accès à la base et les migrations passent par Kysely (voir 10.2).

### 4.7 Docker

**Rôle.** Empaqueter et lancer l'ensemble du projet, avec `docker compose up`.

**Pourquoi.**

- C'est une exigence directe du cahier des charges : un tiers lance le prototype depuis zéro en moins de 15 minutes avec le seul README.
- L'hébergement retenu est gratuit ou local, facile à déployer n'importe où car un conteneur ne dépend d'aucun fournisseur.
- Le même environnement (version de Node.js, de PostgreSQL) pour tous les développeurs, pour la CI et pour la démonstration.
- La base PostgreSQL se lance dans un conteneur, sans installation sur la machine.
- Un serveur SMTP de test local peut être ajouté à la composition afin de ne jamais envoyer de vrai e-mail ni utiliser la clé Mailjet en développement ou en CI.

**Point d'attention.** L'instance de démonstration accessible à l'évaluateur n'a pas encore d'hébergeur désigné.

## 5. Organisation du code côté backend

Deux décisions d'équipe structurent le back-end, conformément aux règles de [CLAUDE.md](CLAUDE.md) et au cahier des charges :

- **Une règle métier, un service (Q11).** Un tiers doit pouvoir retrouver où modifier une règle de progression. Les routes Express valident l'entrée, appellent un service et renvoient la réponse.
- **Un fichier, une responsabilité.** Chaque fichier et chaque fonction ont une seule responsabilité.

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

| Service | Usage | Justification du choix | Limites à connaître |
| --- | --- | --- | --- |
| Mailjet | E-mails transactionnels : confirmation d'adresse, mot de passe oublié, prévenance de fermeture d'une chasse, information de bannissement | Solution gratuite, hébergée, qui gère la sécurité de l'envoi et est hébergée dans l'UE (Q2) | Offre gratuite limitée à 200 e-mails par jour et 6 000 par mois. Le fournisseur voit le contenu des e-mails, d'où des jetons à usage unique et de courte durée. |
| Google | Connexion par compte Google (OAuth) | Facilité de connexion pour les utilisateurs et sécurité gérée par google | La connexion par e-mail et mot de passe reste disponible, aucune solution de remplacement n'est nécessaire. |

Conditions de mise en oeuvre retenues pour Mailjet : clé d'API dans une variable d'environnement, permissions réduites à l'envoi, authentification à deux facteurs sur le compte. Les identifiants OAuth Google ne sont jamais fournis à l'IA (politique d'usage de l'IA).

### 7.1 Solution de remplacement de Mailjet : Brevo

Le cahier des charges (5.3) demande de nommer une autre offre gratuite d'envoi d'e-mails, au cas où Mailjet deviendrait inutilisable (question 7 de l'[issue #55](https://github.com/PROJET-ETUDE-LOOTOPIA/Lootopia/issues/55)). Offres vérifiées le 14/12/2026 sur les pages officielles :

| Service | Offre gratuite | Hébergement des données | Adéquation à Lootopia |
| --- | --- | --- | --- |
| Mailjet (service actuel) | 200 e-mails par jour, 6 000 par mois, API et SMTP inclus | Centres de données situés exclusivement dans l'Union européenne (page sécurité de Mailjet), ce qui confirme le point « à vérifier » de la section 5.4 du cahier | Service retenu |
| Brevo | 300 e-mails par jour, sans limite de durée. Au-delà, jusqu'à 1 000 e-mails transactionnels sont mis en file d'attente. Mention « Sent with Brevo » dans chaque e-mail | Serveurs de base de données tous situés dans l'Union européenne (OVH en France et en Allemagne, Google Cloud en Belgique) | **Bonne** : quota supérieur à Mailjet, données dans l'UE comme Mailjet |
| Resend | 3 000 e-mails par mois, 100 par jour | Région d'envoi en Irlande disponible, mais la page ne dit pas si elle est ouverte à l'offre gratuite | Moyenne : quota quotidien inférieur et hébergement UE non confirmé pour l'offre gratuite |
| SendGrid | Offre gratuite retirée en 2025, remplacée par un essai de 60 jours | Non étudié | Écarté : n'est plus gratuit |

**Choix retenu : Brevo**, parce que son offre gratuite couvre au moins le même volume quotidien que Mailjet et que ses données restent dans l'Union européenne, ce qui ne change rien à la section 5.4 du cahier des charges (sous-traitant à inscrire au registre des traitements). Le principal inconvénient est la mention « Sent with Brevo » ajoutée à chaque e-mail, acceptable pour une démonstration.

**Pour que le remplacement reste simple**, le service d'envoi (`email.service.ts`, section 5) passe par un seul point d'entrée, et l'adresse du serveur d'envoi et la clé sont lues dans les variables d'environnement. Changer de fournisseur revient alors à changer ces variables, puis à refaire les réglages de sécurité de la section 5.1 du cahier (clé limitée à l'envoi, suivi des clics désactivé, double authentification sur le compte).

**Sources.** [Mailjet, tarifs](https://www.mailjet.com/pricing/), [Mailjet, sécurité des données](https://www.mailjet.com/fr/products/data-security-and-privacy/), [Brevo, limites de l'offre gratuite](https://help.brevo.com/hc/en-us/articles/208580669), [Brevo, emplacement des données](https://help.brevo.com/hc/en-us/articles/360001005510), [Resend, tarifs](https://resend.com/docs/knowledge-base/what-is-resend-pricing), [Resend, régions](https://resend.com/docs/dashboard/domains/regions), [Twilio SendGrid, fin de l'offre gratuite](https://www.twilio.com/en-us/changelog/sendgrid-free-plan). Ces offres changent souvent : à revérifier avant la démonstration.

## 8. Outils de test déjà en place

Le dépôt contient déjà la configuration suivante (voir les fichiers `package.json` de `backend/` et `frontend/`) :

| Côté | Outils |
| --- | --- |
| Back-end | Jest, ts-jest, Supertest |
| Front-end | Jest, ts-jest, React Testing Library|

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

Cette section répond à l'[issue #50](https://github.com/PROJET-ETUDE-LOOTOPIA/Lootopia/issues/50). La stack de base (sections 4.1 à 4.7) ne disait pas encore comment le serveur garde un utilisateur connecté, parle à la base de données, vérifie les données reçues, écrit ses logs et lance ses tâches planifiées.

Pour chaque choix : le besoin, les options étudiées, l'outil retenu, pourquoi, et pourquoi les autres n'ont pas été retenus. Les versions et les offres ont été vérifiées le 14/12/2026 sur npm et sur la documentation officielle de chaque outil (liens dans chaque sous-section). Elles sont à revérifier avant le jalon 3.

Les critères communs à tous les choix viennent du dépôt et du cahier des charges :

- **Cohérence avec l'existant** : TypeScript partout (4.1), Express (4.5), PostgreSQL (4.6), et le schéma déjà écrit dans `deploiement/sql/schema.sql` (branche `docs/modele-de-donnees`), qui utilise des énumérations, des contraintes `CHECK`, des index partiels et une contrainte d'unicité différée.
- **Charge de l'équipe** : cinq personnes, environ 3 h par semaine chacune ([RACI](docs/cadrage/raci.md)), développement au jalon 3. Un outil simple à apprendre vaut mieux qu'un outil puissant mais long à maîtriser.
- **Exigences du cahier des charges** : sécurité (5.1), documentation Swagger de l'API (5.5), reprise du code par une autre équipe (8.2), aucun service payant (8.2).
- **Bibliothèque maintenue** : une version publiée récemment et une documentation à jour.

| Besoin | Outil retenu | Section |
| --- | --- | --- |
| Garder l'utilisateur connecté | Session gardée par le serveur, `express-session` et store PostgreSQL | [10.1](#101-garder-lutilisateur-connecté--session-gardée-par-le-serveur) |
| Lire et écrire en base, migrations | Kysely et `pg` | [10.2](#102-communiquer-avec-la-base-de-données--kysely) |
| Vérifier les données reçues | Zod, et `zod-to-openapi` pour Swagger | [10.3](#103-vérifier-les-données-envoyées-par-lutilisateur--zod) |
| Écrire les logs | Pino et `pino-http` | [10.4](#104-écrire-les-logs--pino) |
| Tâches planifiées | `node-cron` | [10.5](#105-lancer-les-tâches-planifiées--node-cron) |

Déclaration d'usage de l'IA : cette section a été préparée avec l'aide de Claude (Anthropic), qui a comparé les options et vérifié les versions et les sources citées. Le choix final a été relu et validé par le référent Back et API, conformément à la [politique d'usage de l'IA](docs/cadrage/politique-IA.md).

### 10.1 Garder l'utilisateur connecté : session gardée par le serveur

**Besoin.** La session doit être sécurisée et expirer, la déconnexion doit l'invalider (US-1.2). Toutes les sessions d'un compte doivent être fermées après la réinitialisation du mot de passe (US-1.6), la suppression du compte (US-1.4, modèle de données section 5) et le bannissement (US-7.3). La connexion avec Google doit fonctionner (US-1.1).

**Options étudiées.**

| Option | Avantages | Inconvénients | Adéquation à Lootopia |
| --- | --- | --- | --- |
| Session gardée par le serveur, en base PostgreSQL, identifiant dans un cookie `HttpOnly` (`express-session` et un store PostgreSQL) | Fermer une session ou toutes celles d'un compte revient à supprimer des lignes en base. Le cookie `HttpOnly` n'est pas lisible par JavaScript. Pas de nouveau service : la base existe déjà. | Une lecture en base à chaque requête. Le stockage des sessions doit être ajouté au modèle de données. | Bonne : répond directement à US-1.4, US-1.6 et US-7.3. La charge d'un MVP de démonstration est faible. |
| Jeton JWT gardé par le navigateur | Aucune lecture en base pour vérifier le jeton. Adapté à plusieurs serveurs ou à une application mobile native. | Un jeton reste valable jusqu'à son expiration. Pour le révoquer, il faut une liste de jetons révoqués en base, ce qui fait perdre l'intérêt d'un jeton sans état. Stocké dans le navigateur, il est exposé si le jeton est lisible par JavaScript. | Faible : Lootopia n'a qu'un serveur et pas d'application native (section 1.3 du cahier), et doit révoquer des sessions. |
| Jeton JWT court et jeton de renouvellement stocké en base | Révocation possible en supprimant le jeton de renouvellement. | Deux jetons, une route de renouvellement, une rotation à gérer : plus de code et plus de cas d'erreur. Les jetons courts restent valables quelques minutes après la révocation. | Moyenne : fonctionne, mais plus complexe que la session pour le même résultat. |
| Bibliothèque complète d'authentification (par exemple Passport avec une stratégie Google) | Beaucoup de stratégies de connexion prêtes. | Ajoute une couche à apprendre. `passport` n'a pas publié de version depuis janvier 2025 et `passport-google-oauth20` depuis avril 2023 (npm, consulté le 14/12/2026). | Faible : Lootopia n'a que deux modes de connexion. |

**Choix retenu : session gardée par le serveur, stockée dans PostgreSQL, avec `express-session` (1.19.0).**

**Pourquoi.**

- La fiche OWASP sur les JWT explique qu'une liste de révocation rend les sessions « avec état », ce qui peut annuler l'intérêt du JWT, et suggère dans ce cas d'utiliser plutôt des sessions côté serveur. Or US-1.4, US-1.6 et US-7.3 imposent de fermer toutes les sessions d'un compte.
- Le front appelle l'API sur la même origine (`/api`, relayé par Vite en développement, voir 4.2) : un cookie suffit, sans configuration CORS ni jeton à stocker dans le navigateur.
- La connexion Google reste simple : le serveur vérifie le jeton d'identité Google avec la bibliothèque officielle `google-auth-library` (11.4.0), puis ouvre une session comme pour une connexion par mot de passe.

**Réglages prévus.**

- Cookie `HttpOnly`, `Secure` (HTTPS, déjà exigé par la PWA, voir 4.3) et `SameSite=Lax`.
- Expiration de la session et durée exacte : à fixer avec le point S4 du document de sécurité.
- Nouvel identifiant de session à chaque connexion (`regenerate`), pour éviter la fixation de session.
- Store : `connect-pg-simple` (10.0.0) est le store PostgreSQL cité par la documentation d'`express-session`. Sa dernière version date de septembre 2024 : si elle pose problème, le store peut être écrit dans le projet, car `express-session` n'attend que quelques méthodes (`get`, `set`, `destroy`).
- Fermer toutes les sessions d'un compte : l'identifiant du compte est enregistré dans la session, ce qui permet de supprimer toutes les lignes de ce compte en une requête.

**Conséquences.**

- Le modèle de données et `schema.sql` doivent ajouter la table des sessions (point « Stockage des sessions » de la section 7 du modèle de données). À faire avec le référent Données et sécurité.
- Le fichier `jwt.service.ts` de l'arborescence de la section 5 est remplacé par un service de session.
- Les routes de connexion de [docs/conception/api.md](docs/conception/api.md) (A4 et A5) transmettent la session par cookie.

**Sources.** [OWASP, JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet), [OWASP, Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [express-session sur npm](https://www.npmjs.com/package/express-session), [Google, vérifier le jeton d'identité côté serveur](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

### 10.2 Communiquer avec la base de données : Kysely

**Besoin.** Lire et écrire dans PostgreSQL depuis le code TypeScript, faire chaque suppression de compte, bannissement et fermeture de chasse dans une seule transaction (modèle de données, section 5), et faire évoluer la structure de la base par des migrations versionnées. Le schéma est déjà écrit en SQL (`schema.sql`) avec des énumérations, des contraintes `CHECK`, des index partiels (`WHERE ...`) et une contrainte d'unicité `DEFERRABLE INITIALLY DEFERRED` sur la position des étapes.

**Options étudiées.**

| Option (version npm au 14/12/2026) | Avantages | Inconvénients | Adéquation à Lootopia |
| --- | --- | --- | --- |
| Prisma (7 en version stable, 8 en « release candidate ») | ORM très répandu, client généré et typé, migrations intégrées. Les index partiels sont maintenant décrits dans son schéma. | Son propre langage de schéma, à réécrire à partir de `schema.sql`. Les fonctions qu'il ne représente pas doivent être ajoutées à la main dans le SQL de la migration. La version 8 est encore en « release candidate » et « peut encore changer ». | Moyenne : demande de traduire le schéma existant pendant une transition de version majeure. |
| Drizzle ORM (0.45) | Schéma en TypeScript, requêtes proches du SQL, contraintes `CHECK` et index partiels documentés. | Version 0.x. La contrainte d'unicité différée n'est pas mentionnée dans sa documentation sur les contraintes. Le schéma serait à réécrire en TypeScript. | Moyenne : bon outil, mais réécriture du schéma et doute sur la contrainte différée. |
| Kysely (0.29) | Constructeur de requêtes SQL typé : les requêtes ressemblent au SQL et sont vérifiées par TypeScript. Migrations intégrées (`Migrator`), écrites en TypeScript, qui acceptent du SQL brut. Transactions simples. Verrou en base pendant les migrations. | Version 0.x. Ce n'est pas un ORM : pas de relations chargées automatiquement. Les types des tables sont à écrire ou à générer. La ligne de commande des migrations est un outil séparé et optionnel. | Bonne : `schema.sql` devient la première migration presque tel quel, les requêtes restent typées. |
| Knex (3.3) | Constructeur de requêtes ancien et connu, migrations intégrées. | Typage TypeScript plus faible que Kysely. | Moyenne : fonctionne, mais perd une partie de l'intérêt de TypeScript (4.1). |
| `pg` seul et `node-pg-migrate` (9.0.1) | Le plus simple : SQL écrit à la main, migrations dédiées à PostgreSQL et maintenues (version de décembre 2026). | Aucune vérification des requêtes par TypeScript : une faute de nom de colonne n'apparaît qu'à l'exécution. | Moyenne : simple, mais sans typage des requêtes. |

**Choix retenu : Kysely, avec le pilote `pg`, et son `Migrator` pour les migrations.**

**Pourquoi.**

- Le schéma de l'équipe est déjà en SQL. Avec Kysely, la première migration reprend `schema.sql` (en SQL brut via `sql`), sans traduction dans un autre langage de schéma, et toutes les contraintes sont conservées, y compris la contrainte différée.
- Les requêtes sont typées : une erreur de nom de table ou de colonne est vue à la compilation, ce qui sert la reprise du code par une autre équipe (8.2) et le choix de TypeScript (4.1).
- Les requêtes ressemblent au SQL. L'équipe n'a pas à apprendre un langage de requête propre à un ORM, et les requêtes du modèle de données (par exemple l'étape courante, section 6) se traduisent directement.
- Un seul outil pour les requêtes, les transactions et les migrations.

**Pourquoi pas les autres.** Prisma et Drizzle obligent à réécrire le schéma dans leur format, et Prisma est en pleine transition vers sa version 8. Knex est moins bien typé. `pg` seul ne vérifie pas les requêtes.

**Risque assumé.** Kysely est en version 0.x. Pour limiter l'effet d'un changement, sa version est fixée dans `package.json` et l'accès à la base reste dans les fichiers `*.repository.ts` (section 5).

**Conséquences.**

- `backend/` ajoute `kysely` et `pg`. Le pool `pg` sert aussi au store de sessions (10.1).
- Les migrations sont rangées dans `backend/src/db/migrations/` (dossier déjà prévu en section 5). La première reprend `schema.sql`.
- Les types des tables sont écrits dans `shared/types/` ou générés depuis la base : à décider au jalon 3.

**Sources.** [Kysely, migrations](https://kysely.dev/docs/migrations), [Prisma, fonctions non représentées dans le schéma](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/unsupported-database-features), [Prisma, journal du 02/08/2026 (Prisma 8 en release candidate)](https://www.prisma.io/changelog/2026-08-02), [Drizzle, index et contraintes](https://orm.drizzle.team/docs/indexes-constraints), [node-pg-migrate](https://github.com/salsita/node-pg-migrate), versions et dates de publication lues sur npm le 14/12/2026.

### 10.3 Vérifier les données envoyées par l'utilisateur : Zod

**Besoin.** Toutes les saisies sont validées côté serveur (5.1) : longueur du titre (3 à 100 caractères) et de la description (1 000 au plus, US-3.1), format de l'e-mail, mot de passe d'au moins 8 caractères avec un chiffre et un caractère spécial (US-1.1). Les erreurs sont renvoyées par champ, au format commun de [api.md](docs/conception/api.md) (section 2). Les champs inconnus sont refusés (api.md, section 3, règle 6). L'API doit aussi être décrite par une documentation Swagger (OpenAPI) (5.5).

**Options étudiées.**

| Option (version npm au 14/12/2026) | Avantages | Inconvénients | Adéquation à Lootopia |
| --- | --- | --- | --- |
| Zod (4.6) | Conçu pour TypeScript : le type des données se déduit du schéma, sans l'écrire deux fois. Schémas réutilisables hors d'Express (services, tests). Peut refuser les champs inconnus. La bibliothèque `@asteasolutions/zod-to-openapi` (9.2, compatible Zod 4) produit une documentation OpenAPI 3.0 ou 3.1 à partir des mêmes schémas. | Une bibliothèque de plus à apprendre. | Bonne : un seul schéma sert à valider, à typer et à documenter l'API. |
| Joi (18.3) | Bibliothèque ancienne, riche et stable. | Le type TypeScript des données ne se déduit pas du schéma : il faut l'écrire à part et le garder synchronisé. | Moyenne : double écriture des types. |
| express-validator (7.3) | Pensé pour Express, sous forme de middlewares. | Validation liée aux routes Express, moins réutilisable dans les services. Pas de type déduit des règles. | Moyenne. |
| Yup (1.7) | Déduit aussi les types. | Plus orienté formulaires front. Dernière version publiée en septembre 2025. | Moyenne. |

**Choix retenu : Zod, et `@asteasolutions/zod-to-openapi` pour la documentation Swagger.**

**Pourquoi.**

- Un schéma Zod sert trois fois : il valide la requête, il donne son type TypeScript au service, et il alimente la documentation OpenAPI exigée par la section 5.5 du cahier des charges. Les trois restent donc toujours d'accord.
- Les règles de US-1.1 et US-3.1 s'écrivent directement dans le schéma, et les erreurs de Zod donnent le champ concerné, ce qui permet de remplir `error.details` du format commun.
- Le même schéma peut être réutilisé dans les tests.

**Pourquoi pas les autres.** Joi et express-validator obligent à écrire les types TypeScript à part. Yup vise surtout les formulaires et sa dernière version date de plus d'un an.

**Conséquences.**

- Un middleware commun (par exemple `shared/middleware/validate.ts`) applique le schéma de la route et transforme les erreurs de Zod en erreur `VALIDATION_ERROR` au format commun.
- Les schémas sont stricts : un champ inconnu donne une erreur 400.
- Les messages d'erreur sont rédigés en français dans les schémas, sans information technique (TR-1).

**Sources.** [Zod sur npm](https://www.npmjs.com/package/zod), [zod-to-openapi](https://github.com/asteasolutions/zod-to-openapi), versions et dates de publication lues sur npm le 14/12/2026.

### 10.4 Écrire les logs : Pino

**Besoin.** Depuis la décision [D-013](docs/cadrage/journal-des-decisions.md), un logging applicatif classique remplace le journal des actions sensibles. Il trace les événements techniques et les erreurs, **sans jamais inclure de mot de passe ni de réponse attendue** (5.1 du cahier des charges, v1.3 et suivantes). Le détail technique d'une erreur reste dans les logs et n'est jamais renvoyé à l'utilisateur (TR-1). Le projet tourne dans Docker (4.7).

**Options étudiées.**

| Option (version npm au 14/12/2026) | Avantages | Inconvénients | Adéquation à Lootopia |
| --- | --- | --- | --- |
| Pino (10.4) et `pino-http` (11.0) | Logs JSON sur la sortie standard, ce que Docker collecte sans réglage. Option `redact` qui masque ou retire des champs (par exemple `password`, `token`) avant l'écriture. `pino-http` journalise chaque requête Express. | Sortie JSON peu lisible à l'œil en développement (un outil d'affichage lisible existe, à installer en développement seulement). | Bonne : le masquage répond directement à la règle « jamais de mot de passe ni de réponse attendue ». |
| Winston (3.19) | Très connu, nombreux « transports » (fichiers, services externes). | Plus de configuration pour un besoin simple. Masquage des champs à écrire soi-même. Dernière version publiée en décembre 2025. | Moyenne. |
| `console.log` | Rien à installer. | Pas de niveaux de log, pas de format structuré, pas de masquage : facile d'écrire un mot de passe par erreur. | Faible. |

**Choix retenu : Pino, avec `pino-http` pour les requêtes.**

**Pourquoi.**

- L'option `redact` permet de déclarer une fois pour toutes les champs à ne jamais écrire (`password`, `newPassword`, `token`, `expectedAnswer`, cookies de session) : la règle de la section 5.1 devient une configuration testable, au lieu d'une vigilance de chaque développeur.
- Les logs vont sur la sortie standard en JSON, ce qui suit le fonctionnement de Docker (`docker compose logs`) sans fichier à gérer.
- Une seule bibliothèque pour les logs applicatifs et les logs de requêtes.

**Pourquoi pas les autres.** Winston demande plus de configuration et n'offre pas ce masquage tel quel. `console.log` ne permet ni niveaux ni masquage.

**Conséquences.**

- Un logger unique est créé dans `shared/` et utilisé partout. Les chemins à masquer sont fixés au démarrage, jamais construits à partir d'une saisie utilisateur (recommandation de la documentation de Pino).
- Le middleware d'erreur (`errorHandler.ts`, section 5) écrit le détail de l'erreur dans les logs et renvoie seulement le format commun d'erreur.
- Une revue ciblée vérifie, à chaque PR qui touche les logs, l'absence de mot de passe et de réponse attendue ([politique d'usage de l'IA](docs/cadrage/politique-IA.md), section 4).
- Point à fixer avec le référent Données et sécurité : la liste exacte des champs exclus (point S13 du document de sécurité).

**Sources.** [Pino, redaction](https://unpkg.com/pino@10.4.0/docs/redaction.md), [Pino sur npm](https://www.npmjs.com/package/pino), [Winston sur npm](https://www.npmjs.com/package/winston), versions et dates de publication lues sur npm le 14/12/2026.

### 10.5 Lancer les tâches planifiées : node-cron

Ce choix n'est pas listé dans l'issue #50, mais il en découle : le modèle de données (section 5) prévoit une tâche planifiée qui ferme les chasses dont la date de fermeture est dépassée (RM15, D-014), et l'issue [#55](https://github.com/PROJET-ETUDE-LOOTOPIA/Lootopia/issues/55) (questions 4 et 8) en fixe la fréquence.

**Options étudiées.**

| Option (version npm au 14/12/2026) | Avantages | Inconvénients | Adéquation à Lootopia |
| --- | --- | --- | --- |
| `node-cron` (4.6) | Planification par expression cron dans le processus du serveur, rien d'autre à installer. | Si plusieurs instances du serveur tournent, la tâche tourne dans chacune. | Bonne : le MVP ne lance qu'une instance du serveur. La tâche fait des mises à jour sans risque si elle tourne deux fois (elle ne touche que les chasses encore `published` ou `closing`). |
| `pg-boss` (12.42) | File de tâches stockée dans PostgreSQL. Plusieurs instances ne lancent jamais deux fois la même occurrence. | Ajoute ses propres tables et un fonctionnement de file à apprendre. Granularité d'une minute. | Moyenne : utile à plusieurs serveurs, inutile pour le MVP. |
| Cron du système ou conteneur dédié | Indépendant du serveur Node. | Configuration en plus dans Docker, et code métier à appeler depuis l'extérieur. | Faible. |

**Choix retenu : `node-cron`**, dans le serveur, avec une seule fonction par tâche, dans un service dédié (une règle, un service, section 5).

**Revoir si** le serveur doit tourner en plusieurs instances : passer alors à `pg-boss`, qui évite les doublons.

**Sources.** [pg-boss, planification](https://pgboss.io/api/scheduling), [node-cron sur npm](https://www.npmjs.com/package/node-cron), versions lues sur npm le 14/12/2026.

## 11. Références

- [Cahier des charges](docs/cadrage/cahier-des-charges.md)
- [Journal des décisions](docs/cadrage/journal-des-decisions.md)
- [Analyse des risques](docs/cadrage/analyse-des-risques.md)