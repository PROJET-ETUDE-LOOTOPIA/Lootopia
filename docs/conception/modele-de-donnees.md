# Modèle de données - Lootopia

| | |
| --- | --- |
| **Document** | Modèle de données, Lootopia (MVP) |
| **Version** | 1.0 |
| **Date** | 15/12/2026 |
| **Statut** | Validé |
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md), [schema.sql](../../deploiement/sql/schema.sql) |

Ce document décrit le modèle de données proposé pour répondre au cahier des charges v1.7 et aux décisions du 29/10/2026 au 15/12/2026.

Déclaration d'usage de l'IA : Le squelette de ce modèle de données a été rédigé par l'IA en se basant sur le cahier des charges afin d'avoir une base puis il a été retravaillé entièrement par l'équipe.

## 1. Principes globaux

- **Aucune suppression physique de compte :** Une suppression volontaire ou un bannissement change le statut du compte (`deleted` ou `banned`) et vide ses données personnelles. L'identifiant, non personnel, reste en base. Cela permet d'afficher « compte supprimé » sur la chasse encore ouverte.
- **Deux sorties différentes :** À la suppression d'un compte initiée par un utilisateur lui même, ses chasses publiées restent ouvertes jusqu'à la fin des participations en cours, puis se ferment (statuts `closing` puis `closed`). Au bannissement, les chasses du compte et toutes leurs participations sont supprimées.
- **Fermeture par date, même mécanique que la suppression volontaire :** Quand la date de fermeture optionnelle est dépassée, une tâche planifiée fait passer la chasse en `closing` s'il reste des participations en cours, ou directement en `closed` sinon, exactement comme pour une suppression volontaire. Contrairement à la suppression volontaire, aucun e-mail n'est envoyé aux joueurs en cours car la date était connue à l'avance.
- **Une participation par joueur et par chasse :** Un joueur ne peut pas rejouer une chasse.
- **Identifiants UUID :** Unicité nécessaire pour les besoins de Lootopia.
- **Dates en UTC :** La date de fermeture d'une chasse est interprétée dans le fuseau `Europe/Paris` par l'application.
- **Aucune saisie de joueur stockée :** Une tentative enregistre seulement l'étape, la date et le résultat.
- **Réponse attendue :** Seule sa forme normalisée est stockée, elle sert à la comparaison. La saisie d'origine n'est pas conservée et la réponse ne sort jamais de l'API.
- **Progression calculée :** La dernière étape validée d'une participation n'est pas stockée. Elle se retrouve par la tentative réussie (`attempts.is_correct`) de plus grande position, puisque les étapes se valident dans l'ordre.
- **Positions d'étape non renumérotées à la suppression :** Supprimer une étape en brouillon peut laisser un trou dans la séquence (ex. 1, 3 après suppression de la position 2). Plutôt que de renumeroter, l'étape courante d'une participation se retrouve par la plus petite position strictement supérieure à la dernière validée.
- **Une seule date de fermeture :** `closes_at` est à la fois la date de fermeture choisie par l'Organisateur et la date d'entrée en fermeture. Quand l'Organisateur supprime son compte, elle prend la date de la suppression. La date limite de fermeture forcée s'en déduit (`closes_at` + 30 jours) et aucune date de passage à `closed` n'est stockée.
- **Date de création uniforme :** Chaque table a une colonne `created_at`, renseignée par défaut à l'insertion.
- **Textes bornés :** Les textes dont la longueur maximale est connue sont en `varchar(n)`. Les hachages restent en `text` tant que l'algorithme n'est pas choisi (point S1 du [document de sécurité](securite.md)).
- **Signalements :** Un signalement vise soit une chasse, soit un compte, jamais les deux en même temps.

## 2. Diagramme de classes (UML)

Le modèle est représenté en UML par un diagramme de classes. Chaque classe correspondra à une table dans la base de données.

Lecture du diagramme :

- Une association porte sa multiplicité à chaque extrémité : `1`, `0..1`, `0..*` ou `1..*`.
- Un losange plein indique une composition. Les étapes disparaissent avec leur chasse, les tentatives et le badge avec leur participation.
- Un attribut marqué `[0..1]` peut être nul. Les autres sont obligatoires.
- Les clés étrangères sont portées par les associations.
- Les types en minuscules et avec des tirets bas (`hunt_status`, par exemple) sont des énumérations, listées plus bas.

