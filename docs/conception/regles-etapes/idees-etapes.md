# Lootopia - Idées de types d'étapes

| | |
| --- | --- |
| **Document** | Idées de types d'étapes pour une chasse, Lootopia |
| **Version** | 0.1 (brouillon) |
| **Date** | 14/12/2026 |
| **Statut** | Propositions à discuter en équipe |
| **Rédacteur** | Alexis Ballenghien |
| **Issue** | [#22 Idées d'étapes pour la chasse](https://github.com/PROJET-ETUDE-LOOTOPIA/Lootopia/issues/22) |
| **Documents liés** | [Règles de l'étape QCM](qcm.md), [Cahier des charges](../../cadrage/cahier-des-charges.md), [Routes de l'API](../api.md) (branche `docs/49-routes-api`) |

L'issue #22 demande des types d'étapes amusants, en lien avec une chasse au trésor, et faciles à paramétrer par un organisateur. Ce document rassemble les idées déjà proposées dans l'équipe et en ajoute deux, puis donne pour chacune un avis côté back : comment le serveur la valide **sans jamais envoyer la réponse au navigateur** (RM6), et ce qu'elle demanderait à l'API et au modèle de données.

Rien ici n'est décidé. Le cahier des charges v1.4 ne prévoit qu'une étape à réponse texte (US-3.2, RM9). Tout nouveau type d'étape est donc **après MVP**, sauf décision contraire de l'équipe, qui devra alors mettre à jour le cahier des charges et le modèle de données.

Déclaration d'usage de l'IA : ce document a été rédigé avec l'aide de Claude (Anthropic) à partir de l'issue #22, de ses commentaires et des règles de l'étape QCM. Il a été relu par son rédacteur, conformément à la [politique d'usage de l'IA](../../cadrage/politique-IA.md).

**Table des matières**

- [1. Idées rassemblées](#1-idées-rassemblées)
- [2. Fiches par type d'étape](#2-fiches-par-type-détape)
- [3. Ce que tous les types ont en commun côté back](#3-ce-que-tous-les-types-ont-en-commun-côté-back)
- [4. Comparaison et avis](#4-comparaison-et-avis)
- [5. Questions pour l'équipe](#5-questions-pour-léquipe)

## 1. Idées rassemblées

| Type | Origine |
| --- | --- |
| Énigme à réponse libre | Cahier des charges v1.4 (US-3.2, RM9) : seul type du MVP |
| QCM | Règles rédigées dans [qcm.md](qcm.md), avec maquettes (`docs/conception/maquettes/etape_qcm/`) |
| Cadenas à code | Commentaire d'Elias sur l'issue #22 (24/11/2026) |
| Mastermind | Commentaire d'Elias sur l'issue #22 |
| Motus (ou Tusmo) | Commentaire d'Elias sur l'issue #22 |
| Remettre dans l'ordre | Proposition de ce document |
| Anagramme | Proposition de ce document |

## 2. Fiches par type d'étape

### 2.1 Énigme à réponse libre (MVP)

- **Principe** : une consigne (indice ou énigme), le joueur saisit une réponse.
- **L'organisateur renseigne** : titre, consigne, réponse attendue (US-3.2).
- **Validation par le serveur** : comparaison de la saisie normalisée avec la réponse attendue normalisée (RM9).
- **Le serveur renvoie** : bonne ou mauvaise réponse, et l'étape suivante en cas de succès.
- **Avis back** : déjà décrit par les routes P2 et P3 de [api.md](../api.md). C'est la base des autres types.

### 2.2 QCM

- **Principe** : décrit dans [qcm.md](qcm.md) : 5 à 10 questions de 2 à 4 réponses, une tentative par question, points et chronomètre.
- **Validation par le serveur** : le serveur garde la bonne réponse de chaque question, enregistre l'heure d'affichage de la question et compare le choix reçu. Une réponse reçue après le temps imparti compte comme un temps écoulé (« le serveur fait foi pour le temps », qcm.md section 4).
- **Le serveur renvoie** : le résultat de la question, puis la bonne réponse **révélée seulement après la réponse ou la fin du temps** (point S15 du document de sécurité), et la question suivante.
- **Avis back** : le type le plus coûteux. Il demande des tables pour les questions et leurs réponses, un enregistrement par question répondue, la gestion du temps côté serveur et des points, que le cahier des charges ne prévoit pas. Il pose aussi une question sur RM5 : le QCM fait toujours avancer le joueur, même avec 0 point. Détail dans la section 11 de [api.md](../api.md).

### 2.3 Cadenas à code

- **Principe** : le joueur fait tourner des molettes (chiffres, lettres ou symboles) pour trouver une combinaison. Les indices peuvent être cachés dans les étapes précédentes (idée d'Elias).
- **L'organisateur renseigne** : la consigne, la combinaison, et le type de molettes (chiffres, lettres ou symboles).
- **Validation par le serveur** : la combinaison reçue est comparée à la combinaison attendue, exactement comme une réponse texte. Les molettes ne sont qu'une façon de saisir la réponse côté front.
- **Le serveur renvoie** : bonne ou mauvaise combinaison, comme pour une énigme.
- **Avis back** : le plus simple à ajouter, car il réutilise presque tout de la réponse texte. Point d'attention : un code court se devine en essayant toutes les combinaisons (10 000 pour 4 chiffres). Le limiteur de débit des réponses (section 5.1 du cahier) est donc indispensable, et une longueur minimale de combinaison serait à fixer.

### 2.4 Mastermind

- **Principe** : le joueur propose une combinaison de couleurs ou de symboles. Pour chaque essai, il apprend combien sont bien placés et combien sont présents mais mal placés.
- **L'organisateur renseigne** : la longueur de la combinaison, les symboles possibles, la combinaison secrète, et éventuellement un nombre d'essais maximum.
- **Validation par le serveur** : le serveur calcule le nombre de bien placés et de mal placés à partir de la combinaison secrète, qu'il ne renvoie jamais.
- **Le serveur renvoie** : ces deux nombres, et la réussite quand tout est bien placé.
- **Avis back** : un calcul simple, sans donnée nouvelle à stocker si le front garde l'historique des essais affichés (la saisie du joueur n'est pas stockée, modèle de données section 1). Le retour donne des indices, ce qui est le principe du jeu et reste conforme à RM6 tant que la combinaison n'est jamais envoyée.

### 2.5 Motus (ou Tusmo)

- **Principe** : le joueur doit trouver un mot. Pour chaque essai, chaque lettre est marquée bien placée, présente ailleurs ou absente. La première lettre peut être donnée.
- **L'organisateur renseigne** : le mot à trouver, la consigne, et le nombre d'essais maximum.
- **Validation par le serveur** : comme pour le Mastermind, le serveur calcule le résultat lettre par lettre sans renvoyer le mot. La normalisation de RM9 (casse, accents) s'applique aux lettres.
- **Le serveur renvoie** : l'état de chaque lettre de l'essai, et la réussite quand le mot est trouvé. La longueur du mot et la première lettre éventuelle sont données au début de l'étape.
- **Avis back** : proche du Mastermind. Vérifier que chaque essai est un vrai mot français demanderait un dictionnaire dans le projet : à éviter pour une première version (accepter tout mot de la bonne longueur).

### 2.6 Remettre dans l'ordre (proposition)

- **Principe** : le joueur reçoit des éléments mélangés (étapes d'un récit, dates, morceaux d'une carte) et doit les remettre dans le bon ordre.
- **L'organisateur renseigne** : la liste des éléments, dans le bon ordre.
- **Validation par le serveur** : le serveur mélange les éléments avant de les envoyer, chacun avec un identifiant qui ne révèle pas sa position, puis compare l'ordre reçu à l'ordre attendu.
- **Le serveur renvoie** : bon ou mauvais ordre. Pour rester simple, pas d'indication sur les éléments bien placés.
- **Avis back** : simple. Attention à ne pas envoyer les éléments dans l'ordre attendu ni avec un identifiant qui suit cet ordre, sinon la réponse se lit dans la requête.

### 2.7 Anagramme (proposition)

- **Principe** : le joueur reçoit les lettres mélangées d'un mot ou d'une expression liée à la chasse et doit le reconstituer.
- **L'organisateur renseigne** : le mot ou l'expression.
- **Validation par le serveur** : le serveur mélange les lettres avant de les envoyer, puis compare la réponse comme une réponse texte (RM9).
- **Le serveur renvoie** : bonne ou mauvaise réponse.
- **Avis back** : très simple. Les lettres mélangées ne sont pas la réponse mais permettent de la deviner : c'est le principe du jeu, et c'est accepté par RM6 tant que la réponse elle-même n'est pas envoyée.

## 3. Ce que tous les types ont en commun côté back

Si l'équipe ajoute des types d'étape, une même structure peut tous les porter :

- **Un type par étape** : une colonne `type` dans `steps` (`text`, `code`, `mastermind`, `word`, `order`, `anagram`, `quiz`), et une configuration propre au type.
- **Une partie publique et une partie secrète** : ce que le joueur peut voir (consigne, longueur du mot, symboles possibles, éléments mélangés) est séparé de ce qui permet de valider (réponse, combinaison, ordre attendu). Seule la partie publique sort de l'API, ce qu'un test vérifie (section 5.1 du cahier).
- **Une seule route de réponse** : la route P3 de [api.md](../api.md) reçoit une réponse dont la forme dépend du type, et renvoie toujours `correct`, plus un `feedback` propre au type (bien placés et mal placés, état des lettres).
- **Un service de validation par type** : une règle, un service (section 5.5 du cahier et `ARCHITECTURE.md`), pour qu'un tiers retrouve où modifier la règle d'un jeu.
- **Le limiteur de débit** s'applique à tous les types, comme aux réponses texte.

## 4. Comparaison et avis

| Type | Effort côté back | Changement du modèle de données | Point de vigilance |
| --- | --- | --- | --- |
| Énigme à réponse libre | Déjà prévu (MVP) | Aucun | Aucun |
| Anagramme | Faible | Type d'étape | Mélange fait par le serveur |
| Cadenas à code | Faible | Type d'étape, type de molettes | Combinaisons courtes faciles à deviner |
| Remettre dans l'ordre | Faible | Type d'étape, liste d'éléments | Ne pas révéler l'ordre dans les identifiants |
| Mastermind | Moyen | Type d'étape, configuration | Calcul du retour |
| Motus | Moyen | Type d'étape, configuration | Dictionnaire à éviter au début |
| QCM | Élevé | Tables de questions et de réponses, réponses par question, points | Temps géré par le serveur, RM5, points absents du cahier |

**Avis côté back (à discuter).** Après le MVP, les types qui réutilisent la validation d'une réponse texte (anagramme, cadenas à code) sont les moins coûteux et permettent de mettre en place la structure commune de la section 3. Mastermind et Motus viennent ensuite. Le QCM, déjà maquetté, est le plus riche mais aussi le plus lourd : s'il reste prioritaire pour l'équipe, il faut d'abord trancher les questions de la section 11 de [api.md](../api.md).

## 5. Questions pour l'équipe

1. Quels types d'étape garder, et lesquels entrent dans le MVP ou seulement après ?
2. Une étape doit-elle toujours bloquer le joueur tant qu'elle n'est pas réussie (RM5), ou certaines peuvent-elles le laisser passer avec un score (comme le QCM) ?
3. Faut-il des points pour tous les types, et les afficher dans le récapitulatif (US-5.2) ?
4. Pour le Motus et le Mastermind, faut-il un nombre d'essais maximum, et que se passe-t-il quand il est atteint, sachant que les erreurs ne doivent pas verrouiller le joueur (US-4.5) ?
