# Backlog du jalon 3

Ce document liste les tickets du jalon 3 (construction, du 16/12/2026 au 31/03/2027). Les user stories (`US-x.y`) et leurs critères d'acceptation sont dans la section 4 du [cahier des charges](../cadrage/cahier-des-charges.md), les priorités dans sa section 1.2. Les tickets `T1` à `T14` sont des tickets techniques ou de documentation.

**Usage de l'IA :** ce document a été préparé avec Claude (Anthropic), qui a proposé un premier découpage puis l'a fusionné avec la proposition d'un membre de l'équipe. Il reste à valider par l'équipe.

## Principes

- Chaque ticket inclut ses tests. Il n'y a pas de lot « tests » à la fin.
- On travaille contre un contrat : les routes sont décrites dans [api.md](api.md). Le front avance avec des données simulées, le back avec les données de démonstration.
- « Après X » veut dire « intégré après X », pas « commencé après X ».
- Une piste, un responsable et un suppléant.
- Zones de conflit (`schema.sql`, migrations, fichiers de routes partagés, dossier `shared/`) : petites PR vers `develop`, une seule personne à la fois sur le schéma.

Chaque ticket a pour état initial « À faire ». Le lien vers sa revue est ajouté à sa clôture. Les dates cibles sont à ajuster avec les temps de travail du [RACI](../cadrage/raci.md).

## Lot 0 : socle technique (cible : 08/01/2027)