```mermaid
classDiagram
    direction TB
    class Users {
        +id : uuid
        +email : varchar(254) [0..1]
        +pseudo : varchar(30) [0..1]
        +password_hash : text [0..1]
        +google_subject : varchar(255) [0..1]
        +account_type : account_type
        +status : account_status
        +email_verified_at : timestamptz [0..1]
        +created_at : timestamptz
        +deleted_at : timestamptz [0..1]
        +banned_at : timestamptz [0..1]
    }
    class Hunts {
        +id : uuid
        +title : varchar(100)
        +description : varchar(1000)
        +status : hunt_status
        +visibility : hunt_visibility
        +invitation_code : char6 [0..1]
        +closes_at : timestamptz [0..1]
        +end_reason : hunt_end_reason [0..1]
        +published_at : timestamptz [0..1]
        +created_at : timestamptz
        +updated_at : timestamptz
    }
    class Steps {
        +id : uuid
        +position : int
        +title : varchar(100)
        +instruction : varchar(1000)
        +expected_answer_normalized : varchar(255)
        +created_at : timestamptz
    }
    class Participations {
        +id : uuid
        +status : participation_status
        +active_seconds : int
        +last_activity_at : timestamptz
        +completed_at : timestamptz [0..1]
        +closure_notified_at : timestamptz [0..1]
        +created_at : timestamptz
    }
    class Attempts {
        +id : uuid
        +is_correct : boolean
        +created_at : timestamptz
    }
    class Badges {
        +id : uuid
        +code : varchar(30)
        +created_at : timestamptz
    }
    class AuthTokens {
        +id : uuid
        +purpose : token_purpose
        +token_hash : text
        +expires_at : timestamptz
        +used_at : timestamptz [0..1]
        +created_at : timestamptz
    }
    class Reports {
        +id : uuid
        +reason : varchar(1000)
        +created_at : timestamptz
    }
    class Sessions {
        +sid : varchar(32)
        +sess : json
        +expire : timestamptz
        +created_at : timestamptz
    }

    Hunts "1" *-- "1..*" Steps : contient
    Participations "1" *-- "0..*" Attempts : enregistre
    Steps "1" -- "0..*" Attempts : concerne
    Participations "1" *-- "0..1" Badges : obtient
    Hunts "1" -- "0..*" Participations : est jouée
    Users "1" -- "0..*" Hunts : organise
    Users "1" -- "0..*" Participations : joue
    Users "1" -- "0..*" AuthTokens : reçoit
    Users "1" -- "0..*" Sessions : se connecte
    Users "1" -- "0..*" Reports : signale (auteur)
    Users "0..1" -- "0..*" Reports : cible
    Hunts "0..1" -- "0..*" Reports : cible
```

### 2.1 Diagramme relationnel

