# GitHub Bot (dsh-github-bot)

GitHub PRs, code reviews, issues, and CI integration for DeepSeek Harness: every write tool stops at the `tools/pre-execute` human-approval gate, tokens are resolved per operation and never written to logs, and the package includes a deterministic review engine, CI composite action, polling review bot, and status-check gate.

## Install

```sh
dsh plugin --profile web add dsh-github-bot
```

## Key Capabilities

- **Approval-gated write tools**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, and `issue_close` require explicit human confirmation by default, with unattended full access disabled.
- **Read-only inspection out of the box**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, and `gh_checks` let the agent inspect PR diffs, issues, repository files, search results, and CI check runs without mutating remote state.
- **Deterministic review engine and CI gate**: Run `/ci` or `ci_run` to analyze a PR, post idempotent inline review comments, and publish status-check verdicts, alongside a GitHub Actions composite action and polling review bot.
- **Per-operation token isolation**: Resolves GitHub credentials via `dsh-credentials` or environment variables per request, handles HTTP 429 rate limits with backoff, and keeps tokens out of logs and prompts.

## Typical Workflows

- Inspect a pull request diff inside a DSH session, summarize findings, and post inline review comments after human approval.
- Open or update a pull request from the current branch, verify CI checks, and merge only after explicit confirmation.
- Search repository code and issues to triage bug reports and update issue threads safely.

## Security & Compatibility

- Compatible with DSH `>=0.4.0-rc.1 <0.5.0-0` (verified on `0.4.1-alpha.1` PTC default mode) and Node `^24.22.3 || >=26.13.1`.
- Apache-2.0 licensed; declared capabilities: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Community plugin; unaffiliated with DeepSeek.
