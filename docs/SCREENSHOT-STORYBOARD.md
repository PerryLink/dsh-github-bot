# Screenshot Storyboard — dsh-github-bot

本文件规划 `dsh-github-bot` 在官方插件市场与 11 语 README 中的视觉资产分镜，当前既有视觉资产均保留不动：
- `docs/assets/dsh-github-bot-hero-zh-light.webp` / `dsh-github-bot-hero-en-light.webp`（主视觉审批生命周期图）
- `docs/assets/dsh-github-bot-demo.gif`（端到端交互演示动图）
- `docs/assets/dsh-github-bot-flow-v5-light.svg`（工作流与门禁架构图）

## 后续补拍分镜清单（1440×900，脱敏数据）

1. **Shot 1 — 审批闸门拦截写操作**：展示 `pr_create` 或 `review_post` 在 DSH UI 中触发 `tools/pre-execute` 审批卡片，明确呈现目标仓库、变更摘要与“批准/拒绝”按钮，隐藏真实 Token 与私有仓库名。
2. **Shot 2 — 只读审查与 CI 检查汇总**：展示 `gh_review` + `gh_checks` 返回的结构化 PR 审查清单与 CI 检查状态卡片。
3. **Shot 3 — 插件设置面板（Token 来源与安全开关）**：展示 `tokenSource`、`defaultOwnerRepo`、`reviewMode`、`allowUnattendedFullAccess`（默认关闭）的配置视图。
