# Sécurité de l'application - Lootopia

| | |
| --- | --- |
| **Document** | Sécurité de l'application, Lootopia (MVP) |
| **Version** | 0.1 (brouillon) |
| **Date** | 30/11/2026 |
| **Statut** | À relire et valider par l'équipe, référent Données et sécurité |
| **Rédacteur** | Elias Forget |
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md), [Journal des décisions](../cadrage/journal-des-decisions.md), [Politique d'usage de l'IA](../cadrage/politique-IA.md), [Analyse des risques](../cadrage/analyse-des-risques.md), [Pipelines CI](../ci/pipelines.md), [Modèle de données](modele-de-donnees.md), [Synthèse des réponses du jalon 2](synthese-reponses-jalon-2.md), [Architecture](../../ARCHITECTURE.md) |

### Historique des versions

| Version | Date | Auteur | Modifications |
| --- | --- | --- | --- |
| 0.1 | 30/11/2026 | Elias Forget | Création du document à partir du cahier des charges, de la politique d'usage de l'IA, du modèle de données, de la synthèse du jalon 2 et du document d'architecture |

Ce document explique comment Lootopia est protégée : ce qui est déjà décidé, où cette décision est écrite, et ce qui reste à fixer avant la construction (jalon 3). Il ne crée aucune nouvelle règle. Chaque valeur qui n'est pas encore décidée par l'équipe est signalée par la mention **À définir** et reprise dans la section [Points à définir](#11-points-à-définir).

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
- Les messages d'erreur ne révèlent ni information technique ni l'existence d'un compte (TR-2).
- Aucun secret ne figure dans le dépôt de code.
- Les actions sensibles sont journalisées, sans mot de passe ni réponse attendue (TR-1).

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
| Au moins un chiffre | US-1.1 |
| Au moins un caractère spécial | US-1.1 |
| Les mêmes règles s'appliquent au nouveau mot de passe choisi lors d'une réinitialisation | US-1.6 |
| Les règles sont vérifiées par le serveur, pas seulement par le formulaire | Exigence 5.1 |

Liste exacte des caractères considérés comme spéciaux et longueur maximale : **À définir**.

### 2.3 Ne pas révéler l'existence d'un compte

- Connexion avec des identifiants invalides : message générique, sans dire si l'e-mail existe (US-1.2).
- Inscription avec un e-mail déjà utilisé : aucune erreur, seulement le message « un mail est envoyé » (synthèse du jalon 2, Q8).
- Mot de passe oublié : la réponse ne confirme pas l'existence du compte (US-1.6).

## 3. Connexion et sessions

### 3.1 Durée de validité

- La session est sécurisée et expire (US-1.2).
- La déconnexion invalide la session (US-1.2).
- Durée de validité d'une session : **À définir**.
- Mécanisme retenu (session côté serveur ou jeton) : **À définir**. La synthèse du jalon 2 (section 1.4) indique que ce choix n'est pas encore fait. L'arborescence du document d'architecture mentionne un `jwt.service.ts`, mais elle est donnée comme exemple d'organisation et ne vaut pas décision.

### 3.2 Déconnexion de toutes les sessions

Les cas où toutes les sessions d'un utilisateur sont fermées :

| Cas | Effet | Source |
| --- | --- | --- |
| Réinitialisation du mot de passe oublié | Toutes les sessions actives sont invalidées | US-1.6 |
| Suppression volontaire du compte | La session est fermée et le compte ne peut plus se connecter. Les jetons en attente sont supprimés et les sessions fermées dans la même transaction | US-1.4, [modèle de données](modele-de-donnees.md) section 5 |
| Bannissement | Le compte ne peut plus se connecter | US-7.3, RM12 |

La modification du mot de passe depuis le profil fait partie de la « gestion du profil », classée Should après MVP (section 1.2 du cahier des charges). Dans le MVP, le seul changement de mot de passe possible est donc la réinitialisation, qui invalide toutes les sessions.

Moyen technique utilisé pour invalider toutes les sessions d'un compte : **À définir**. Il dépend du mécanisme choisi en 3.1 : une session côté serveur se supprime en base, alors qu'un jeton autoporteur reste valable jusqu'à son expiration si rien n'est prévu pour le révoquer.

### 3.3 Connexion via Google

- La connexion par compte Google est disponible en plus de la connexion par e-mail et mot de passe (US-1.1, synthèse du jalon 2 Q1).
- L'identité renvoyée par Google est vérifiée par l'API auprès de Google, pas seulement par le front ([Architecture](../../ARCHITECTURE.md), section 2).
- Comportement quand l'adresse Google correspond à un compte déjà créé avec un mot de passe, et statut de confirmation d'un compte Google : **À définir** (point P6 de la synthèse du jalon 2, toujours ouvert).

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
- Durée de validité d'un lien de confirmation : **À définir**.
- Durée de validité d'un lien de réinitialisation : **À définir**.

### 4.3 Usage unique

- À l'utilisation, le serveur retrouve le jeton par son hachage, vérifie que `used_at` est vide et que `expires_at` n'est pas dépassé, puis renseigne `used_at`. Un jeton déjà utilisé ou expiré est refusé.
- Lien expiré ou déjà utilisé : message explicite et possibilité de demander un nouveau lien (US-1.5).
- Comportement des anciens jetons quand un nouveau lien est demandé (invalidés ou laissés jusqu'à leur expiration) : **À définir**.

### 4.4 Protection côté Mailjet

Conditions retenues par l'équipe (synthèse du jalon 2, Q2) :

- Suivi des clics et des ouvertures désactivé sur les e-mails transactionnels. Sinon les liens passent par un domaine de redirection du fournisseur, ce qui expose le jeton dans ses journaux.
- Jetons à usage unique et de courte durée, pour réduire l'impact du fait que le fournisseur voit les e-mails.

## 5. Limite de tentatives

La limitation est mise en place par un middleware Express de limitation de débit (`rateLimiter.ts` dans l'arborescence du document d'[architecture](../../ARCHITECTURE.md), sections 4.5 et 5).

| Action | Exigence et source | Nombre d'essais autorisés | Durée du blocage |
| --- | --- | --- | --- |
| Connexion | Limitation des tentatives de connexion exigée (US-1.2) | **À définir** | **À définir** |
| Réponse à une énigme | Limiteur de débit décidé, valeurs fixées plus tard (synthèse du jalon 2, Q16). La table `attempts` enregistre chaque tentative et sert à cette limitation | **À définir** | **À définir** |
| Saisie d'un code d'invitation | Proposition à valider (synthèse du jalon 2, section 3) : un code de 6 caractères se devine plus vite qu'un identifiant. Les chasses privées sont un Should après MVP (RM14) | **À définir** | **À définir** |
| Envoi d'e-mails (inscription, confirmation, mot de passe oublié) | Limitation des envois d'e-mails ([modèle de données](modele-de-donnees.md), section 6). Chaque inscription envoie un e-mail, même pour une adresse déjà utilisée, et l'offre gratuite Mailjet est limitée à 200 e-mails par jour et 6 000 par mois (synthèse du jalon 2, P4) | **À définir** | **À définir** |

Contraintes déjà connues pour fixer ces valeurs :

- Les erreurs de réponse ne doivent pas verrouiller le joueur (US-4.5). La limite sur les énigmes doit donc ralentir les essais en rafale, sans bloquer définitivement une participation.
- Critère de comptage (par adresse IP, par compte, par adresse e-mail, par participation) : **À définir** pour chaque ligne.
- Message affiché quand la limite est atteinte : **À définir**, en respectant TR-2 (pas d'information technique) et sans révéler l'existence d'un compte.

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

## 8. Clés secrètes

Les secrets concernés sont la clé d'API Mailjet, les identifiants OAuth Google, les identifiants de la base de données et les jetons utilisés par la CI.

### 8.1 Où ils sont rangés

| Contexte | Emplacement |
| --- | --- |
| Poste de développement | Fichier `.env` local, propre à chaque machine, lu par le backend au démarrage. Il n'est jamais versionné |
| Modèle partagé | `backend/.env.example`, versionné, qui liste les variables attendues sans aucune valeur secrète |
| CI GitHub Actions | Secrets du dépôt (**Settings** > **Secrets and variables** > **Actions**), par exemple `SONAR_TOKEN` et `CHANGELOG_PUSH_TOKEN`, gérés par le référent Qualité, CI/CD ([Pipelines CI](../ci/pipelines.md)) |
| Instance de démonstration | **À définir**, l'hébergement de la démonstration n'est pas encore choisi (synthèse du jalon 2, P8) |

Règles propres à Mailjet (synthèse du jalon 2, Q2, et [Architecture](../../ARCHITECTURE.md), section 6) :

- Clé d'API dans une variable d'environnement ou un gestionnaire de secrets, jamais dans le code ni côté front.
- Permissions minimales (envoi uniquement), rotation de la clé prévue.
- Authentification à deux facteurs sur le compte Mailjet, restriction par adresse IP si possible.
- En développement et en CI, un serveur SMTP de test local peut être ajouté au `docker compose`, pour ne jamais envoyer de vrai e-mail ni utiliser la clé Mailjet hors démonstration ([Architecture](../../ARCHITECTURE.md), section 4.7).

Noms des variables d'environnement pour Mailjet, Google et la base de données : **À définir**. Ils seront ajoutés à `backend/.env.example` avec l'arrivée des fonctionnalités correspondantes.

### 8.2 Comment on évite qu'ils finissent sur GitHub

- **`.gitignore`.** Les fichiers `.env` et `.env.*` sont ignorés par git. Seul `.env.example` est autorisé.
- **Aucun secret dans le code ni dans le front.** Le front ne reçoit aucune clé de service.
- **Outils d'IA.** La lecture de `.env`, `.env.*` et `secrets/` est bloquée dans la configuration des outils, et aucun secret n'est collé dans un prompt ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 3).
- **Revue du dépôt.** L'absence de secret dans le dépôt fait partie des critères de réussite « Sécurité », prouvés par une revue du dépôt (section 6 du cahier des charges).
- **Scan de secrets en CI.** Prévu par la [politique d'usage de l'IA](../cadrage/politique-IA.md) (section 3), mais **pas encore en place** : aucun workflow de `.github/workflows/` n'effectue ce scan aujourd'hui. Outil et workflow : **À définir**.
- **En cas de fuite.** Un secret partagé avec une IA ou poussé dans le dépôt est révoqué et régénéré immédiatement, et l'incident est noté dans le journal des décisions ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 6). Supprimer le fichier dans un nouveau commit ne suffit pas, car le secret reste dans l'historique git.

## 9. Journaux (logs)

### 9.1 Ce qui est journalisé

Liste fixée par TR-1 : inscription, connexion réussie ou échouée, publication de chasse, inscription à une chasse, validation d'étape (succès ou échec), refus d'autorisation, signalement, bannissement.

Chaque entrée contient : horodatage, acteur, action, ressource, résultat.

### 9.2 Ce qu'on n'écrit jamais

- Aucun mot de passe, ni en clair ni haché (TR-1).
- Aucune réponse attendue d'une étape (TR-1).
- Aucune saisie brute du joueur : elle n'est déjà pas stockée dans les tentatives ([modèle de données](modele-de-donnees.md), section 1).
- Aucune information technique renvoyée à l'utilisateur dans un message d'erreur (TR-2) : le détail technique d'une erreur reste côté serveur.

Exclusion explicite des jetons de lien (confirmation, réinitialisation), des clés d'API et des données de session des journaux : **À définir**. Le cahier des charges ne les cite pas dans TR-1.

### 9.3 Journal et suppression de compte

- Suppression volontaire : les entrées existantes sont conservées, l'acteur est anonymisé (TR-3).
- Bannissement : le cahier des charges (RM12, TR-3) prévoit la suppression des entrées concernant le compte banni, alors que la synthèse du jalon 2 (Q6) et le [modèle de données](modele-de-donnees.md) conservent ces entrées avec l'identifiant non personnel du compte. Règle à retenir : **À définir** par l'équipe, puis à reporter dans le cahier des charges.

### 9.4 Contrôle

Toute PR qui touche la journalisation fait l'objet d'une revue ciblée qui vérifie l'absence de mot de passe et de réponse attendue ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 4).

## 10. Vérification

La sécurité doit être prouvée, pas seulement décrite (section 6 du cahier des charges).

| Zone | Comment c'est vérifié | Source |
| --- | --- | --- |
| Authentification et sessions | Hachage des mots de passe, expiration de session et limitation des tentatives vérifiés par un test | Politique d'usage de l'IA, section 4 |
| Contrôle des droits | Au moins un test d'autorisation par ligne de la matrice (401, 403). Chaque route a ses tests avant fusion | Cahier des charges 2.1, politique d'usage de l'IA section 4 |
| Réponse attendue | Test qui parcourt toutes les réponses de l'API | Synthèse du jalon 2, Q23 |
| Journalisation | Revue ciblée | Politique d'usage de l'IA, section 4 |
| Couverture | Au moins 70 % sur l'authentification, le contrôle des droits, la validation d'une étape et l'attribution du résultat, tests verts en CI | Cahier des charges, section 6 |
| Secrets | Revue du dépôt | Cahier des charges, section 6 |

Une PR qui touche l'une de ces zones est marquée « sécurité », est relue par le référent Données et sécurité et ne peut pas être fusionnée sur la seule revue automatique ([politique d'usage de l'IA](../cadrage/politique-IA.md), section 4). La Definition of Done impose aussi que les saisies soient validées et que les contrôles d'accès côté serveur soient testés (section 7.6 du cahier des charges).

## 11. Points à définir

Ces valeurs et choix ne figurent dans aucun document validé. Ils sont à trancher par l'équipe avant la construction, puis à reporter dans ce document et dans le journal des décisions.

| Réf. | Point | Section |
| --- | --- | --- |
| S1 | Algorithme et paramètres de hachage des mots de passe | [2.1](#21-stockage) |
| S2 | Liste des caractères spéciaux acceptés et longueur maximale du mot de passe | [2.2](#22-règles-à-respecter) |
| S3 | Mécanisme de connexion : session côté serveur ou jeton | [3.1](#31-durée-de-validité) |
| S4 | Durée de validité d'une session | [3.1](#31-durée-de-validité) |
| S5 | Moyen technique d'invalider toutes les sessions d'un compte | [3.2](#32-déconnexion-de-toutes-les-sessions) |
| S6 | Compte Google dont l'adresse existe déjà (point P6 de la synthèse du jalon 2) | [3.3](#33-connexion-via-google) |
| S7 | Durée de validité des liens de confirmation et de réinitialisation | [4.2](#42-durée-de-validité) |
| S8 | Sort des anciens jetons quand un nouveau lien est demandé | [4.3](#43-usage-unique) |
| S9 | Nombre d'essais, durée du blocage et critère de comptage pour la connexion, les énigmes, les codes d'invitation et les envois d'e-mails | [5](#5-limite-de-tentatives) |
| S10 | Emplacement des secrets sur l'instance de démonstration (dépend du point P8) | [8.1](#81-où-ils-sont-rangés) |
| S11 | Noms des variables d'environnement pour Mailjet, Google et la base de données | [8.1](#81-où-ils-sont-rangés) |
| S12 | Outil et workflow de scan de secrets en CI | [8.2](#82-comment-on-évite-quils-finissent-sur-github) |
| S13 | Exclusion des jetons, clés et données de session des journaux | [9.2](#92-ce-quon-nécrit-jamais) |
| S14 | Conservation ou suppression des entrées de journal d'un compte banni | [9.3](#93-journal-et-suppression-de-compte) |
| S15 | Étape QCM : la bonne réponse est révélée après la réponse du joueur ou à la fin du temps ([règles de l'étape QCM](regles-etapes/qcm.md)). À confirmer : le serveur ne l'envoie que dans sa réponse à la saisie ou à l'expiration du temps, jamais avant, pour rester conforme à RM6 | [7](#7-réponse-attendue-dune-étape) |
