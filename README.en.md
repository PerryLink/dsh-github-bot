# dsh-github-bot

[![npm](https://img.shields.io/npm/v/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-github-bot/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-github-bot/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm downloads](https://img.shields.io/npm/dm/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-github-bot?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-github-bot?ref=badge)

**Let your agent handle GitHub PRs, reviews, issues, and CI — every write waits for human approval and tokens never hit logs.**
*让 agent 直接处理 GitHub 的 PR、审查、Issue 与 CI——每个写操作先拿人类批准，token 永不落日志。*

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (verified `v0.4.0-rc.1`) · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Community plugin, unaffiliated with DeepSeek · [简体中文](README.md) | English
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,098** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-github-bot); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

```sh
dsh plugin --profile web add dsh-github-bot
```

![dsh-github-bot approval lifecycle diagram showing create, review, update, and merge stages gated behind tools/pre-execute human approval with per-operation token resolution and 429 retry](docs/assets/dsh-github-bot-hero-en-light.webp)

## Overview

`dsh-github-bot` brings full GitHub workflows into DeepSeek Harness: read tools (repo metadata, files, PR diffs, comments, CI checks, search) work out of the box, while every write tool (PR create/update/merge, review post, issue open/comment/close, CI run) passes through `ctx.approval` (`ask` by default, fail-closed without a responder). Reviews default to a deterministic static analyzer (zero tokens), accompanied by a GitHub Actions composite action (`action.yml`), polling review bot, and status-check gate.

![Animated terminal capture of a real dsh-github-bot test run](docs/assets/dsh-github-bot-demo.gif)

> **Note:** The npm package name is `dsh-github-bot` (formerly `@perrylink/dsh-github`, now archived); the bare `dsh-github` package is an unrelated project.

## Quick Start

```sh
# 1. Install (choose one)
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or local tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz

# 2. Provide a GitHub token (tokenSource: auto resolves credentials -> env -> gh)
# macOS / Linux
export GITHUB_TOKEN=ghp_...
# Windows PowerShell
$env:GITHUB_TOKEN = "ghp_..."
# Recommended: store in $DSH_HOME/.credentials.yaml, or sign in via gh auth login

# 3. Verify mounted
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-github-bot'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-github-bot' -Context 0,3
```

After restarting your profile, try a read-only first prompt in chat (for example: *"List the 5 most recent open PRs and CI check statuses in `owner/repo`"*); every write operation (PR create/merge, comment, issue close) prompts for approval first.

> **Tip:** Also available in DSH Desktop Market via catalog source `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json`. Remove with `dsh plugin --profile web remove dsh-github-bot`.

### Permissions, Network & Cost at a Glance

| Item | Details |
|---|---|
| **Local permissions** | `network:outbound`, `filesystem:write` (CI mode report output under `ci.reportDir`); all writes fail-closed through `ctx.approval` |
| **Model & context** | Default `reviewMode: "static"` uses zero LLM calls; `reviewMode: "model"` invokes host `subagents` only when opted in |
| **External calls & cost** | `Free` (uses your GitHub token against `api.github.com` or GitHub Enterprise with `Retry-After` 429 backoff) |
| **Uninstall** | `dsh plugin --profile web remove dsh-github-bot` |

## Core Capabilities

- **15 GitHub Tools**: Full PR lifecycle (`pr_create`, `pr_update`, `pr_merge`, `gh_review`, `review_post`), issue workflows (`gh_issue`, `issue_open`, `issue_comment`, `issue_close`), repo/search/checks reads (`gh_repo`, `gh_file`, `gh_search`, `gh_repo_search`, `gh_checks`), plus optional `ci_run`.
- **4 Command Families**: `/pr create`, `/review` (start/stop/post), `/issue open`, and optional `/ci` (`scan`/`status`/`start`/`stop`/`run <pr>`).
- **Approval-Gated Writes & Secret Hygiene**: Every write pauses at `tools/pre-execute`; tokens resolve per operation straight into the `Authorization` header and never appear in logs, renders, events, or errors.
- **Background Review Jobs & CI Gate**: `/review` runs on `ctx.jobs` using host `job_list`/`job_output`/`job_kill`; `action.yml` ships a least-privilege CI composite action and status-check gate.

## How It Works

![dsh-github-bot trust boundary diagram showing read tools passing straight to api.github.com while write tools stop at the tools/pre-execute approval gate with allowedActions, CI driver, and ctx.approval checks](docs/assets/dsh-github-bot-flow-v5-light.svg)

Read tools are concurrency-safe and honor cancellation signals; write tools pass sequentially through the `allowedActions` allowlist and the `tools/pre-execute` approval gate. Slash commands never write directly — they gather read-only context and prompt the agent to invoke gated tools.

## Commands, Tools & UI

### Tool & Command Surface

| Surface | Kind | Description |
|---|---|---|
| `pr_create` / `pr_update` / `pr_merge` | Tool (write) | Create, update (title/body/state/base), and merge PRs (optional branch deletion) |
| `gh_review` / `review_post` | Tool (read/write) | Read PR diff/comments/CI/static findings; post summary or line-anchored review comments |
| `gh_issue` / `issue_open` / `issue_comment` / `issue_close` | Tool (read/write) | List, open, comment on, and close issues |
| `gh_search` / `gh_repo` / `gh_file` / `gh_repo_search` / `gh_checks` | Tool (read) | Search issues/PRs, read repo metadata/files, GraphQL repo search, and PR status checks |
| `ci_run` | Tool (write) | One-shot CI review tool enabled when `ci.enabled` is true |
| `/pr create` · `/review` · `/issue open` · `/ci` | Command | Queue write instructions or manage background review jobs and CI polling |

### Example Output

Calling `pr_create` (`{"title": "feat: shiny", "body": "desc"}`):

```text
created pull request #7: https://github.com/o/r/pull/7 (main <- feat/shiny)
```

Missing token failure branch:

```json
{
  "status": "error",
  "code": "no-token",
  "message": "no GitHub token found (source: credentials/env/gh)"
}
```

## Configuration

All knobs are Schemastery `Config` fields; the Plugins page settings card reports credential presence and writes to the host credentials file. The 10 most common keys are below; see [docs/configuration.md](docs/configuration.md) for all **25 keys** and a full patch example.

| Key | Default | Meaning |
|---|---|---|
| `tokenSource` | `auto` | `auto` (credentials → env → gh) or pinned `credentials` / `env` / `gh` |
| `tokenRef` | `GITHUB_TOKEN` | Credential reference / environment variable name |
| `defaultOwnerRepo` | — | Fallback `owner/repo` when omitted and no git origin exists |
| `autoCommit` | `false` | Allow `/pr create` to instruct the model to commit + push first |
| `maxDiffChars` | `8000` | Character cap for PR diffs read during review |
| `reviewMode` | `static` | `static` (deterministic analyzer) or `model` (host `subagents` seam) |
| `allowedActions` | `8 write actions` | Write-action allowlist evaluated before approval |
| `allowUnattendedFullAccess` | `false` | Skip prompts in `never` + `danger-full-access` sessions (off by default) |
| `enableWriteTools` | `true` | Register write tools; set `false` for read-only least privilege |
| `ci` | `{ enabled: false, … }` | CI polling review bot, status-check gate, and `ci_run` section |

## Security Boundaries, Permissions & Limitations

- **Best fit**: Teams and developers who want agent-assisted GitHub PR/Issue/CI workflows with strict human approval on every write and zero token leakage.
- **Non-goals**: Never bypasses host approvals or sandboxes; never stores GitHub tokens in config, logs, or errors; emits no custom session event vocabulary.
- **Untrusted content handling**: `formatPostBody` escapes diff-derived filenames and external GitHub content is marked as untrusted in tool renders. See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).
- **Known limitations**: Background review records live in process memory (bounded by `maxReviewRecords`, cleared on restart) and require `dsh-tool-jobs` in the profile; `reviewMode: "model"` consumes tokens and requires a registered `subagents` provider.

