# dsh-github-bot

**Let your agent handle GitHub PRs, reviews, issues, and CI directly—every write action stops for human approval, and tokens never touch logs.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (verified on `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Community plugin, unaffiliated with DeepSeek · [简体中文](README.md) | English | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![dsh-github-bot approval lifecycle: PR creation, review posting, update, and merge stop at the tools/pre-execute approval gate](docs/assets/dsh-github-bot-hero-en-light.webp)

## Overview

`dsh-github-bot` integrates GitHub pull requests, code reviews, issues, repository inspection, and CI status gates into DeepSeek Harness. Read-only inspection tools work immediately, while every state-mutating write tool requires explicit human approval through `tools/pre-execute`. GitHub tokens are resolved per operation and never written to logs or prompts.

![dsh-github-bot interactive workflow demo](docs/assets/dsh-github-bot-demo.gif)

## Quick Start

1. Install the plugin into your DSH profile:

```sh
dsh plugin --profile web add dsh-github-bot
```

2. Configure a GitHub token via `dsh-credentials` (recommended) or environment variables (`GITHUB_TOKEN` / `GH_TOKEN`), then restart the profile.
3. Ask the agent to inspect a pull request with `gh_review` or check CI runs with `gh_checks`, then approve any write action such as `review_post` or `pr_create` when prompted.

## Core Capabilities

- **Approval-gated write operations**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, and `issue_close` all pause for human confirmation by default.
- **Read-only inspection out of the box**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, and `gh_checks` inspect diffs, issues, code, and check runs safely.
- **Deterministic review engine and CI gate**: Run `/ci` or `ci_run` to execute structured PR reviews, post idempotent inline comments, and publish status-check verdicts, alongside a GitHub Actions composite action (`action.yml`) and polling review bot.
- **Per-operation token isolation and retry**: Resolves credentials on each call and applies automatic backoff on HTTP 429 rate limits.

## How It Works

![dsh-github-bot architecture and approval flow](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. Read-only requests resolve the token per call, query the GitHub API, and return structured summaries bounded by `maxDiffChars`.
2. Write requests enter the `tools/pre-execute` approval gate, presenting target repository, action, and payload summary to the user before executing.
3. CI and review workflows evaluate diffs deterministically, deduplicate inline comments, and report status verdicts without storing secrets on disk.

## Commands, Tools & UI

- **Slash command**: `/ci` — runs the review engine for the requested PR, posts idempotent inline comments, and publishes the status-check verdict.
- **Read-only tools**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **Approval-gated write tools**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **CI runner tool**: `ci_run`.
- **Web UI**: Integrates with DSH plugin manager, settings, and UI slots for token source configuration and approval dialogs.

## Configuration

Key settings (see [docs/configuration.md](docs/configuration.md) for the complete reference):

| Key | Purpose |
| --- | --- |
| `tokenSource` | Credential source (`dsh-credentials`, environment variable, or configured provider) |
| `tokenRef` | Reference key inside `dsh-credentials` |
| `defaultOwnerRepo` | Default `owner/repo` when omitted in prompts |
| `autoCommit` | Whether local branch commits may be staged automatically before PR creation |
| `maxDiffChars` | Maximum diff character budget passed to the review engine |
| `reviewMode` | Review strictness and output style |
| `allowedActions` | Explicit allowlist of permitted GitHub operations |
| `allowUnattendedFullAccess` | Disabled by default; keeps all write tools behind human approval |
| `enableWriteTools` | Master switch for registering write tools |
| `ci` | CI review engine, polling bot, and status-check gate options |

## Security Boundaries, Permissions & Known Limitations

- Declared capabilities: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Write tools are gated by `tools/pre-execute` and `allowUnattendedFullAccess` defaults to `false`.
- Tokens are resolved per operation and redacted from logs and error messages; see [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md).
- Large diffs exceeding `maxDiffChars` are truncated deterministically rather than overflowing model context.

## Compatibility

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (verified on `0.4.1-alpha.1` PTC default mode; peer range also covers `0.3.x`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Platform**: DSH web client (`platform: "web"`) plus GitHub Actions composite action (`action.yml`).

## Extensions & Advanced Usage

- Use `action.yml` in GitHub Actions workflows to run the deterministic PR review engine as a status-check gate.
- Combine `allowedActions` with `enableWriteTools: false` for strict read-only audit profiles.
- See [docs/configuration.md](docs/configuration.md) and [CHANGELOG.md](CHANGELOG.md) for advanced options and release history.

## FAQ

- **Are tokens ever persisted in DSH logs?** No. Credentials are resolved per request and stripped from logs and error payloads.
- **Can I run read-only PR reviews without enabling merge or write permissions?** Yes. Set `enableWriteTools: false` or restrict `allowedActions` to read-only operations.
- **How are GitHub API rate limits handled?** HTTP 429 responses trigger automatic backoff and retry.

## Ecosystem & Interoperability

- Built on `@perrylink/dsh-core` and standard DSH services (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`).
- Pairs naturally with local review and verification plugins in the PerryLink DSH plugin suite.

## Development & License

```sh
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE). Community plugin, unaffiliated with DeepSeek.