| Ticket | Contenu | Après | Priorité | Responsable | État |
| --- | --- | --- | --- | --- | --- |
| T1 | Base et Docker : PostgreSQL et application, chargement de `schema.sql`, Kysely, migrations, serveur SMTP local de test | | Must | À attribuer | À faire |
| T2 | Sessions et authentification : `express-session`, sessions dans PostgreSQL | T1 | Must | À attribuer | À faire |
| T3 | Squelette de l'API : format d'erreur commun, validation Zod, logs, contrôle des rôles | T1 | Must | À attribuer | À faire |
| T4 | Squelette du front : routes, mise en page, pied de page, appels à l'API, pages d'erreur, responsive, PWA, base d'accessibilité | | Must | À attribuer | À faire |
| T5 | E-mails : Mailjet (clés en variables d'environnement), SMTP local en développement | T1 | Must | À attribuer | À faire |
| T6 | Données de démonstration : utilisateurs (dont un Admin), chasses publiées, participations | T1 | Must | À attribuer | À faire |
| T7 | CI et qualité : retirer `--passWithNoTests` dès les premiers tests, réactiver le Quality Gate Sonar (#54) | | Must | À attribuer | À faire |

## Lot 1 : boucle minimale, créer, publier, jouer, finir (cible : 12/02/2027)

Cinq pistes en parallèle. Point d'intégration de fin de lot : le scénario complet passe sans intervention en base de données.

| Piste | Responsable | Suppléant |
| --- | --- | --- |
| A : Compte | À attribuer | À attribuer |
| B : Organisateur | À attribuer | À attribuer |
| C : Découverte et participation | À attribuer | À attribuer |
| D : Jeu | À attribuer | À attribuer |
| E : Transverse | À attribuer | À attribuer |

| Ticket | Piste | Contenu | Après | Priorité | État |
| --- | --- | --- | --- | --- | --- |
| US-1.1 | A | Créer un compte, sans Google (mot de passe de 8 à 48 caractères, avec chiffre, majuscule, minuscule et caractère spécial) | T2, T3, T5 | Must | À faire |
| US-1.5 | A | Confirmer son e-mail après l'inscription | US-1.1 | Must | À faire |
| US-1.2 | A | Se connecter et se déconnecter, sans Google | US-1.5 | Must | À faire |
| US-3.1 | B | Créer une chasse en brouillon | T2, T6 | Must | À faire |
| US-3.2 | B | Ajouter des étapes ordonnées | US-3.1 | Must | À faire |
| US-3.3 | B | Publier sa chasse | US-3.2 | Must | À faire |
| US-2.1 | C | Consulter les chasses publiées | T2, T4, T6 | Must | À faire |
| US-2.2 | C | Ouvrir le détail d'une chasse | US-2.1 | Must | À faire |
| US-4.1 | C | Rejoindre une chasse dont on n'est pas l'Organisateur | US-2.2 | Must | À faire |
| US-4.2 | D | Voir l'étape courante | T2, T6 | Must | À faire |
| US-4.3 | D | Valider une étape en saisissant sa réponse | US-4.2 | Must | À faire |
| US-4.4 | D | Reprendre sa chasse après déconnexion | US-4.3 | Must | À faire |
| US-5.1 | D | Terminer la chasse et recevoir son résultat (début et fin enregistrés, compteur de temps au lot 2) | US-4.3 | Must | À faire |
| T8 | E | Choisir l'hébergeur et mettre en place le pipeline de déploiement | T1 | Must | À faire |
| T9 | E | Test de bout en bout de la boucle minimale, lancé par une commande documentée | Pistes A à D | Must | À faire |
| T10 | E | Premières vérifications d'accessibilité (Lighthouse) sur les écrans livrés | T4 | Must | À faire |

## Lot 2 : démonstration complète (cible : 05/03/2027)

| Ticket | Contenu | Après | Priorité | Responsable | État |
| --- | --- | --- | --- | --- | --- |
| US-1.3 | Accéder à ses espaces « Jouer » et « Mes chasses » | US-1.2 | Must | À attribuer | À faire |
| US-3.4 | Voir la liste de ses chasses | US-3.1 | Must | À attribuer | À faire |
| US-4.6 | Mesurer le temps de jeu (signal toutes les 30 s, plus compté après 60 s sans signal) | US-4.2 | Must | À attribuer | À faire |
| US-5.2 | Consulter son récapitulatif | US-5.1, US-4.6 | Must | À attribuer | À faire |
| US-6.1 | Voir les participants de sa chasse | US-4.1 | Must | À attribuer | À faire |
| US-1.4 | Supprimer son compte : anonymisation, fermeture progressive des chasses (30 jours maximum), e-mails aux joueurs, tâche planifiée. Ticket le plus lourd | US-4.1, T5 | Must | À attribuer | À faire |
| T11 | Version déployée, testable par un lien | T8 | Must | À attribuer | À faire |
| T12 | Test de bout en bout du scénario complet (section 3.3 du cahier des charges) | Tickets du lot | Must | À attribuer | À faire |

## Lot 3 : reste des Must (cible : 31/03/2027)

| Ticket | Contenu | Après | Priorité | Responsable | État |
| --- | --- | --- | --- | --- | --- |
| US-1.6 | Réinitialiser son mot de passe oublié | US-1.2, T5 | Must | À attribuer | À faire |
| Google | Inscription et connexion avec Google (partie de US-1.1 et US-1.2), pseudo à décider | US-1.2 | Must | À attribuer | À faire |
| US-3.5 | Tester sa chasse en mode essai | US-3.2 | Must | À attribuer | À faire |
| US-4.5 | Rester sur l'étape sans blocage après une erreur | US-4.3 | Must | À attribuer | À faire |
| US-6.2 | Filtrer les participants par statut, avec compteurs | US-6.1 | Must | À attribuer | À faire |
| US-7.1 | Signaler une chasse ou un utilisateur | US-2.2 | Must | À attribuer | À faire |
| US-7.2 | Consulter les signalements (Admin) | US-7.1 | Must | À attribuer | À faire |
| US-7.3 | Bannir un compte (Admin) | US-7.2, T5 | Must | À attribuer | À faire |
| US-8.1 | Page FAQ | T4 | Must | À attribuer | À faire |
| US-8.2 | Page Contact | T4 | Must | À attribuer | À faire |
| US-8.3 | Page Conditions d'utilisation | T4 | Must | À attribuer | À faire |
| US-8.4 | Page Politique de confidentialité | T4 | Must | À attribuer | À faire |
| US-8.5 | Page Mentions légales | T4 | Must | À attribuer | À faire |
| T13 | Documentation Swagger (OpenAPI) de l'API | T3 | Must | À attribuer | À faire |
| T14 | README, documentation technique, registre des données personnelles (RGPD), rapport de tests | Fin des fonctionnalités | Must | À attribuer | À faire |

## Lot 4 : après le MVP

| Ticket | Contenu | Après | Priorité | Responsable | État |
| --- | --- | --- | --- | --- | --- |
| US-3.6 | Publier sa chasse en privé (lien direct ou code de 6 caractères) | US-3.3 | Should | À attribuer | À faire |
| US-3.7 | Fixer une date de fermeture optionnelle | US-3.3 | Should | À attribuer | À faire |

Les autres fonctions Should et Could de la section 1.2 n'ont pas encore de user story, donc pas de ticket.

## Historique

| Date | Changement | Raison |
| --- | --- | --- |
| 16/12/2026 | Création du backlog : 38 tickets répartis en 5 lots | Préparation du jalon 3 (ticket #56) |
| 16/12/2026 | Ajout des tickets de démonstration et de Swagger, soit 40 tickets | Absents des user stories |
| 16/12/2026 | Fusion avec la proposition d'un membre de l'équipe : 48 tickets, pistes parallèles, dates cibles, US-4.4 avancée au lot 1, tickets techniques renumérotés | Permettre aux cinq membres d'avancer en parallèle |
