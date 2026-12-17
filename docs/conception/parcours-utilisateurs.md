# Parcours utilisateurs - Lootopia

| | |
| --- | --- |
| **Document** | Parcours utilisateurs, Lootopia (MVP) |
| **Version** | 1.1 |
| **Date** | 15/12/2026 |
| **Statut** | Validé par l'équipe|
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md) (v1.4), [Règle de l'étape QCM](regles-etapes/qcm.md), [Maquettes](maquettes/) |

Ce document décrit tous les parcours possibles dans Lootopia, écran par écran, et indique pour chaque écran la maquette qui lui correspond. Il sert à repérer les maquettes qui manquent encore avant le développement.

Déclaration d'usage de l'IA : Squelette du document rédigé avec l'aide de Claude.

## Légende

Dans les schémas :

```mermaid
flowchart LR
    A["Écran qui a une maquette"]:::ok
    B["Écran sans maquette"]:::ko
    C["Écran fourni par un service externe"]
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

Dans les tableaux : $\color{green}{\textsf{Faite}}$ quand la maquette existe, $\color{red}{\textsf{Manquante}}$ quand elle n'existe pas encore, $\color{gray}{\textsf{Fournie par Google}}$ quand l'écran appartient à Google et n'est pas à faire. La colonne « Versions » indique si la maquette existe sur mobile, sur ordinateur (PC) ou les deux.

Un écran est compté comme fait dès qu'il existe sur au moins un format. Un état d'erreur est aussi compté comme fait quand une autre maquette montre déjà le même principe (par exemple un champ invalide).

## Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Visiteur : créer un compte et se connecter](#2-visiteur--créer-un-compte-et-se-connecter)
3. [Joueur : trouver et rejoindre une chasse](#3-joueur--trouver-et-rejoindre-une-chasse)
4. [Joueur : jouer une chasse](#4-joueur--jouer-une-chasse)
5. [Organisateur : créer, tester et publier une chasse](#5-organisateur--créer-tester-et-publier-une-chasse)
6. [Organisateur : suivre sa chasse](#6-organisateur--suivre-sa-chasse)
7. [Tous les utilisateurs : signaler, profil, déconnexion](#7-tous-les-utilisateurs--signaler-profil-déconnexion)
8. [Admin : traiter les signalements](#8-admin--traiter-les-signalements)

## 1. Vue d'ensemble

Un visiteur ne peut que créer un compte ou se connecter. Une fois connecté, chaque utilisateur peut jouer les chasses des autres (il en devient le Joueur) et créer ses propres chasses (il en devient l'Organisateur). Un compte de type Admin traite en plus les signalements.

```mermaid
flowchart TD
    V["Visiteur"] --> CO["Connexion"]:::ok
    V --> IN["Inscription"]:::ok
    IN --> CO
    CO --> AC["Accueil"]:::ok

    AC --> RJ["Rejoindre une chasse"]:::ok
    RJ --> LP["Chasses publiques"]:::ok
    RJ --> CP["Code d'une chasse privée"]:::ok
    LP --> DC["Détail d'une chasse"]:::ok
    CP --> DC
    DC --> JEU["Jouer les étapes"]:::ok
    JEU --> RES["Récapitulatif de fin de chasse"]:::ko

    AC --> PART["Onglet Participations"]:::ok
    PART --> DC

    AC --> CR["Créer une chasse"]:::ko
    CR --> ET["Ajouter et configurer les étapes"]:::ok
    ET --> ESS["Mode essai"]:::ko
    ET --> PUB["Publier"]:::ko
    AC --> ORG["Onglet Organisées"]:::ok
    ORG --> SUI["Suivi des participants"]:::ko

    AC --> PRO["Profil"]:::ko
    DC --> SIG["Signaler"]:::ok
    AC --> ADM["Signalements (Admin)"]:::ko

    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

## 2. Visiteur : créer un compte et se connecter

Références du cahier des charges : US-1.1, US-1.2, US-1.5, US-1.6.

### 2.1 Créer un compte

```mermaid
flowchart TD
    IN["Inscription"]:::ok -- "Champ invalide" --> INE["Inscription avec erreurs"]:::ok
    INE --> IN
    IN -- "Formulaire valide" --> ME["Vérifiez votre boîte mail"]:::ok
    IN -- "Continuer avec Google" --> GO["Écran Google"]
    GO --> AC["Accueil"]:::ok
    ME -- "Renvoyer l'e-mail" --> ME
    ME --> MAIL["Texte de l'e-mail de confirmation"]:::ko
    MAIL -- "Lien valide" --> OK["Adresse confirmée"]:::ok
    MAIL -- "Lien expiré ou déjà utilisé" --> LE["Lien expiré"]:::ok
    LE -- "Demander un nouveau lien" --> ME
    OK -- "Se connecter" --> CO["Connexion"]:::ok
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Inscription | [mobile-inscription](maquettes/inscription/mobile/mobile-inscription.webp), [pc-inscription](maquettes/inscription/pc/pc-inscription.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Inscription avec erreurs (pseudo, mot de passe trop faible) | Pas de maquette dédiée : on reprend le principe de [mobile-nouveau-mot-de-passe-non-conforme](maquettes/connexion/mobile/mobile-nouveau-mot-de-passe-non-conforme.webp) et [pc-nouveau-mot-de-passe-non-conforme](maquettes/connexion/pc/pc-nouveau-mot-de-passe-non-conforme.webp) (bordure rouge et message sous le champ concerné) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Vérifiez votre boîte mail | [mobile-inscription-mail-envoye](maquettes/inscription/mobile/mobile-inscription-mail-envoye.webp), [pc-inscription-mail-envoye](maquettes/inscription/pc/pc-inscription-mail-envoye.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Texte de l'e-mail de confirmation (modèle à rédiger) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Adresse confirmée (bouton « Se connecter ») | [mobile-compte-confirme](maquettes/inscription/mobile/mobile-compte-confirme.webp), [pc-compte-confirme](maquettes/inscription/pc/pc-compte-confirme.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Lien expiré | [lien-expire](maquettes/connexion/mobile/lien-expire.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| Connexion avec Google | Pas de maquette à faire : écran fourni par Google (choix du compte Google, puis retour sur l'accueil) | | $\color{gray}{\textsf{Fournie par Google}}$ |

### 2.2 Se connecter

```mermaid
flowchart TD
    CO["Connexion"]:::ok -- "Identifiants faux" --> CI["Identifiants incorrects"]:::ok
    CI --> CO
    CO -- "Compte banni" --> CB["Compte banni"]:::ok
    CO -- "Trop de tentatives" --> TT["Trop de tentatives"]:::ok
    CO -- "Adresse non confirmée" --> NCF["Adresse e-mail non confirmée"]:::ok
    NCF -- "Renvoyer le lien" --> ME["Vérifiez votre boîte mail"]:::ok
    CO -- "Identifiants bons" --> AC["Accueil"]:::ok
    CO -- "Mot de passe oublié ?" --> MO["Mot de passe oublié"]:::ok
    CO -- "Créer un compte" --> IN["Inscription"]:::ok
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Connexion | [ConnexionMobile](maquettes/connexion/mobile/ConnexionMobile.webp), [ConnexionPc](maquettes/connexion/pc/ConnexionPc.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Identifiants incorrects | [mobile-connexion-identifiants-incorrects](maquettes/connexion/mobile/mobile-connexion-identifiants-incorrects.webp), [pc-connexion-identifiants-incorrects](maquettes/connexion/pc/pc-connexion-identifiants-incorrects.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Compte banni | [mobile-connexion-compte-banni](maquettes/connexion/mobile/mobile-connexion-compte-banni.webp), [pc-connexion-compte-banni](maquettes/connexion/pc/pc-connexion-compte-banni.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Trop de tentatives de connexion (bouton « Se connecter » désactivé pendant 5 minutes) | [mobile-connexion-trop-de-tentatives](maquettes/connexion/mobile/mobile-connexion-trop-de-tentatives.webp), [pc-connexion-trop-de-tentatives](maquettes/connexion/pc/pc-connexion-trop-de-tentatives.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Adresse e-mail non confirmée (connexion refusée, lien « Renvoyer l'e-mail de confirmation ») | [mobile-connexion-email-non-confirme](maquettes/connexion/mobile/mobile-connexion-email-non-confirme.webp), [pc-connexion-email-non-confirme](maquettes/connexion/pc/pc-connexion-email-non-confirme.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

### 2.3 Mot de passe oublié

```mermaid
flowchart TD
    CO["Connexion"]:::ok --> MO["Mot de passe oublié"]:::ok
    MO --> EE["E-mail envoyé"]:::ok
    EE --> MAIL["Texte de l'e-mail de réinitialisation"]:::ko
    MAIL -- "Lien valide" --> NM["Nouveau mot de passe"]:::ok
    MAIL -- "Lien expiré ou déjà utilisé" --> LE["Lien expiré"]:::ok
    LE -- "Demander un nouveau lien" --> MO
    NM -- "Mot de passe non conforme" --> NC["Nouveau mot de passe non conforme"]:::ok
    NC --> NM
    NM -- "Mot de passe valide" --> MM["Mot de passe modifié"]:::ok
    MM --> CO
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Mot de passe oublié | [mot-de-passe-oublie](maquettes/connexion/mobile/mot-de-passe-oublie.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| E-mail envoyé | [mot-de-passe-oublie-email-envoye](maquettes/connexion/mobile/mot-de-passe-oublie-email-envoye.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| Texte de l'e-mail de réinitialisation (modèle à rédiger) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Nouveau mot de passe | [nouveau-mot-de-passe](maquettes/connexion/mobile/nouveau-mot-de-passe.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| Nouveau mot de passe non conforme | [mobile-nouveau-mot-de-passe-non-conforme](maquettes/connexion/mobile/mobile-nouveau-mot-de-passe-non-conforme.webp), [pc-nouveau-mot-de-passe-non-conforme](maquettes/connexion/pc/pc-nouveau-mot-de-passe-non-conforme.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Mot de passe modifié | [mot-de-passe-modifie](maquettes/connexion/mobile/mot-de-passe-modifie.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| Lien expiré | [lien-expire](maquettes/connexion/mobile/lien-expire.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |

## 3. Joueur : trouver et rejoindre une chasse

### 3.1 L'accueil


| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Accueil (ordinateur) | [accueil-pc](maquettes/accueil/pc/accueil-pc.webp) | PC | $\color{green}{\textsf{Faite}}$ |
| Accueil, onglet Participations | [accueil-mobile-participations](maquettes/accueil/mobile/accueil-mobile-participations.webp), [accueil-pc-participations](maquettes/accueil/pc/accueil-pc-participations.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Accueil, aucune participation | [accueil-mobile-participations-vide](maquettes/accueil/mobile/accueil-mobile-participations-vide.webp), [accueil-pc-participations-vide](maquettes/accueil/pc/accueil-pc-participations-vide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

### 3.2 Rejoindre une chasse publique

```mermaid
flowchart TD
    AC["Accueil"]:::ok -- "Rejoindre une chasse" --> RJ["Rejoindre une chasse"]:::ok
    RJ -- "Voir les chasses publiques" --> LP["Chasses publiques"]:::ok
    LP -- "Recherche sans résultat" --> LV["Aucun résultat"]:::ok
    LP -- "Rejoindre" --> DC["Détail d'une chasse : Commencer"]:::ok
    DC -- "Commencer" --> JEU["Jouer la chasse"]:::ok
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Rejoindre une chasse | [mobile-rejoindre-vide](maquettes/rejoindre-chasse/mobile/mobile-rejoindre-vide.webp), [pc-rejoindre-vide](maquettes/rejoindre-chasse/pc/pc-rejoindre-vide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Chasses publiques | [mobile-chasses-publiques](maquettes/chasses-publiques/mobile/mobile-chasses-publiques.webp), [pc-chasses-publiques](maquettes/chasses-publiques/pc/pc-chasses-publiques.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Chasses publiques, aucun résultat | [mobile-chasses-publiques-aucun-resultat](maquettes/chasses-publiques/mobile/mobile-chasses-publiques-aucun-resultat.webp), [pc-chasses-publiques-aucun-resultat](maquettes/chasses-publiques/pc/pc-chasses-publiques-aucun-resultat.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Détail d'une chasse, bouton Commencer (titre, date de fermeture, nombre d'étapes, organisateur, description) | [mobile-accueil-commencer-infos](maquettes/accueil/mobile/mobile-accueil-commencer-infos.webp), [mobile-accueil-commencer-classement](maquettes/accueil/mobile/mobile-accueil-commencer-classement.webp), [pc-accueil-commencer](maquettes/accueil/pc/pc-accueil-commencer.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

Le détail d'une chasse sert aussi d'écran avant de rejoindre : il n'y a pas d'écran séparé. Le bouton « Rejoindre » de la liste ouvre ce détail. Le bouton « Commencer » crée la participation et lance la chasse (US-4.1).

Sur mobile, le détail a deux onglets : "Informations" (description, nombre de joueurs, nombre d'étapes, organisateur) et "Classement". Sur ordinateur, tout est sur une seule page. Il en va de même pour les détails « Reprendre » et « Chasse terminée » (section 4.3).

### 3.3 Rejoindre une chasse privée

```mermaid
flowchart TD
    RJ["Rejoindre une chasse"]:::ok -- "Saisie du code" --> CS["Code saisi"]:::ok
    CS -- "Code faux" --> CF["Code invalide"]:::ok
    CF --> CS
    CS -- "Code bon" --> DC["Détail d'une chasse : Commencer"]:::ok
    LI["Lien direct reçu"] --> CO{"Connecté ?"}
    CO -- "Non" --> CX["Connexion"]:::ok
    CX --> DC
    CO -- "Oui" --> DC
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Code saisi | [mobile-rejoindre-code-saisi](maquettes/rejoindre-chasse/mobile/mobile-rejoindre-code-saisi.webp), [pc-rejoindre-code-saisi](maquettes/rejoindre-chasse/pc/pc-rejoindre-code-saisi.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Code invalide | [mobile-rejoindre-code-invalide](maquettes/rejoindre-chasse/mobile/mobile-rejoindre-code-invalide.webp), [pc-rejoindre-code-invalide](maquettes/rejoindre-chasse/pc/pc-rejoindre-code-invalide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Détail d'une chasse, bouton Commencer (arrivée par le code ou par un lien) | Même écran que dans la section 3.2 : [mobile-accueil-commencer-infos](maquettes/accueil/mobile/mobile-accueil-commencer-infos.webp), [mobile-accueil-commencer-classement](maquettes/accueil/mobile/mobile-accueil-commencer-classement.webp), [pc-accueil-commencer](maquettes/accueil/pc/pc-accueil-commencer.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

### 3.4 Cas où on ne peut pas rejoindre

| Cas | Ce qui s'affiche | Maquette | État |
| --- | --- | --- | --- |
| Chasse en fermeture (organisateur supprimé ou date dépassée), utilisateur sans participation (arrivé par un lien ou un code) | Détail avec le message « Cette chasse n'accepte plus de nouveaux joueurs », sans bouton. L'organisateur est affiché « compte supprimé » s'il a supprimé son compte | [mobile-chasse-fermee-aux-nouveaux-joueurs](maquettes/rejoindre-chasse/mobile/mobile-chasse-fermee-aux-nouveaux-joueurs.webp), [pc-chasse-fermee-aux-nouveaux-joueurs](maquettes/rejoindre-chasse/pc/pc-chasse-fermee-aux-nouveaux-joueurs.webp) | $\color{green}{\textsf{Faite}}$ |
| Le joueur a déjà terminé la chasse | Détail avec « Chasse terminée » | [mobile-accueil-terminee-infos](maquettes/accueil/mobile/mobile-accueil-terminee-infos.webp), [mobile-accueil-terminee-classement](maquettes/accueil/mobile/mobile-accueil-terminee-classement.webp), [pc-accueil-terminee](maquettes/accueil/pc/pc-accueil-terminee.webp) | $\color{green}{\textsf{Faite}}$ |
| L'utilisateur est l'Organisateur de la chasse | Aucun bouton pour rejoindre. Un bouton « Voir le suivi » mènent au suivi des participants (section 6). | [mobile-chasse-organisateur](maquettes/rejoindre-chasse/mobile/mobile-chasse-organisateur.webp), [pc-chasse-organisateur](maquettes/rejoindre-chasse/pc/pc-chasse-organisateur.webp) | $\color{green}{\textsf{Faite}}$ |
| Accès interdit par l'adresse de la page | Page d'erreur 403 | [mobile-erreur-403](maquettes/erreurs/mobile/mobile-erreur-403.webp), [pc-erreur-403](maquettes/erreurs/pc/pc-erreur-403.webp) | $\color{green}{\textsf{Faite}}$ |

## 4. Joueur : jouer une chasse

### 4.1 Déroulement général d'une chasse

Une chasse est un voyage sur un archipel : chaque étape est une île. Chaque étape a un type, par exemple un QCM. Les écrans d'une étape changent selon son type, mais ce qui se passe autour reste le même pour toutes les chasses. Ce parcours ne détaille donc pas chaque type d'étape mais il montre le déroulement commun.

```mermaid
flowchart TD
    DC["Détail : Commencer"]:::ok -- "Commencer" --> AD["Animation de départ"]:::ok
    AD --> ET["Étape en cours : écrans propres à son type (section 4.2)"]:::ok
    ET --> FE["Animation de fin d'étape"]:::ok
    FE --> DER{"Dernière étape ?"}
    DER -- "Non" --> BA["Animation du bateau entre deux îles"]:::ok
    BA --> ET
    DER -- "Oui" --> FC["Animation de fin de chasse"]:::ok
    FC --> REC["Récapitulatif : badge, temps total, étapes, essais"]:::ko
    REC --> AC["Accueil"]:::ok
    ET -. "Quitter" .-> AC
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Animation de départ | [lootopia-animation-depart](maquettes/animations/lootopia-animation-depart.html) | Animation | $\color{green}{\textsf{Faite}}$ |
| Animation de fin d'étape | [lootopia-animation-etape](maquettes/animations/lootopia-animation-etape.html) | Animation | $\color{green}{\textsf{Faite}}$ |
| Animation du bateau entre deux îles | [lootopia-animation-bateau](maquettes/animations/lootopia-animation-bateau.html) | Animation | $\color{green}{\textsf{Faite}}$ |
| Animation de fin de chasse | [animation_fin_chasse](maquettes/animations/animation_fin_chasse.html) | Animation | $\color{green}{\textsf{Faite}}$ |
| Récapitulatif de fin de chasse (badge, temps total, étapes franchies, nombre d'essais) | Aucune | | $\color{red}{\textsf{Manquante}}$ |

### 4.2 Les types d'étapes

Chaque type d'étape a sa règle dans le dossier [regles-etapes](regles-etapes/) et ses maquettes, côté joueur et côté organisateur. Pour ajouter un nouveau type d'étape, il faut écrire sa règle et ses maquettes.

| Type d'étape | Règle | Maquettes joueur | Maquettes organisateur | État |
| --- | --- | --- | --- | --- |
| QCM | [qcm.md](regles-etapes/qcm.md) | [etape_qcm/joueur](maquettes/etape_qcm/joueur/) : question, chronomètre, bonne réponse, mauvaise réponse, temps écoulé, bilan | [etape_qcm/organisateur](maquettes/etape_qcm/organisateur/) | $\color{green}{\textsf{Faite}}$ |

### 4.3 Reprendre une chasse et revoir son résultat

```mermaid
flowchart TD
    AC["Accueil, onglet Participations"]:::ok -- "Chasse en cours" --> DR["Détail : Reprendre"]:::ok
    DR -- "Reprendre" --> ET["Étape en cours"]:::ok
    AC -- "Chasse terminée" --> DT["Détail : Chasse terminée"]:::ok
    DT -- "Voir mon résultat" --> REC["Récapitulatif"]:::ko
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Détail, bouton Reprendre | [mobile-accueil-reprendre-menu-chasse-infos](maquettes/accueil/mobile/mobile-accueil-reprendre-menu-chasse-infos.webp), [mobile-accueil-reprendre-menu-chasse-classement](maquettes/accueil/mobile/mobile-accueil-reprendre-menu-chasse-classement.webp), [pc-accueil-reprendre-menu-chasse](maquettes/accueil/pc/pc-accueil-reprendre-menu-chasse.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Détail, chasse terminée | [mobile-accueil-terminee-infos](maquettes/accueil/mobile/mobile-accueil-terminee-infos.webp), [mobile-accueil-terminee-classement](maquettes/accueil/mobile/mobile-accueil-terminee-classement.webp), [pc-accueil-terminee](maquettes/accueil/pc/pc-accueil-terminee.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Récapitulatif revu plus tard | Aucune | | $\color{red}{\textsf{Manquante}}$ |

### 4.4 Chasse fermée ou supprimée pendant qu'on joue

| Cas | Ce qui se passe | Maquette | État |
| --- | --- | --- | --- |
| L'Organisateur supprime son compte | Le joueur peut finir sa chasse. Le détail garde « Reprendre » et affiche le rappel « Cette chasse se termine bientôt. Terminez-la avant le ... » (30 jours après l'entrée en fermeture, D-019). L'organisateur est affiché « compte supprimé » | [mobile-reprendre-chasse-bientot-terminee](maquettes/rejoindre-chasse/mobile/mobile-reprendre-chasse-bientot-terminee.webp), [pc-reprendre-chasse-bientot-terminee](maquettes/rejoindre-chasse/pc/pc-reprendre-chasse-bientot-terminee.webp) | $\color{green}{\textsf{Faite}}$ |
| L'Organisateur supprime son compte : e-mail aux joueurs en cours | Le joueur reçoit un e-mail qui annonce la fermeture et la date limite (RM11) | Aucune : texte de l'e-mail de prévenance de fermeture (modèle à rédiger) | $\color{red}{\textsf{Manquante}}$ |
| L'Organisateur est banni | La participation est supprimée, le joueur reçoit un e-mail. La chasse disparaît de ses participations | Aucune : texte de l'e-mail de suppression de participation (modèle à rédiger) | $\color{red}{\textsf{Manquante}}$ |
| La date de fermeture est passée | Le joueur peut finir sa chasse, sans e-mail. Même détail que ci-dessus, avec le rappel de la date limite | [mobile-reprendre-chasse-bientot-terminee](maquettes/rejoindre-chasse/mobile/mobile-reprendre-chasse-bientot-terminee.webp), [pc-reprendre-chasse-bientot-terminee](maquettes/rejoindre-chasse/pc/pc-reprendre-chasse-bientot-terminee.webp) | $\color{green}{\textsf{Faite}}$ |

## 5. Organisateur : créer, tester et publier une chasse

### 5.1 Créer la chasse et ses étapes

```mermaid
flowchart TD
    AC["Accueil"]:::ok -- "Créer une chasse" --> CR["Titre et description"]:::ko
    CR -- "Champ invalide" --> CRE["Titre ou description avec erreur"]:::ok
    CRE --> CR
    CR -- "Enregistrer" --> LE["Liste des étapes du brouillon"]:::ko
    LE -- "Ajouter une étape" --> TY["Choix du type d'étape"]:::ko
    TY -- "QCM" --> QC["Configuration QCM"]:::ok
    QC --> LE
    LE -- "Glisser une étape" --> RO["Réordonner les étapes"]:::ko
    LE -- "Supprimer une étape" --> SU["Confirmation de suppression"]:::ko
    LE -- "Tester" --> ESS["Mode essai (section 5.3)"]:::ko
    LE -- "Publier" --> PUB["Publication (section 5.4)"]:::ko
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Création : titre et description | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Création avec erreurs | Pas de maquette dédiée : même principe que [mobile-nouveau-mot-de-passe-non-conforme](maquettes/connexion/mobile/mobile-nouveau-mot-de-passe-non-conforme.webp) (bordure rouge et message sous le champ concerné) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Liste des étapes du brouillon (ajouter, réordonner, supprimer) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Choix du type d'étape | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Configuration d'une étape énigme (consigne, réponse attendue) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Confirmation de suppression d'une étape | Aucune | | $\color{red}{\textsf{Manquante}}$ |

### 5.2 Configurer étape QCM


```mermaid
flowchart TD
    QC["Configuration QCM"]:::ok -- "Ajouter une question" --> QE["Édition d'une question et de ses réponses"]:::ko
    QC -- "Cliquer sur une question" --> QE
    QE --> QC
    QC -- "Glisser une question" --> QR["Réordonner les questions"]:::ok
    QR --> QC
    QC -- "Moins de 5 questions" --> Q5["Il manque des questions"]:::ok
    QC -- "10 questions" --> Q10["Maximum atteint"]:::ok
    QC -- "Durée personnalisée" --> DP["Saisie d'une durée personnalisée"]:::ko
    QC -- "Enregistrer l'étape" --> LE["Liste des étapes du brouillon"]:::ko
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Configuration QCM | [maquette_configuration_qcm_mobile](maquettes/etape_qcm/organisateur/mobile/maquette_configuration_qcm_mobile.webp), [maquette_configuration_qcm_pc](maquettes/etape_qcm/organisateur/pc/maquette_configuration_qcm_pc.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Réordonner les questions | [maquette_configuration_reordonner_questions_mobile](maquettes/etape_qcm/organisateur/mobile/maquette_configuration_reordonner_questions_mobile.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| Moins de 5 questions | [maquette_configuration_moins_5_questions_mobile](maquettes/etape_qcm/organisateur/mobile/maquette_configuration_moins_5_questions_mobile.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| 10 questions, maximum atteint | [maquette_configuration_10_questions_mobile](maquettes/etape_qcm/organisateur/mobile/maquette_configuration_10_questions_mobile.webp) | Mobile | $\color{green}{\textsf{Faite}}$ |
| Édition d'une question (texte, 2 à 4 réponses, bonne réponse) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Durée personnalisée du chronomètre | Aucune | | $\color{red}{\textsf{Manquante}}$ |

### 5.3 Tester sa chasse (mode essai)


```mermaid
flowchart TD
    LE["Liste des étapes du brouillon"]:::ko -- "Tester" --> ES["Étapes en mode essai, avec bandeau"]:::ko
    ES --> FIN["Fin du mode essai"]:::ko
    FIN --> LE
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Étape en mode essai (bandeau) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Fin du mode essai | Aucune | | $\color{red}{\textsf{Manquante}}$ |

### 5.4 Publier sa chasse


```mermaid
flowchart TD
    LE["Liste des étapes du brouillon"]:::ko -- "Publier" --> PO["Options : publique ou privée, date de fermeture"]:::ko
    PO -- "Sans titre ou sans étape" --> PR["Publication refusée"]:::ko
    PR --> LE
    PO -- "Publique" --> PP["Chasse publiée"]:::ko
    PO -- "Privée" --> PC["Chasse publiée : code et lien à partager"]:::ko
    PP --> ORG["Accueil"]:::ok
    PC --> ORG
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Options de publication (publique ou privée, date de fermeture) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Publication refusée | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Chasse publiée | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Chasse privée publiée, code et lien à partager | Aucune | | $\color{red}{\textsf{Manquante}}$ |

## 6. Organisateur : suivre sa chasse

```mermaid
flowchart TD
    PUB["Chasse publiée"]:::ko --> AC["Accueil"]:::ok
    AC -- "Mes chasses organisées" --> ORG["Liste de mes chasses organisées"]:::ok
    ORG -- "Aucune chasse" --> AV["Aucune chasse organisée"]:::ok
    ORG -- "Toucher une chasse" --> SU["Suivi des participants"]:::ok
    DO["Détail de sa propre chasse"]:::ok -- "Voir le suivi" --> SU
    SU -- "Aucun participant" --> SV["Suivi sans participant"]:::ok
    SU -- "Date de fermeture dépassée" --> SF["Bouton grisé : la date de fermeture est dépassée"]:::ok
    SU -- "Modifier la date de fermeture" --> MD["Modifier la date de fermeture"]:::ok
    MD -- "Date ou heure invalide, ou déjà passée" --> ER["Message sous le champ"]:::ok
    ER --> MD
    MD -- "Enregistrer" --> DM["Date de fermeture modifiée"]:::ok
    MD -- "Retirer la date de fermeture" --> RC["Confirmation"]:::ok
    RC -- "Retirer la date" --> DR["Date de fermeture retirée"]:::ok
    RC -- "Annuler" --> MD
    MD -- "Annuler" --> SU
    DM -- "Fermer" --> SU
    DR -- "Fermer" --> SU
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Liste de mes chasses organisées | [accueil-mobile-organisees](maquettes/accueil/mobile/accueil-mobile-organisees.webp), [accueil-pc-organisees](maquettes/accueil/pc/accueil-pc-organisees.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Aucune chasse organisée | [accueil-mobile-organisees-vide](maquettes/accueil/mobile/accueil-mobile-organisees-vide.webp), [accueil-pc-organisees-vide](maquettes/accueil/pc/accueil-pc-organisees-vide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Suivi des participants (compteurs, filtre Tous, En cours, Terminé, pseudo, étape atteinte, statut, date de début, temps total si terminé, pagination) | [mobile-suivi-participants](maquettes/suivi-participants/mobile/mobile-suivi-participants.webp), [pc-suivi-participants](maquettes/suivi-participants/pc/pc-suivi-participants.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Suivi sans participant (« Aucun participant pour l'instant ») | [mobile-suivi-participants-vide](maquettes/suivi-participants/mobile/mobile-suivi-participants-vide.webp), [pc-suivi-participants-vide](maquettes/suivi-participants/pc/pc-suivi-participants-vide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Suivi d'une chasse en fermeture ou fermée (bouton grisé « La date de fermeture est dépassée ») | [mobile-suivi-participants-chasse-fermee](maquettes/suivi-participants/mobile/mobile-suivi-participants-chasse-fermee.webp), [pc-suivi-participants-chasse-fermee](maquettes/suivi-participants/pc/pc-suivi-participants-chasse-fermee.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Modifier la date de fermeture, champs vides | [mobile-modifier-fermeture-date-vide](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-vide.webp), [pc-modifier-fermeture-date-vide](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-vide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Modifier la date de fermeture, date et heure saisies | [mobile-modifier-fermeture-date-valide](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-valide.webp), [pc-modifier-fermeture-date-valide](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-valide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Modifier la date de fermeture, chasse sans date (« Date actuelle : Aucune ») | [mobile-modifier-fermeture-date-vide-sans-date-actuelle](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-vide-sans-date-actuelle.webp), [pc-modifier-fermeture-date-vide-sans-date-actuelle](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-vide-sans-date-actuelle.webp), [mobile-modifier-fermeture-date-valide-sans-date-actuelle](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-valide-sans-date-actuelle.webp), [pc-modifier-fermeture-date-valide-sans-date-actuelle](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-valide-sans-date-actuelle.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Date mal formée | [mobile-modifier-fermeture-date-format-invalide](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-format-invalide.webp), [pc-modifier-fermeture-date-format-invalide](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-format-invalide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Heure mal formée | [mobile-modifier-fermeture-heure-invalide](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-heure-invalide.webp), [pc-modifier-fermeture-heure-invalide](maquettes/suivi-participants/pc/pc-modifier-fermeture-heure-invalide.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Date ou heure déjà passée | [mobile-modifier-fermeture-date-passee](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-passee.webp), [pc-modifier-fermeture-date-passee](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-passee.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Date de fermeture modifiée | [mobile-modifier-fermeture-date-modifiee](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-modifiee.webp), [pc-modifier-fermeture-date-modifiee](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-modifiee.webp), [mobile-modifier-fermeture-date-modifiee-sans-date-actuelle](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-modifiee-sans-date-actuelle.webp), [pc-modifier-fermeture-date-modifiee-sans-date-actuelle](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-modifiee-sans-date-actuelle.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Confirmation avant de retirer la date | [mobile-modifier-fermeture-retirer-confirmation](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-retirer-confirmation.webp), [pc-modifier-fermeture-retirer-confirmation](maquettes/suivi-participants/pc/pc-modifier-fermeture-retirer-confirmation.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Date de fermeture retirée | [mobile-modifier-fermeture-date-retiree](maquettes/suivi-participants/mobile/mobile-modifier-fermeture-date-retiree.webp), [pc-modifier-fermeture-date-retiree](maquettes/suivi-participants/pc/pc-modifier-fermeture-date-retiree.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

- Le suivi des participants n'a aucun bouton pour rejoindre la chasse.
- La date de fermeture se saisit avec une date et une heure, en heure de Paris (RM15). Le lien « Retirer la date de fermeture » n'apparaît que si la chasse a déjà une date.
- Quand la chasse est en fermeture ou fermée, le bouton de modification est grisé. Ce cas ne se produit que si la date de fermeture est dépassée : un Organisateur qui a supprimé son compte ne voit plus le suivi (RM11).
- La date de fermeture est une fonction Should, après le MVP (section 1.2 du cahier des charges).

## 7. Tous les utilisateurs : signaler, profil, déconnexion

### 7.1 Signaler une chasse, un organisateur ou un joueur

```mermaid
flowchart TD
    DC["Détail d'une chasse"]:::ok -- "Menu ..." --> MC["Menu Signaler"]:::ok
    MC -- "Signaler la chasse" --> SC["Signaler la chasse"]:::ok
    MC -- "Signaler l'organisateur" --> SO["Signaler l'organisateur"]:::ok
    DC -- "Menu ... d'un joueur" --> MJ["Menu Signaler ce joueur"]:::ok
    MJ --> SJ["Signaler un joueur"]:::ok
    SC --> ENV{"Envoyer"}
    SO --> ENV
    SJ --> ENV
    ENV -- "Sans motif" --> SM["Motif manquant"]:::ok
    ENV -- "Échec de l'envoi" --> SE["Erreur d'envoi"]:::ok
    ENV -- "Envoyé" --> SOK["Signalement envoyé"]:::ok
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Menu Signaler la chasse ou l'organisateur | [mobile-accueil-reprendre-menu-chasse-infos](maquettes/accueil/mobile/mobile-accueil-reprendre-menu-chasse-infos.webp), [mobile-accueil-reprendre-menu-chasse-classement](maquettes/accueil/mobile/mobile-accueil-reprendre-menu-chasse-classement.webp), [pc-accueil-reprendre-menu-chasse](maquettes/accueil/pc/pc-accueil-reprendre-menu-chasse.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Menu Signaler ce joueur | [mobile-menu-joueur](maquettes/signalement/mobile/mobile-menu-joueur.webp), [pc-menu-joueur](maquettes/signalement/pc/pc-menu-joueur.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Signaler la chasse | [mobile-signaler-chasse](maquettes/signalement/mobile/mobile-signaler-chasse.webp), [pc-signaler-chasse](maquettes/signalement/pc/pc-signaler-chasse.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Signaler l'organisateur | [mobile-signaler-organisateur](maquettes/signalement/mobile/mobile-signaler-organisateur.webp), [pc-signaler-organisateur](maquettes/signalement/pc/pc-signaler-organisateur.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Signaler un joueur | [mobile-signaler-joueur](maquettes/signalement/mobile/mobile-signaler-joueur.webp), [pc-signaler-joueur](maquettes/signalement/pc/pc-signaler-joueur.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Motif manquant | [mobile-signalement-motif-manquant](maquettes/signalement/mobile/mobile-signalement-motif-manquant.webp), [pc-signalement-motif-manquant](maquettes/signalement/pc/pc-signalement-motif-manquant.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Erreur d'envoi | [mobile-signalement-erreur-envoi](maquettes/signalement/mobile/mobile-signalement-erreur-envoi.webp), [pc-signalement-erreur-envoi](maquettes/signalement/pc/pc-signalement-erreur-envoi.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Signalement envoyé | [mobile-signalement-envoye](maquettes/signalement/mobile/mobile-signalement-envoye.webp), [pc-signalement-envoye](maquettes/signalement/pc/pc-signalement-envoye.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

### 7.2 Profil : modifier ses informations, voir ses badges, supprimer son compte

```mermaid
flowchart TD
    AC["Accueil"]:::ok -- "Avatar" --> MA["Menu de l'avatar"]:::ko
    MA -- "Mon profil" --> PR["Profil"]:::ko
    PR -- "Modifier" --> MI["Modifier ses informations"]:::ko
    MI -- "Champ invalide" --> MIE["Modification avec erreurs"]:::ok
    MI -- "Enregistré" --> PR
    PR --> BA["Mes badges"]:::ko
    PR -- "Supprimer mon compte" --> SC["Confirmation de suppression"]:::ko
    SC -- "Annuler" --> PR
    SC -- "Confirmer" --> CS["Compte supprimé"]:::ko
    CS --> CO["Connexion"]:::ok
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Menu de l'avatar (profil, déconnexion) | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Profil | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Modifier ses informations | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Modification avec erreurs | Pas de maquette dédiée : même principe que [mobile-nouveau-mot-de-passe-non-conforme](maquettes/connexion/mobile/mobile-nouveau-mot-de-passe-non-conforme.webp) (bordure rouge et message sous le champ concerné) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |
| Mes badges | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Confirmation de suppression du compte | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Compte supprimé | Aucune | | $\color{red}{\textsf{Manquante}}$ |

### 7.3 Se déconnecter et session expirée


```mermaid
flowchart TD
    MA["Menu de l'avatar"]:::ko -- "Se déconnecter" --> CO["Connexion"]:::ok
    X["N'importe quel écran"] -- "Session expirée" --> SE["Session expirée"]:::ok
    SE -- "Se connecter" --> CO
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Session expirée | [mobile-session-expiree](maquettes/erreurs/mobile/mobile-session-expiree.webp), [pc-session-expiree](maquettes/erreurs/pc/pc-session-expiree.webp) | Mobile, PC | $\color{green}{\textsf{Faite}}$ |

### 7.4 Pages d'erreur

| Cas | Écran | Maquette | État |
| --- | --- | --- | --- |
| Page interdite (chasse d'un autre, étape future, page Admin) | Erreur 403 | [mobile-erreur-403](maquettes/erreurs/mobile/mobile-erreur-403.webp), [pc-erreur-403](maquettes/erreurs/pc/pc-erreur-403.webp) | $\color{green}{\textsf{Faite}}$ |
| Page introuvable | Erreur 404 | [mobile-erreur-404](maquettes/erreurs/mobile/mobile-erreur-404.webp), [pc-erreur-404](maquettes/erreurs/pc/pc-erreur-404.webp) | $\color{green}{\textsf{Faite}}$ |
| Erreur du serveur ou perte du réseau | Erreur générale, sans détail technique (TR-1) | Aucune | $\color{red}{\textsf{Manquante}}$ |

## 8. Admin : traiter les signalements

```mermaid
flowchart TD
    AC["Accueil"]:::ok -- "Menu Admin" --> LS["Liste des signalements"]:::ko
    LS -- "Aucun signalement" --> L0["Liste vide"]:::ko
    LS -- "Ouvrir" --> DS["Détail d'un signalement"]:::ko
    DS -- "Bannir le compte" --> CB["Confirmation du bannissement"]:::ko
    CB -- "Annuler" --> DS
    CB -- "Confirmer" --> BO["Compte banni avec succès"]:::ko
    BO --> LS
    BO -. "E-mail aux joueurs en cours" .-> MAIL["Texte de l'e-mail de suppression de participation"]:::ko
    classDef default fill:#ffffff,stroke:#999999,color:#333333
    classDef ok fill:#ffffff,stroke:#1b7a3d,stroke-width:2px,color:#0b3d1f
    classDef ko fill:#ffffff,stroke:#c0392b,stroke-width:2px,color:#5c1a12
```

| Écran | Maquette | Versions | État |
| --- | --- | --- | --- |
| Accès Admin dans le menu | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Liste des signalements | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Liste vide | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Détail d'un signalement | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Confirmation du bannissement | Aucune | | $\color{red}{\textsf{Manquante}}$ |
| Compte banni avec succès | Aucune | | $\color{red}{\textsf{Manquante}}$ |