# Sécurité de l'application - Lootopia

| | |
| --- | --- |
| **Document** | Sécurité de l'application, Lootopia (MVP) |
| **Version** | 1.0 |
| **Date** | 15/12/2026 |
| **Statut** | Validé par l'équipe|
| **Rédacteur** | Elias Forget |
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md), [Journal des décisions](../cadrage/journal-des-decisions.md), [Politique d'usage de l'IA](../cadrage/politique-IA.md), [Analyse des risques](../cadrage/analyse-des-risques.md), [Pipelines CI](../ci/pipelines.md), [Modèle de données](modele-de-donnees.md), [Architecture](../../ARCHITECTURE.md), [Routes de l'API](api.md) |

### Historique des versions

| Version | Date | Auteur | Modifications |
| --- | --- | --- | --- |
| 0.1 | 30/11/2026 | Elias Forget | Création du document à partir du cahier des charges, de la politique d'usage de l'IA, du modèle de données et du document d'architecture |
| 0.2 | 15/12/2026 | Elias Forget | Report des réponses parues depuis la v0.1 : session gardée par le serveur et fermeture de toutes les sessions d'un compte (S3, S5, [Architecture](../../ARCHITECTURE.md) 10.1), connexion Google avec une adresse déjà utilisée (S6, D-015), retrait du journal des actions sensibles au profit d'un logging applicatif (S14, D-013, [Architecture](../../ARCHITECTURE.md) 10.4), champs masqués dans les logs (S13, en partie), révélation de la bonne réponse d'un QCM (S15, en partie), e-mail d'information quand l'adresse d'inscription a déjà un compte (D-017), Brevo en remplacement de Mailjet (D-021), code 429 du limiteur de débit ([routes de l'API](api.md)). Ajout d'une colonne de statut dans les points à définir |
| 1.0 | 15/12/2026 | Elias Forget | Report des réponses de l'équipe sur la PR #62 : règles et longueur maximale du mot de passe (S2), durée de session de 7 jours (S4), liens valables 5 minutes (S7), suppression des anciens jetons (S8), secrets Docker en production (S10), noms des variables d'environnement (S11), aucune donnée conservée pour un compte banni (S14), révélation de la bonne réponse d'un QCM (S15), limites d'envoi d'e-mails et de signal de temps de jeu (S9, en partie) |

Ce document explique comment Lootopia est protégée : ce qui est déjà décidé, où cette décision est écrite, et ce qui reste à fixer avant la construction (jalon 3).

Déclaration d'usage de l'IA : Le squelette du document a été redigé par Claude. La relecture, la reformulation et la validation est realisée par l'équipe.

**Table des matières**

- [1. Principes généraux](#1-principes-généraux)
- [2. Mots de passe](#2-mots-de-passe)
- [3. Connexion et sessions](#3-connexion-et-sessions)
- [4. Liens envoyés par e-mail](#4-liens-envoyés-par-e-mail)
- [5. Limite de tentatives](#5-limite-de-tentatives)
- [6. Droits d'accès](#6-droits-daccès)
- [7. Réponse attendue d'une étape](#7-réponse-attendue-dune-étape)
- [8. Clés secrètes](#8-clés-secrètes)
- [9. Journaux (logs)](#9-journaux-logs)
- [10. Vérification](#10-vérification)
- [11. Points à définir](#11-points-à-définir)

## 1. Principes généraux

Les exigences de sécurité du MVP sont fixées dans la section 5.1 du [cahier des charges](../cadrage/cahier-des-charges.md#51-sécurité). Elles s'appliquent à tout le reste de ce document :

- Tout contrôle (droits, validation des saisies, validation d'une réponse, progression) est fait par l'API. Le front n'est qu'un affichage.
- Toutes les saisies sont validées côté serveur, même si le front les vérifie déjà.
- Les messages d'erreur ne révèlent ni information technique ni l'existence d'un compte (TR-1, numérotée TR-2 avant la v1.3 du cahier des charges).
- Aucun secret ne figure dans le dépôt de code.
- Le serveur écrit des logs applicatifs, sans mot de passe ni réponse attendue (section 5.1 du cahier des charges). Le journal dédié aux actions sensibles a été retiré (D-013).

La stack retenue au jalon 2 est React, Node.js, TypeScript, une API REST Express et PostgreSQL, lancés avec Docker. Les mécanismes de sécurité côté serveur (authentification, contrôle des droits, limitation de débit) se branchent comme des middlewares Express.

## 2. Mots de passe

### 2.1 Stockage

- Un mot de passe n'est jamais stocké ni affiché en clair (US-1.1, exigence 5.1). Seul son hachage est enregistré, dans la colonne `password_hash` de la table `users` ([modèle de données](modele-de-donnees.md)).
- Un compte créé via Google n'a pas de mot de passe : `password_hash` est vide et le compte est identifié par `google_subject`.
- Lors d'une suppression volontaire (RM11) ou d'un bannissement (RM12), le hachage est vidé avec les autres données personnelles. Une contrainte de la base (`users_inactive_no_personal_data`) interdit qu'un compte supprimé ou banni garde un hachage.
- Le hachage est réalisé par un service dédié côté serveur (`password.service.ts` dans l'arborescence proposée par le document d'[architecture](../../ARCHITECTURE.md)).
- Algorithme de hachage et paramètres : **À définir**.

### 2.2 Règles à respecter

| Règle | Source |
| --- | --- |
| 8 caractères minimum | US-1.1 |
| 48 caractères maximum | Réponse de l'équipe sur la PR #62 |
| Au moins un chiffre | US-1.1 |
| Au moins une lettre majuscule et une lettre minuscule | Réponse de l'équipe sur la PR #62 |
| Au moins un caractère spécial. Les caractères spéciaux sont tous acceptés | US-1.1, réponse de l'équipe sur la PR #62 |
| Les mêmes règles s'appliquent au nouveau mot de passe choisi lors d'une réinitialisation | US-1.6 |
| Les règles sont vérifiées par le serveur, pas seulement par le formulaire | Exigence 5.1 |

La majuscule, la minuscule et la longueur maximale ne figurent pas encore dans US-1.1 : le cahier des charges est à mettre à jour.

### 2.3 Ne pas révéler l'existence d'un compte

- Connexion avec des identifiants invalides : message générique, sans dire si l'e-mail existe (US-1.2).
- Inscription avec un e-mail déjà utilisé : aucune erreur, seulement le message "un mail est envoyé".
- Ce que reçoit alors le vrai propriétaire de l'adresse : un e-mail d'information **sans jeton**, qui l'invite à se connecter ou à utiliser "Mot de passe oublié" (à se connecter avec Google pour un compte Google). L'e-mail part après la réponse à l'utilisateur, dans les deux cas, pour qu'une différence de temps de réponse ne révèle pas le compte (D-017).
- L'inscription n'ouvre pas de session, qu'il s'agisse d'un nouveau compte ou d'une adresse déjà utilisée.
- Mot de passe oublié : la réponse ne confirme pas l'existence du compte (US-1.6).

## 3. Connexion et sessions

### 3.1 Durée de validité

- La session est sécurisée et expire (US-1.2).
- La déconnexion invalide la session (US-1.2).
- Durée de validité d'une session : **7 jours**. Lootopia ne traite pas de données sensibles, une durée courte n'est donc pas nécessaire (réponse de l'équipe sur la PR #62).
- Mécanisme retenu : **session gardée par le serveur**, stockée dans PostgreSQL avec `express-session` et le store `connect-pg-simple`. Le navigateur ne garde que l'identifiant de session, dans un cookie. Un jeton JWT a été écarté parce que Lootopia doit pouvoir fermer toutes les sessions d'un compte.
- Réglages prévus du cookie : `HttpOnly` (illisible par JavaScript), `Secure` (HTTPS uniquement) et `SameSite=Lax`.
- Un nouvel identifiant de session est créé à chaque connexion (`regenerate`).

### 3.2 Déconnexion de toutes les sessions

Les cas où toutes les sessions d'un utilisateur sont fermées :

| Cas | Effet | Source |
| --- | --- | --- |
| Réinitialisation du mot de passe oublié | Toutes les sessions actives sont invalidées | US-1.6 |
| Suppression volontaire du compte | La session est fermée et le compte ne peut plus se connecter. Les jetons en attente sont supprimés et les sessions fermées dans la même transaction | US-1.4, [modèle de données](modele-de-donnees.md) section 5 |
| Bannissement | Toutes les sessions du compte sont fermées et il ne peut plus se connecter | US-7.3, RM12, [routes de l'API](api.md) route S3 |

La modification du mot de passe depuis le profil fait partie de la "gestion du profil", classée Should après MVP (section 1.2 du cahier des charges). Dans le MVP, le seul changement de mot de passe possible est donc la réinitialisation, qui invalide toutes les sessions.

Fermer toutes ses sessions revient à supprimer en une requête toutes les lignes de ce compte dans la table des sessions.

### 3.3 Connexion via Google

- La connexion par compte Google est disponible en plus de la connexion par e-mail et mot de passe (US-1.1).
- L'identité renvoyée par Google est vérifiée par l'API auprès de Google, pas seulement par le front, avec la bibliothèque officielle `google-auth-library`. Le compte est identifié par l'identifiant Google (`sub`), jamais par l'adresse e-mail.
- Adresse Google qui correspond à un compte déjà créé avec un mot de passe : les deux comptes sont liés automatiquement seulement si Google fait autorité sur l'adresse, c'est-à-dire une adresse `@gmail.com`, ou `email_verified` vrai avec un domaine Google Workspace (`hd`). Sinon, la connexion Google est refusée avec un message qui invite à se connecter avec son mot de passe. Une liaison sur la seule égalité des adresses a été écartée car une adresse peut avoir changé de propriétaire, ce qui permettrait de prendre le contrôle d'un compte existant (D-015).
- Un compte créé avec Google est considéré comme confirmé quand Google indique `email_verified` vrai (D-015).

## 4. Liens envoyés par e-mail

Deux types de lien contiennent un jeton : la confirmation d'e-mail (US-1.5) et la réinitialisation du mot de passe oublié (US-1.6). Les e-mails de prévenance de fermeture et de bannissement ne contiennent pas de jeton.

### 4.1 Stockage des jetons

Les jetons sont rangés dans la table `auth_tokens` ([modèle de données](modele-de-donnees.md), [schema.sql](../../deploiement/sql/schema.sql)) :

| Colonne | Rôle |
| --- | --- |
| `purpose` | Usage du jeton : `email_confirmation` ou `password_reset` |
| `token_hash` | Hachage du jeton. Le jeton en clair n'est jamais stocké, il n'existe que dans le lien envoyé |
| `expires_at` | Date d'expiration |
| `used_at` | Date d'utilisation, vide tant que le jeton n'a pas servi |

Les jetons d'un compte sont supprimés avec lui (`ON DELETE CASCADE`) et les jetons en attente sont supprimés lors d'une suppression volontaire.

### 4.2 Durée de validité

- Les liens sont à durée limitée (US-1.5, US-1.6) et de courte durée, car le fournisseur d'e-mails voit le contenu des messages.
- Durée de validité d'un lien de confirmation : **5 minutes** (réponse de l'équipe sur la PR #62).
- Durée de validité d'un lien de réinitialisation : **5 minutes** (réponse de l'équipe sur la PR #62).

### 4.3 Usage unique

- À l'utilisation, le serveur retrouve le jeton par son hachage, vérifie que `used_at` est vide et que `expires_at` n'est pas dépassé, puis renseigne `used_at`. Un jeton déjà utilisé ou expiré est refusé.
- Lien expiré ou déjà utilisé : message explicite et possibilité de demander un nouveau lien (US-1.5).
- Quand un nouveau lien est demandé, les anciens jetons du même usage sont supprimés et seul le dernier lien envoyé fonctionne (réponse de l'équipe sur la PR #62).

### 4.4 Protection côté Mailjet

Conditions retenues par l'équipe :

- Suivi des clics et des ouvertures désactivé sur les e-mails transactionnels. Sinon les liens passent par un domaine de redirection du fournisseur, ce qui expose le jeton dans ses journaux.
- Jetons à usage unique et de courte durée, pour réduire l'impact du fait que le fournisseur voit les e-mails.

Si Mailjet est remplacé par Brevo, la solution de secours retenue, ces réglages sont à refaire sur le compte Brevo.

## 5. Limite de tentatives

La limitation est mise en place par un middleware Express (`rateLimiter.ts`).

| Action | Exigence et source | Nombre d'essais autorisés | Durée du blocage |
| --- | --- | --- | --- |
| Connexion | Limitation des tentatives de connexion exigée (US-1.2) | 5 | 5 minutes |
| Saisie d'un code d'invitation | Limite de tentatives pour se connecter à une chasse privée | 10 | 5 minutes |
| Envoi d'e-mails (inscription, confirmation, mot de passe oublié) | Limitation des envois d'e-mails ([modèle de données](modele-de-donnees.md), section 6). Chaque inscription envoie un e-mail, même pour une adresse déjà utilisée (D-017), et l'offre gratuite Mailjet est limitée à 200 e-mails par jour et 6 000 par mois | 3 e-mails par heure | 1 heure |
| Signal de temps de jeu | Un signal toutes les 30 secondes pendant que l'écran de jeu est visible. Le limiteur refuse des signaux beaucoup plus fréquents (D-020) | 6 signaux par minute | 5 minutes |

Contraintes déjà connues pour fixer ces valeurs :

- Les erreurs de réponse ne doivent pas verrouiller le joueur (US-4.5). La limite sur les énigmes doit donc ralentir les essais en rafale, sans bloquer définitivement une participation.
- Critère de comptage : les envois d'e-mails sont comptés par adresse e-mail et les signaux de temps de jeu par participation.

Réponse quand la limite est atteinte, proposée par le [document des routes de l'API](api.md) (section 2.1) : code `429` avec le code d'erreur `TOO_MANY_REQUESTS`, un en-tête `Retry-After` qui donne le délai en secondes, et le message "Trop de tentatives. Réessayez dans quelques minutes.". Ce message ne contient aucune information technique et ne révèle pas l'existence d'un compte (TR-1).

## 6. Droits d'accès

- **Contrôle par le serveur à chaque action :** Masquer un bouton dans le front ne suffit pas (exigence 5.1). Chaque route de l'API vérifie elle-même l'authentification puis les droits. Ces contrôles sont portés par les middlewares `authenticate.ts` et `requireRole.ts` et par les services métier.
- **Référence des droits.** La [matrice des permissions](../cadrage/cahier-des-charges.md#21-matrice-des-permissions) (section 2.1 du cahier des charges) fixe pour chaque action qui peut la faire.
- **Codes de réponse :** 401 sans session. 403 si l'utilisateur n'a pas le droit, y compris sur la ressource d'un autre utilisateur. 409 pour une seconde participation à la même chasse (US-4.1).
- **Identifiants uniques :** Toutes les entités utilisent des UUID.
- **Type de compte Admin.** Il n'est jamais proposé à l'inscription. Les comptes Admin sont créés hors inscription via une action manuelle.
- **Progression.** L'étape courante est calculée par le serveur et jamais déduite du navigateur (US-4.4). L'accès à une étape future est refusé avec 403 (US-4.2).

## 7. Réponse attendue d'une étape

La règle RM6 impose que la réponse attendue ne soit jamais transmise au navigateur :

- **Stockage :** La réponse attendue est stockée en clair, pour que l'Organisateur puisse la relire tant que la chasse est en brouillon (US-3.2), avec sa forme normalisée qui sert à la comparaison.
- **Elle ne sort jamais de l'API pour un joueur :** Les réponses de l'API qui décrivent une chasse ou une étape à un joueur ne contiennent ni la réponse attendue ni sa forme normalisée. Le détail d'une chasse n'affiche jamais le contenu des étapes (US-2.2). Seule l'étape courante est renvoyée (US-4.2).
- **Comparaison côté serveur :** Le joueur envoie sa saisie, le serveur la normalise et la compare à la forme normalisée stockée (RM9), puis renvoie uniquement le résultat et l'étape suivante en cas de succès (US-4.3).
- **La saisie du joueur n'est pas conservée.** Une tentative enregistre seulement l'étape, la date et le résultat.
- **Mode essai.** Le parcours est le même que celui d'un joueur (US-3.5), la comparaison reste donc faite par le serveur.

## 8. Clés secrètes

Les secrets concernés sont la clé d'API Mailjet, les identifiants OAuth Google, les identifiants de la base de données et les jetons utilisés par la CI.

### 8.1 Où ils sont rangés

| Contexte | Emplacement |
| --- | --- |
| Poste de développement | Fichier `.env` local, propre à chaque machine, lu par le backend au démarrage. Il n'est jamais versionné |
| Modèle partagé | `backend/.env.example`, versionné, qui liste les variables attendues sans aucune valeur secrète |
| CI GitHub Actions | Secrets du dépôt (**Settings** > **Secrets and variables** > **Actions**), par exemple `SONAR_TOKEN` et `CHANGELOG_PUSH_TOKEN` |
| Production (instance de démonstration) | Secrets Docker, puisque l'application est hébergée avec Docker (réponse de l'équipe sur la PR #62). |

Règles propres à Mailjet :

- Clé d'API dans une variable d'environnement ou un gestionnaire de secrets, jamais dans le code ni côté front.
- Permissions minimales (envoi uniquement), rotation de la clé prévue.
- Authentification à deux facteurs sur le compte Mailjet, restriction par adresse IP si possible.
- En développement et en CI, un serveur SMTP de test local peut être ajouté au `docker compose`, pour ne jamais envoyer de vrai e-mail ni utiliser la clé Mailjet hors démonstration.

Le service d'envoi lit l'adresse du serveur d'envoi et la clé dans les variables d'environnement, pour que le passage à Brevo reste un changement de configuration.

### 8.2 Comment on évite qu'ils finissent sur GitHub

- **`.gitignore`:** Les fichiers `.env` et `.env.*` sont ignorés par git. Seul `.env.example` est autorisé.
- **Aucun secret dans le code ni dans le front**.
- **Outils d'IA.** La lecture de `.env`, `.env.*` et `secrets/` est bloquée dans la configuration des outils, et aucun secret n'est collé dans un prompt.
- **Revue du dépôt.** L'absence de secret dans le dépôt fait partie des critères de réussite.
- **Scan de secrets en CI.** Prévu par la [politique d'usage de l'IA](../cadrage/politique-IA.md) (section 3), mais pas encore en places.
- **En cas de fuite.** Un secret partagé avec une IA ou poussé dans le dépôt est révoqué et régénéré immédiatement, et l'incident est noté dans le journal des décisions.

## 9. Journaux (logs)

### 9.1 Ce qui est journalisé

Le journal dédié aux actions sensibles a été retiré (D-013, cahier des charges v1.3). Il est remplacé par un logging applicatif classique, qui trace les événements techniques et les erreurs :

- Bibliothèque : Pino, avec `pino-http` pour journaliser chaque requête Express.
- Format : JSON sur la sortie standard, collecté par Docker (`docker compose logs`), sans fichier à gérer.
- Un logger unique, créé dans `shared/` et utilisé partout.
- Le middleware d'erreur écrit le détail de l'erreur dans les logs et renvoie seulement le format commun d'erreur à l'utilisateur (TR-1).

Les signalements (table `reports`) et le statut des comptes (`users.status`) suffisent à tracer qui a signalé quoi et qui a été banni, sans table de journal dédiée (D-013).

### 9.2 Ce qu'on n'écrit jamais

- Aucun mot de passe, ni en clair ni haché (section 5.1 du cahier des charges).
- Aucune réponse attendue d'une étape (section 5.1 du cahier des charges).
- Aucune saisie brute du joueur.
- Aucune information technique renvoyée à l'utilisateur dans un message d'erreur.

Ces exclusions sont déclarées une fois pour toutes dans l'option `redact` de Pino, qui masque les champs avant l'écriture. La liste proposée est `password`, `newPassword`, `token`, `expectedAnswer` et les cookies de session.

Aucune donnée d'un compte banni n'est conservée pour l'empêcher de revenir donc la personne bannie peut se recréer un compte. L'équipe accepte cette limite pour le MVP.

## 10. Vérification

La sécurité doit être prouvée, pas seulement décrite (section 6 du cahier des charges).

| Zone | Comment c'est vérifié | Source |
| --- | --- | --- |
| Authentification et sessions | Hachage des mots de passe, expiration de session et limitation des tentatives vérifiés par un test | Politique d'usage de l'IA, section 4 |
| Contrôle des droits | Au moins un test d'autorisation par ligne de la matrice (401, 403). | Cahier des charges 2.1, politique d'usage de l'IA section 4 |
| Réponse attendue | Test qui parcourt toutes les réponses de l'API |  |
| Logs | Revue ciblée. Les champs masqués par l'option `redact` de Pino peuvent aussi être vérifiés par un test | Politique d'usage de l'IA |
| Couverture | Au moins 70 % sur l'authentification, le contrôle des droits, la validation d'une étape et l'attribution du résultat, tests verts en CI | Cahier des charges, section 6 |
| Secrets | Revue du dépôt | Cahier des charges, section 6 |

## 11. Points à définir

Ces valeurs et choix étaient absents de tout document validé en v0.1. Le statut indique où en est chaque point :

- **Décidé** : choix écrit dans un document relu par le référent concerné, ou réponse de l'équipe sur la PR #62 (15/12/2026).
- **Proposé** : réponse rédigée, encore marquée "à valider par l'équipe" dans sa source.
- **En partie** : une partie du point a une réponse, le reste est à définir.
- **Ouvert** : aucune réponse pour l'instant.

Chaque point est à trancher par l'équipe avant la construction, puis à reporter dans ce document et dans le journal des décisions.

| Réf. | Point | Section | Statut | Réponse ou reste à faire |
| --- | --- | --- | --- | --- |
| S1 | Algorithme et paramètres de hachage des mots de passe | [2.1](#21-stockage) | Ouvert | |
| S2 | Outil et workflow de scan de secrets en CI | [8.2](#82-comment-on-évite-quils-finissent-sur-github) | Ouvert | |
