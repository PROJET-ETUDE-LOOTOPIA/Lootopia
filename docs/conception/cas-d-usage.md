# Diagrammes de cas d'usage - Lootopia

| | |
| --- | --- |
| **Document** | Diagrammes de cas d'usage, Lootopia (MVP) |
| **Version** | 0.3 (brouillon) |
| **Date** | 15/12/2026 |
| **Statut** | À relire et valider par l'équipe |
| **Documents liés** | [Cahier des charges](../cadrage/cahier-des-charges.md), [Journal des décisions](../cadrage/journal-des-decisions.md), document des routes de l'API (`docs/conception/api.md`, en cours de relecture) |

### Historique des versions

| Version | Date | Modifications |
| --- | --- | --- |
| 0.1 | 27/11/2026 | Création : vue d'ensemble, un diagramme par acteur, double rôle Joueur et Organisateur, points à valider CU-1 à CU-3 |
| 0.2 | 15/12/2026 | CU-2 : ajout de « Se déconnecter », « Confirmer son e-mail », « Accéder à Mes chasses » et « Accéder à Mes participations ». CU-3 : « Voir les chasses », « Rejoindre une chasse » et « Créer une chasse » rattachés à l'Utilisateur connecté, comme dans les routes de l'API. CU-1 reste ouvert |
| 0.3 | 15/12/2026 | CU-1 : un Admin peut supprimer son propre compte (réponse de l'équipe sur la PR #61). CU-2 et CU-3 confirmés en l'état par l'équipe, modifiables plus tard |

Ce document décrit ce que chaque acteur peut faire dans l'application. Il s'appuie sur la section 2 (acteurs, rôles et permissions), la section 3.2 (règles métier) et la section 4 (spécifications fonctionnelles) du cahier des charges. Les identifiants `US-x.y` et `RMx` renvoient au cahier des charges. Les identifiants de routes (`A6`, `O12`, etc.) renvoient au document des routes de l'API.

Déclaration d'usage de l'IA : ce document a été rédigé avec l'aide de Claude (Anthropic) à partir du cahier des charges, du document des routes de l'API et de la liste des acteurs fournie par l'équipe. Il est à relire et valider par l'équipe.

## Table des matières

- [1. Acteurs](#1-acteurs)
- [2. Lecture des diagrammes](#2-lecture-des-diagrammes)
- [3. Vue d'ensemble](#3-vue-densemble)
- [4. Diagrammes par acteur](#4-diagrammes-par-acteur)
  - [4.1 Visiteur](#41-visiteur)
  - [4.2 Utilisateur connecté](#42-utilisateur-connecté)
  - [4.3 Joueur](#43-joueur)
  - [4.4 Organisateur](#44-organisateur)
  - [4.5 Admin](#45-admin)
- [5. Double rôle Joueur et Organisateur](#5-double-rôle-joueur-et-organisateur)
- [6. Points à valider](#6-points-à-valider)

## 1. Acteurs

| Acteur | Description | Nature |
| --- | --- | --- |
| Visiteur | Personne non connectée. | Absence de session |
| Utilisateur connecté | Toute personne authentifiée, quel que soit son type de compte. | Session active |
| Joueur | Utilisateur connecté qui a rejoint une chasse. | Rôle par chasse (RM2, RM10) |
| Organisateur | Utilisateur connecté qui a créé une chasse. | Rôle par chasse (RM1, RM10) |
| Admin | Utilisateur connecté dont le compte est de type Admin. Ce type n'est jamais proposé à l'inscription. | Type de compte (section 2) |

Il n'existe pas de rôle global Joueur ou Organisateur. Un même utilisateur est Organisateur des chasses qu'il a créées et Joueur des chasses qu'il a rejointes (RM10). Ce rôle par chasse s'applique aussi à un Admin (section 2 du cahier des charges).

C'est donc l'Utilisateur connecté qui voit les chasses, en rejoint une ou en crée une. Il devient Joueur de la chasse qu'il rejoint, et Organisateur de la chasse qu'il crée. Les cas d'usage du Joueur et de l'Organisateur ne portent que sur une chasse où il a déjà ce rôle.

## 2. Lecture des diagrammes

Les diagrammes sont écrits en Mermaid, qui n'a pas de type « cas d'usage » natif. La notation UML est donc reproduite ainsi :

| Élément UML | Représentation |
| --- | --- |
| Acteur | Rectangle aux coins arrondis, fond foncé |
| Cas d'usage | Forme ovale (stade) |
| Frontière du système | Cadre « Système Lootopia » |
| Association acteur et cas d'usage | Trait plein |
| Généralisation entre acteurs | Flèche en pointillés libellée « hérite de », de l'acteur spécialisé vers l'acteur général |

Un acteur spécialisé peut réaliser tous les cas d'usage de l'acteur général. Par exemple, un Joueur est un Utilisateur connecté, il peut donc signaler une chasse ou supprimer son compte.

## 3. Vue d'ensemble

```mermaid
flowchart LR
    V("Visiteur"):::acteur
    U("Utilisateur connecté"):::acteur
    J("Joueur"):::acteur
    O("Organisateur"):::acteur
    A("Admin"):::acteur

    J -.->|hérite de| U
    O -.->|hérite de| U
    A -.->|hérite de| U

    subgraph S["Système Lootopia"]
        direction TB
        V1(["S'inscrire"])
        V2(["Se connecter"])
        V3(["Réinitialiser un mot de passe oublié"])
        V4(["Confirmer son e-mail"])

        U1(["Se déconnecter"])
        U2(["Voir les chasses"])
        U3(["Rejoindre une chasse"])
        U4(["Créer une chasse"])
        U5(["Accéder à Mes chasses"])
        U6(["Accéder à Mes participations"])
        U7(["Signaler une chasse ou un organisateur"])
        U8(["Supprimer son compte"])

        J1(["Valider les étapes"])
        J2(["Voir son résultat"])
        J3(["Reprendre une chasse"])

        O1(["Ajouter des étapes"])
        O2(["Tester la chasse en mode essai"])
        O3(["Publier la chasse"])
        O4(["Suivre les participants"])

        A1(["Voir les signalements"])
        A2(["Bannir un compte"])
    end

    V --- V1
    V --- V2
    V --- V3
    V --- V4

    U --- V4
    U --- U1
    U --- U2
    U --- U3
    U --- U4
    U --- U5
    U --- U6
    U --- U7
    U --- U8

    J --- J1
    J --- J2
    J --- J3

    O --- O1
    O --- O2
    O --- O3
    O --- O4

    A --- A1
    A --- A2

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

## 4. Diagrammes par acteur

### 4.1 Visiteur

```mermaid
flowchart LR
    V("Visiteur"):::acteur

    subgraph S["Système Lootopia"]
        direction TB
        V1(["S'inscrire"])
        V2(["Se connecter"])
        V3(["Réinitialiser un mot de passe oublié"])
        V4(["Confirmer son e-mail"])
    end

    V --- V1
    V --- V2
    V --- V3
    V --- V4

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

| Cas d'usage | Description et règles | Référence |
| --- | --- | --- |
| S'inscrire | Création d'un compte avec pseudo, e-mail et mot de passe, ou via Google. Aucun rôle à choisir. Le message « un e-mail est envoyé » s'affiche que l'adresse soit déjà utilisée ou non. Un lien de confirmation de l'e-mail est envoyé. | US-1.1, routes A1 et A5 |
| Se connecter | Connexion par e-mail et mot de passe, ou via Google. Message générique si les identifiants sont invalides. Un compte supprimé ou banni ne peut pas se connecter. | US-1.2, routes A4 et A5 |
| Réinitialiser un mot de passe oublié | Demande par e-mail, lien à usage unique et à durée limitée. La réponse ne confirme pas l'existence du compte. Toutes les sessions actives sont invalidées après la réinitialisation. | US-1.6, routes A8 et A9 |
| Confirmer son e-mail | Ouverture du lien de confirmation reçu après l'inscription, à usage unique et à durée limitée. Le lien fonctionne avec ou sans session, ce cas d'usage est donc aussi rattaché à l'Utilisateur connecté. Le compte reste utilisable avant confirmation, avec un rappel affiché. | US-1.5, route A2 |

### 4.2 Utilisateur connecté

Ces cas d'usage sont accessibles à toute personne connectée, donc aussi au Joueur, à l'Organisateur et à l'Admin par généralisation.

```mermaid
flowchart LR
    U("Utilisateur connecté"):::acteur
    J("Joueur"):::acteur
    O("Organisateur"):::acteur
    A("Admin"):::acteur

    J -.->|hérite de| U
    O -.->|hérite de| U
    A -.->|hérite de| U

    subgraph S["Système Lootopia"]
        direction TB
        V4(["Confirmer son e-mail"])
        U1(["Se déconnecter"])
        U2(["Voir les chasses"])
        U3(["Rejoindre une chasse"])
        U4(["Créer une chasse"])
        U5(["Accéder à Mes chasses"])
        U6(["Accéder à Mes participations"])
        U7(["Signaler une chasse ou un organisateur"])
        U8(["Supprimer son compte"])
    end

    U --- V4
    U --- U1
    U --- U2
    U --- U3
    U --- U4
    U --- U5
    U --- U6
    U --- U7
    U --- U8

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

| Cas d'usage | Description et règles | Référence |
| --- | --- | --- |
| Confirmer son e-mail | Même cas d'usage que pour le Visiteur (section 4.1). Depuis une session, l'utilisateur peut aussi redemander un lien si le précédent a expiré ou a déjà servi. | US-1.5, routes A2 et A3 |
| Se déconnecter | La déconnexion invalide la session. | US-1.2, route A6 |
| Voir les chasses | Liste paginée des chasses publiées (20 par page) et détail d'une chasse. Aucun brouillon, aucune chasse privée, en fermeture ou fermée dans la liste. Le détail n'affiche jamais le contenu des étapes ni les réponses. | US-2.1, US-2.2, routes C1 et C2 |
| Rejoindre une chasse | L'utilisateur devient Joueur de cette chasse. Impossible sur sa propre chasse (403). Une seule participation par joueur et par chasse, une chasse terminée ne se rejoue pas (409). Une chasse privée se rejoint uniquement par son lien ou son code d'invitation. Une chasse en fermeture ne peut plus être rejointe. | US-4.1, RM2, RM14, RM15, route P1 |
| Créer une chasse | Création en brouillon avec un titre (3 à 100 caractères) et une description (jusqu'à 1 000 caractères). L'utilisateur devient Organisateur de cette chasse. | US-3.1, RM1, route O1 |
| Accéder à Mes chasses | Liste des chasses que l'utilisateur a créées, avec leur statut et leur nombre de participants. Seules les siennes. | US-1.3, US-3.4, route O12 |
| Accéder à Mes participations | Liste des chasses que l'utilisateur a rejointes, avec l'accès à la reprise ou au résultat. | US-1.3, US-5.2, route P6 |
| Signaler une chasse ou un organisateur | Motif obligatoire. Aucune action automatique sur la chasse ou le compte signalé : le traitement est manuel, par un Admin. | US-7.1, route S1 |
| Supprimer son compte | Confirmation explicite avec un avertissement sur ce qui sera perdu. Suppression définitive, en tout ou rien. Les conséquences sur les chasses et les participations suivent RM11. | US-1.4, RM11, route A10 |

### 4.3 Joueur

Ces cas d'usage portent sur une chasse que l'utilisateur a rejointe (section 4.2, « Rejoindre une chasse »).

```mermaid
flowchart LR
    J("Joueur"):::acteur

    subgraph S["Système Lootopia"]
        direction TB
        J1(["Valider les étapes"])
        J2(["Voir son résultat"])
        J3(["Reprendre une chasse"])
    end

    J --- J1
    J --- J2
    J --- J3

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

| Cas d'usage | Description et règles | Référence |
| --- | --- | --- |
| Valider les étapes | Seule l'étape courante est visible. Les étapes se valident dans l'ordre. La comparaison se fait côté serveur, la réponse attendue n'est jamais envoyée au navigateur. Une mauvaise réponse ne change pas l'état et ne verrouille pas le joueur. | US-4.2, US-4.3, US-4.5, RM5, RM6, RM9, routes P2 et P3 |
| Voir son résultat | La validation de la dernière étape termine la participation. Le récapitulatif affiche le temps total, les étapes franchies, le nombre d'essais et le badge. Il reste consultable plus tard. | US-5.1, US-5.2, RM7, route P5 |
| Reprendre une chasse | Après une déconnexion, le joueur retrouve l'étape courante exacte. L'état est conservé côté serveur. | US-4.4, route P2 |

### 4.4 Organisateur

Ces cas d'usage portent sur une chasse que l'utilisateur a créée (section 4.2, « Créer une chasse »).

```mermaid
flowchart LR
    O("Organisateur"):::acteur

    subgraph S["Système Lootopia"]
        direction TB
        O1(["Ajouter des étapes"])
        O2(["Tester la chasse en mode essai"])
        O3(["Publier la chasse"])
        O4(["Suivre les participants"])
    end

    O --- O1
    O --- O2
    O --- O3
    O --- O4

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

| Cas d'usage | Description et règles | Référence |
| --- | --- | --- |
| Ajouter des étapes | Chaque étape a un titre, une consigne, une réponse attendue et une position. Ordre modifiable et suppression possible tant que la chasse est en brouillon. Les étapes ne sont plus modifiables après la publication. | US-3.2, RM8, routes O3 à O7 |
| Tester la chasse en mode essai | Uniquement sur une chasse en brouillon dont il est l'Organisateur. Parcours identique à celui d'un Joueur, sans participation ni résultat enregistré. | US-3.5, RM13, routes O8 et O9 |
| Publier la chasse | Refusée sans titre ou sans étape. Publication possible en mode privé avec un code d'invitation de 6 caractères. Date de fermeture optionnelle, en heure de Paris. | US-3.3, US-3.6, US-3.7, RM4, RM14, RM15, route O10 |
| Suivre les participants | Liste des participants de ses propres chasses : pseudo, étape atteinte, statut, date de début, temps total si terminé. Filtre par statut et compteurs. 403 sur la chasse d'un autre. | US-6.1, US-6.2, route O13 |

### 4.5 Admin

```mermaid
flowchart LR
    A("Admin"):::acteur

    subgraph S["Système Lootopia"]
        direction TB
        A1(["Voir les signalements"])
        A2(["Bannir un compte"])
    end

    A --- A1
    A --- A2

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

| Cas d'usage | Description et règles | Référence |
| --- | --- | --- |
| Voir les signalements | Liste des signalements : chasse ou compte signalé, motif, auteur, date. 403 pour un compte qui n'est pas de type Admin. | US-7.2, route S2 |
| Bannir un compte | Confirmation explicite. Bannissement définitif, le compte ne peut plus se connecter. Un e-mail est envoyé à chaque joueur dont une participation en cours est supprimée. Les autres conséquences suivent RM12. | US-7.3, RM12, route S3 |

## 5. Double rôle Joueur et Organisateur

Joueur et Organisateur ne sont pas des types de compte mais des rôles portés sur une chasse. Le diagramme ci-dessous montre un même utilisateur qui organise une chasse A et joue une chasse B créée par quelqu'un d'autre.

```mermaid
flowchart LR
    U("Utilisateur connecté X"):::acteur

    subgraph S["Système Lootopia"]
        direction TB
        CA["Chasse A, créée par X"]
        CB["Chasse B, créée par un autre utilisateur"]
    end

    U -->|Organisateur| CA
    U -->|Joueur| CB
    U -.->|ne peut pas la rejoindre| CA

    classDef acteur fill:#2b3a55,stroke:#2b3a55,color:#ffffff
```

Règles associées :

- Créer une chasse rend son créateur Organisateur de cette chasse uniquement (RM1).
- Rejoindre une chasse rend l'utilisateur Joueur de cette chasse uniquement (RM2).
- Un Organisateur ne peut pas rejoindre sa propre chasse (US-4.1, réponse 403).
- Un Admin peut aussi être Organisateur ou Joueur, selon les mêmes règles (section 2 et matrice 2.1 du cahier des charges).

## 6. Points à valider

| Réf. | Point | Statut | Décision ou question |
| --- | --- | --- | --- |
| CU-1 | Suppression du compte par un Admin | Décidé en v0.3 | Un Admin peut supprimer son propre compte, comme tout Utilisateur connecté (réponse de l'équipe sur la PR #61). C'est ce que montrent déjà les diagrammes par généralisation, et ce que permet la route A10 (`DELETE /api/me`). La question voisine « un Admin peut-il bannir un autre Admin, ou lui-même ? » reste ouverte dans le document des routes de l'API (point P6). |
| CU-2 | Cas d'usage du cahier absents de la liste initiale | Traité en v0.2, confirmé en v0.3 | Les routes de l'API les prévoient tous en priorité Must. Ajoutés : « Se déconnecter » (A6), « Confirmer son e-mail » (A2, A3), « Accéder à Mes chasses » (O12) et « Accéder à Mes participations » (P6). La connexion via Google reste décrite dans « S'inscrire » et « Se connecter » (A5). Confirmé en l'état par l'équipe sur la PR #61, modifiable plus tard. |
| CU-3 | Acteur des cas « Rejoindre une chasse » et « Créer une chasse » | Traité en v0.2, confirmé en v0.3 | Les routes P1 et O1 sont ouvertes à l'Utilisateur connecté, et la matrice 2.1 du cahier des charges dit de même. Les deux cas sont rattachés à l'Utilisateur connecté, ainsi que « Voir les chasses » (route C1, même raisonnement). Confirmé en l'état par l'équipe sur la PR #61, modifiable plus tard. |
