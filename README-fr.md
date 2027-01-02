# dsh-github-bot

**Confiez à votre agent les PR, revues, Issues et vérifications CI GitHub : chaque écriture attend une validation humaine et les jetons n'apparaissent jamais dans les journaux.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (vérifié sur `0.4.1-alpha.1` en mode PTC par défaut) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Plugin communautaire, non affilié à DeepSeek · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | Français | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![Cycle d'approbation de dsh-github-bot : création, publication de revue, mise à jour et fusion de PR s'arrêtent au portail tools/pre-execute](docs/assets/dsh-github-bot-hero-en-light.webp)

## Présentation

`dsh-github-bot` intègre les Pull Requests, revues de code, Issues, recherches de dépôts et portails de statut CI GitHub dans DeepSeek Harness. Les outils en lecture seule fonctionnent immédiatement, tandis que chaque outil d'écriture passe par le portail d'approbation humaine `tools/pre-execute`. Les jetons GitHub sont résolus par opération et jamais inscrits dans les logs ou prompts.

![Démonstration interactive de dsh-github-bot](docs/assets/dsh-github-bot-demo.gif)

## Démarrage rapide

1. Installez le plugin dans votre profil DSH :

```sh
dsh plugin --profile web add dsh-github-bot
```

2. Configurez un jeton GitHub via `dsh-credentials` (recommandé) ou les variables d'environnement (`GITHUB_TOKEN` / `GH_TOKEN`), puis redémarrez le profil.
3. Inspectez une PR avec `gh_review` ou les checks CI avec `gh_checks`, puis approuvez les actions d'écriture comme `review_post` ou `pr_create` dans la carte de validation.

## Fonctionnalités clés

- **Écritures protégées par approbation** : `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment` et `issue_close` demandent toutes une confirmation humaine par défaut.
- **Inspection en lecture seule prête à l'emploi** : `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search` et `gh_checks` consultent diffs, issues, fichiers et checks CI sans modifier le dépôt.
- **Moteur de revue déterministe et portail CI** : Lancez `/ci` ou `ci_run` pour auditer une PR, publier des commentaires en ligne idempotents et émettre un verdict de statut, avec Composite Action GitHub Actions (`action.yml`) et bot de revue par sondage.
- **Isolation des jetons et backoff automatique** : Résout les identifiants à chaque appel et applique une relance exponentielle en cas de réponse HTTP 429.

## Fonctionnement

![Architecture et flux d'approbation de dsh-github-bot](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. Les requêtes en lecture seule résolvent le jeton par appel, interrogent l'API GitHub et retournent des résumés bornés par `maxDiffChars`.
2. Les requêtes d'écriture entrent dans `tools/pre-execute`, affichant le dépôt cible et le résumé avant toute exécution.
3. Le moteur de revue CI évalue les diffs de façon déterministe et publie les statuts sans doublons ni secrets sur disque.

## Commandes, outils et interface

- **Commande slash** : `/ci` — exécute le moteur de revue sur la PR demandée, publie des commentaires en ligne idempotents et transmet le verdict de statut.
- **Outils en lecture seule** : `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **Outils d'écriture avec approbation** : `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **Outil CI** : `ci_run`.
- **Interface Web** : S'intègre au gestionnaire de plugins, aux paramètres et aux slots UI de DSH pour les identifiants et les cartes d'approbation.

## Configuration

Clés principales (référence complète dans [docs/configuration.md](docs/configuration.md)) :

| Clé | Rôle |
| --- | --- |
| `tokenSource` | Source d'identifiants (`dsh-credentials`, variable d'environnement, etc.) |
| `tokenRef` | Clé de référence dans `dsh-credentials` |
| `defaultOwnerRepo` | Dépôt `owner/repo` par défaut si omis |
| `autoCommit` | Autorise la préparation automatique de commits locaux avant création de PR |
| `maxDiffChars` | Budget maximal de caractères de diff transmis au moteur de revue |
| `reviewMode` | Niveau d'exigence et style de revue |
| `allowedActions` | Liste blanche des opérations GitHub autorisées |
| `allowUnattendedFullAccess` | Désactivé par défaut ; garde toute écriture sous validation humaine |
| `enableWriteTools` | Interrupteur principal d'enregistrement des outils d'écriture |
| `ci` | Paramètres du moteur CI, du bot de sondage et du portail de statut |

## Limites de sécurité, permissions et restrictions connues

- Capacités déclarées : `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Les outils d'écriture passent par `tools/pre-execute` et `allowUnattendedFullAccess` vaut `false` par défaut.
- Les jetons sont résolus par opération et masqués dans les journaux ; voir [SECURITY.md](SECURITY.md) et [PRIVACY.md](PRIVACY.md).
- Les diffs dépassant `maxDiffChars` sont tronqués de façon déterministe.

## Compatibilité

- **DSH** : `>=0.4.0-rc.1 <0.5.0-0` (vérifié sur `0.4.1-alpha.1` mode PTC ; compatibilité peer également pour `0.3.x`).
- **Node.js** : `^24.22.3 || >=26.13.1`.
- **Plateforme** : Client web DSH (`platform: "web"`) et Composite Action GitHub Actions (`action.yml`).

## Extensions et usage avancé

- Intégrez `action.yml` dans GitHub Actions pour exécuter le moteur de revue déterministe comme vérification obligatoire.
- Associez `enableWriteTools: false` à `allowedActions` pour un profil d'audit strictement en lecture seule.
- Consultez [docs/configuration.md](docs/configuration.md) et [CHANGELOG.md](CHANGELOG.md) pour les options avancées.

## FAQ

- **Les jetons sont-ils écrits dans les journaux DSH ?** Non. Ils sont résolus par requête et retirés des logs et erreurs.
- **Puis-je utiliser uniquement la revue en lecture seule sans droit de fusion ?** Oui, via `enableWriteTools: false` ou `allowedActions`.
- **Comment sont gérées les limites de débit GitHub ?** Les réponses HTTP 429 déclenchent un backoff et une relance automatiques.

## Écosystème et interopérabilité

- Repose sur `@perrylink/dsh-core` et les services standard DSH (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`).
- Fonctionne harmonieusement avec les autres plugins de revue et de vérification PerryLink pour DSH.

## Développement et licence

```sh
pnpm install
pnpm run check
```

Sous licence [Apache-2.0](LICENSE). Plugin communautaire, non affilié à DeepSeek.
