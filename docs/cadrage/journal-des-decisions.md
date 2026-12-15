# Journal des décisions - Lootopia

Ce journal garde la trace de chaque choix important du projet : ce qui a été décidé, pourquoi, et ce qu'on a écarté. Il permet à une autre équipe de reprendre le projet.

Seules les décisions de cadrage (périmètre, parcours, règles métier) y figurent pour l'instant. Les décisions techniques (stack, architecture, sécurité technique, tests) seront consignées à partir du jalon 2.

**Table des matières**

- [Mode d'emploi](#mode-demploi)
- [Modèle d'entrée](#modèle-dentrée)
- [Pilotage et produit](#pilotage-et-produit)
  - [D-001 : Périmètre du MVP](#d-001--périmètre-du-mvp--moscow-et-renoncements)
  - [D-002 : Rôle par chasse](#d-002--rôle-par-chasse-plutôt-que-rôle-global)
  - [D-003 : Un Organisateur ne peut pas rejoindre sa propre chasse](#d-003--un-organisateur-ne-peut-pas-rejoindre-sa-propre-chasse)
  - [D-004 : Suppression de compte en cascade](#d-004--suppression-de-compte-en-cascade-classée-must-06102026)
  - [D-005 : Mode essai pour l'Organisateur avant publication](#d-005--mode-essai-pour-lorganisateur-avant-publication)
  - [D-006 : Confirmation d'e-mail et mot de passe oublié dans le MVP](#d-006--confirmation-de-mail-et-mot-de-passe-oublié-dans-le-mvp)
  - [D-007 : Modération, rôle Admin et bannissement](#d-007--modération-rôle-admin-et-bannissement)
  - [D-009 : Chasses privées accessibles par lien ou code](#d-009--chasses-privées-accessibles-par-lien-ou-code)
  - [D-010 : Date de fermeture optionnelle d'une chasse](#d-010--date-de-fermeture-optionnelle-dune-chasse)
  - [D-011 : Langue de l'interface, français seul pour le MVP](#d-011--langue-de-linterface-français-seul-pour-le-mvp)
  - [D-012 : Chasse par équipe confirmée hors périmètre](#d-012--chasse-par-équipe-confirmée-hors-périmètre)
- [UX et Front](#ux-et-front)
- [Back et API](#back-et-api)
  - [D-019 : Durée maximale d'une chasse en fermeture](#d-019--durée-maximale-dune-chasse-en-fermeture)
  - [D-020 : Fréquence de mise à jour du temps de jeu](#d-020--fréquence-de-mise-à-jour-du-temps-de-jeu)
  - [D-021 : Brevo comme solution de remplacement de Mailjet](#d-021--brevo-comme-solution-de-remplacement-de-mailjet)
  - [D-022 : Fréquence de la tâche de fermeture](#d-022--fréquence-de-la-tâche-de-fermeture)
- [Données et sécurité](#données-et-sécurité)
  - [D-008 : Distinction suppression volontaire et bannissement](#d-008--distinction-suppression-volontaire-et-bannissement)
  - [D-013 : Retrait du journal des actions sensibles](#d-013--retrait-du-journal-des-actions-sensibles)
  - [D-014 : Fermeture d'une chasse par date, alignée sur RM11](#d-014--fermeture-dune-chasse-par-date-alignée-sur-rm11)
  - [D-015 : Connexion Google avec une adresse qui a déjà un compte](#d-015--connexion-google-avec-une-adresse-qui-a-déjà-un-compte)
  - [D-016 : Pseudo non unique](#d-016--pseudo-non-unique)
  - [D-017 : E-mail envoyé quand l'adresse d'inscription a déjà un compte](#d-017--e-mail-envoyé-quand-ladresse-dinscription-a-déjà-un-compte)
  - [D-018 : Adresse e-mail non conservée au bannissement](#d-018--adresse-e-mail-non-conservée-au-bannissement)
  - [D-023 : Connexion bloquée tant que l'e-mail n'est pas confirmé](#d-023--connexion-bloquée-tant-que-le-mail-nest-pas-confirmé)
  - [D-024 : Signalement d'un joueur et pages d'information et légales](#d-024--signalement-dun-joueur-et-pages-dinformation-et-légales)
- [Qualité, CI/CD et documentation](#qualité-cicd-et-documentation)

## Mode d'emploi

- **Quand ajouter une entrée** : dès qu'un choix touche le périmètre, l'architecture, la sécurité, la stack ou une règle métier, ou qu'on écarte une option sérieuse.
- **Où la ranger** : sous le domaine concerné (pilotage et produit, UX et Front, Back et API, données et sécurité, qualité et CI/CD). Chaque domaine rappelle son référent et son suppléant.
- **Une décision, une entrée** : on ne réécrit pas une ancienne entrée. Si on change d'avis, on ajoute une nouvelle entrée et on indique dans l'ancienne qu'elle est remplacée, avec le numéro de la nouvelle.
- **Qui décide** : les décisions qui touchent le périmètre se prennent en équipe ; le référent du domaine approuve les décisions techniques de son domaine.

## Modèle d'entrée

Chaque entrée suit le même plan : **Contexte** (le problème), **Options** considérées avec leurs avantages et inconvénients, **Décision** (la décision prise), **Raison** (pourquoi cette décision), **Conséquences** (ce que cela change, ce que cela coûte), **Revoir si** (la condition qui rouvrirait le sujet).

## Pilotage et produit

**Référent** : Elias · **Suppléant** : Mathéo. Périmètre, parcours utilisateur et règles produit.

### D-001 · Périmètre du MVP : MoSCoW et renoncements

- **Contexte** : la vision du client (cartes, géolocalisation, réalité augmentée, partenaires, marketplace) dépasse ce que cinq personnes peuvent livrer sur l'année.
- **Options** :
  - 1 : Viser trop large et livrer peu de choses abouties
  - 2 : Viser la boucle créer, jouer, suivre, avec peu de fonctions mais testées et sécurisées puis en ajouter d'autres en fonction du temps restant
- **Décision** : Option 2.
- **Raison** : Il est plus simple d'avoir un périmètre restreint mais s'assurer du bon fonctionnement, des performances et de la sécurité plutôt qu'un large périmètre avec un fonctionnement partiel.
- **Conséquences** : Prototype sobre, sans dépendance à un service externe payant, et démonstration reproductible mais moins intéressant fonctionnellement et visuellement.
- **Revoir si** : un cas d'usage clair apparaît,  la validation sur le terrain devient prioritaire ou si tous les Must sont terminés.

### D-002 · Rôle par chasse plutôt que rôle global

- **Contexte** : la note de cadrage v1.0 prévoyait un rôle choisi à l'inscription. Cela oblige à deux comptes pour qui veut jouer et organiser, et empêche quiconque de s'inscrire sans jouer ni organiser. Le sujet du client ne parle que de « un utilisateur crée son compte et se connecte ».
- **Options** :
  - 1 : Rôle par compte, choisi à l'inscription
  - 2 : Rôle par chasse, le créateur en est l'Organisateur et celui qui la rejoint en est Joueur
  - 3 : Compte unique avec un mode Organisateur à activer.
- **Décision** : Option 2
- **Raison** : L'option 2 permet à tout le monde de créer et de rejoindre des chasses.
- **Conséquences** : pas de rôle global, les droits se déduisent de qui a créé la chasse et de qui la joue.  Tout utilisateur peut publier sans modération.
- **Revoir si** : un besoin de modération ou de rôle Partenaire apparaît, ou si un contrôle par rôle global s'avère nécessaire.

### D-003 · Un Organisateur ne peut pas rejoindre sa propre chasse

- **Contexte** : avec le rôle par chasse, un Organisateur pourrait aussi jouer sa chasse et la terminer.
- **Options** :
  - 1 : L'interdire
  - 2 : L'autoriser sans distinction
  - 3 : L'autoriser en mode essai, sans résultat enregistré.
- **Décision** : Option 1 pour le MVP, par simplicité et pour garder des résultats fiables. À valider en équipe.
- **Conséquences** : la tentative est refusée (scénario de démonstration, étape 8). L'Organisateur ne peut pas tester sa chasse avant publication, ce qui reste une question ouverte.
- **Revoir si** : les organisateurs ont besoin de tester leur chasse (option 3).

### D-004 · Suppression de compte en cascade, classée Must (06/10/2026)

- **Contexte** : la note de cadrage ne prévoit pas de suppression de compte (seule la « gestion du profil » y figure, en Should). Or un compte est lié à des chasses créées et à des participations, et le droit à l'effacement (RGPD) est attendu.
- **Options** :
  - 1 : Pas de suppression dans le MVP, documentée comme limite
  - 2 : Suppression du compte seul, en conservant ou en anonymisant ses chasses et participations
  - 3 : Suppression en cascade : les chasses créées et les participations sont supprimées avec le compte.
- **Décision** : Option 3, classée Must. Choisie lors de la rédaction du cahier des charges ; à confirmer en équipe.
- **Conséquences** : une user story (US-1.4) et une règle métier (RM11) de plus, et une étape de plus dans la démonstration. Effet à connaître : les joueurs d'une chasse perdent leur progression et leur badge si son Organisateur supprime son compte. Ajouter un Must augmente la charge du jalon 3 (risque R1) : c'est un changement de périmètre par rapport à la note v1.0, à reporter dans la v1.1.
- **Revoir si** : la perte des résultats des joueurs est jugée inacceptable (option 2, avec anonymisation), ou si le périmètre devient trop lourd (retour en Should).
- **Remplacée par** : D-008, qui distingue suppression volontaire et bannissement et assouplit la conséquence pour les joueurs engagés.

### D-005 · Mode essai pour l'Organisateur avant publication

- **Contexte** : D-003 laissait ouverte la question de savoir si l'Organisateur, ne pouvant rejoindre sa propre chasse, pouvait au moins la tester avant de la publier.
- **Options** :
  - 1 : Aucun moyen de tester avant publication
  - 2 : Mode essai sans participation ni résultat enregistré
  - 3 : Autoriser à rejoindre sa propre chasse comme un Joueur normal.
- **Décision** : Option 2.
- **Raison** : permet à l'Organisateur de vérifier sa chasse sans fausser les statistiques de participation (RM2 reste inchangée : il ne peut toujours pas devenir Joueur de sa propre chasse).
- **Conséquences** : ajout de RM13 et de la user story US-3.5.
- **Revoir si** : le besoin d'un retour plus riche (ex : partagé avec un tiers pour relecture) apparaît.

### D-006 · Confirmation d'e-mail et mot de passe oublié dans le MVP

- **Contexte** : la version 0.2 renvoyait ce point hors MVP, à confirmer.
- **Options** :
  - 1 : Hors MVP
  - 2 : Dans le MVP.
- **Décision** : Option 2.
- **Raison** : fonctions de sécurité et de récupération de compte jugées nécessaires dès le MVP.
- **Conséquences** : ajout des user stories US-1.5 et US-1.6, passage de ces fonctions en Must (M1).
- **Revoir si** : la charge du jalon 3 devient trop importante (retour en Should, risque R1).
- **Précisée par** : D-023, qui rend la confirmation obligatoire avant la première connexion.

### D-007 · Modération, rôle Admin et bannissement

- **Contexte** : la version 0.2 ne prévoyait ni signalement ni administrateur, limite assumée en D-002. Le besoin d'un minimum de modération a été confirmé.
- **Options** :
  - 1 : Aucune modération
  - 2 : Signalement journalisé, traité manuellement hors application, sans interface ni rôle dédiés
  - 3 : Signalement avec interface d'administration et rôle Admin créé en plus du rôle par chasse.
- **Décision** : Option 3.
- **Raison** : le traitement des signalements nécessite de distinguer qui peut les consulter et bannir un compte ; un simple traitement manuel hors application ne suffit pas à sécuriser cette action.
- **Conséquences** : introduction d'un type de compte (Utilisateur standard ou Admin) en plus du rôle par chasse (Organisateur ou Joueur). Nouveau module M7 (US-7.1 à US-7.3) ; nouvelles règles RM12 (bannissement). La limite assumée de D-002 sur l'absence de modération est levée pour le signalement et le bannissement, mais pas pour une administration complète (tableau de bord global), qui reste hors périmètre. Charge supplémentaire pour le jalon 3 (risque R1).
- **Revoir si** : le besoin d'une administration plus large (gestion fine des comptes, modération préalable à la publication) apparaît.

### D-009 · Chasses privées accessibles par lien ou code

- **Contexte** : la version 0.2 posait la question d'une chasse non listée publiquement, accessible seulement par lien ou code d'invitation.
- **Options** :
  - 1 : Toutes les chasses publiées sont publiques
  - 2 : L'Organisateur choisit de publier en privé, accès par lien ou code.
- **Décision** : Option 2, classée Should (après MVP).
- **Raison** : fonction utile mais non nécessaire au scénario de référence (section 3.1), qui ne mentionne que des chasses publiques.
- **Conséquences** : ajout de RM14 et de la user story US-3.6 ; US-2.1 et US-4.1 précisent l'exclusion des chasses privées de la liste publique et l'accès par lien ou code.
- **Revoir si** : le client en fait une priorité du scénario de démonstration.

### D-010 · Date de fermeture optionnelle d'une chasse

- **Contexte** : la version 0.2 posait la question d'une date de fermeture choisie par l'Organisateur.
- **Options** :
  - 1 : Aucune date de fermeture
  - 2 : Date de fermeture optionnelle, fermée aux nouveaux joueurs mais les participations en cours peuvent être terminées
  - 3 : Date de fermeture optionnelle, totalement fermée dès son passage, y compris pour les participations en cours.
- **Décision** : Option 2, classée Should (après MVP).
- **Raison** : Cohérence avec la règle retenue pour la suppression volontaire de compte (D-008) pour ne jamais couper une progression en cours.
- **Conséquences** : ajout de RM15 et de la user story US-3.7. US-2.1 et US-4.1 précisent l'exclusion des chasses fermées de la liste et des nouvelles participations.
- **Revoir si** : le besoin d'une fermeture stricte (option 3) apparaît.
- **Précisée par** : D-014, qui aligne le mécanisme de fermeture par date sur celui de RM11 (statuts `closing`/`closed`) plutôt qu'un simple filtre de lecture.

### D-011 · Langue de l'interface, français seul pour le MVP

- **Contexte** : la version 0.2 posait la question de la langue de l'interface.
- **Options** :
  - 1 : Français seul
  - 2 : Interface multilingue dès le MVP.
- **Décision** : Option 1.
- **Raison** : simplicité, aucun besoin identifié d'internationalisation pour la démonstration.
- **Conséquences** : le multilinguisme est ajouté aux renoncements (section 1.3).
- **Revoir si** : un besoin international est identifié.

### D-012 · Chasse par équipe confirmée hors périmètre

- **Contexte** : la version 0.2 posait la question de chasses par équipe.
- **Options** :
  - 1 : Chasses par équipe dans le MVP
  - 2 : Hors MVP.
- **Décision** : Option 2.
- **Raison** : complexité de la progression partagée entre plusieurs joueurs, non nécessaire au scénario de référence.
- **Conséquences** : ajout aux renoncements (section 1.3), réexamen possible après le MVP.
- **Revoir si** : un besoin confirmé apparaît après le MVP.

## UX et Front

**Référent** : Alexis C. · **Suppléant** : Arthur. Parcours, écrans, accessibilité.

Aucune décision enregistrée pour l'instant.

## Back et API

**Référent** : Alexis B. · **Suppléant** : Alexis C. Règles métier et API.

### D-019 · Durée maximale d'une chasse en fermeture

- **Contexte** : question 4 de l'issue #55. Une chasse passe en fermeture (`closing`) quand son organisateur supprime son compte (RM11) ou que sa date de fermeture est dépassée (RM15, D-014). Elle ne se ferme qu'à la fin de la dernière participation en cours. Si un joueur ne revient jamais, elle reste en fermeture pour toujours. Le modèle de données enregistre déjà la date d'entrée en fermeture (`closing_at`) et a un index pour retrouver ces chasses (`hunts_closing_idx`).
- **Options** :
  - 1 : Aucune limite (règle actuelle). Simple, mais des chasses restent ouvertes sans fin, avec des participations qui ne se terminent jamais.
  - 2 : Fermeture forcée 7 jours après l'entrée en fermeture. Ferme vite, mais peut couper un joueur occasionnel.
  - 3 : Fermeture forcée 30 jours après l'entrée en fermeture. Laisse largement le temps de finir une chasse, qui se joue en quelques étapes.
- **Décision** : Option 3 : 30 jours après `closing_at`, la tâche planifiée passe la chasse à `closed`, quelle que soit la raison de sa fermeture. Les participations encore en cours restent enregistrées avec le statut « en cours » mais ne peuvent plus avancer. L'e-mail de prévenance (RM11) indique la date limite. Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe.
- **Raison** : 30 jours laissent le temps de finir à un joueur qui ne joue pas tous les jours, tout en garantissant qu'aucune chasse ne reste en fermeture indéfiniment. La règle utilise des colonnes et un index qui existent déjà.
- **Conséquences** : la tâche planifiée (D-022) traite aussi ces chasses. Le service de validation d'une étape refuse une réponse sur une chasse `closed`. RM11 et RM15 sont précisées dans le cahier des charges v1.5, la section 5 du modèle de données décrit la fermeture forcée.
- **Revoir si** : des joueurs signalent avoir perdu une chasse en cours.

### D-020 · Fréquence de mise à jour du temps de jeu

- **Contexte** : question 6 de l'issue #55 (US-4.6, RM7). Le temps total est le temps passé à jouer. Le front envoie un signal régulier, et le serveur ajoute à `active_seconds` le temps écoulé depuis `last_activity_at`, sans dépasser un seuil d'inactivité. Il faut fixer l'intervalle entre deux signaux et ce seuil. Les navigateurs ralentissent les minuteurs des onglets cachés : Chrome ne les vérifie qu'une fois par seconde, puis une fois par minute après 5 minutes en arrière-plan.
- **Options** :
  - 1 : Un signal toutes les 15 s, seuil de 30 s. Précis, mais 4 requêtes par minute et par joueur.
  - 2 : Un signal toutes les 30 s, seuil de 60 s. 2 requêtes par minute, un signal perdu ou en retard est toléré.
  - 3 : Un signal toutes les 60 s, seuil de 120 s. Moins de requêtes, mais jusqu'à 2 minutes comptées en trop après un arrêt.
- **Décision** : Option 2 : un signal toutes les 30 secondes pendant que l'écran de jeu est visible, et un seuil d'inactivité de 60 secondes. Le front n'envoie aucun signal quand la page est cachée et en envoie un dès qu'elle redevient visible. Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe.
- **Raison** : l'erreur reste inférieure à une minute par interruption, la charge reste faible, et le seuil de deux intervalles absorbe un signal perdu sur un réseau mobile. Ne pas envoyer de signal quand la page est cachée évite de dépendre du ralentissement des minuteurs, et respecte US-4.6 (« le temps où je ne suis pas connecté à la chasse n'est pas compté »).
- **Conséquences** : la route `POST /api/participations/{id}/heartbeat` applique ces valeurs. Le limiteur de débit refuse des signaux beaucoup plus fréquents. US-4.6 est précisée dans le cahier des charges v1.5.
- **Revoir si** : le temps mesuré pendant les essais avec un tiers paraît faux.
- **Source** : [Chrome, ralentissement des minuteurs dans Chrome 88](https://developer.chrome.com/blog/timer-throttling-in-chrome-88), consultée le 14/12/2026.

### D-021 · Brevo comme solution de remplacement de Mailjet

- **Contexte** : question 7 de l'issue #55. La section 5.3 du cahier demande de nommer une autre offre gratuite d'envoi d'e-mails avant la fin du jalon 2.
- **Options** (offres vérifiées le 14/12/2026) :
  - 1 : Brevo : 300 e-mails par jour sans limite de durée, données hébergées dans l'Union européenne, mention « Sent with Brevo » ajoutée aux e-mails.
  - 2 : Resend : 3 000 e-mails par mois et 100 par jour, région d'envoi en Irlande disponible mais non confirmée pour l'offre gratuite.
  - 3 : SendGrid : offre gratuite retirée en 2025.
- **Décision** : Option 1. Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe.
- **Raison** : quota quotidien supérieur à celui de Mailjet (200 par jour) et données dans l'UE, ce qui ne change rien à la section 5.4 du cahier.
- **Conséquences** : comparaison détaillée et sources dans la section 7.1 d'`ARCHITECTURE.md`. Le service d'envoi lit le fournisseur et la clé dans les variables d'environnement pour qu'un changement reste une affaire de configuration. Section 5.3 du cahier mise à jour en v1.5.
- **Revoir si** : l'offre gratuite de Brevo change (à revérifier avant la démonstration).

### D-022 · Fréquence de la tâche de fermeture

- **Contexte** : question 8 de l'issue #55. Une tâche planifiée ferme les chasses dont la date de fermeture est dépassée (RM15, D-014) et, depuis D-019, celles qui sont en fermeture depuis plus de 30 jours. La date de fermeture est saisie à la minute près, en heure de Paris (RM15). La recherche utilise des index partiels déjà prévus (`hunts_closes_at_idx`, `hunts_closing_idx`).
- **Options** :
  - 1 : Toutes les minutes. La chasse change de statut au plus une minute après sa date. Requêtes très légères grâce aux index partiels.
  - 2 : Toutes les 5 minutes. Même logique, jusqu'à 5 minutes de retard.
  - 3 : Une fois par heure ou par jour. Retard visible : la chasse resterait affichée comme ouverte après sa date.
- **Décision** : Option 1 : toutes les minutes, avec `node-cron` (section 10.5 d'`ARCHITECTURE.md`). En complément, les services qui listent les chasses et qui créent une participation vérifient eux-mêmes `closes_at`, pour qu'aucun joueur ne puisse rejoindre une chasse après sa date pendant la minute qui précède le passage de la tâche (US-4.1). Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe.
- **Raison** : la date est saisie à la minute près, une fréquence d'une minute suit donc cette précision. Le coût est négligeable grâce aux index partiels. La vérification directe dans les services rend la règle exacte sans dépendre de la tâche.
- **Conséquences** : RM15 est précisée dans le cahier des charges v1.5, et la section 5 du modèle de données indique la fréquence.
- **Revoir si** : le serveur passe à plusieurs instances (voir le « Revoir si » de la section 10.5 d'`ARCHITECTURE.md`).

## Données et sécurité

**Référent** : Arthur · **Suppléant** : Alexis B. Droits d'accès et données personnelles (RGPD).

### D-008 · Distinction suppression volontaire et bannissement

- **Contexte** : D-004 traitait toute suppression de compte de la même façon (cascade complète, y compris les participations en cours des autres joueurs). Deux cas distincts sont apparus : la suppression volontaire par l'Organisateur lui-même, et le bannissement d'un compte par un Admin (voir D-007). La version 0.2 posait aussi la question de l'anonymisation du journal des actions sensibles après suppression.
- **Options pour la cascade** :
  - 1 : Traiter les deux cas de la même façon (D-004)
  - 2 : Distinguer suppression volontaire (participations en cours préservées, données personnelles supprimées, identifiant non personnel conservé sur les chasses encore jouées) et bannissement (suppression totale et immédiate, y compris des participations en cours).
- **Options pour le journal** :
  - 1 : Conserver toutes les entrées telles quelles
  - 2 : Anonymiser l'acteur dans les entrées existantes
  - 3 : Supprimer les entrées du compte concerné.
- **Décision** : cascade, option 2 - journal, option 2 (anonymisation) pour une suppression volontaire et option 3 (suppression) pour un bannissement.
- **Raison** : une suppression volontaire ne doit pas priver les autres joueurs d'une progression en cours. Un bannissement, motivé par une faute, justifie une suppression totale. Pour le journal, l'anonymisation garde une trace de l'activité (fréquence, résultats) sans donnée personnelle, sauf en cas de bannissement où rien n'est conservé.
- **Conséquences** : RM11 est réécrite, RM12 est ajoutée pour le bannissement, TR-3 est ajoutée pour le traitement du journal. US-1.4 et le scénario de démonstration (étape 9) sont mis à jour. Un e-mail est envoyé aux joueurs dont la participation en cours est supprimée par un bannissement (voir D-007).
- **Revoir si** : la conservation d'un identifiant non personnel sur les chasses d'un compte supprimé pose un problème technique ou RGPD imprévu.
- **Précisée par** : D-013, qui retire le journal des actions sensibles (et donc TR-3 et le traitement du journal décrit ici).

### D-013 · Retrait du journal des actions sensibles

- **Contexte** : D-007 et TR-1 (v1.2) introduisaient un journal dédié pour tracer inscription, connexion, publication, inscription à une chasse, validation d'étape, refus d'autorisation, signalement et bannissement. Le journal ajoutait une table, des énumérations dédiées et une logique applicative (service d'écriture, anonymisation de l'acteur à la suppression ou au bannissement, TR-3) pour un bénéfice limité dans le cadre d'un MVP sans administration complète.
- **Options** :
  - 1 : Garder le journal tel que décrit en v1.2
  - 2 : Retirer le journal et s'appuyer sur du logging applicatif classique (fichiers ou sortie standard, via le framework retenu), sans table dédiée ni exigence métier.
- **Décision** : Option 2.
- **Raison** : le journal n'apporte pas une plus-value suffisante pour la démonstration du MVP par rapport à la complexité qu'il ajoute (table, énumérations, service dédié, anonymisation de l'acteur). Un logging applicatif classique suffit à couvrir le besoin de traçabilité en cas d'erreur.
- **Conséquences** : suppression de la table `audit_logs` et des énumérations `audit_action`, `audit_resource_type`, `audit_result` du modèle de données et de `schema.sql`. Suppression de TR-1 et TR-3 du cahier des charges. TR-2 renumérotée TR-1. Retrait des mentions de journalisation dans US-3.3, US-7.1, US-7.3, RM12, la section 5.1 est remplacée par une mention de logging classique, la section 5.4 et la Definition of Done (7.6). Le périmètre MoSCoW (1.2) perd la ligne « Journalisation des actions sensibles ». Les entrées de signalement (`reports`) et les champs d'anonymisation des comptes (`users.status`) suffisent à tracer qui a signalé quoi et qui a été banni, sans table de journal dédiée.
- **Revoir si** : un besoin d'audit métier avec preuve d'une action précise apparaît après le MVP.

### D-014 · Fermeture d'une chasse par date, alignée sur RM11

- **Contexte** : RM15 précisait seulement qu'une chasse dont la date de fermeture optionnelle (`closes_at`) est dépassée n'est plus proposée aux nouveaux joueurs. Dans le modèle le statut de la chasse restait `published` indéfiniment, y compris une fois toutes les participations en cours terminées. Or le statut `closing`/`closed` existe déjà pour un autre cas (suppression volontaire de l'organisateur, RM11), et une chasse fermée par sa date devrait, pour la même raison, cesser d'être listée et visible publiquement comme une chasse `published` ordinaire.
- **Options** :
  - 1 : Garder `closes_at` comme un simple filtre sans jamais changer le statut de la chasse
  - 2 : Faire passer la chasse en `closing` puis `closed` au passage de `closes_at`, par le même mécanisme que RM11 (une tâche planifiée plutôt qu'un service synchrone, puisqu'il n'y a pas d'action utilisateur pour déclencher la vérification).
- **Décision** : Option 2.
- **Raison** : la chasse doit sortir de la liste publique et refuser les nouveaux joueurs de façon cohérente avec le reste et distinguer explicitement, via `hunt_end_reason`, une fermeture par date (`closing_date_reached`) d'une fermeture par suppression de l'organisateur (`owner_deleted`) ou d'un bannissement (qui ne passe jamais par `closed`, la chasse étant supprimée).
- **Conséquences** : ajout de la valeur `closing_date_reached` à l'énumération `hunt_end_reason` et d'un index `hunts_closes_at_idx` dans `schema.sql`. RM15 et US-3.7 précisent que la chasse entre en fermeture comme pour RM11. Contrairement à RM11, aucun e-mail n'est envoyé aux joueurs en cours, la date étant fixée par l'organisateur et connue à l'avance.
- **Revoir si** : la fréquence de la tâche planifiée pose un problème.
- **Précisée par** : D-019, qui limite la durée d'une fermeture à 30 jours, et D-022, qui fixe la fréquence de la tâche planifiée.

### D-015 · Connexion Google avec une adresse qui a déjà un compte

- **Contexte** : question 1 de l'issue #55. Une personne crée un compte avec son e-mail et un mot de passe, puis clique plus tard sur « Se connecter avec Google » avec la même adresse. Il faut aussi dire si un compte créé avec Google doit confirmer son e-mail (US-1.1, US-1.5). Le modèle de données permet déjà qu'un compte ait à la fois un mot de passe et un identifiant Google (`users_active_identity`).
- **Options** :
  - 1 : Refuser la connexion Google tant qu'un compte avec mot de passe existe. Simple, mais l'utilisateur reste bloqué sans comprendre et doit se souvenir de son mot de passe.
  - 2 : Lier automatiquement le compte Google au compte existant dès que les adresses sont identiques. Le plus confortable, mais Google indique que `email_verified` peut être vrai alors que l'adresse a changé de propriétaire depuis : quelqu'un pourrait prendre le contrôle d'un compte existant.
  - 3 : Lier automatiquement seulement quand Google fait autorité sur l'adresse, c'est-à-dire, selon la documentation de Google, une adresse `@gmail.com`, ou `email_verified` vrai avec un domaine Google Workspace (`hd`). Sinon, refuser avec un message qui invite à se connecter avec son mot de passe.
  - 4 : Toujours demander le mot de passe du compte existant avant de lier. Le plus sûr, mais il faut un écran et une route de plus.
- **Décision** : Option 3. Un compte créé avec Google est considéré comme confirmé (`email_verified_at` renseigné) quand Google indique `email_verified` vrai. Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe et le référent Données et sécurité.
- **Raison** : c'est la recommandation de Google pour lier des comptes, elle évite la prise de contrôle de l'option 2 sans ajouter d'écran comme l'option 4. Confirmer un compte Google évite d'envoyer un e-mail de confirmation pour une adresse que Google a déjà vérifiée, ce qui économise aussi le quota Mailjet.
- **Conséquences** : la route `POST /api/auth/google` vérifie le jeton avec la bibliothèque officielle de Google, identifie le compte par `sub` (jamais par l'adresse) et applique cette règle. Aucune colonne n'est ajoutée au modèle de données. US-1.1 est précisée dans le cahier des charges v1.5.
- **Revoir si** : des utilisateurs avec une adresse non Gmail et hors Workspace sont trop souvent bloqués (passer à l'option 4).
- **Source** : [Google, vérifier le jeton d'identité côté serveur](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token), consultée le 14/12/2026.

### D-016 · Pseudo non unique

- **Contexte** : question 2 de l'issue #55 (US-1.1). Le pseudo est obligatoire et affiché aux autres (liste des chasses, suivi des participants). Il ne sert pas à se connecter : la connexion se fait par e-mail ou par Google.
- **Options** :
  - 1 : Pseudo unique. Chacun est identifiable sans ambiguïté, mais l'inscription doit répondre « pseudo déjà pris », une erreur que la fiche OWASP sur l'authentification cite comme exemple de message qui révèle l'existence d'un compte. C'est contraire à l'esprit de US-1.1, qui renvoie le même message que l'adresse existe ou non.
  - 2 : Pseudo non unique. Aucune erreur révélatrice, rien à vérifier, mais deux joueurs peuvent porter le même pseudo dans le suivi d'une chasse.
  - 3 : Pseudo non unique, affiché avec un suffixe (par exemple « Capitaine#4821 »). Supprime l'ambiguïté, mais ajoute un champ et une règle d'affichage.
- **Décision** : Option 2. Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe et le référent Données et sécurité.
- **Raison** : le pseudo n'est qu'un nom d'affichage. L'option 2 garde l'inscription neutre (US-1.1) et ne demande aucun changement du modèle de données, qui ne prévoit pas d'index unique sur `pseudo`. Les rares doublons ne gênent pas le scénario de démonstration.
- **Conséquences** : aucune contrainte d'unicité sur `users.pseudo`. L'Admin distingue les comptes par leur identifiant dans la liste des signalements.
- **Revoir si** : les doublons gênent le suivi Organisateur (passer à l'option 3).
- **Source** : [OWASP, Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), consultée le 14/12/2026.

### D-017 · E-mail envoyé quand l'adresse d'inscription a déjà un compte

- **Contexte** : question 3 de l'issue #55. US-1.1 impose le même message à l'écran (« un e-mail est envoyé ») que l'adresse soit déjà utilisée ou non. Il faut décider ce que reçoit alors le vrai propriétaire de l'adresse.
- **Options** :
  - 1 : Ne rien envoyer. Mais le message affiché devient faux, et l'utilisateur qui a oublié qu'il avait un compte attend un e-mail qui n'arrive jamais.
  - 2 : Envoyer un e-mail d'information sans lien sensible : « Quelqu'un a essayé de créer un compte Lootopia avec cette adresse. Si c'est vous, vous avez déjà un compte : connectez-vous, ou utilisez "Mot de passe oublié". Si ce n'est pas vous, vous pouvez ignorer ce message. » Avec un lien vers la page de connexion et un lien vers la page « Mot de passe oublié », sans jeton. Pour un compte créé avec Google, le texte invite à se connecter avec Google.
  - 3 : Envoyer directement un lien de réinitialisation du mot de passe. Pratique, mais crée un jeton à chaque tentative d'inscription, déclenchable par n'importe qui.
- **Décision** : Option 2. Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe et le référent Données et sécurité.
- **Raison** : le message affiché reste vrai, le propriétaire est prévenu d'une tentative, et aucun jeton n'est créé à la demande d'un tiers. La fiche OWASP sur l'authentification rappelle aussi qu'une différence de temps de réponse peut révéler un compte : l'envoi de l'e-mail se fait donc après la réponse à l'utilisateur, dans les deux cas.
- **Conséquences** : un modèle d'e-mail de plus dans le service d'envoi. Cet envoi compte dans le limiteur de débit des e-mails (section 5.1 du cahier) et dans le quota Mailjet.
- **Revoir si** : ces e-mails sont utilisés pour harceler une adresse (renforcer la limite par adresse).
- **Source** : [OWASP, Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), consultée le 14/12/2026.

### D-018 · Adresse e-mail non conservée au bannissement

- **Contexte** : question 5 de l'issue #55. Au bannissement (RM12), l'adresse est effacée avec les autres données personnelles : la personne bannie peut se réinscrire avec la même adresse. La section 8.3 du cahier demandait aussi de confirmer l'e-mail envoyé aux joueurs dont la participation est supprimée.
- **Options** :
  - 1 : Ne rien conserver (règle actuelle). Respecte la minimisation des données (section 5.4 du cahier), mais permet la réinscription.
  - 2 : Conserver une empreinte (hachage) de l'adresse dans une liste de blocage, pendant une durée fixée. Empêche la réinscription avec la même adresse, mais une empreinte d'adresse reste une donnée personnelle : il faut une nouvelle table, une durée de conservation justifiée (la CNIL demande une durée liée à la finalité) et une mention dans le registre des traitements. Une personne bannie peut de toute façon utiliser une autre adresse.
  - 3 : Conserver l'adresse en clair. Même effet que l'option 2, avec plus de risque.
- **Décision** : Option 1, et l'e-mail aux joueurs touchés par un bannissement est maintenu (RM12). Proposée le 14/12/2026 par le référent Back et API, à valider par l'équipe et le référent Données et sécurité.
- **Raison** : le blocage d'une adresse se contourne avec une autre adresse, alors que sa conservation ajoute une donnée personnelle et une règle de durée à documenter. Pour un MVP de démonstration, le bénéfice ne justifie pas ce coût. L'e-mail aux joueurs est leur seule information sur la disparition de leur progression.
- **Conséquences** : aucun changement du modèle de données ni de RM12. La réinscription reste une limite assumée.
- **Revoir si** : des réinscriptions de comptes bannis sont constatées après une mise en service réelle (étudier l'option 2 avec le registre des traitements).
- **Source** : [CNIL, les durées de conservation des données](https://cnil.fr/fr/les-durees-de-conservation-des-donnees), consultée le 14/12/2026.

### D-023 · Connexion bloquée tant que l'e-mail n'est pas confirmé

- **Contexte** : D-006 a intégré la confirmation d'e-mail au MVP, et US-1.5 (v1.4) prévoyait que le compte reste utilisable avant confirmation avec un simple rappel affiché. Ce mode oblige à gérer deux niveaux d'accès (compte confirmé ou non), à décider ce qu'un compte non confirmé peut faire, et ne garantit pas que l'adresse appartient bien à la personne inscrite avant qu'elle publie ou joue.
- **Options** :
  - 1 : Compte utilisable avant confirmation, avec un rappel affiché
  - 2 : Compte créé à l'inscription mais connexion bloquée tant que l'adresse n'est pas confirmée.
- **Décision** : Option 2.
- **Raison** : plus simple (un seul niveau d'accès, aucune règle de permission intermédiaire à définir ni à tester) et plus logique, puisque la confirmation sert à vérifier l'adresse avant tout usage de l'application.
- **Conséquences** : ajout de RM16. US-1.1, US-1.2 et US-1.5 sont mises à jour : le compte est créé à l'inscription (ligne `users` avec `email_verified_at` nul) mais aucune session n'est ouverte avant la confirmation, et le lien peut être renvoyé. Le scénario de référence et la démonstration (étape 2) incluent la confirmation de l'adresse. Aucun changement de schéma : `users.email_verified_at` existe déjà, le contrôle est fait par le service de connexion. Un compte jamais confirmé conserve son e-mail et son pseudo en base, ce qui bloque la réinscription avec la même adresse tant que le compte n'est pas nettoyé ou la confirmation refaite.
- **Revoir si** : la confirmation obligatoire dégrade trop l'inscription (abandon, e-mails non reçus, quota Mailjet de 200 e-mails par jour).

### D-024 · Signalement d'un joueur et pages d'information et légales

- **Contexte** : D-007 limitait le signalement à une chasse ou à un organisateur. Un joueur peut aussi avoir un comportement à signaler (pseudo inapproprié, par exemple). Par ailleurs, le cahier ne prévoyait aucune page d'information ni page légale, alors qu'une application qui collecte des données personnelles doit informer ses utilisateurs (RGPD).
- **Options** :
  - 1 : Signalement limité aux chasses et aux organisateurs, pas de pages d'information
  - 2 : Signalement étendu à tout utilisateur, ajout des pages FAQ, Contact, Conditions d'utilisation, Politique de confidentialité et Mentions légales.
- **Décision** : Option 2, pages classées Must.
- **Raison** : la modération reste cohérente (toute cible de signalement est une chasse ou un compte) et les pages légales sont nécessaires pour documenter les traitements de données et les conditions d'usage.
- **Conséquences** : US-7.1 et la matrice des permissions parlent d'un utilisateur, organisateur ou joueur. Aucun changement de schéma : `reports.target_user_id` vise déjà n'importe quel compte. Nouveau module M8 (US-8.1 à US-8.5), pages publiques accessibles sans connexion. Charge supplémentaire pour le jalon 3 (risque R1). La page Contact affiche seulement une adresse e-mail, sans formulaire, pour ne pas consommer le quota Mailjet.
- **Revoir si** : la charge du jalon 3 devient trop importante (retour en Should pour la FAQ, par exemple).

## Qualité, CI/CD et documentation

**Référent** : Mathéo · **Suppléant** : Elias. Tests, intégration continue, reproductibilité, documentation.

Aucune décision enregistrée pour l'instant.