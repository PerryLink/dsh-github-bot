# GitHub 协作助手（dsh-github-bot）

面向 DeepSeek Harness 的 GitHub PR、代码审查、Issue 与 CI 集成插件：所有写操作均经 `tools/pre-execute` 人类审批闸门，Token 逐操作解析且永不落盘或写入日志，并内置确定性审查引擎、CI Composite Action、轮询审查机器人与状态检查门禁。

## 一键安装

```sh
dsh plugin --profile web add dsh-github-bot
```

## 核心能力

- **审批闸门保护写操作**：`pr_create`、`pr_update`、`pr_merge`、`review_post`、`issue_open`、`issue_comment`、`issue_close` 等写工具默认全部停在人类审批闸门，无人值守全权写入默认关闭。
- **只读优先检索与核验**：`gh_review`、`gh_issue`、`gh_search`、`gh_repo`、`gh_file`、`gh_repo_search`、`gh_checks` 开箱即用，支持 PR Diff 拉取、Issue 排查、代码库搜索与 CI 检查状态聚合。
- **确定性审查引擎与 CI 门禁**：支持通过 `/ci` 与 `ci_run` 对目标 PR 运行审查引擎、发布幂等行内评审意见并上报状态检查结论，同时提供 GitHub Actions Composite Action 与轮询审查机器人。
- **最小权限与凭证隔离**：支持经 `dsh-credentials` 或环境变量按单次调用解析 GitHub Token，自动对 429 速率限制退避重试，且不对日志或提示词暴露凭证。

## 典型使用场景

- 在 DSH 会话中直接审阅 PR Diff、汇总风险项，经确认后一键发布行内审查评论。
- 从本地分支快速创建 PR、同步更新标题与描述、检查 CI 状态并在通过后经人类批准合并。
- 按仓库与关键词检索 Issue、源码和历史讨论，批量跟进问题单或自动补齐复现说明。

## 安全与兼容边界

- 兼容 DSH `>=0.4.0-rc.1 <0.5.0-0`（已验证 `0.4.1-alpha.1` PTC 默认模式）与 Node `^24.22.3 || >=26.13.1`。
- 遵循 Apache-2.0 许可证；声明能力为 `tools:register`、`network:egress`、`fs:write`、`subprocess`。
- 社区插件，与 DeepSeek 官方无关。
