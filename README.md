# dsh-github-bot

[![npm](https://img.shields.io/npm/v/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-github-bot/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-github-bot/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm downloads](https://img.shields.io/npm/dm/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-github-bot?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-github-bot?ref=badge)

**让 agent 直接处理 GitHub 的 PR、审查、Issue 与 CI——每个写操作先拿人类批准，token 永不落日志。**
*GitHub PRs, reviews, issues and CI for DeepSeek Harness: approval-gated write tools, a CI composite action, a polling review bot, and a status-check gate.*

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已验证 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 社区插件，与 DeepSeek 官方无关 · 简体中文 | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,098**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-github-bot)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

```sh
dsh plugin --profile web add dsh-github-bot
```

![dsh-github-bot 审批生命周期：创建、审查、更新、合并四个写阶段均停在 tools/pre-execute 审批闸门后等待人类批准，逐操作解析 token 并自动退避重试 429](docs/assets/dsh-github-bot-hero-zh-light.webp)

## 简介

`dsh-github-bot` 为 DeepSeek Harness 提供完整的 GitHub 读写回路：读操作（仓库元数据、文件、PR diff、评论、CI 检查、Issue/PR 搜索）开箱可用；写操作（创建/更新/合并 PR、发布审查、开/评论/关 Issue、执行 CI 审查）一律经 `ctx.approval`（默认 `ask`，无应答者 fail-closed）。审查引擎默认使用确定性静态分析器（零 token、可复现），并随仓附带 CI 复合动作（`action.yml`）、轮询式审查机器人与状态检查门禁。

![dsh-github-bot 真实终端运行回放动图](docs/assets/dsh-github-bot-demo.gif)

> **说明：** npm 包名为 `dsh-github-bot`（原名 `@perrylink/dsh-github` 已归档）；裸名 `dsh-github` 为无关项目。

## 快速上手

```sh
# 1. 安装（三选一）
dsh plugin --profile web add dsh-github-bot
# 或 git 通道：dsh plugin --profile web add github:PerryLink/dsh-github-bot
# 或 tarball：dsh plugin --profile web add ./dsh-github-bot-<version>.tgz

# 2. 配置 token（三选一；tokenSource: auto 按 credentials -> env -> gh 解析）
# macOS / Linux
export GITHUB_TOKEN=ghp_...
# Windows PowerShell
$env:GITHUB_TOKEN = "ghp_..."
# 推荐写进 $DSH_HOME/.credentials.yaml，或已执行 gh auth login

# 3. 验证已挂载
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-github-bot'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-github-bot' -Context 0,3
```

重启 profile 后可先发一条只读指令验活（例如：“列出 `owner/repo` 最近 5 个打开的 PR 和 CI 检查状态”）；所有写操作（建 PR、合并、评论、关 Issue）都会先弹出审批卡片。

> **提示：** 也可在 DSH Desktop 内置市场中添加目录源 `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` 浏览安装。卸载执行 `dsh plugin --profile web remove dsh-github-bot`。

### 权限、外联与成本速览

| 项目 | 说明 |
|---|---|
| **本地权限** | `network:outbound`、`filesystem:write`（仅在 CI 模式下向 `ci.reportDir` 输出报告）；全部写操作均经 `ctx.approval` fail-closed 审批 |
| **模型与上下文** | 默认 `reviewMode: "static"` 零模型调用；仅显式切换 `reviewMode: "model"` 时经宿主 `subagents` 调用模型 |
| **外部调用与费用** | `Free`（使用你自己的 GitHub token 访问 `api.github.com` 或 GitHub Enterprise，按 `Retry-After` 自动退避 429） |
| **卸载命令** | `dsh plugin --profile web remove dsh-github-bot` |

## 核心能力

- **15 个 GitHub 工具**：覆盖完整 PR 生命周期（`pr_create`、`pr_update`、`pr_merge`、`gh_review`、`review_post`）、Issue 全流程（`gh_issue`、`issue_open`、`issue_comment`、`issue_close`）、仓库与检查读取（`gh_repo`、`gh_file`、`gh_search`、`gh_repo_search`、`gh_checks`）以及可选一次性 `ci_run`。
- **4 族斜杠命令**：`/pr create`、`/review`（start/stop/post）、`/issue open` 与可选 `/ci`（`scan`/`status`/`start`/`stop`/`run <pr>`）。
- **严格写操作审批与 Token 保密**：所有写工具停在 `tools/pre-execute` 审批门；token 逐操作解析，仅放入 Authorization 请求头，绝不落日志、渲染、事件或错误。
- **后台审查 Job 与 CI 门禁**：`/review` 在 `ctx.jobs` 上运行并复用宿主 `job_list`/`job_output`/`job_kill`；`action.yml` 提供最小权限 CI 复合动作与状态检查门禁。

## 工作原理

![dsh-github-bot 结构图：读通道直通 api.github.com，写通道停在 tools/pre-execute 审批闸门，经 allowedActions 白名单、CI 驱动或 ctx.approval 人工审批后放行，后台审查 job 与 CI 支线汇回同一道闸门](docs/assets/dsh-github-bot-flow-v5-light.svg)

读工具并发安全且尊重取消信号；写工具按顺序通过 `allowedActions` 白名单与 `tools/pre-execute` 审批门。命令自身绝不直接发起写请求，而是收集只读上下文并唤醒 agent 在 turn 内调用受门控工具。

## 命令、工具与界面

### 工具与命令清单

| 表面 | 类型 | 说明 |
|---|---|---|
| `pr_create` / `pr_update` / `pr_merge` | 工具（写） | 创建、更新（标题/正文/状态/基分支）与合并 PR（支持删源分支） |
| `gh_review` / `review_post` | 工具（读/写） | 读取 PR diff/评论/CI/静态发现；发布汇总或按行锚定审查评论 |
| `gh_issue` / `issue_open` / `issue_comment` / `issue_close` | 工具（读/写） | 列出、创建、评论与关闭 Issue |
| `gh_search` / `gh_repo` / `gh_file` / `gh_repo_search` / `gh_checks` | 工具（读） | 搜索 Issue/PR、读仓库元数据/文件、GraphQL 搜仓与 PR 状态检查 |
| `ci_run` | 工具（写） | `ci.enabled` 开启时注册的一次性 CI 审查工具 |
| `/pr create` · `/review` · `/issue open` · `/ci` | 命令 | 排队写指令或管理后台审查 job / CI 轮询 |

### 调用示例

调用 `pr_create`（`{"title": "feat: shiny", "body": "desc"}`）输出：

```text
created pull request #7: https://github.com/o/r/pull/7 (main <- feat/shiny)
```

未配置 token 时的失败分支输出：

```json
{
  "status": "error",
  "code": "no-token",
  "message": "no GitHub token found (source: credentials/env/gh)"
}
```

## 配置

所有可调项均为 Schemastery `Config` 字段，Plugins 页设置卡可查看并写入引用凭证。以下为最常用的 10 项，全部 **25 个配置键**与 `cordis.patch.yml` 示例见 [完整配置参考](docs/configuration.md)。

| 键 | 默认值 | 含义 |
|---|---|---|
| `tokenSource` | `auto` | `auto`（credentials → env → gh）或指定 `credentials` / `env` / `gh` |
| `tokenRef` | `GITHUB_TOKEN` | 凭证接缝引用名 / 环境变量名 |
| `defaultOwnerRepo` | — | 未指定且无 git origin 时的兜底 `owner/repo` |
| `autoCommit` | `false` | `/pr create` 是否允许指示模型先 commit+push |
| `maxDiffChars` | `8000` | 审查读取 PR diff 的字符数上限 |
| `reviewMode` | `static` | `static`（确定性分析器）或 `model`（宿主 `subagents` 接缝） |
| `allowedActions` | `8 项写动作` | 写动作白名单；名单外先于审批直接拒绝 |
| `allowUnattendedFullAccess` | `false` | 是否允许在全权无人值守会话中免提示放行写动作（默认关闭） |
| `enableWriteTools` | `true` | 是否注册写工具；`false` 仅暴露读工具（最小权限） |
| `ci` | `{ enabled: false, … }` | CI 轮询审查机器人、状态检查门禁与 `ci_run` 配置段 |

## 安全边界、权限与已知限制

- **适用范围**：适合需要由 agent 辅助处理 GitHub PR/Issue/CI 且严格要求人类逐次审批写操作、token 零泄漏的团队与个人。
- **不适用边界（Non-goals）**：不绕过宿主审批与沙箱系统；不把 GitHub token 存入配置文件、会话日志或错误消息；不提供自定义会话事件词汇。
- **内容转义**：`formatPostBody` 对 diff 派生的文件名做反引号与 HTML 转义，外部 GitHub 内容在渲染时显式标记为不可信外部内容。详见 [PRIVACY.md](PRIVACY.md) 与 [SECURITY.md](SECURITY.md)。
- **已知限制**：后台审查 job 记录存在进程内存中（上限 `maxReviewRecords`，重启即清空），且依赖 profile 组合 `dsh-tool-jobs`；`reviewMode: "model"` 消耗模型 token 且依赖 `subagents` provider。

## 兼容性

| 维度 | 说明 |
|---|---|
| **宿主版本** | DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已于 `v0.4.0-rc.1` 验证，保留 0.2 兼容回归测试） |
| **Node.js** | `^24.22.3 || >=26.13.1` |
| **运行平台** | 全平台（Host 插件 + Web 设置卡片；需出站访问 GitHub REST/GraphQL API） |
| **模型兼容** | 任意模型（默认静态审查确定性运行，模型审查为可选项） |

## 扩展与进阶

### GitHub Actions 最小权限接入

```yaml
permissions:
  contents: read        # diff、文件、仓库元数据
  pull-requests: write  # 创建/更新/合并 PR、行内审查评论
  issues: write         # 开/评论/关 Issue
  checks: write         # 发布 PR 状态检查结论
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

请固定 `dsh-version` 与 `plugin-version` 保障可复现性，PAT 优先选用仅勾选上述四项权限的 fine-grained token。

## FAQ

1. **token 存在哪里？会进入日志或错误消息吗？**
   推荐存入 `$DSH_HOME/.credentials.yaml`（键名与 `tokenRef` 一致）；token 逐操作解析且仅用于请求头，绝不进入配置、日志、渲染或错误。
2. **没有审批应答者时会静默放行写操作吗？**
   不会。写工具在 `tools/pre-execute` 停在 `ask`，缺少应答者时严格 fail-closed 拒绝。
3. **后台审查 job 依赖什么？重启后会丢吗？**
   依赖 profile 组合 `dsh-tool-jobs`；审查报告保存在进程内存中（受 `maxReviewRecords` 限制），重启后清空。
4. **默认审查会消耗模型 token 吗？**
   不会。默认 `reviewMode: "static"` 是零 token 的确定性规则分析器，仅显式切到 `model` 才调用模型。

## 生态与互操作

- 社区分发与文档：[Gitee 镜像](https://gitee.com/perrylink/dsh-github-bot) · [dshfind 插件页](https://dshfind.com/plugins/PerryLink/dsh-github-bot) · [OpenSSF Scorecard](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-github-bot) · [DSH Market](https://dsh.market/) · [生态实测知识库](https://perrylink.github.io/dsh-plugin-guide/)
- 互操作性：所有工具带命名空间、无服务键/slot/HTTP 路由冲突，`tools/pre-execute` 严格调用 `next()` 委托（`dsh-plugin-doctor` K10–K13 全 `pass`）。
- PerryLink 全部 99 个插件目录见 [插件家族列表](docs/family.md)。
- 致谢：[@PerryLink](https://github.com/PerryLink)、[@JosephTian876](https://github.com/JosephTian876)（#11）、[@womeimingzi11](https://github.com/womeimingzi11)（#14）、[@AraragiEro](https://github.com/AraragiEro)（#6）、[@alexchenzl](https://github.com/alexchenzl)（#5）。

## 开发与许可证

```sh
pnpm install
pnpm run build && pnpm run typecheck && pnpm test
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:readmes
```

<!-- automd:footer -->
参见 [CONTRIBUTING](CONTRIBUTING.md)、[SECURITY](SECURITY.md)、[PRIVACY](PRIVACY.md) 与 [CHANGELOG](CHANGELOG.md)。基于 [Apache-2.0](LICENSE) 协议开源。
<!-- /automd:footer -->
