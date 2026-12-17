# Routes de l'API - Lootopia

| | |
| --- | --- |
| **Document** | Liste des routes de l'API REST, Lootopia (MVP) |
| **Version** | 1.1 |
| **Date** | 16/12/2026 |
| **Statut** | À relire par l'équipe |
| **Rédacteur** | Alexis Ballenghien |
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md) (v1.7), [Modèle de données](modele-de-donnees.md) (v1.0), [schema.sql](../../deploiement/sql/schema.sql), [Journal des décisions](../cadrage/journal-des-decisions.md) |
| **Issue** | [#49 Liste des routes de l'API](https://github.com/PROJET-ETUDE-LOOTOPIA/Lootopia/issues/49) |

### Historique des versions

| Version | Date | Auteur | Modifications |
| --- | --- | --- | --- |
| 0.1 | 14/12/2026 | Alexis Ballenghien | Création du document : format commun des erreurs, règles transverses, routes par thème, correspondance avec le cahier des charges et le modèle de données |
| 0.2 | 15/12/2026 | Équipe | Alignement sur le cahier des charges v1.7 : connexion impossible avant confirmation de l'e-mail (RM16, D-023), renvoi du lien de confirmation (A3) sans session, code `EMAIL_NOT_CONFIRMED`, signalement d'un joueur (US-7.1, D-024) |
| 0.3 | 15/12/2026 | Équipe | Report du choix de la session gardée par le serveur ([ARCHITECTURE.md](../../ARCHITECTURE.md), section 10.1) : session transmise par cookie (A4, A5), table `sessions` ajoutée à la correspondance avec le modèle de données (section 10) |
| 1.1 | 16/12/2026 | Équipe | Route C2 alignée sur les maquettes du détail d'une chasse : date de fermeture, nombre de joueurs et date limite pour terminer une chasse en fermeture envoyés à tous, nombre d'étapes validées dans la participation |

Ce document liste toutes les routes dont le front a besoin pour communiquer avec le back. Il traduit en contrat d'API les user stories (`US-x.y`), les règles métier (`RMx`) et la matrice des permissions (section 2.1) du cahier des charges v1.7. Les noms de champs renvoient aux colonnes de `schema.sql`.

Il ne fixe pas l'implémentation. La documentation Swagger (OpenAPI) exigée par la section 5.5 du cahier des charges sera produite au jalon 3 à partir de ce contrat.

Déclaration d'usage de l'IA : ce document a été rédigé avec l'aide de Claude (Anthropic) à partir du cahier des charges, du modèle de données et de l'issue #49. Il a été relu et validé par son rédacteur avant publication, conformément à la [politique d'usage de l'IA](../cadrage/politique-IA.md).

**Table des matières**

- [1. Conventions générales](#1-conventions-générales)
- [2. Format commun des erreurs](#2-format-commun-des-erreurs)
- [3. Règles à respecter pour toutes les routes](#3-règles-à-respecter-pour-toutes-les-routes)
- [4. Vue d'ensemble des routes](#4-vue-densemble-des-routes)
- [5. Comptes](#5-comptes)
- [6. Chasses, côté joueur](#6-chasses-côté-joueur)
- [7. Chasses, côté organisateur](#7-chasses-côté-organisateur)
- [8. Participation](#8-participation)
- [9. Signalement et admin](#9-signalement-et-admin)
- [10. Correspondance avec le cahier des charges et le modèle de données](#10-correspondance-avec-le-cahier-des-charges-et-le-modèle-de-données)
- [11. Étape QCM, à venir](#11-étape-qcm-à-venir)
- [12. Points à valider](#12-points-à-valider)

## 1. Conventions générales

| Sujet | Convention |
| --- | --- |
| Préfixe | Toutes les routes commencent par `/api`, comme la route de contrôle `GET /api/health` déjà présente dans `backend/src/app.ts`. |
| Format | Corps des requêtes et des réponses en JSON (`Content-Type: application/json`). |
| Noms de champs | En anglais et en camelCase dans le JSON (`closesAt`, `createdAt`), pour rester proches des colonnes de `schema.sql` (`closes_at`, `created_at`). |
| Identifiants | UUID, comme toutes les clés primaires du modèle de données (section 1 du modèle). |
| Dates | Format ISO 8601 en UTC dans les réponses (`2026-12-14T10:30:00Z`). La date de fermeture est saisie en heure de Paris (RM15) et convertie par le serveur. |
| Pagination | Paramètre `page` (à partir de 1), 20 éléments par page (US-2.1). Réponse : `{ "items": [...], "page": 1, "pageSize": 20, "total": 57 }`. |
| Authentification | Les routes marquées « Utilisateur connecté » ou plus exigent une session valide. La session est gardée par le serveur, dans PostgreSQL. Le navigateur ne garde que son identifiant, dans un cookie `HttpOnly`. |
| Priorité | Chaque route porte la priorité MoSCoW de la fonction qu'elle sert (section 1.2 du cahier des charges). Les routes **Should, après MVP** sont signalées : elles ne sont pas à développer au jalon 3. |

### 1.1 Qui peut appeler une route

Les profils reprennent les colonnes de la matrice des permissions (section 2.1 du cahier des charges) :

| Profil | Signification |
| --- | --- |
| Visiteur | Personne sans session. |
| Utilisateur connecté | Toute personne avec une session valide, quel que soit son type de compte. |
| Organisateur de la chasse | Utilisateur connecté qui a créé la chasse visée (`hunts.owner_id`). |
| Joueur de la chasse | Utilisateur connecté qui possède la participation visée (`participations.player_id`). |
| Admin | Utilisateur connecté dont le compte est de type `admin` (`users.account_type`). |

Un compte supprimé ou banni ne peut plus se connecter (section 2 du cahier des charges) : il n'a donc jamais de session valide.

## 2. Format commun des erreurs

Toutes les erreurs ont le même format, pour que le front les affiche toujours de la même façon :

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Certains champs sont invalides.",
    "details": [
      { "field": "password", "message": "Le mot de passe doit contenir au moins 8 caractères, dont un chiffre et un caractère spécial." },
      { "field": "title", "message": "Le titre doit contenir entre 3 et 100 caractères." }
    ]
  }
}
```

| Champ | Toujours présent | Rôle |
| --- | --- | --- |
| `error.code` | Oui | Code stable, en majuscules, que le front utilise pour choisir son affichage. Il ne change jamais d'une version à l'autre. |
| `error.message` | Oui | Message en français, lisible par l'utilisateur, sans information technique (TR-1). |
| `error.details` | Non | Liste des erreurs par champ, seulement pour une erreur de validation (US-1.1 « erreurs explicites par champ », section 5.2 « aucune perte de saisie sur erreur de validation »). |

### 2.1 Codes HTTP et codes d'erreur

| HTTP | `error.code` | Quand | Exemple de message |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Données invalides : champ manquant, trop long, mauvais format. | « Certains champs sont invalides. » |
| 400 | `INVALID_LINK` | Lien de confirmation ou de réinitialisation expiré, déjà utilisé ou inconnu (US-1.5, US-1.6). | « Ce lien n'est plus valable. Vous pouvez en demander un nouveau. » |
| 401 | `UNAUTHENTICATED` | Pas de session, ou session expirée. | « Vous devez être connecté. » |
| 401 | `INVALID_CREDENTIALS` | Connexion refusée, sans préciser si l'e-mail existe (US-1.2). | « E-mail ou mot de passe incorrect. » |
| 403 | `EMAIL_NOT_CONFIRMED` | Connexion avec des identifiants valides, mais l'adresse e-mail du compte n'est pas confirmée (RM16, US-1.2). Renvoyé seulement après vérification du mot de passe, pour ne pas révéler l'existence d'un compte. | « Confirmez votre adresse e-mail pour vous connecter. Vous pouvez recevoir un nouveau lien. » |
| 403 | `FORBIDDEN` | Pas le droit : ressource d'un autre utilisateur (toujours 403, jamais 404, section 2.1), rôle insuffisant, étape future (US-4.2), propre chasse (RM2). | « Vous n'avez pas accès à cette ressource. » |
| 404 | `NOT_FOUND` | La ressource n'existe pas. | « Cette chasse est introuvable. » |
| 409 | `CONFLICT` | Action déjà faite ou impossible dans l'état actuel de la ressource : rejoindre deux fois la même chasse (US-4.1), publier une chasse déjà publiée, modifier les étapes d'une chasse publiée (RM8). | « Vous participez déjà à cette chasse. » |
| 429 | `TOO_MANY_REQUESTS` | Trop de tentatives (limiteur de débit, section 5.1 du cahier). Un en-tête `Retry-After` indique le délai en secondes. | « Trop de tentatives. Réessayez dans quelques minutes. » |
| 500 | `INTERNAL_ERROR` | Erreur inattendue. Le détail reste dans les logs du serveur. | « Une erreur est survenue. Réessayez plus tard. » |

Règles du format :

- Le message ne contient jamais de nom de table, de requête SQL, de trace d'exécution ni de nom de bibliothèque (TR-1, section 5.1).
- Le message ne révèle jamais si un e-mail a déjà un compte (section 5.1, US-1.1, US-1.2, US-1.6).
- Une erreur 403 sur la ressource d'un autre utilisateur a exactement le même message, que la ressource existe sous un autre statut ou non.

## 3. Règles à respecter pour toutes les routes

1. **La réponse attendue d'une étape n'est jamais envoyée au front, quelle que soit la route** (RM6, section 5.1). Aucune réponse de l'API ne contient `expected_answer_normalized`, seule forme stockée de la réponse attendue. Un test automatique parcourt toutes les réponses de l'API pour le vérifier (section 5.1 du cahier des charges). Voir le point à valider [P1](#12-points-à-valider) sur la relecture par l'Organisateur (US-3.2).
2. **Toutes les erreurs ont le même format** (section 2).
3. **Les messages d'erreur ne donnent aucune information technique et ne révèlent jamais si un e-mail a déjà un compte** (section 2.1).
4. **Les droits sont contrôlés par le serveur à chaque appel** (section 5.1) : d'abord la session (401), puis le droit sur la ressource (403).
5. **Toutes les saisies sont validées par le serveur** (section 5.1), même si le front les vérifie déjà. Les longueurs reprennent les contraintes de `schema.sql` : pseudo jusqu'à 30 caractères, titre de chasse de 3 à 100 caractères, description jusqu'à 1 000 caractères, titre d'étape jusqu'à 100 caractères, consigne jusqu'à 1 000 caractères, réponse attendue jusqu'à 255 caractères une fois normalisée, motif de signalement jusqu'à 1 000 caractères.
6. **Les champs inconnus sont refusés** (400) plutôt qu'ignorés, pour qu'un client ne puisse pas glisser un `accountType`, un `ownerId` ou un `status` dans une requête.
7. **Aucune saisie de joueur n'est stockée** (modèle de données, section 1) : une tentative n'enregistre que l'étape, la date et le résultat.
8. **Le limiteur de débit (429)** protège la connexion, l'inscription, les envois d'e-mails, les réponses aux étapes et la recherche par code d'invitation (section 5.1 du cahier, document de sécurité section 5). Les valeurs restent à fixer (point S9 du document de sécurité).

## 4. Vue d'ensemble des routes

| # | Méthode et adresse | Qui | Priorité | User story |
| --- | --- | --- | --- | --- |
| A1 | `POST /api/auth/register` | Visiteur | Must | US-1.1 |
| A2 | `POST /api/auth/email-confirmation` | Visiteur | Must | US-1.5 |
| A3 | `POST /api/auth/email-confirmation/resend` | Visiteur | Must | US-1.5 |
| A4 | `POST /api/auth/login` | Visiteur | Must | US-1.2 |
| A5 | `POST /api/auth/google` | Visiteur | Must | US-1.1, US-1.2 |
| A6 | `POST /api/auth/logout` | Utilisateur connecté | Must | US-1.2 |
| A7 | `GET /api/me` | Utilisateur connecté | Must | US-1.3 |
| A8 | `POST /api/auth/password-reset/request` | Visiteur | Must | US-1.6 |
| A9 | `POST /api/auth/password-reset` | Visiteur | Must | US-1.6 |
| A10 | `DELETE /api/me` | Utilisateur connecté | Must | US-1.4 |
| C1 | `GET /api/hunts` | Utilisateur connecté | Must | US-2.1 |
| C2 | `GET /api/hunts/{huntId}` | Utilisateur connecté | Must | US-2.2 |
| C3 | `GET /api/hunts/by-code/{invitationCode}` | Utilisateur connecté | Should, après MVP | US-3.6 |
| O1 | `POST /api/hunts` | Utilisateur connecté | Must | US-3.1 |
| O2 | `PATCH /api/hunts/{huntId}` | Organisateur de la chasse | Must | US-3.1 |
| O3 | `GET /api/hunts/{huntId}/steps` | Organisateur de la chasse | Must | US-3.2 |
| O4 | `POST /api/hunts/{huntId}/steps` | Organisateur de la chasse | Must | US-3.2 |
| O5 | `PATCH /api/hunts/{huntId}/steps/{stepId}` | Organisateur de la chasse | Must | US-3.2 |
| O6 | `DELETE /api/hunts/{huntId}/steps/{stepId}` | Organisateur de la chasse | Must | US-3.2 |
| O7 | `PUT /api/hunts/{huntId}/steps/order` | Organisateur de la chasse | Must | US-3.2 |
| O8 | `GET /api/hunts/{huntId}/trial` | Organisateur de la chasse | Must | US-3.5 |
| O9 | `POST /api/hunts/{huntId}/trial/answers` | Organisateur de la chasse | Must | US-3.5 |
| O10 | `POST /api/hunts/{huntId}/publish` | Organisateur de la chasse | Must (privé : Should) | US-3.3, US-3.6, US-3.7 |
| O11 | `PUT /api/hunts/{huntId}/closing-date` | Organisateur de la chasse | Should, après MVP | US-3.7 |
| O12 | `GET /api/me/hunts` | Utilisateur connecté | Must | US-3.4 |
| O13 | `GET /api/hunts/{huntId}/participants` | Organisateur de la chasse | Must | US-6.1, US-6.2 |
| P1 | `POST /api/hunts/{huntId}/participations` | Utilisateur connecté, sauf l'Organisateur | Must | US-4.1 |
| P2 | `GET /api/participations/{participationId}/current-step` | Joueur de la chasse | Must | US-4.2, US-4.4 |
| P3 | `POST /api/participations/{participationId}/answers` | Joueur de la chasse | Must | US-4.3, US-5.1 |
| P4 | `POST /api/participations/{participationId}/heartbeat` | Joueur de la chasse | Must | US-4.6, RM7 |
| P5 | `GET /api/participations/{participationId}/result` | Joueur de la chasse | Must | US-5.2 |
| P6 | `GET /api/me/participations` | Utilisateur connecté | Must | US-1.3, US-5.2 |
| S1 | `POST /api/reports` | Utilisateur connecté | Must | US-7.1 |
| S2 | `GET /api/admin/reports` | Admin | Must | US-7.2 |
| S3 | `POST /api/admin/users/{userId}/ban` | Admin | Must | US-7.3 |

Les sections suivantes détaillent chaque route : ce que le front envoie, ce que le back répond quand tout va bien, qui a le droit de l'appeler et les erreurs possibles. Les erreurs 401 (sans session) et 500 sont possibles sur toutes les routes réservées à un utilisateur connecté et ne sont pas répétées.

## 5. Comptes

### 5.1 A1 · S'inscrire avec un e-mail et un mot de passe

`POST /api/auth/register` · **Visiteur** · Must · US-1.1, US-1.5

Le front envoie :

```json
{ "pseudo": "Capitaine", "email": "capitaine@example.com", "password": "Tresor#2026" }
```

Le back répond `202 Accepted` :

```json
{ "message": "Un e-mail vous a été envoyé." }
```

- La réponse est exactement la même que l'adresse soit déjà utilisée ou non (US-1.1). Dans les deux cas un e-mail part : un lien de confirmation pour un nouveau compte (US-1.5), un e-mail dont le contenu est fixé dans l'issue [#55](https://github.com/PROJET-ETUDE-LOOTOPIA/Lootopia/issues/55) (question 3) pour une adresse déjà utilisée.
- L'inscription n'ouvre pas de session. Si elle en ouvrait une pour un nouveau compte et pas pour une adresse déjà utilisée, la différence révélerait l'existence du compte. Le compte est créé dès l'inscription, mais il ne peut pas se connecter avant d'avoir confirmé son e-mail avec A2 (RM16). L'utilisateur se connecte ensuite avec A4.
- Aucun champ ne permet de choisir le type de compte : un compte créé ici est toujours de type `user` (section 2 du cahier).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Pseudo vide ou de plus de 30 caractères, e-mail mal formé, mot de passe de moins de 8 caractères ou sans chiffre ou sans caractère spécial (US-1.1). Erreurs par champ dans `details`. |
| 429 `TOO_MANY_REQUESTS` | Trop d'inscriptions depuis la même origine (limitation des envois d'e-mails, modèle de données section 6). |

Une adresse déjà utilisée ne donne jamais d'erreur. Le pseudo n'a pas à être unique (proposition D-016 de l'issue #55) : un pseudo déjà porté ne donne pas d'erreur non plus.

### 5.2 A2 · Confirmer son e-mail avec le lien reçu

`POST /api/auth/email-confirmation` · **Visiteur** · Must · US-1.5

Le lien de l'e-mail ouvre une page du front, qui envoie le jeton contenu dans le lien :

```json
{ "token": "jeton-recu-dans-le-lien" }
```

Réponse `200 OK` :

```json
{ "emailVerified": true }
```

- Le serveur retrouve le jeton par son hachage dans `auth_tokens` (`purpose = email_confirmation`), vérifie `used_at` vide et `expires_at` non dépassé, renseigne `used_at` et `users.email_verified_at` (modèle de données, `auth_tokens`). La confirmation n'ouvre pas de session : l'utilisateur se connecte ensuite avec A4 (RM16).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Jeton absent. |
| 400 `INVALID_LINK` | Jeton expiré, déjà utilisé ou inconnu. Le message propose d'en demander un nouveau (US-1.5). |
| 429 `TOO_MANY_REQUESTS` | Trop d'essais de jetons. |

### 5.3 A3 · Redemander un lien de confirmation

`POST /api/auth/email-confirmation/resend` · **Visiteur** · Must · US-1.5

Le compte n'ayant pas de session avant confirmation (RM16), le front envoie l'adresse :

```json
{ "email": "capitaine@example.com" }
```

Le back répond `202 Accepted`, que le compte existe, qu'il soit déjà confirmé ou non :

```json
{ "message": "Si un compte à confirmer correspond à cette adresse, un e-mail vous a été envoyé." }
```

- Un jeton `email_confirmation` n'est créé et envoyé que si un compte actif dont l'adresse n'est pas confirmée correspond. La réponse ne dit jamais si l'adresse a un compte (section 3, règle 3), d'où l'absence d'erreur 409.
- Le sort des anciens jetons quand un nouveau lien est demandé reste à fixer (point S8 du document de sécurité).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | E-mail absent ou mal formé. |
| 429 `TOO_MANY_REQUESTS` | Trop de demandes d'envoi. |

### 5.4 A4 · Se connecter

`POST /api/auth/login` · **Visiteur** · Must · US-1.2

Le front envoie :

```json
{ "email": "capitaine@example.com", "password": "Tresor#2026" }
```

Le back répond `200 OK`, ouvre la session et renvoie le compte connecté (même contenu que A7) :

```json
{
  "user": {
    "id": "6f1c0c3e-8d0b-4f7a-9a51-2f9a3c1e7b10",
    "pseudo": "Capitaine",
    "email": "capitaine@example.com",
    "accountType": "user"
  }
}
```

La session est transmise au navigateur par un cookie `HttpOnly`, `Secure` et `SameSite=Lax`. Le corps de la réponse ne contient aucun jeton. Un nouvel identifiant de session est créé à chaque connexion.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | E-mail ou mot de passe absent. |
| 401 `INVALID_CREDENTIALS` | E-mail inconnu, mot de passe faux, compte supprimé ou banni, compte créé avec Google sans mot de passe. **Même message dans tous ces cas** (US-1.2). |
| 403 `EMAIL_NOT_CONFIRMED` | Identifiants valides, mais adresse e-mail non confirmée (RM16). Aucune session n'est ouverte. Le front propose de redemander un lien (A3). |
| 429 `TOO_MANY_REQUESTS` | Trop de tentatives de connexion (US-1.2). |

### 5.5 A5 · S'inscrire ou se connecter avec Google

`POST /api/auth/google` · **Visiteur** · Must · US-1.1, US-1.2

Le front affiche le bouton Google. Une fois l'utilisateur connecté chez Google, il envoie au back la preuve d'identité reçue de Google :

```json
{ "credential": "jeton-d-identite-fourni-par-google" }
```

Le back vérifie ce jeton auprès de Google, pas seulement dans le front (document d'architecture, section 2 : « API, vérification de l'identité, Google »). Il répond `200 OK`, ouvre la session et renvoie le compte, au même format que A4.

- Premier passage : le compte est créé sans mot de passe, avec `google_subject` (US-1.1, colonne `users.google_subject`).
- Passages suivants : le compte est retrouvé par `google_subject`.
- Le cas d'une adresse Google qui correspond déjà à un compte créé avec un mot de passe, et le statut de confirmation d'un compte Google, sont tranchés dans l'issue #55 (question 1). La proposition D-015 lie les deux comptes seulement si Google fait autorité sur l'adresse, sinon la route répond 401 `INVALID_CREDENTIALS` avec un message qui invite à se connecter avec son mot de passe. Le compte est identifié par l'identifiant Google (`sub`), jamais par l'adresse.
- Un compte Google n'a pas de pseudo saisi par l'utilisateur. La façon de le remplir (nom fourni par Google ou saisie à la première connexion) est un point à valider ([P5](#12-points-à-valider)).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | `credential` absent. |
| 401 `INVALID_CREDENTIALS` | Jeton Google invalide ou expiré, ou compte supprimé ou banni. |
| 429 `TOO_MANY_REQUESTS` | Trop de tentatives. |

### 5.6 A6 · Se déconnecter

`POST /api/auth/logout` · **Utilisateur connecté** · Must · US-1.2

Le front n'envoie rien. Le back invalide la session (US-1.2) et répond `204 No Content`.

### 5.7 A7 · Voir son compte

`GET /api/me` · **Utilisateur connecté** · Must · US-1.3

Permet au front de savoir, au chargement de la page, si une session est ouverte, d'afficher l'accès Admin. Toute personne avec une session a une adresse confirmée (RM16), le rappel de confirmation n'existe plus.

Le back répond `200 OK` avec le même objet `user` que A4.

| Erreur | Cas |
| --- | --- |
| 401 `UNAUTHENTICATED` | Aucune session : le front affiche la page de connexion. |

### 5.8 A8 · Demander un lien de mot de passe oublié

`POST /api/auth/password-reset/request` · **Visiteur** · Must · US-1.6

Le front envoie :

```json
{ "email": "capitaine@example.com" }
```

Réponse `202 Accepted`, que le compte existe ou non (US-1.6) :

```json
{ "message": "Si un compte correspond à cette adresse, un e-mail vous a été envoyé." }
```

Un jeton `password_reset` à usage unique et à durée limitée est créé dans `auth_tokens` seulement si un compte actif avec mot de passe correspond.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | E-mail absent ou mal formé. |
| 429 `TOO_MANY_REQUESTS` | Trop de demandes. |

### 5.9 A9 · Choisir un nouveau mot de passe

`POST /api/auth/password-reset` · **Visiteur** · Must · US-1.6

Le front envoie le jeton du lien et le nouveau mot de passe :

```json
{ "token": "jeton-recu-dans-le-lien", "newPassword": "Nouveau#2027" }
```

Le back répond `204 No Content`. Toutes les sessions actives du compte sont invalidées (US-1.6). L'utilisateur se reconnecte avec A4.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Nouveau mot de passe qui ne respecte pas les règles de US-1.1. |
| 400 `INVALID_LINK` | Jeton expiré, déjà utilisé ou inconnu. |
| 429 `TOO_MANY_REQUESTS` | Trop d'essais. |

### 5.10 A10 · Supprimer son compte

`DELETE /api/me` · **Utilisateur connecté** · Must · US-1.4, RM11

Le front affiche d'abord la confirmation explicite et l'avertissement de US-1.4, puis envoie :

```json
{ "confirm": true }
```

Le back applique RM11 dans une seule transaction (modèle de données, section 5 « Suppression volontaire ») : données personnelles vidées, statut `deleted`, brouillons supprimés, chasses publiées passées en `closing` ou `closed`, participations du compte supprimées, jetons et sessions supprimés. Après validation de la transaction, l'e-mail de prévenance part aux joueurs en cours.

Réponse `204 No Content`. La session est fermée.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | `confirm` absent ou différent de `true`. |

L'opération est tout ou rien (US-1.4) : en cas d'échec, l'API renvoie 500 et rien n'est supprimé.

## 6. Chasses, côté joueur

### 6.1 C1 · Voir la liste des chasses publiées

`GET /api/hunts?page=1` · **Utilisateur connecté** · Must · US-2.1, RM3

Le back répond `200 OK` :

```json
{
  "items": [
    {
      "id": "a3b1c2d4-0000-4000-8000-000000000001",
      "title": "Le trésor du port",
      "description": "Une chasse de trois étapes autour du vieux port.",
      "stepCount": 3,
      "organizer": { "pseudo": "Capitaine" }
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

- Seules les chasses `published` et `public` sont listées : aucun brouillon, aucune chasse privée, aucune chasse `closing` ou `closed` (US-2.1). L'index `hunts_public_list_idx` de `schema.sql` sert cette requête, triée par date de publication décroissante.
- La description est envoyée entière (1 000 caractères au plus). C'est le front qui l'abrège en « description courte ».
- Une liste vide renvoie `items: []` et `total: 0` : le front affiche l'état vide explicite (US-2.1).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | `page` n'est pas un entier positif. |

### 6.2 C2 · Voir le détail d'une chasse

`GET /api/hunts/{huntId}` · **Utilisateur connecté** · Must · US-2.2, US-3.6

Réponse `200 OK` :

```json
{
  "id": "a3b1c2d4-0000-4000-8000-000000000001",
  "title": "Le trésor du port",
  "description": "Une chasse de trois étapes autour du vieux port.",
  "stepCount": 3,
  "playerCount": 18,
  "closesAt": "2026-12-20T23:00:00Z",
  "status": "published",
  "endReason": null,
  "finishBefore": null,
  "organizer": { "pseudo": "Capitaine", "deleted": false },
  "myRole": null,
  "myParticipation": null,
  "canJoin": true
}
```

| Champ | Rôle |
| --- | --- |
| `playerCount` | Nombre de joueurs de la chasse : nombre de participations, en cours et terminées. |
| `closesAt` | Date de fermeture choisie par l'Organisateur (RM15), ou `null` s'il n'en a pas fixé. Le front affiche « Fin le ... » seulement si elle existe. |
| `status` | `published`, `closing` ou `closed` (`draft` pour l'Organisateur seulement). |
| `endReason` | `owner_deleted` ou `closing_date_reached` quand la chasse est en fermeture. Un utilisateur sans participation voit alors « Cette chasse n'accepte plus de nouveaux joueurs » (US-2.2), sans bouton. |
| `finishBefore` | Seulement pour une chasse en fermeture : date limite pour terminer une participation en cours, 30 jours après l'entrée en fermeture (`closes_at` + 30 jours, D-019, `closes_at` valant la date d'entrée en fermeture). `null` sinon. Le front l'affiche au joueur en cours dans le rappel « Cette chasse se termine bientôt ». |
| `organizer` | `pseudo` vaut `null` et `deleted` vaut `true` si l'organisateur a supprimé son compte : le front affiche « compte supprimé » (RM11). |
| `myRole` | `organizer`, `player` ou `null`. Aucun bouton si `organizer` (US-2.2). |
| `myParticipation` | `{ "id": "...", "status": "in_progress", "validatedStepCount": 2 }`, avec le statut `in_progress` ou `completed`, ou `null`. Le front choisit « Reprendre » ou « Chasse terminée » (US-2.2) et affiche la progression (« Étape 3 sur 6 ») à partir de `validatedStepCount` et `stepCount`. |
| `canJoin` | `true` si le bouton « Commencer » doit s'afficher : chasse `published` (donc ni en fermeture ni fermée), l'utilisateur n'en est pas l'Organisateur et n'a pas de participation. |

Pour l'Organisateur de la chasse, la réponse ajoute `visibility`, `invitationCode`, `publishedAt` et `createdAt`.

- Le contenu des étapes et les réponses ne sont jamais renvoyés ici (US-2.2).
- Une chasse privée est accessible par lien direct (RM14) : la route fonctionne avec son identifiant, qui figure dans le lien.

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Brouillon d'un autre utilisateur (RM3). Chasse `closed` pour un utilisateur qui n'en est ni l'Organisateur ni un Joueur (voir [P3](#12-points-à-valider)). |
| 404 `NOT_FOUND` | Aucune chasse avec cet identifiant. |

### 6.3 C3 · Trouver une chasse privée avec son code d'invitation

`GET /api/hunts/by-code/{invitationCode}` · **Utilisateur connecté** · **Should, après MVP** · US-3.6, RM14

Le back répond `200 OK` avec le même contenu que C2. Le front affiche ensuite le détail, dont le bouton « Commencer » appelle P1.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Le code ne fait pas 6 caractères majuscules ou chiffres (contrainte `hunts_invitation_code_format`). |
| 404 `NOT_FOUND` | Aucune chasse publiée ne porte ce code. |
| 429 `TOO_MANY_REQUESTS` | Trop d'essais : un code de 6 caractères se devine plus vite qu'un UUID (document de sécurité, section 5). |

## 7. Chasses, côté organisateur

### 7.1 O1 · Créer une chasse en brouillon

`POST /api/hunts` · **Utilisateur connecté** · Must · US-3.1, RM1

Le front envoie :

```json
{ "title": "Le trésor du port", "description": "Une chasse de trois étapes autour du vieux port." }
```

Réponse `201 Created` avec la chasse (même contenu que C2 pour l'Organisateur), statut `draft`, visibilité `public` par défaut. L'utilisateur connecté en devient l'Organisateur (`owner_id`).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Titre hors de 3 à 100 caractères, description de plus de 1 000 caractères (US-3.1). |

### 7.2 O2 · Modifier le titre ou la description d'un brouillon

`PATCH /api/hunts/{huntId}` · **Organisateur de la chasse** · Must · US-3.1

Le front envoie les seuls champs modifiés :

```json
{ "title": "Le trésor du vieux port" }
```

Le back répond `200 OK` avec la chasse à jour.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Mêmes règles que O1. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur (scénario de démonstration, étape 7). |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 409 `CONFLICT` | Chasse déjà publiée : la modification d'une chasse publiée est un Should hors MVP (section 1.2). |

### 7.3 O3 · Voir les étapes de sa chasse

`GET /api/hunts/{huntId}/steps` · **Organisateur de la chasse** · Must · US-3.2

Réponse `200 OK` :

```json
{
  "items": [
    { "id": "5c7e...", "position": 1, "title": "Le phare", "instruction": "Combien de marches compte le phare ?" },
    { "id": "8d2f...", "position": 3, "title": "La halle", "instruction": "Quel animal est sculpté sur la porte ?" }
  ]
}
```

Les étapes sont triées par `position`. Les positions peuvent avoir des trous après une suppression : elles ne sont pas renumérotées (modèle de données, section 1). La réponse attendue n'est pas renvoyée (section 3, règle 1, et point [P1](#12-points-à-valider)).

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur. |
| 404 `NOT_FOUND` | Chasse inexistante. |

### 7.4 O4 · Ajouter une étape

`POST /api/hunts/{huntId}/steps` · **Organisateur de la chasse** · Must · US-3.2, RM8

Le front envoie :

```json
{ "title": "Le phare", "instruction": "Combien de marches compte le phare ?", "expectedAnswer": "Cent douze" }
```

Le back calcule la forme normalisée de la réponse (RM9), place l'étape après la dernière position existante et répond `201 Created` avec l'étape sans la réponse attendue :

```json
{ "id": "5c7e...", "position": 4, "title": "Le phare", "instruction": "Combien de marches compte le phare ?" }
```

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Titre, consigne ou réponse attendue vides. Titre de plus de 100 caractères, consigne de plus de 1 000 caractères, réponse attendue de plus de 255 caractères une fois normalisée. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur. |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 409 `CONFLICT` | Chasse déjà publiée (RM8). |

### 7.5 O5 · Modifier une étape

`PATCH /api/hunts/{huntId}/steps/{stepId}` · **Organisateur de la chasse** · Must · US-3.2, RM8

Le front envoie les seuls champs modifiés (`title`, `instruction`, `expectedAnswer`). Si `expectedAnswer` est envoyée, seule sa forme normalisée est enregistrée, à la place de l'ancienne. Le back répond `200 OK` avec l'étape, sans la réponse attendue.

Erreurs : les mêmes que O4, plus 404 si l'étape n'appartient pas à cette chasse.

### 7.6 O6 · Supprimer une étape

`DELETE /api/hunts/{huntId}/steps/{stepId}` · **Organisateur de la chasse** · Must · US-3.2, RM8

Le back répond `204 No Content`. Les autres étapes gardent leur position (modèle de données, section 1).

Erreurs : 403 (chasse d'un autre), 404 (chasse ou étape inexistante), 409 (chasse publiée, RM8).

### 7.7 O7 · Réordonner les étapes

`PUT /api/hunts/{huntId}/steps/order` · **Organisateur de la chasse** · Must · US-3.2, RM8

Le front envoie tous les identifiants d'étapes, dans le nouvel ordre :

```json
{ "stepIds": ["8d2f...", "5c7e...", "1a9b..."] }
```

Le back réattribue les positions 1, 2, 3 dans une transaction (la contrainte `steps_position_unique` est `DEFERRABLE INITIALLY DEFERRED` dans `schema.sql` pour permettre cet échange) et répond `200 OK` avec la liste de O3.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Liste incomplète, doublon, ou identifiant qui n'appartient pas à la chasse. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur. |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 409 `CONFLICT` | Chasse déjà publiée (RM8). |

### 7.8 O8 et O9 · Tester sa chasse en mode essai

Le mode essai suit le même parcours qu'un Joueur, mais ne crée aucune participation et n'enregistre rien (RM13, US-3.5). Comme rien n'est stocké, c'est le front qui retient l'étape en cours pendant l'essai.

`GET /api/hunts/{huntId}/trial` · **Organisateur de la chasse, chasse en brouillon** · Must

Réponse `200 OK` avec la première étape (même format qu'une étape de P2) et le nombre total d'étapes.

`POST /api/hunts/{huntId}/trial/answers` · **Organisateur de la chasse, chasse en brouillon** · Must

Le front envoie :

```json
{ "stepId": "5c7e...", "answer": "cent douze" }
```

Le back compare la saisie normalisée à la forme normalisée stockée (RM9) et répond `200 OK` :

```json
{ "correct": true, "nextStep": { "id": "8d2f...", "position": 3, "title": "La halle", "instruction": "Quel animal est sculpté sur la porte ?" } }
```

`nextStep` vaut `null` après la dernière étape. Une mauvaise réponse renvoie `{ "correct": false }`. La réponse attendue n'est jamais renvoyée.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Réponse vide, ou `stepId` qui n'appartient pas à la chasse. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur, ou chasse déjà publiée (matrice 2.1 : « propriétaire de la chasse, chasse en brouillon »). |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 429 `TOO_MANY_REQUESTS` | Trop d'essais. |

### 7.9 O10 · Publier la chasse

`POST /api/hunts/{huntId}/publish` · **Organisateur de la chasse** · Must (options privée et date de fermeture : **Should, après MVP**) · US-3.3, US-3.6, US-3.7, RM4

Le front envoie (les deux champs sont optionnels) :

```json
{ "visibility": "private", "closesAt": "2027-03-31T18:00" }
```

- `visibility` : `public` par défaut. Avec `private`, le serveur génère le code d'invitation de 6 caractères (RM14, contrainte `hunts_private_has_code`).
- `closesAt` : date et heure en heure de Paris, sans fuseau (RM15). Le serveur la convertit en UTC pour `hunts.closes_at`.

Le back répond `200 OK` avec la chasse (statut `published`, `publishedAt`, `invitationCode` si privée).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Aucune étape ou titre vide (RM4), `closesAt` mal formée ou passée. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur (scénario de démonstration, étape 7). |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 409 `CONFLICT` | Chasse déjà publiée. |

### 7.10 O11 · Fixer ou modifier la date de fermeture après publication

`PUT /api/hunts/{huntId}/closing-date` · **Organisateur de la chasse** · **Should, après MVP** · US-3.7, RM15

Le front envoie `{ "closesAt": "2027-04-15T18:00" }` (heure de Paris), ou `{ "closesAt": null }` pour la retirer. Le back répond `200 OK` avec la chasse.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Date mal formée ou passée. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur. |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 409 `CONFLICT` | Chasse déjà `closing` ou `closed` (US-3.7 : « tant que la chasse n'est pas fermée »). |

### 7.11 O12 · Voir la liste de ses chasses

`GET /api/me/hunts?page=1` · **Utilisateur connecté** · Must · US-3.4

Réponse `200 OK`, au format paginé, avec seulement les chasses de l'utilisateur, quel que soit leur statut :

```json
{
  "items": [
    { "id": "a3b1...", "title": "Le trésor du port", "status": "published", "visibility": "public", "stepCount": 3, "participantCount": 12 }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

### 7.12 O13 · Voir les participants d'une chasse

`GET /api/hunts/{huntId}/participants?status=in_progress&page=1` · **Organisateur de la chasse** · Must · US-6.1, US-6.2

`status` est optionnel : `in_progress` (« en cours ») ou `completed` (« terminé ») (US-6.2).

Le back répond `200 OK` :

```json
{
  "counts": { "total": 12, "completed": 5 },
  "items": [
    {
      "pseudo": "Moussaillon",
      "reachedStep": 2,
      "stepCount": 3,
      "status": "in_progress",
      "createdAt": "2026-12-14T09:00:00Z",
      "activeSeconds": null
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 7
}
```

- `reachedStep` est le rang de l'étape atteinte (X sur N, US-6.1), calculé à partir de la tentative réussie de plus grande position dans `attempts` (modèle de données, section 6), puisque les positions peuvent avoir des trous.
- `createdAt` est la date à laquelle le joueur a rejoint la chasse (US-6.1 « date de début »).
- `activeSeconds` n'est renseigné que pour une participation terminée (US-6.1 « temps total si terminé »).
- `counts` reste calculé sur toute la chasse, quel que soit le filtre (US-6.2).
- La route reste disponible pour une chasse en fermeture par date (US-3.7 : elle « reste visible dans ma vue de suivi »).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | `status` ou `page` invalides. |
| 403 `FORBIDDEN` | Chasse d'un autre utilisateur (US-6.1). |
| 404 `NOT_FOUND` | Chasse inexistante. |

## 8. Participation

### 8.1 P1 · Rejoindre une chasse

`POST /api/hunts/{huntId}/participations` · **Utilisateur connecté, sauf l'Organisateur de la chasse** · Must · US-4.1, RM2

Le front n'envoie rien. Le back crée la participation (statut `in_progress`, `created_at`) et répond `201 Created` :

```json
{ "id": "f0e1...", "huntId": "a3b1...", "status": "in_progress", "createdAt": "2026-12-14T09:00:00Z" }
```

L'utilisateur devient Joueur de la chasse.

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Sa propre chasse (RM2, scénario de démonstration étape 8). Chasse en brouillon. Chasse `closing` ou `closed`, par suppression de l'organisateur (RM11) ou par date de fermeture dépassée (RM15, US-4.1). |
| 404 `NOT_FOUND` | Chasse inexistante. |
| 409 `CONFLICT` | Une participation existe déjà, en cours ou terminée : une chasse ne se rejoue pas (RM2, contrainte `participations_one_per_player`). `details` n'est pas utilisé, le front relit C2 pour proposer « Reprendre » ou « Voir mon résultat ». |

### 8.2 P2 · Voir l'étape en cours

`GET /api/participations/{participationId}/current-step` · **Joueur de la chasse** · Must · US-4.2, US-4.4, RM5

Le back calcule l'étape courante (plus petite position strictement supérieure à celle de la dernière tentative réussie, modèle de données section 6) et répond `200 OK` :

```json
{
  "participationId": "f0e1...",
  "status": "in_progress",
  "progress": { "validatedSteps": 1, "totalSteps": 3 },
  "step": { "id": "8d2f...", "position": 3, "title": "La halle", "instruction": "Quel animal est sculpté sur la porte ?" }
}
```

- Seule l'étape courante est renvoyée (US-4.2). Il n'existe aucune route pour lire une autre étape.
- L'état vient du serveur, jamais du navigateur (US-4.4) : après une reconnexion, le front rappelle simplement cette route.
- Si la participation est terminée, la réponse vaut `status: "completed"` et `step: null` : le front redirige vers le résultat (P5).

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Participation d'un autre utilisateur. |
| 404 `NOT_FOUND` | Participation inexistante. |

### 8.3 P3 · Envoyer une réponse à une étape

`POST /api/participations/{participationId}/answers` · **Joueur de la chasse** · Must · US-4.3, US-5.1, RM5, RM6, RM7, RM9

Le front envoie l'étape à laquelle il répond et la saisie du joueur :

```json
{ "stepId": "8d2f...", "answer": "  Un LION " }
```

Le back vérifie que `stepId` est bien l'étape courante, normalise la saisie (RM9), la compare à `expected_answer_normalized`, enregistre une tentative dans `attempts` (étape, date, résultat, sans la saisie) et répond `200 OK`. Une tentative réussie fait avancer la progression : aucune autre écriture n'est nécessaire dans `participations` tant que la chasse n'est pas terminée.

Mauvaise réponse, aucun changement d'état (US-4.3) :

```json
{ "correct": false, "message": "Ce n'est pas la bonne réponse. Essayez encore." }
```

Bonne réponse, étape suivante renvoyée (US-4.3) :

```json
{
  "correct": true,
  "completed": false,
  "progress": { "validatedSteps": 2, "totalSteps": 3 },
  "nextStep": { "id": "1a9b...", "position": 4, "title": "Le quai", "instruction": "Quelle couleur a la dernière bitte d'amarrage ?" }
}
```

Bonne réponse à la dernière étape (RM7, US-5.1) : la participation passe à `completed`, le temps total est figé et le badge est attribué.

```json
{
  "correct": true,
  "completed": true,
  "progress": { "validatedSteps": 3, "totalSteps": 3 },
  "nextStep": null,
  "result": { "activeSeconds": 1260, "attemptsCount": 5, "badge": { "code": "completion" } }
}
```

- `stepId` évite qu'une réponse envoyée deux fois (double clic, deux onglets) valide par erreur l'étape suivante.
- Si la chasse était `closing` et que c'était la dernière participation en cours, le même service passe la chasse à `closed` (modèle de données, section 5).
- La réponse ne contient jamais la réponse attendue, ni en cas d'erreur.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Saisie vide ou `stepId` absent. |
| 403 `FORBIDDEN` | Participation d'un autre utilisateur, ou `stepId` qui n'est pas l'étape courante (étape future, US-4.2). |
| 404 `NOT_FOUND` | Participation inexistante. |
| 409 `CONFLICT` | Participation déjà terminée (US-5.2 : « une participation terminée ne peut plus être modifiée »), `stepId` d'une étape déjà validée, ou chasse fermée de force après 30 jours en fermeture (proposition D-019 de l'issue #55). |
| 429 `TOO_MANY_REQUESTS` | Trop de réponses en peu de temps (limiteur de débit des énigmes). Le blocage est temporaire, il ne verrouille pas le joueur (US-4.5). |

### 8.4 P4 · Mettre à jour le temps de jeu

`POST /api/participations/{participationId}/heartbeat` · **Joueur de la chasse** · Must · US-4.6, RM7

Pendant que le joueur est sur l'écran de jeu, le front envoie régulièrement ce signal, sans corps. Le back ajoute à `active_seconds` le temps écoulé depuis `last_activity_at`, plafonné par le seuil d'inactivité, puis met à jour `last_activity_at`. Le temps où le joueur n'est pas sur la chasse n'est donc pas compté (US-4.6).

Réponse `204 No Content`.

- L'intervalle d'envoi et le seuil d'inactivité sont fixés dans l'issue #55 (question 6). La proposition D-020 retient un signal toutes les 30 secondes tant que l'écran de jeu est visible, aucun signal quand la page est cachée, et un seuil de 60 secondes.
- La validation d'une étape (P3) met aussi à jour le compteur, pour que la dernière portion de temps soit comptée avant de figer le total.

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Participation d'un autre utilisateur. |
| 404 `NOT_FOUND` | Participation inexistante. |
| 409 `CONFLICT` | Participation terminée : le temps est figé (RM7). Chasse fermée de force après 30 jours en fermeture (proposition D-019). |
| 429 `TOO_MANY_REQUESTS` | Signaux beaucoup plus fréquents que l'intervalle prévu. |

### 8.5 P5 · Voir son résultat

`GET /api/participations/{participationId}/result` · **Joueur de la chasse** · Must · US-5.1, US-5.2

Le back répond `200 OK` :

```json
{
  "participationId": "f0e1...",
  "hunt": { "id": "a3b1...", "title": "Le trésor du port" },
  "completedAt": "2026-12-14T09:45:00Z",
  "activeSeconds": 1260,
  "stepsCompleted": 3,
  "attemptsCount": 5,
  "badge": { "code": "completion", "createdAt": "2026-12-14T09:45:00Z" }
}
```

Le résultat reste consultable plus tard (US-5.2), y compris quand la chasse est passée à `closed`.

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Participation d'un autre utilisateur. |
| 404 `NOT_FOUND` | Participation inexistante. |
| 409 `CONFLICT` | Participation encore en cours : il n'y a pas encore de résultat. |

### 8.6 P6 · Voir la liste de ses participations

`GET /api/me/participations?status=completed&page=1` · **Utilisateur connecté** · Must · US-1.3, US-5.2

`status` est optionnel (`in_progress` ou `completed`). Le back répond `200 OK`, au format paginé :

```json
{
  "items": [
    {
      "id": "f0e1...",
      "hunt": { "id": "a3b1...", "title": "Le trésor du port", "status": "published" },
      "status": "completed",
      "progress": { "validatedSteps": 3, "totalSteps": 3 },
      "createdAt": "2026-12-14T09:00:00Z",
      "completedAt": "2026-12-14T09:45:00Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

## 9. Signalement et admin

### 9.1 S1 · Signaler une chasse ou un utilisateur

`POST /api/reports` · **Utilisateur connecté** · Must · US-7.1

Le front envoie la cible et le motif :

```json
{ "targetType": "hunt", "targetId": "a3b1...", "reason": "Contenu offensant dans la description." }
```

`targetType` vaut `hunt` (chasse) ou `user` (compte d'un utilisateur : l'organisateur d'une chasse ou un joueur, US-7.1). Le back enregistre le signalement dans `reports` (une seule cible, contrainte `reports_one_target`) et répond `201 Created` :

```json
{ "id": "c4d5...", "createdAt": "2026-12-14T10:00:00Z" }
```

Aucune action automatique n'est faite sur la cible (US-7.1).

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | Motif vide (contrainte `reports_reason_not_blank`), `targetType` inconnu. |
| 404 `NOT_FOUND` | Cible inexistante. |
| 429 `TOO_MANY_REQUESTS` | Trop de signalements en peu de temps. |

### 9.2 S2 · Voir la liste des signalements

`GET /api/admin/reports?page=1` · **Admin** · Must · US-7.2

Réponse `200 OK`, au format paginé, du plus récent au plus ancien (index `reports_created_idx`) :

```json
{
  "items": [
    {
      "id": "c4d5...",
      "target": { "type": "hunt", "id": "a3b1...", "label": "Le trésor du port" },
      "reason": "Contenu offensant dans la description.",
      "reporter": { "id": "6f1c...", "pseudo": "Moussaillon" },
      "createdAt": "2026-12-14T10:00:00Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

Pour un compte visé, `target.label` est son pseudo, ou `null` s'il a été supprimé ou banni (données personnelles vidées).

| Erreur | Cas |
| --- | --- |
| 403 `FORBIDDEN` | Compte qui n'est pas de type Admin (US-7.2). |

### 9.3 S3 · Bannir un compte

`POST /api/admin/users/{userId}/ban` · **Admin** · Must · US-7.3, RM12

Le front affiche d'abord la confirmation explicite (US-7.3), puis envoie :

```json
{ "confirm": true }
```

Le back applique RM12 dans une seule transaction (modèle de données, section 5 « Bannissement ») : données personnelles vidées, statut `banned`, chasses du compte supprimées avec leurs étapes et toutes leurs participations, participations du compte supprimées, sessions fermées. Après validation, un e-mail part à chaque joueur dont une participation en cours a été supprimée.

Le back répond `204 No Content`.

| Erreur | Cas |
| --- | --- |
| 400 `VALIDATION_ERROR` | `confirm` absent ou différent de `true`. |
| 403 `FORBIDDEN` | Compte qui n'est pas de type Admin. |
| 404 `NOT_FOUND` | Compte inexistant. |
| 409 `CONFLICT` | Compte déjà banni ou supprimé. |

## 10. Correspondance avec le cahier des charges et le modèle de données

### 10.1 Matrice des permissions

Chaque ligne de la matrice 2.1 du cahier des charges est couverte par au moins une route. Elle donnera lieu à au moins un test d'autorisation (401 sans session, 403 sans droit).

| Action de la matrice 2.1 | Routes |
| --- | --- |
| S'inscrire, se connecter | A1, A2, A3, A4, A5 |
| Consulter les pages d'information et légales (M8) | Aucune : pages statiques du front |
| Lister les chasses publiées | C1 |
| Créer une chasse | O1 |
| Voir une chasse en brouillon | C2 (Organisateur), O3 |
| Tester sa chasse en mode essai | O8, O9 |
| Modifier les étapes, publier | O2, O4, O5, O6, O7, O10 |
| Rejoindre une chasse publiée | P1 |
| Valider une étape | P3 |
| Voir sa progression et son résultat | P2, P5, P6 |
| Voir la liste des participants | O13 |
| Signaler une chasse ou un utilisateur (organisateur ou joueur) | S1 |
| Consulter la liste des signalements | S2 |
| Bannir un compte | S3 |

### 10.2 Tables utilisées

| Table de `schema.sql` | Lue par | Écrite par |
| --- | --- | --- |
| `users` | A3, A4, A5, A7, C1, C2, O13, S2 | A1, A2, A5, A9, A10, S3 |
| `auth_tokens` | A2, A9 | A1, A3, A8, A10 |
| `hunts` | C1, C2, C3, O2 à O13, P1 | O1, O2, O10, O11, A10, S3, P3 (passage à `closed`) |
| `steps` | O3, O8, O9, P2, P3 | O4, O5, O6, O7 |
| `participations` | C2, O12, O13, P2 à P6 | P1, P3, P4, A10, S3 |
| `attempts` | P2, P3, P5, P6, C2, O13 | P3 |
| `badges` | P5 | P3 |
| `reports` | S2 | S1 |
| `sessions` | Toutes les routes réservées à un utilisateur connecté | A4, A5 (création), A6 (suppression), A9, A10, S3 (suppression de toutes les sessions du compte) |

### 10.3 Tâches qui ne sont pas des routes

Deux traitements du modèle de données ne sont appelés par aucune route :

- la tâche planifiée qui ferme les chasses dont la date de fermeture est dépassée (RM15, modèle de données section 5), dont la fréquence est fixée dans l'issue #55 (question 8) ;
- l'envoi des e-mails (confirmation, mot de passe oublié, prévenance de fermeture, bannissement), déclenché par les services A1, A3, A8, A10 et S3.

## 11. Étape QCM, à venir

**Statut : à valider par l'équipe. Aucune route de cette section n'est à développer tant que le cahier des charges et le modèle de données n'intègrent pas l'étape QCM.**

Les règles de l'étape QCM sont rédigées dans `docs/conception/regles-etapes/qcm.md` (branche `docs/maquettes`), avec leurs maquettes (`docs/conception/maquettes/etape_qcm/`). Le cahier des charges v1.7 et `schema.sql` ne connaissent qu'une étape à réponse texte (US-3.2, RM9). Cette section décrit ce que l'ajout du QCM changerait dans l'API, sans le décider.

### 11.1 Ce que disent les règles de l'étape QCM

- 5 à 10 questions par étape, 2 à 4 réponses par question, ordre des réponses mélangé à chaque partie.
- Une seule tentative par question. Après la réponse, ou à la fin du temps, la bonne réponse est révélée et le joueur passe à la question suivante, sans retour possible.
- Points par question fixés par le créateur, de 0 à 100, 20 par défaut.
- Chronomètre identique pour toutes les questions : 15 s, 30 s, 1 min, ou une durée choisie entre 10 s et 2 min. Le serveur fait foi pour le temps.
- Aucune étape ne bloque le joueur : une mauvaise réponse ou un temps écoulé rapporte 0 point.

### 11.2 Changements dans les routes

| Route | Changement |
| --- | --- |
| O4, O5 (ajouter, modifier une étape) | Un champ `type` (`text` ou `quiz`). Pour `quiz` : `questions` (5 à 10, chacune avec ses réponses et la bonne réponse), `pointsPerQuestion` et `questionDurationSeconds` à la place de `expectedAnswer`. |
| O3 (voir les étapes) | Renvoie le `type` et les questions, sans la bonne réponse (section 3, règle 1). |
| P2 (étape en cours) | Pour une étape `quiz`, renvoie la question en cours, ses réponses dans un ordre mélangé, sans la bonne réponse, et l'heure limite de réponse calculée par le serveur. Le serveur enregistre l'heure d'affichage de la question. |
| P3 (envoyer une réponse) | Pour une étape `quiz`, le front envoie `{ "stepId", "questionId", "choiceId" }`. Le back répond le résultat de la question, **la bonne réponse révélée** et la question suivante. Une réponse reçue après l'heure limite compte comme un temps écoulé. |
| P5 (résultat) | Ajouterait les points obtenus, si l'équipe les affiche dans le récapitulatif. |
| O8, O9 (mode essai) | Même parcours que P2 et P3, sans rien enregistrer. |

### 11.3 Questions que le QCM pose au reste de la conception

- RM6 et révélation de la bonne réponse. Le QCM révèle la bonne réponse au joueur après sa réponse ou à la fin du temps. Il faut préciser que RM6 autorise cette révélation dans la réponse à la saisie, jamais avant (point S15 du document de sécurité).
- RM5 et blocage. RM5 et US-4.3 font avancer le joueur seulement sur une bonne réponse. Le QCM fait toujours avancer, même avec 0 point. Faut-il un score minimal pour valider l'étape ?
- Points. Le récapitulatif de US-5.2 ne prévoit pas de points. Il faudrait l'ajouter au cahier des charges.
- Modèle de données. Il faudrait un type d'étape dans `steps`, des tables pour les questions et leurs réponses, et un enregistrement par question répondue (heure d'affichage, résultat, points). Comme pour `attempts`, la réponse choisie par le joueur ne serait pas conservée, seulement son résultat.
- Temps de l'étape. Le QCM mesure le temps entre la première question et la dernière réponse, alors que RM7 mesure le temps de jeu de toute la chasse par un compteur. Les deux mesures devront être distinguées dans le récapitulatif.

## 12. Points à valider

| Réf. | Point | Proposition de ce document | Source du doute |
| --- | --- | --- | --- |
| P1 | Relecture de la réponse attendue par l'Organisateur | Elle n'est jamais renvoyée, ni à l'Organisateur. Il la ressaisit s'il veut la changer. Le modèle de données ne stocke plus que sa forme normalisée : la saisie d'origine n'existe donc plus côté serveur. | US-3.2 la dit « relisible par l'Organisateur tant que la chasse est en brouillon », alors que la section 5.1 du cahier et l'issue #49 disent qu'aucune réponse de l'API ne la contient, quel que soit le point d'accès. Les deux ne peuvent pas être vraies en même temps. |
| P2 | Types d'étape (QCM) | Les routes du MVP gèrent une étape à réponse texte, comme le cahier v1.7 et `schema.sql`. Les changements qu'apporterait le QCM sont décrits en section 11, à valider. | Les règles de l'étape QCM (`docs/conception/regles-etapes/qcm.md`, branche `docs/maquettes`) décrivent des questions à choix, des points et un chronomètre, que ni le cahier ni le modèle de données ne prévoient. |
| P3 | Détail d'une chasse `closed` | Visible seulement par son Organisateur et ses Joueurs (403 pour les autres). | US-2.2 ne décrit que les chasses publiées et en fermeture. |
| P4 | Statut 409 ou 403 pour une action impossible dans l'état de la ressource (modifier les étapes d'une chasse publiée) | 409, pour la distinguer d'un problème de droits (403). | L'issue #49 définit 409 comme « déjà fait ». |
| P5 | Pseudo d'un compte créé avec Google | À trancher avec la question 1 de l'issue #55. | US-1.1 rend le pseudo obligatoire, mais Google ne fournit pas de pseudo. |
| P6 | Un Admin peut-il bannir un autre Admin, ou lui-même ? | Non précisé dans ce document. | US-7.3 et RM12 ne le disent pas. |