## Compatibility

| Dimension | Status |
|---|---|
| **Host** | DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (verified on `v0.4.0-rc.1`, with 0.2 compatibility tests) |
| **Node.js** | `>=24.9.0 <25 || >=26.13.1` (historically tested on `^22.19.0 \|\| >=24.0.0`) |
| **Platform** | All platforms (Host plugin + Web settings card; outbound GitHub REST/GraphQL access) |
| **Models** | Any (default static review is deterministic; model review is optional) |

## Extensions & Advanced

### Minimal-Permission GitHub Actions Setup

```yaml
permissions:
  contents: read        # diffs, files, repo metadata
  pull-requests: write  # PR create/update/merge and inline review comments
  issues: write         # open, comment, close issues
  checks: write         # publish PR status-check verdicts
```

```yaml
- uses: PerryLink/dsh-github-bot@v0.10.7
  with:
    task: review
    deepseek-api-key: ${{ secrets.DEEPSEEK_API_KEY }}
    github-token: ${{ github.token }}
    dsh-version: 0.4.0-alpha.1
    plugin-version: 0.10.8
```

Pin `dsh-version` and `plugin-version` for reproducible runs, and prefer a fine-grained PAT scoped only to these four permissions.

## FAQ

1. **Where is my GitHub token stored? Can it leak into logs or errors?**
   Store it in `$DSH_HOME/.credentials.yaml` matching `tokenRef`. Tokens resolve per operation into the `Authorization` header only and never enter configs, logs, renders, or errors.
2. **Will writes silently succeed if no approval responder is attached?**
   No. Write tools stop at `ask` on `tools/pre-execute` and fail closed without a responder.
3. **What does the background review job require, and does it persist across restarts?**
   It requires `dsh-tool-jobs` in the profile. Review reports live in memory (`maxReviewRecords` cap) and reset on restart.
4. **Does default review spend LLM tokens?**
   No. `reviewMode: "static"` is a deterministic zero-token analyzer; only `reviewMode: "model"` calls an LLM.

## Ecosystem & Interoperability

- Distribution & guides: [Gitee Mirror](https://gitee.com/perrylink/dsh-github-bot) · [dshfind](https://dshfind.com/plugins/PerryLink/dsh-github-bot) · [OpenSSF Scorecard](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-github-bot) · [DSH Market](https://dsh.market/) · [Plugin Guide](https://perrylink.github.io/dsh-plugin-guide/)
- Interoperability: Namespaced tools, zero service/slot/HTTP route conflicts, `tools/pre-execute` delegates cleanly via `next()` (`dsh-plugin-doctor` K10–K13 all `pass`).
- Full catalog of all 99 PerryLink plugins: [Plugin Family](docs/family.md).
- Credits: [@PerryLink](https://github.com/PerryLink), [@JosephTian876](https://github.com/JosephTian876) (#11), [@womeimingzi11](https://github.com/womeimingzi11) (#14), [@AraragiEro](https://github.com/AraragiEro) (#6), [@alexchenzl](https://github.com/alexchenzl) (#5).

## Development & License

```sh
pnpm install
pnpm run build && pnpm run typecheck && pnpm test
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:readmes
```

<!-- automd:footer -->
See [CONTRIBUTING](CONTRIBUTING.md), [SECURITY](SECURITY.md), [PRIVACY](PRIVACY.md), and [CHANGELOG](CHANGELOG.md). Licensed under [Apache-2.0](LICENSE).
<!-- /automd:footer -->