Ce diagramme reprend les tables et les relations définies dans [schema.sql](../../deploiement/sql/schema.sql). Il peut être affiché avec l'aperçu Mermaid intégré à GitHub ou à une extension Mermaid dans VS Code.

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar254 email
        varchar30 pseudo
        text password_hash
        varchar255 google_subject
        account_type account_type
        account_status status
        timestamptz email_verified_at
        timestamptz created_at
        timestamptz deleted_at
        timestamptz banned_at
    }

    AUTH_TOKENS {
        uuid id PK
        uuid user_id FK
        token_purpose purpose
        text token_hash
        timestamptz expires_at
        timestamptz used_at
        timestamptz created_at
    }

    HUNTS {
        uuid id PK
        uuid owner_id FK
        varchar100 title
        varchar1000 description
        hunt_status status
        hunt_visibility visibility
        char6 invitation_code
        timestamptz closes_at
        timestamptz published_at
        hunt_end_reason end_reason
        timestamptz created_at
        timestamptz updated_at
    }

    STEPS {
        uuid id PK
        uuid hunt_id FK
        integer position
        varchar100 title
        varchar1000 instruction
        varchar255 expected_answer_normalized
        timestamptz created_at
    }

    PARTICIPATIONS {
        uuid id PK
        uuid hunt_id FK
        uuid player_id FK
        participation_status status
        timestamptz completed_at
        integer active_seconds
        timestamptz last_activity_at
        timestamptz closure_notified_at
        timestamptz created_at
    }

    ATTEMPTS {
        uuid id PK
        uuid participation_id FK
        uuid step_id FK
        boolean is_correct
        timestamptz created_at
    }

    BADGES {
        uuid id PK
        uuid participation_id FK
        varchar30 code
        timestamptz created_at
    }

    REPORTS {
        uuid id PK
        uuid reporter_id FK
        uuid target_hunt_id FK
        uuid target_user_id FK
        varchar1000 reason
        timestamptz created_at
    }

    SESSIONS {
        varchar32 sid PK
        json sess
        timestamptz expire
        timestamptz created_at
    }

    USERS ||--o{ AUTH_TOKENS : "possède"
    USERS ||--o{ HUNTS : "organise"
    USERS ||--o{ PARTICIPATIONS : "joue"
    HUNTS ||--o{ STEPS : "contient"
    HUNTS ||--o{ PARTICIPATIONS : "reçoit"
    PARTICIPATIONS ||--o{ ATTEMPTS : "enregistre"
    STEPS ||--o{ ATTEMPTS : "concerne"
    PARTICIPATIONS ||--o| BADGES : "obtient"
    USERS ||--o{ REPORTS : "signale"
    HUNTS o|--o{ REPORTS : "est ciblée par"
    USERS o|--o{ REPORTS : "est ciblé par"
```

### 2.2 Énumérations

| Type | Valeurs |
| --- | --- |
| `account_type` | `user`, `admin` |
| `account_status` | `active`, `deleted`, `banned` |
| `hunt_status` | `draft`, `published`, `closing`, `closed` |
| `hunt_visibility` | `public`, `private` |
| `hunt_end_reason` | `owner_deleted`, `closing_date_reached` |
| `participation_status` | `in_progress`, `completed` |
| `token_purpose` | `email_confirmation`, `password_reset` |

## 3. Entités

| Entité | Rôle | Points de conception | Règles liées |
| --- | --- | --- | --- |
| `users` | Compte | E-mail unique sans tenir compte de la casse. Mot de passe haché, nul pour un compte Google. `google_subject` identifiant unique côté Google. Type de compte `user` ou `admin`, statut `active`, `deleted` ou `banned`. Le compte est créé à l'inscription avec `email_verified_at` nul et ne peut pas se connecter tant que cette date n'est pas renseignée (RM16). Un compte supprimé ou banni n'a plus aucune donnée personnelle. | US-1.1, US-1.2, RM11, RM12, RM16 |
| `auth_tokens` | Jetons de confirmation d'e-mail et de réinitialisation | Seul le hachage du jeton est stocké. Expiration et date d'utilisation pour l'usage unique. | US-1.5, US-1.6 |
| `hunts` | Chasse | Propriétaire jamais nul. Statut `draft`, `published`, `closing` (participations en cours à terminer) ou `closed`, avec `end_reason` qui distingue une suppression d'organisateur (`owner_deleted`) d'une date de fermeture atteinte (`closing_date_reached`). Un bannissement ne passe jamais par `closed` : la chasse est supprimée. Chasse privée : code de 6 caractères majuscules et chiffres, obligatoire si privée, interdit si publique. Date de fermeture optionnelle (`closes_at`), surveillée par une tâche planifiée qui déclenche la même mécanique de fermeture que RM11. Elle devient la date d'entrée en fermeture, y compris lors d'une suppression d'organisateur. | RM1, RM3, RM14, RM15 |
| `steps` | Étape | Position unique par chasse. Pas renumérotée à la suppression d'une étape. Réponse attendue stockée sous sa seule forme normalisée. | RM5, RM6, RM8, RM9, US-3.2 |
| `participations` | Participation d'un joueur | Unique par (chasse, joueur). La dernière étape validée n'est pas stockée : c'est l'étape de plus grande position parmi les tentatives réussies (0 si aucune). L'étape courante est la plus petite position de `steps` strictement supérieure à cette valeur. Aucun résultat à cette recherche signifie que la chasse est terminée (RM7). Temps de jeu en secondes, compteur mis à jour par le serveur pendant que le joueur joue, figé à la fin. Date d'envoi de l'e-mail de prévenance de fermeture. | RM2, RM7, US-4.x |
| `attempts` | Tentative de réponse | Étape, date, réussite. Pas de saisie brute. Sert à la progression, au nombre d'essais du récapitulatif et à la limitation. | US-4.3, US-5.2 |
| `badges` | Badge de complétion | Table dédiée, au plus un badge par participation. | US-5.1 |
| `reports` | Signalement | Une cible, chasse ou compte. Motif obligatoire. | US-7.1, US-7.2 |
| `sessions` | Session d'un utilisateur connecté | Gardée par le serveur. L'identifiant du compte est rangé dans le contenu de la session, sans clé étrangère. Toutes les sessions d'un compte se ferment en une requête. | US-1.2, US-1.4, US-1.6, US-7.3 |

### 3.1 Dictionnaire des données

Cette section liste chaque colonne de [schema.sql](../../deploiement/sql/schema.sql), avec son type, si elle peut être nulle, sa valeur par défaut et les contraintes qui la concernent. Elle sert de référence pour écrire les services et les routes de l'API.

#### `users`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. Identifiant non personnel conservé après une suppression ou un bannissement. |
| `email` | `varchar(254)` | Oui | | Unique sans tenir compte de la casse (`users_email_unique` sur `lower(email)`). Obligatoire si le compte est actif. |
| `pseudo` | `varchar(30)` | Oui | | 30 caractères au plus. Obligatoire si le compte est actif. Unicité non décidée (issue #55, question 2). |
| `password_hash` | `text` | Oui | | Hachage du mot de passe, nul pour un compte Google. |
| `google_subject` | `varchar(255)` | Oui | | Identifiant du compte chez Google, unique. |
| `account_type` | `account_type` | Non | `user` | `user` ou `admin`. Jamais choisi à l'inscription. |
| `status` | `account_status` | Non | `active` | `active`, `deleted` ou `banned`. |
| `email_verified_at` | `timestamptz` | Oui | | Date de confirmation de l'e-mail (US-1.5). Tant qu'elle est nulle, le compte ne peut pas se connecter (RM16). |
| `created_at` | `timestamptz` | Non | `now()` | Date de création du compte. |
| `deleted_at` | `timestamptz` | Oui | | Renseignée si et seulement si le statut est `deleted`. |
| `banned_at` | `timestamptz` | Oui | | Renseignée si et seulement si le statut est `banned`. |

Contraintes de table :

- `users_active_identity` : un compte actif a un e-mail, un pseudo, et un mot de passe ou un identifiant Google.
- `users_inactive_no_personal_data` : un compte supprimé ou banni n'a plus ni e-mail, ni pseudo, ni mot de passe, ni identifiant Google.
- `users_status_dates` : `deleted_at` et `banned_at` suivent le statut.

#### `auth_tokens`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `user_id` | `uuid` | Non | | Compte concerné, supprimé avec lui (`ON DELETE CASCADE`). |
| `purpose` | `token_purpose` | Non | | `email_confirmation` ou `password_reset`. |
| `token_hash` | `text` | Non | | Hachage du jeton, unique. Le jeton en clair n'existe que dans le lien envoyé. |
| `expires_at` | `timestamptz` | Non | | Date d'expiration : 5 minutes après la création (document de sécurité, section 4.2). |
| `used_at` | `timestamptz` | Oui | | Date d'utilisation, pour l'usage unique. |
| `created_at` | `timestamptz` | Non | `now()` | Date de création. |

Index : `auth_tokens_user_idx` sur (`user_id`, `purpose`).

#### `hunts`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `owner_id` | `uuid` | Non | | Organisateur (`users.id`). Jamais nul, même après suppression du compte. |
| `title` | `varchar(100)` | Non | | 3 à 100 caractères (`varchar(100)` et `hunts_title_length` pour le minimum). |
| `description` | `varchar(1000)` | Non | `''` | 1 000 caractères au plus. |
| `status` | `hunt_status` | Non | `draft` | `draft`, `published`, `closing` ou `closed`. |
| `visibility` | `hunt_visibility` | Non | `public` | `public` ou `private`. |
| `invitation_code` | `char(6)` | Oui | | 6 lettres majuscules ou chiffres (`hunts_invitation_code_format`), unique, présent si et seulement si la chasse est privée (`hunts_private_has_code`). |
| `closes_at` | `timestamptz` | Oui | | Date de fermeture optionnelle (RM15), et date d'entrée en fermeture. À la suppression du compte de l'Organisateur, elle prend la date de la suppression. Obligatoire quand le statut est `closing` ou `closed` (`hunts_ending_date`). La fermeture forcée a lieu à `closes_at` + 30 jours (D-019). |
| `published_at` | `timestamptz` | Oui | | Obligatoire dès que la chasse n'est plus en brouillon (`hunts_published_date`). |
| `end_reason` | `hunt_end_reason` | Oui | | `owner_deleted` ou `closing_date_reached`. Renseignée si et seulement si le statut est `closing` ou `closed` (`hunts_ending_reason`). |
| `created_at` | `timestamptz` | Non | `now()` | Date de création. |
| `updated_at` | `timestamptz` | Non | `now()` | Date de dernière modification. |

Index : `hunts_owner_idx` (mes chasses), `hunts_public_list_idx` (liste publique), `hunts_closing_idx` (chasses en fermeture, sur `closes_at`), `hunts_closes_at_idx` (tâche de fermeture par date), `hunts_invitation_code_unique`.

Aucune date de passage à `closed` n'est stockée : le statut suffit, et ce passage a lieu au plus tard à `closes_at` + 30 jours.

#### `steps`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `hunt_id` | `uuid` | Non | | Chasse, supprimée avec elle (`ON DELETE CASCADE`). |
| `position` | `integer` | Non | | Au moins 1 (`steps_position_positive`), unique par chasse (`steps_position_unique`, vérifiée en fin de transaction pour permettre le réordonnancement). |
| `title` | `varchar(100)` | Non | | Titre de l'étape (US-3.2), 100 caractères au plus. |
| `instruction` | `varchar(1000)` | Non | | Consigne : indice ou énigme, 1 000 caractères au plus. |
| `expected_answer_normalized` | `varchar(255)` | Non | | Forme normalisée de la réponse attendue, utilisée pour la comparaison (RM9). La saisie d'origine n'est pas stockée. Ne sort jamais de l'API (RM6). |
| `created_at` | `timestamptz` | Non | `now()` | Date de création. |

#### `participations`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `hunt_id` | `uuid` | Non | | Chasse, supprimée avec elle (`ON DELETE CASCADE`). |
| `player_id` | `uuid` | Non | | Joueur (`users.id`). Unique avec `hunt_id` (`participations_one_per_player`, RM2). |
| `status` | `participation_status` | Non | `in_progress` | `in_progress` ou `completed`. |
| `completed_at` | `timestamptz` | Oui | | Renseignée si et seulement si le statut est `completed` (`participations_completed_date`). |
| `active_seconds` | `integer` | Non | `0` | Temps de jeu en secondes (RM7), jamais négatif. |
| `last_activity_at` | `timestamptz` | Non | `now()` | Dernier signal de jeu reçu, sert au calcul de `active_seconds` (US-4.6). |
| `closure_notified_at` | `timestamptz` | Oui | | Date d'envoi de l'e-mail de prévenance de fermeture (RM11). |
| `created_at` | `timestamptz` | Non | `now()` | Date à laquelle le joueur a rejoint la chasse. |

Index : `participations_player_idx` (mes participations), `participations_hunt_status_idx` (suivi Organisateur et fermeture).

La position de la dernière étape validée se calcule à partir de `attempts` (section 6).

#### `attempts`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `participation_id` | `uuid` | Non | | Participation, supprimée avec elle. |
| `step_id` | `uuid` | Non | | Étape tentée, supprimée avec elle. |
| `is_correct` | `boolean` | Non | | Résultat. La saisie du joueur n'est jamais stockée. |
| `created_at` | `timestamptz` | Non | `now()` | Date de la tentative. |

Index : `attempts_participation_idx` sur (`participation_id`, `step_id`), `attempts_correct_idx` sur `participation_id` limité aux tentatives réussies (calcul de la progression).

#### `badges`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `participation_id` | `uuid` | Non | | Participation, supprimée avec elle. |
| `code` | `varchar(30)` | Non | `completion` | Type de badge. Un seul badge par participation (`badges_one_per_participation`). |
| `created_at` | `timestamptz` | Non | `now()` | Date d'attribution. |

#### `reports`

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | Non | `gen_random_uuid()` | Clé primaire. |
| `reporter_id` | `uuid` | Non | | Auteur du signalement (`users.id`). |
| `target_hunt_id` | `uuid` | Oui | | Chasse signalée, signalement supprimé avec elle. |
| `target_user_id` | `uuid` | Oui | | Compte signalé. |
| `reason` | `varchar(1000)` | Non | | Motif, jamais vide (`reports_reason_not_blank`), 1 000 caractères au plus. |
| `created_at` | `timestamptz` | Non | `now()` | Date du signalement. |

Contrainte de table : `reports_one_target`, exactement une cible (chasse ou compte). Index : `reports_created_idx` (liste Admin, du plus récent au plus ancien).

#### `sessions`

Table utilisée par `express-session` avec le store `connect-pg-simple` ([document de sécurité](securite.md), section 3). Les noms des colonnes sont imposés par `connect-pg-simple`, configuré avec `tableName: 'sessions'`.

| Colonne | Type | Nul | Défaut | Contraintes et rôle |
| --- | --- | --- | --- | --- |
| `sid` | `varchar(32)` | Non | | Clé primaire. Identifiant de session, seule information gardée par le navigateur, dans un cookie `HttpOnly`. `express-session` génère des identifiants de 32 caractères (24 octets aléatoires encodés en base64url). |
| `sess` | `json` | Non | | Contenu de la session. Contient l'identifiant du compte connecté (clé `userId`). |
| `expire` | `timestamptz` | Non | | Date d'expiration : 7 jours (point S4 du document de sécurité). |
| `created_at` | `timestamptz` | Non | `now()` | Date d'ouverture de la session. Jamais écrite par `connect-pg-simple` : la valeur par défaut s'applique à l'insertion et ne change pas quand la session est prolongée. |

Aucune clé étrangère vers `users` : le contenu de `sess` est géré par `express-session`. Les sessions d'un compte sont donc supprimées par les services, en une requête à la réinitialisation du mot de passe (US-1.6), à la suppression du compte (section 5, étape 6) et au bannissement (US-7.3).

## 4. Diagrammes d'états

### 4.1 Chasse

```mermaid
stateDiagram-v2
    [*] --> draft : creation
    draft --> published : publication, au moins 1 etape (RM4)
    draft --> [*] : organisateur supprime ou banni
    published --> closing : organisateur supprime, joueurs en cours
    published --> closed : organisateur supprime, aucun joueur en cours
    published --> closing : date de fermeture atteinte, joueurs en cours
    published --> closed : date de fermeture atteinte, aucun joueur en cours
    closing --> closed : dernier joueur en cours termine
    published --> [*] : organisateur banni
    closing --> [*] : organisateur banni
    closed --> [*]
```


### 4.2 Participation

```mermaid
stateDiagram-v2
    [*] --> in_progress : le joueur rejoint la chasse
    in_progress --> in_progress : etape validee (RM5)
    in_progress --> completed : derniere etape validee (RM7)
    completed --> [*]
```

Il n'y a pas de retour de `completed` vers `in_progress` : une chasse ne se rejoue pas.

### 4.3 Compte

```mermaid
stateDiagram-v2
    [*] --> active : inscription (connexion impossible tant que email_verified_at est nul, RM16)
    active --> deleted : suppression volontaire (RM11), donnees personnelles videes
    active --> banned : bannissement par un Admin (RM12), donnees personnelles videes
    deleted --> [*]
    banned --> [*]
```

## 5. Suppression de compte et bannissement

Les deux opérations ont des effets différents et restent deux services applicatifs distincts, chacun dans une seule transaction.

**Suppression volontaire (RM11)**, dans une transaction :

1. Relever les joueurs ayant une participation en cours sur les chasses publiées du compte
2. Vider e-mail, pseudo, mot de passe et identifiant Google, passer le statut à `deleted` et renseigner `deleted_at`.
3. Supprimer les brouillons du compte.
4. Passer ses chasses publiées à `closing`, ou directement à `closed` s'il n'y a aucune participation en cours. Dans les deux cas, `end_reason = owner_deleted` est renseigné et `closes_at` prend la date de la suppression, même si une date de fermeture plus lointaine était fixée.
5. Supprimer ses propres participations de joueur, puis vérifier les chasses `closing` dont il était le dernier joueur en cours : elles passent à `closed`.
6. Supprimer ses jetons en attente et fermer ses sessions.
7. Après validation de la transaction, envoyer l'e-mail de prévenance aux joueurs relevés et renseigner `closure_notified_at`.

Plus tard, quand la dernière participation en cours d'une chasse `closing` se termine (RM7), le service de validation d'étape passe la chasse à `closed`.

**Bannissement (RM12)**, dans une transaction :

1. Relever les joueurs ayant une participation en cours sur les chasses du compte banni.
2. Vider les données personnelles du compte, passer le statut à `banned` et renseigner `banned_at`.
3. Supprimer toutes les chasses du compte : leurs étapes, toutes leurs participations (celles des autres joueurs comprises), essais, badges et signalements partent en cascade.
4. Supprimer ses propres participations de joueur, puis vérifier les chasses `closing` d'autres comptes dont il était le dernier joueur en cours.
5. Après validation, envoyer l'e-mail aux joueurs relevés à l'étape 1.

L'identifiant du compte banni reste dans les signalements qui le visaient. Comme l'adresse e-mail n'est plus conservée, la personne bannie peut se réinscrire avec la même adresse. C'est une conséquence de l'anonymisation.

**Fermeture par date de fermeture atteinte (RM15)**, par une tâche planifiée qui tourne toutes les minutes ([D-022](../cadrage/journal-des-decisions.md#d-022--fréquence-de-la-tâche-de-fermeture), l'index `hunts_closes_at_idx` sert à cette recherche) :

1. Sélectionner les chasses `published` dont `closes_at` est dépassé.
2. Pour chacune, relever ses participations en cours.
3. Passer la chasse à `closing` avec `end_reason = closing_date_reached` s'il en reste, ou directement à `closed` sinon. `closes_at` ne change pas : c'est déjà la date d'entrée en fermeture.

Contrairement à la suppression volontaire, aucun e-mail n'est envoyé car la date de fermeture était fixée par l'Organisateur et connue à l'avance des joueurs. Comme pour la suppression volontaire, le passage ultérieur de `closing` à `closed` est pris en charge par le service de validation d'étape quand la dernière participation en cours se termine (RM7), quel que soit `end_reason`.

**Fermeture forcée après 30 jours en fermeture (RM11, RM15, [D-019](../cadrage/journal-des-decisions.md#d-019--durée-maximale-dune-chasse-en-fermeture))**, par la même tâche planifiée :

1. Sélectionner les chasses `closing` dont `closes_at` date de plus de 30 jours (l'index `hunts_closing_idx` sert à cette recherche).
2. Les passer à `closed`. `end_reason` et `closes_at` ne changent pas.
3. Les participations encore `in_progress` restent enregistrées telles quelles : elles ne peuvent plus avancer, car le service de validation d'étape refuse une réponse sur une chasse `closed`.

Cette règle n'ajoute aucune colonne : `closes_at` et `hunts_closing_idx` suffisent.

## 6. Règles de l'application

Ces règles ne s'expriment pas simplement en base mais aussi par les services :

- RM2 : un joueur ne rejoint pas sa propre chasse.
- RM4 : publication seulement avec au moins une étape et un titre.
- RM5, RM6, RM9 : validation des étapes dans l'ordre côté serveur avec une comparaison normalisée. Dernière étape validée : `SELECT COALESCE(MAX(s.position), 0) FROM attempts a JOIN steps s ON s.id = a.step_id WHERE a.participation_id = ... AND a.is_correct`. Étape courante : `SELECT MIN(position) FROM steps WHERE hunt_id = ... AND position > <dernière étape validée>`. Aucun résultat : dernière étape déjà validée, la participation passe à `completed` (RM7).
- RM8 : les étapes d'une chasse publiée ne sont plus modifiées.
- RM13 : le mode essai ne crée aucune participation.
- RM15 : une tâche planifiée (cron/job) fait passer en `closing` ou `closed` une chasse publiée dont la date de fermeture est dépassée, de sorte qu'elle n'est plus proposée à de nouveaux joueurs.
- Limitation des essais de réponse et des envois d'e-mails.

## 7. Points à définir

Aucun point ouvert : le stockage des sessions est décrit dans la table `sessions` (section 3.1).
