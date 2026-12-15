# Sécurité de l'application - Lootopia

| | |
| --- | --- |
| **Document** | Sécurité de l'application, Lootopia (MVP) |
| **Version** | 0.3 (brouillon) |
| **Date** | 15/12/2026 |
| **Statut** | À relire et valider par l'équipe, référent Données et sécurité |
| **Rédacteur** | Elias Forget |
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md), [Journal des décisions](../cadrage/journal-des-decisions.md), [Politique d'usage de l'IA](../cadrage/politique-IA.md), [Analyse des risques](../cadrage/analyse-des-risques.md), [Pipelines CI](../ci/pipelines.md), [Modèle de données](modele-de-donnees.md), [Synthèse des réponses du jalon 2](synthese-reponses-jalon-2.md), [Architecture](../../ARCHITECTURE.md), [Routes de l'API](api.md) |

### Historique des versions

| Version | Date | Auteur | Modifications |
| --- | --- | --- | --- |
| 0.1 | 30/11/2026 | Elias Forget | Création du document à partir du cahier des charges, de la politique d'usage de l'IA, du modèle de données, de la synthèse du jalon 2 et du document d'architecture |
| 0.2 | 15/12/2026 | Elias Forget | Report des réponses parues depuis la v0.1 : session gardée par le serveur et fermeture de toutes les sessions d'un compte (S3, S5, [Architecture](../../ARCHITECTURE.md) 10.1), connexion Google avec une adresse déjà utilisée (S6, D-015), retrait du journal des actions sensibles au profit d'un logging applicatif (S14, D-013, [Architecture](../../ARCHITECTURE.md) 10.4), champs masqués dans les logs (S13, en partie), révélation de la bonne réponse d'un QCM (S15, en partie), e-mail d'information quand l'adresse d'inscription a déjà un compte (D-017), Brevo en remplacement de Mailjet (D-021), code 429 du limiteur de débit ([routes de l'API](api.md)). Ajout d'une colonne de statut dans les points à définir |
| 0.3 | 15/12/2026 | Elias Forget | Report des réponses de l'équipe sur la PR #62 : règles et longueur maximale du mot de passe (S2), durée de session de 7 jours (S4), liens valables 5 minutes (S7), suppression des anciens jetons (S8), secrets Docker en production (S10), noms des variables d'environnement (S11), aucune donnée conservée pour un compte banni (S14), révélation de la bonne réponse d'un QCM (S15) |

Ce document explique comment Lootopia est protégée : ce qui est déjà décidé, où cette décision est écrite, et ce qui reste à fixer avant la construction (jalon 3). Il ne crée aucune nouvelle règle. Chaque valeur qui n'est pas encore décidée par l'équipe est signalée par la mention **À définir** et reprise dans la section [Points à définir](#11-points-à-définir).

Déclaration d'usage de l'IA ([politique d'usage de l'IA](../cadrage/politique-IA.md), principe 5) : la version 0.2 a été préparée avec l'aide de Claude (Anthropic), qui a recherché dans les autres documents du projet les réponses aux points à définir et rédigé leur report. Le contenu est à relire et valider par l'équipe et par le référent Données et sécurité.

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

- Le serveur est la seule source de vérité. Tout contrôle (droits, validation des saisies, validation d'une réponse, progression) est fait par l'API. Le front n'est qu'un affichage.
- Toutes les saisies sont validées côté serveur, même si le front les vérifie déjà.
- Les messages d'erreur ne révèlent ni information technique ni l'existence d'un compte (TR-1, numérotée TR-2 avant la v1.3 du cahier des charges).
- Aucun secret ne figure dans le dépôt de code.
- Le serveur écrit des logs applicatifs, sans mot de passe ni réponse attendue (section 5.1 du cahier des charges). Le journal dédié aux actions sensibles a été retiré (D-013).

La stack retenue au jalon 2 est React, Node.js, TypeScript, une API REST Express et PostgreSQL, lancés avec Docker (synthèse du jalon 2, Q9 à Q12). Les mécanismes de sécurité côté serveur (authentification, contrôle des droits, limitation de débit) se branchent comme des middlewares Express ([Architecture](../../ARCHITECTURE.md), section 4.5).

## 2. Mots de passe

### 2.1 Stockage

- Un mot de passe n'est **jamais stocké ni affiché en clair** (US-1.1, exigence 5.1). Seul son hachage est enregistré, dans la colonne `password_hash` de la table `users` ([modèle de données](modele-de-donnees.md)).
- Un compte créé via Google n'a pas de mot de passe : `password_hash` est vide et le compte est identifié par `google_subject`.
- Lors d'une suppression volontaire (RM11) ou d'un bannissement (RM12), le hachage est vidé avec les autres données personnelles. Une contrainte de la base (`users_inactive_no_personal_data`) interdit qu'un compte supprimé ou banni garde un hachage.
- Le hachage est réalisé par un service dédié côté serveur (`password.service.ts` dans l'arborescence proposée par le document d'[architecture](../../ARCHITECTURE.md), section 5).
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
- Inscription avec un e-mail déjà utilisé : aucune erreur, seulement le message « un mail est envoyé » (synthèse du jalon 2, Q8).
- Ce que reçoit alors le vrai propriétaire de l'adresse : un e-mail d'information **sans jeton**, qui l'invite à se connecter ou à utiliser « Mot de passe oublié » (à se connecter avec Google pour un compte Google). L'e-mail part après la réponse à l'utilisateur, dans les deux cas, pour qu'une différence de temps de réponse ne révèle pas le compte (D-017, proposée le 14/12/2026, à valider).
- L'inscription n'ouvre pas de session, qu'il s'agisse d'un nouveau compte ou d'une adresse déjà utilisée : une différence révélerait le compte ([routes de l'API](api.md), route A1).
- Mot de passe oublié : la réponse ne confirme pas l'existence du compte (US-1.6).

## 3. Connexion et sessions

### 3.1 Durée de validité

- La session est sécurisée et expire (US-1.2).
- La déconnexion invalide la session (US-1.2).
- Durée de validité d'une session : **7 jours**. Lootopia ne traite pas de données sensibles, une durée courte n'est donc pas nécessaire (réponse de l'équipe sur la PR #62).
- Mécanisme retenu : **session gardée par le serveur**, stockée dans PostgreSQL avec `express-session` et le store `connect-pg-simple`. Le navigateur ne garde que l'identifiant de session, dans un cookie ([Architecture](../../ARCHITECTURE.md), section 10.1, issue #50). Un jeton JWT a été écarté parce que Lootopia doit pouvoir fermer toutes les sessions d'un compte (section 3.2).
- Réglages prévus du cookie : `HttpOnly` (illisible par JavaScript), `Secure` (HTTPS uniquement) et `SameSite=Lax`.
- Un nouvel identifiant de session est créé à chaque connexion (`regenerate`), pour éviter la fixation de session.
- La table des sessions reste à ajouter au [modèle de données](modele-de-donnees.md) et à `schema.sql` (section 7 du modèle, « Stockage des sessions »).

### 3.2 Déconnexion de toutes les sessions

Les cas où toutes les sessions d'un utilisateur sont fermées :

| Cas | Effet | Source |
| --- | --- | --- |
| Réinitialisation du mot de passe oublié | Toutes les sessions actives sont invalidées | US-1.6 |
| Suppression volontaire du compte | La session est fermée et le compte ne peut plus se connecter. Les jetons en attente sont supprimés et les sessions fermées dans la même transaction | US-1.4, [modèle de données](modele-de-donnees.md) section 5 |
| Bannissement | Toutes les sessions du compte sont fermées et il ne peut plus se connecter | US-7.3, RM12, [routes de l'API](api.md) route S3 |

La modification du mot de passe depuis le profil fait partie de la « gestion du profil », classée Should après MVP (section 1.2 du cahier des charges). Dans le MVP, le seul changement de mot de passe possible est donc la réinitialisation, qui invalide toutes les sessions.

Moyen technique utilisé pour invalider toutes les sessions d'un compte : l'identifiant du compte est enregistré dans chaque session. Fermer toutes ses sessions revient à supprimer en une requête toutes les lignes de ce compte dans la table des sessions ([Architecture](../../ARCHITECTURE.md), section 10.1).

### 3.3 Connexion via Google

- La connexion par compte Google est disponible en plus de la connexion par e-mail et mot de passe (US-1.1, synthèse du jalon 2 Q1).
- L'identité renvoyée par Google est vérifiée par l'API auprès de Google, pas seulement par le front, avec la bibliothèque officielle `google-auth-library` ([Architecture](../../ARCHITECTURE.md), sections 2 et 10.1). Le compte est identifié par l'identifiant Google (`sub`), jamais par l'adresse e-mail.
- Adresse Google qui correspond à un compte déjà créé avec un mot de passe : les deux comptes sont liés automatiquement **seulement si Google fait autorité sur l'adresse**, c'est-à-dire une adresse `@gmail.com`, ou `email_verified` vrai avec un domaine Google Workspace (`hd`). Sinon, la connexion Google est refusée avec un message qui invite à se connecter avec son mot de passe. Une liaison sur la seule égalité des adresses a été écartée : une adresse peut avoir changé de propriétaire, ce qui permettrait de prendre le contrôle d'un compte existant (D-015, proposée le 14/12/2026, à valider).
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

- Les liens sont à durée limitée (US-1.5, US-1.6) et de courte durée, car le fournisseur d'e-mails voit le contenu des messages (synthèse du jalon 2, Q2).
- Durée de validité d'un lien de confirmation : **5 minutes** (réponse de l'équipe sur la PR #62).
- Durée de validité d'un lien de réinitialisation : **5 minutes** (réponse de l'équipe sur la PR #62).

### 4.3 Usage unique

- À l'utilisation, le serveur retrouve le jeton par son hachage, vérifie que `used_at` est vide et que `expires_at` n'est pas dépassé, puis renseigne `used_at`. Un jeton déjà utilisé ou expiré est refusé.
- Lien expiré ou déjà utilisé : message explicite et possibilité de demander un nouveau lien (US-1.5).
- Quand un nouveau lien est demandé, les anciens jetons du même usage sont **supprimés** : seul le dernier lien envoyé fonctionne (réponse de l'équipe sur la PR #62).

### 4.4 Protection côté Mailjet

Conditions retenues par l'équipe (synthèse du jalon 2, Q2) :

- Suivi des clics et des ouvertures désactivé sur les e-mails transactionnels. Sinon les liens passent par un domaine de redirection du fournisseur, ce qui expose le jeton dans ses journaux.
- Jetons à usage unique et de courte durée, pour réduire l'impact du fait que le fournisseur voit les e-mails.

Si Mailjet est remplacé par Brevo, la solution de secours retenue (D-021, proposée le 14/12/2026, à valider, et [Architecture](../../ARCHITECTURE.md) section 7.1), ces réglages sont à refaire sur le compte Brevo.

## 5. Limite de tentatives

La limitation est mise en place par un middleware Express de limitation de débit (`rateLimiter.ts` dans l'arborescence du document d'[architecture](../../ARCHITECTURE.md), sections 4.5 et 5).

| Action | Exigence et source | Nombre d'essais autorisés | Durée du blocage |
| --- | --- | --- | --- |
| Connexion | Limitation des tentatives de connexion exigée (US-1.2) | **À définir** | **À définir** |
| Réponse à une énigme | Limiteur de débit décidé, valeurs fixées plus tard (synthèse du jalon 2, Q16). La table `attempts` enregistre chaque tentative et sert à cette limitation | **À définir** | **À définir** |
| Saisie d'un code d'invitation | Proposition à valider (synthèse du jalon 2, section 3) : un code de 6 caractères se devine plus vite qu'un identifiant. Les chasses privées sont un Should après MVP (RM14) | **À définir** | **À définir** |
| Envoi d'e-mails (inscription, confirmation, mot de passe oublié) | Limitation des envois d'e-mails ([modèle de données](modele-de-donnees.md), section 6). Chaque inscription envoie un e-mail, même pour une adresse déjà utilisée (D-017), et l'offre gratuite Mailjet est limitée à 200 e-mails par jour et 6 000 par mois (synthèse du jalon 2, P4) | **À définir** | **À définir** |
| Signal de temps de jeu | Un signal toutes les 30 secondes pendant que l'écran de jeu est visible. Le limiteur refuse des signaux beaucoup plus fréquents (D-020, proposée le 14/12/2026, à valider) | **À définir** | **À définir** |

Contraintes déjà connues pour fixer ces valeurs :

- Les erreurs de réponse ne doivent pas verrouiller le joueur (US-4.5). La limite sur les énigmes doit donc ralentir les essais en rafale, sans bloquer définitivement une participation.
- Critère de comptage (par adresse IP, par compte, par adresse e-mail, par participation) : **À définir** pour chaque ligne.

Réponse quand la limite est atteinte, proposée par le [document des routes de l'API](api.md) (section 2.1) : code `429` avec le code d'erreur `TOO_MANY_REQUESTS`, un en-tête `Retry-After` qui donne le délai en secondes, et le message « Trop de tentatives. Réessayez dans quelques minutes. ». Ce message ne contient aucune information technique et ne révèle pas l'existence d'un compte (TR-1).

## 6. Droits d'accès

- **Contrôle par le serveur à chaque action.** Masquer un bouton dans le front ne suffit pas (exigence 5.1). Chaque route de l'API vérifie elle-même l'authentification puis les droits, avant tout traitement. Ces contrôles sont portés par les middlewares `authenticate.ts` et `requireRole.ts` et par les services métier ([Architecture](../../ARCHITECTURE.md), section 5).
- **Référence des droits.** La [matrice des permissions](../cadrage/cahier-des-charges.md#21-matrice-des-permissions) (section 2.1 du cahier des charges) fixe, pour chaque action, qui peut la faire : visiteur, utilisateur connecté, Organisateur de la chasse, Joueur de la chasse, Admin.
- **Codes de réponse.** 401 sans session. 403 si l'utilisateur n'a pas le droit, y compris sur la ressource d'un autre utilisateur (synthèse du jalon 2, Q7). 409 pour une seconde participation à la même chasse (US-4.1).
- **Identifiants non devinables.** Toutes les entités utilisent des UUID ([modèle de données](modele-de-donnees.md), section 1). Comme une ressource d'autrui répond 403, son existence est révélée à qui connaît son identifiant : des identifiants non devinables limitent cet effet.
- **Type de compte Admin.** Il n'est jamais proposé à l'inscription. Les comptes Admin sont créés hors inscription publique (section 2 du cahier des charges).
- **Progression.** L'étape courante est calculée par le serveur et jamais déduite du navigateur (US-4.4). L'accès à une étape future est refusé avec 403 (US-4.2).
- **Exemples vérifiés par le scénario de démonstration.** Un joueur qui tente de modifier ou de publier la chasse d'un autre reçoit 403 (étape 7). Un Organisateur qui tente de rejoindre sa propre chasse reçoit 403 (étape 8).

Ce point répond au risque R3, « Droits d'accès mal maîtrisés », de l'[analyse des risques](../cadrage/analyse-des-risques.md).

## 7. Réponse attendue d'une étape

La règle RM6 impose que la réponse attendue ne soit jamais transmise au navigateur. Elle est tenue de la façon suivante :

- **Stockage.** La réponse attendue est stockée en clair, pour que l'Organisateur puisse la relire tant que la chasse est en brouillon (US-3.2), avec sa forme normalisée qui sert à la comparaison ([modèle de données](modele-de-donnees.md), section 1).
- **Elle ne sort jamais de l'API pour un joueur.** Les réponses de l'API qui décrivent une chasse ou une étape à un joueur ne contiennent ni la réponse attendue ni sa forme normalisée. Le détail d'une chasse n'affiche jamais le contenu des étapes (US-2.2). Seule l'étape courante est renvoyée (US-4.2).
- **Comparaison côté serveur.** Le joueur envoie sa saisie, le serveur la normalise et la compare à la forme normalisée stockée (RM9), puis renvoie uniquement le résultat : bonne ou mauvaise réponse, et l'étape suivante en cas de succès (US-4.3).
- **La saisie du joueur n'est pas conservée.** Une tentative enregistre seulement l'étape, la date et le résultat ([modèle de données](modele-de-donnees.md), table `attempts`).
- **Mode essai.** Le parcours est le même que celui d'un joueur (US-3.5), la comparaison reste donc faite par le serveur.
- **Contrôle automatique.** Un test parcourt toutes les réponses de l'API pour vérifier qu'aucune ne contient la réponse attendue (synthèse du jalon 2, Q23). La réponse attendue ne doit pas non plus apparaître dans le code front ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 4).
- **Étape QCM, à venir.** Les [règles de l'étape QCM](regles-etapes/qcm.md) révèlent la bonne réponse après la réponse du joueur ou à la fin du temps. Le [document des routes de l'API](api.md) (section 11.2) propose que la question en cours soit envoyée sans la bonne réponse, et que la bonne réponse ne soit renvoyée que dans la réponse du serveur à la saisie du joueur. L'équipe a confirmé cette règle sur la PR #62 : la bonne réponse n'est envoyée qu'en réponse à la saisie du joueur ou à la fin du temps, jamais avant, ce qui respecte RM6 (point S15). Elle reste à reporter dans le cahier des charges avec l'intégration du QCM.

## 8. Clés secrètes

Les secrets concernés sont la clé d'API Mailjet, les identifiants OAuth Google, les identifiants de la base de données et les jetons utilisés par la CI.

### 8.1 Où ils sont rangés

| Contexte | Emplacement |
| --- | --- |
| Poste de développement | Fichier `.env` local, propre à chaque machine, lu par le backend au démarrage. Il n'est jamais versionné |
| Modèle partagé | `backend/.env.example`, versionné, qui liste les variables attendues sans aucune valeur secrète |
| CI GitHub Actions | Secrets du dépôt (**Settings** > **Secrets and variables** > **Actions**), par exemple `SONAR_TOKEN` et `CHANGELOG_PUSH_TOKEN`, gérés par le référent Qualité, CI/CD ([Pipelines CI](../ci/pipelines.md)) |
| Production (instance de démonstration) | Secrets Docker, puisque l'application est hébergée avec Docker (réponse de l'équipe sur la PR #62). L'hébergeur lui-même n'est pas encore choisi (synthèse du jalon 2, P8) |

Règles propres à Mailjet (synthèse du jalon 2, Q2, et [Architecture](../../ARCHITECTURE.md), section 7) :

- Clé d'API dans une variable d'environnement ou un gestionnaire de secrets, jamais dans le code ni côté front.
- Permissions minimales (envoi uniquement), rotation de la clé prévue.
- Authentification à deux facteurs sur le compte Mailjet, restriction par adresse IP si possible.
- En développement et en CI, un serveur SMTP de test local peut être ajouté au `docker compose`, pour ne jamais envoyer de vrai e-mail ni utiliser la clé Mailjet hors démonstration ([Architecture](../../ARCHITECTURE.md), section 4.7).

Le service d'envoi lit l'adresse du serveur d'envoi et la clé dans les variables d'environnement, pour que le passage à Brevo reste un changement de configuration (D-021, [Architecture](../../ARCHITECTURE.md) section 7.1).

Noms des variables d'environnement pour Mailjet, Google et la base de données : choisis au moment de l'implémentation, avec pour seule règle des noms cohérents entre eux (réponse de l'équipe sur la PR #62). Ils seront ajoutés à `backend/.env.example` avec l'arrivée des fonctionnalités correspondantes.

### 8.2 Comment on évite qu'ils finissent sur GitHub

- **`.gitignore`.** Les fichiers `.env` et `.env.*` sont ignorés par git. Seul `.env.example` est autorisé.
- **Aucun secret dans le code ni dans le front.** Le front ne reçoit aucune clé de service.
- **Outils d'IA.** La lecture de `.env`, `.env.*` et `secrets/` est bloquée dans la configuration des outils, et aucun secret n'est collé dans un prompt ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 3).
- **Revue du dépôt.** L'absence de secret dans le dépôt fait partie des critères de réussite « Sécurité », prouvés par une revue du dépôt (section 6 du cahier des charges).
- **Scan de secrets en CI.** Prévu par la [politique d'usage de l'IA](../cadrage/politique-IA.md) (section 3), mais **pas encore en place** : aucun workflow de `.github/workflows/` n'effectue ce scan aujourd'hui. Outil et workflow : **À définir**.
- **En cas de fuite.** Un secret partagé avec une IA ou poussé dans le dépôt est révoqué et régénéré immédiatement, et l'incident est noté dans le journal des décisions ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 6). Supprimer le fichier dans un nouveau commit ne suffit pas, car le secret reste dans l'historique git.

## 9. Journaux (logs)

### 9.1 Ce qui est journalisé

Le journal dédié aux actions sensibles (ancienne TR-1, table `audit_logs`) a été retiré (D-013, cahier des charges v1.3). Il est remplacé par un logging applicatif classique, qui trace les événements techniques et les erreurs :

- Bibliothèque : Pino, avec `pino-http` pour journaliser chaque requête Express ([Architecture](../../ARCHITECTURE.md), section 10.4).
- Format : JSON sur la sortie standard, collecté par Docker (`docker compose logs`), sans fichier à gérer.
- Un logger unique, créé dans `shared/` et utilisé partout.
- Le middleware d'erreur écrit le détail de l'erreur dans les logs et renvoie seulement le format commun d'erreur à l'utilisateur (TR-1).

Les signalements (table `reports`) et le statut des comptes (`users.status`) suffisent à tracer qui a signalé quoi et qui a été banni, sans table de journal dédiée (D-013).

### 9.2 Ce qu'on n'écrit jamais

- Aucun mot de passe, ni en clair ni haché (section 5.1 du cahier des charges).
- Aucune réponse attendue d'une étape (section 5.1 du cahier des charges).
- Aucune saisie brute du joueur : elle n'est déjà pas stockée dans les tentatives ([modèle de données](modele-de-donnees.md), section 1).
- Aucune information technique renvoyée à l'utilisateur dans un message d'erreur (TR-1) : le détail technique d'une erreur reste côté serveur.

Ces exclusions sont déclarées une fois pour toutes dans l'option `redact` de Pino, qui masque les champs avant l'écriture. La liste proposée est `password`, `newPassword`, `token`, `expectedAnswer` et les cookies de session ([Architecture](../../ARCHITECTURE.md), section 10.4). Les chemins à masquer sont fixés au démarrage, jamais construits à partir d'une saisie utilisateur.

Liste exacte des champs exclus, en particulier les clés d'API et le jeton d'identité Google : **À définir** avec le référent Données et sécurité (point S13).

### 9.3 Journal et suppression de compte

Le retrait du journal dédié (D-013) supprime la question : il n'y a plus d'entrées de journal à conserver, anonymiser ou supprimer lors d'une suppression volontaire ou d'un bannissement. TR-3 a été supprimée du cahier des charges, et RM12 ne mentionne plus le journal. La contradiction relevée en v0.1 entre le cahier des charges et la synthèse du jalon 2 (Q6) n'existe donc plus (point S14).

Aucune donnée d'un compte banni n'est conservée pour l'empêcher de revenir : la personne bannie peut se recréer un compte. L'équipe accepte cette limite pour le MVP (réponse de l'équipe sur la PR #62, D-018).

### 9.4 Contrôle

Toute PR qui touche les logs fait l'objet d'une revue ciblée qui vérifie l'absence de mot de passe et de réponse attendue ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 4, et [Architecture](../../ARCHITECTURE.md), section 10.4).

## 10. Vérification

La sécurité doit être prouvée, pas seulement décrite (section 6 du cahier des charges).

| Zone | Comment c'est vérifié | Source |
| --- | --- | --- |
| Authentification et sessions | Hachage des mots de passe, expiration de session et limitation des tentatives vérifiés par un test | Politique d'usage de l'IA, section 4 |
| Contrôle des droits | Au moins un test d'autorisation par ligne de la matrice (401, 403). Chaque route a ses tests avant fusion | Cahier des charges 2.1, politique d'usage de l'IA section 4 |
| Réponse attendue | Test qui parcourt toutes les réponses de l'API | Synthèse du jalon 2, Q23 |
| Logs | Revue ciblée. Les champs masqués par l'option `redact` de Pino peuvent aussi être vérifiés par un test | Politique d'usage de l'IA, section 4, Architecture, section 10.4 |
| Couverture | Au moins 70 % sur l'authentification, le contrôle des droits, la validation d'une étape et l'attribution du résultat, tests verts en CI | Cahier des charges, section 6 |
| Secrets | Revue du dépôt | Cahier des charges, section 6 |

Une PR qui touche l'une de ces zones est marquée « sécurité », est relue par le référent Données et sécurité et ne peut pas être fusionnée sur la seule revue automatique ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 4). La Definition of Done impose aussi que les saisies soient validées et que les contrôles d'accès côté serveur soient testés (section 7.6 du cahier des charges).

## 11. Points à définir

Ces valeurs et choix étaient absents de tout document validé en v0.1. Le statut indique où en est chaque point :

- **Décidé** : choix écrit dans un document relu par le référent concerné, ou réponse de l'équipe sur la PR #62 (15/12/2026).
- **Proposé** : réponse rédigée, encore marquée « à valider par l'équipe » dans sa source.
- **En partie** : une partie du point a une réponse, le reste est à définir.
- **Ouvert** : aucune réponse pour l'instant.

Chaque point est à trancher par l'équipe avant la construction, puis à reporter dans ce document et dans le journal des décisions.

| Réf. | Point | Section | Statut | Réponse ou reste à faire |
| --- | --- | --- | --- | --- |
| S1 | Algorithme et paramètres de hachage des mots de passe | [2.1](#21-stockage) | Ouvert | |
| S2 | Liste des caractères spéciaux acceptés et longueur maximale du mot de passe | [2.2](#22-règles-à-respecter) | Décidé | 8 à 48 caractères, avec un chiffre, une majuscule, une minuscule et un caractère spécial. Caractères spéciaux tous acceptés (réponse de l'équipe sur la PR #62). US-1.1 est à mettre à jour |
| S3 | Mécanisme de connexion : session côté serveur ou jeton | [3.1](#31-durée-de-validité) | Décidé | Session gardée par le serveur, `express-session` et store PostgreSQL ([Architecture](../../ARCHITECTURE.md), 10.1). Reste à ajouter la table des sessions au modèle de données |
| S4 | Durée de validité d'une session | [3.1](#31-durée-de-validité) | Décidé | 7 jours (réponse de l'équipe sur la PR #62) |
| S5 | Moyen technique d'invalider toutes les sessions d'un compte | [3.2](#32-déconnexion-de-toutes-les-sessions) | Décidé | Suppression de toutes les lignes du compte dans la table des sessions ([Architecture](../../ARCHITECTURE.md), 10.1) |
| S6 | Compte Google dont l'adresse existe déjà (point P6 de la synthèse du jalon 2) | [3.3](#33-connexion-via-google) | Proposé | Liaison automatique seulement si Google fait autorité sur l'adresse, sinon refus. Compte Google confirmé si `email_verified` est vrai (D-015) |
| S7 | Durée de validité des liens de confirmation et de réinitialisation | [4.2](#42-durée-de-validité) | Décidé | 5 minutes pour les deux types de lien (réponse de l'équipe sur la PR #62) |
| S8 | Sort des anciens jetons quand un nouveau lien est demandé | [4.3](#43-usage-unique) | Décidé | Anciens jetons supprimés (réponse de l'équipe sur la PR #62) |
| S9 | Nombre d'essais, durée du blocage et critère de comptage pour la connexion, les énigmes, les codes d'invitation et les envois d'e-mails | [5](#5-limite-de-tentatives) | En partie | Réponse `429` et message proposés par le [document des routes de l'API](api.md). Signal de temps de jeu ajouté aux actions limitées (D-020). Valeurs et critères toujours à définir |
| S10 | Emplacement des secrets sur l'instance de démonstration (dépend du point P8) | [8.1](#81-où-ils-sont-rangés) | Décidé | `.env` en local, secrets Docker en production (réponse de l'équipe sur la PR #62). L'hébergeur reste à choisir (P8) |
| S11 | Noms des variables d'environnement pour Mailjet, Google et la base de données | [8.1](#81-où-ils-sont-rangés) | Décidé | Noms choisis à l'implémentation, cohérents entre eux (réponse de l'équipe sur la PR #62). Le fournisseur d'e-mails et sa clé sont lus dans des variables d'environnement (D-021) |
| S12 | Outil et workflow de scan de secrets en CI | [8.2](#82-comment-on-évite-quils-finissent-sur-github) | Ouvert | |
| S13 | Exclusion des jetons, clés et données de session des journaux | [9.2](#92-ce-quon-nécrit-jamais) | En partie | Masquage par l'option `redact` de Pino, liste proposée : `password`, `newPassword`, `token`, `expectedAnswer`, cookies de session ([Architecture](../../ARCHITECTURE.md), 10.4). Liste exacte à fixer avec le référent Données et sécurité |
| S14 | Conservation ou suppression des entrées de journal d'un compte banni | [9.3](#93-journal-et-suppression-de-compte) | Décidé | Sans objet depuis le retrait du journal (D-013). Aucune donnée conservée pour un compte banni, réinscription possible, limite acceptée (réponse de l'équipe sur la PR #62, D-018) |
| S15 | Étape QCM : la bonne réponse est révélée après la réponse du joueur ou à la fin du temps ([règles de l'étape QCM](regles-etapes/qcm.md)). À confirmer : le serveur ne l'envoie que dans sa réponse à la saisie ou à l'expiration du temps, jamais avant, pour rester conforme à RM6 | [7](#7-réponse-attendue-dune-étape) | Décidé | Bonne réponse envoyée seulement en réponse à la saisie ou à la fin du temps (réponse de l'équipe sur la PR #62, [routes de l'API](api.md) 11.2). À reporter dans le cahier des charges avec l'intégration du QCM |
