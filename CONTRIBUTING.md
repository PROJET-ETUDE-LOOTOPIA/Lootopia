# Guide de contribution

Ce document décrit les conventions à suivre pour contribuer au projet Lootopia.

## Cadrage

Le [cahier des charges](docs/cadrage/cahier-des-charges.md) du projet du projet est disponible au niveau de la documentation. Toutes les décisions liées au cadrage et aux différentes prises de décisions modifiant le périmètre du projet sont consignées dans un [journal des décisions](docs/cadrage/journal-des-decisions.md).

Chaque nouvelle décision doit être renseignée dans ce même journal en suivant le mode d'emploi.

## Conventions de nommage des branches

Les branches doivent suivre le format suivant :

```
<type>/<description-courte>
```

Types autorisés :

- `feature/` : ajout d'une nouvelle fonctionnalité
- `fix/` : correction d'un bug
- `hotfix/` : correction urgente sur une version en production
- `refactor/` : refactorisation sans changement de comportement
- `docs/` : modification de la documentation
- `test/` : ajout ou modification de tests
- `chore/` : tâches diverses (configuration, dépendances, outillage)
- `ci/` : tâches liées à l'intégration continue

La description doit être courte, en minuscules, en anglais ou en français (au choix mais rester cohérent dans le projet), avec des mots séparés par des tirets, sans accent ni caractère spécial (uniquement `a-z`, `0-9` et `-`).

Exemples :

```
feature/authentification-utilisateur
fix/erreur-calcul-score
docs/mise-a-jour-readme
```

## Conventions de nommage des commits

Le projet suit la convention [Conventional Commits](https://www.conventionalcommits.org/).

Format :

```
<type>(<scope optionnel>): <description>
```

Types autorisés :

- `feat` : nouvelle fonctionnalité
- `fix` : correction de bug
- `docs` : documentation uniquement
- `style` : mise en forme du code (indentation, espaces, etc.), sans changement de logique
- `refactor` : modification du code sans ajout de fonctionnalité ni correction de bug
- `perf` : amélioration de performance
- `test` : ajout ou correction de tests
- `chore` : tâches de maintenance (configuration, dépendances, outillage)
- `ci` : modification de la configuration d'intégration continue

Règles :

- La description est rédigée à l'impératif présent (ex : "ajoute", "corrige", "supprime").
- La description commence par une minuscule et ne se termine pas par un point.
- La description ne dépasse pas 72 caractères.
- Le scope (entre parenthèses) est optionnel et précise la partie du projet concernée.

Exemples :

```
feat(auth): ajoute la connexion via email
fix(score): corrige le calcul du score final
docs(readme): met a jour les instructions d'installation
chore(deps): met a jour les dependances
```

Pour en savoir plus, n'hésitez pas à consulter la documentation associée : [Git hooks](ci/hooks.md)

## Conventions de nommage des pull requests

Le titre d'une pull request suit le même format que les commits :

```
<type>(<scope optionnel>): <description>
```

Exemple de titre :

```
feat(auth): ajoute la connexion via email
```

## Conventions liées au code

Les conventions s'appliquent à l'ensemble du projet (frontend et backend).

### Nommage des fichiers et dossiers

| Contexte | Convention | Exemple |
| --- | --- | --- |
| Dossiers de features (backend et frontend) | kebab-case | `reinitialisation-mot-de-passe/` |
| Fichiers backend | kebab-case | `compte.service.ts`, `compte.repository.ts` |
| Dossiers et fichiers de composants React | PascalCase | `FormulaireInscription/FormulaireInscription.tsx` |
| Fichiers de pages React | PascalCase avec suffixe `Page` | `InscriptionPage.tsx` |
| Fichiers de hooks | camelCase avec préfixe `use` | `useCompte.ts` |
| Fichiers CSS modules | même nom que le composant associé | `FormulaireInscription.module.css` |

### Nommage dans le code TypeScript

| Element | Convention | Exemple |
| --- | --- | --- |
| Variables et fonctions | camelCase | `findByEmail`, `chasseStatut` |
| Constantes | SCREAMING_SNAKE_CASE | `MAX_TENTATIVES`, `DUREE_SESSION_JOURS` |
| Classes | PascalCase | `NotFoundError` |
| Types et interfaces | PascalCase | `Compte`, `ChassStatut` |
| Enums | PascalCase (nom et valeurs) | `enum ChassStatut { Brouillon, Publie }` |
| Composants React | PascalCase | `FormulaireInscription` |
| Hooks React | camelCase avec préfixe `use` | `useCompte`, `useJeu` |
| Classes CSS modules | camelCase | `.formulaireInscription` |

### Langue

Les termes du domaine métier sont en français dans le code (ex : `chasse`, `etape`, `compte`, `tentative`). Les termes techniques restent en anglais (ex : `service`, `repository`, `router`, `middleware`).
