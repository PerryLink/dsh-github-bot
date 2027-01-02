# dsh-github-bot

**Lassen Sie Ihren Agenten GitHub-PRs, Reviews, Issues und CI direkt bearbeiten – jeder Schreibvorgang wartet auf menschliche Freigabe und Tokens landen nie in Logs.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1` im PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Community-Plugin, nicht mit DeepSeek verbunden · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | Deutsch | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![Freigabe-Lebenszyklus von dsh-github-bot: PR-Erstellung, Review-Posting, Update und Merge stoppen am tools/pre-execute-Gate](docs/assets/dsh-github-bot-hero-en-light.webp)

## Überblick

`dsh-github-bot` integriert GitHub Pull Requests, Code-Reviews, Issues, Repository-Inspektion und CI-Status-Gates in DeepSeek Harness. Lese-Tools funktionieren sofort, während jedes zustandsändernde Schreib-Tool am `tools/pre-execute`-Freigabe-Gate auf menschliche Bestätigung wartet. GitHub-Tokens werden pro Operation aufgelöst und niemals protokolliert.

![Interaktive Demo von dsh-github-bot](docs/assets/dsh-github-bot-demo.gif)

## Schnellstart

1. Plugin in Ihr DSH-Profil installieren:

```sh
dsh plugin --profile web add dsh-github-bot
```

2. GitHub-Token über `dsh-credentials` (empfohlen) oder Umgebungsvariablen (`GITHUB_TOKEN` / `GH_TOKEN`) hinterlegen und das Profil neu starten.
3. Mit `gh_review` einen PR prüfen oder mit `gh_checks` den CI-Status abfragen und Schreibaktionen wie `review_post` oder `pr_create` im Freigabedialog bestätigen.

## Kernfunktionen

- **Freigabepflichtige Schreibaktionen**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment` und `issue_close` erfordern standardmäßig menschliche Zustimmung.
- **Sofort nutzbare Lese-Tools**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search` und `gh_checks` prüfen Diffs, Issues, Dateien und CI-Läufe ohne Änderungen.
- **Deterministische Review-Engine & CI-Gate**: `/ci` und `ci_run` führen strukturierte PR-Reviews aus, posten idempotente Inline-Kommentare und melden Status-Check-Urteile – inklusive GitHub Actions Composite Action (`action.yml`) und Polling-Review-Bot.
- **Token-Isolation pro Aufruf & Retry**: Löst Zugangsdaten pro Operation auf und nutzt automatisches Backoff bei HTTP-429-Ratenlimits.

## Funktionsweise

![Architektur und Freigabefluss von dsh-github-bot](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. Leseanfragen lösen das Token pro Aufruf auf, fragen die GitHub-API ab und liefern durch `maxDiffChars` begrenzte Zusammenfassungen.
2. Schreibanfragen gelangen in `tools/pre-execute`, zeigen Ziel-Repository und Änderungszusammenfassung an und laufen erst nach Freigabe.
3. Die CI-Review-Engine prüft Diffs deterministisch und meldet Status-Urteile ohne doppelte Kommentare oder gespeicherte Geheimnisse.

## Befehle, Tools & UI

- **Slash-Befehl**: `/ci` — führt die Review-Engine für den gewünschten PR aus, postet idempotente Inline-Kommentare und veröffentlicht das Status-Check-Urteil.
- **Lese-Tools**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **Freigabepflichtige Schreib-Tools**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **CI-Tool**: `ci_run`.
- **Web-UI**: Integration in DSH-Plugin-Manager, Einstellungen und UI-Slots für Token-Konfiguration und Freigabekarten.

## Konfiguration

Wichtige Schlüssel (vollständige Referenz unter [docs/configuration.md](docs/configuration.md)):

| Schlüssel | Zweck |
| --- | --- |
| `tokenSource` | Zugangsdatenquelle (`dsh-credentials`, Umgebungsvariable usw.) |
| `tokenRef` | Referenzschlüssel in `dsh-credentials` |
| `defaultOwnerRepo` | Standardwert `owner/repo` bei Auslassung |
| `autoCommit` | Ob lokale Commits vor der PR-Erstellung automatisch vorbereitet werden dürfen |
| `maxDiffChars` | Maximales Diff-Zeichenbudget für die Review-Engine |
| `reviewMode` | Prüfungsstrenge und Ausgabestil |
| `allowedActions` | Explizite Positivliste erlaubter GitHub-Operationen |
| `allowUnattendedFullAccess` | Standardmäßig deaktiviert; hält alle Schreib-Tools hinter menschlicher Freigabe |
| `enableWriteTools` | Hauptschalter für die Registrierung von Schreib-Tools |
| `ci` | Optionen für CI-Review-Engine, Polling-Bot und Status-Check-Gate |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- Deklarierte Fähigkeiten: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Schreib-Tools werden durch `tools/pre-execute` geschützt; `allowUnattendedFullAccess` ist standardmäßig `false`.
- Tokens werden pro Aufruf aufgelöst und aus Logs sowie Fehlern entfernt; siehe [SECURITY.md](SECURITY.md) und [PRIVACY.md](PRIVACY.md).
- Große Diffs oberhalb von `maxDiffChars` werden deterministisch gekürzt.

## Kompatibilität

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (verifiziert auf `0.4.1-alpha.1` PTC-Modus; Peer-Bereich deckt auch `0.3.x` ab).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Plattform**: DSH Web-Client (`platform: "web"`) sowie GitHub Actions Composite Action (`action.yml`).

## Erweiterungen & fortgeschrittene Nutzung

- Nutzen Sie `action.yml` in GitHub-Actions-Workflows als deterministisches PR-Review-Gate.
- Kombinieren Sie `enableWriteTools: false` mit `allowedActions` für strikte Nur-Lese-Audit-Profile.
- Weitere Optionen und Historie finden Sie in [docs/configuration.md](docs/configuration.md) und [CHANGELOG.md](CHANGELOG.md).

## FAQ

- **Werden Tokens in DSH-Logs gespeichert?** Nein. Zugangsdaten werden pro Anfrage aufgelöst und aus Logs entfernt.
- **Kann ich reine Lese-Reviews ohne Merge-Rechte nutzen?** Ja, mit `enableWriteTools: false` oder eingeschränkten `allowedActions`.
- **Wie werden GitHub-API-Ratenlimits behandelt?** HTTP 429 löst automatisches Backoff mit Wiederholung aus.

## Ökosystem & Interoperabilität

- Basiert auf `@perrylink/dsh-core` und Standard-DSH-Diensten (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`).
- Ergänzt die lokalen Review- und Verifizierungs-Plugins der PerryLink-DSH-Suite nahtlos.

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
