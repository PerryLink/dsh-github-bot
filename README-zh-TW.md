# dsh-github-bot

**讓 agent 直接處理 GitHub 的 PR、審查、Issue 與 CI——每個寫入操作皆須先經人類批准，Token 永不寫入日誌。**

DSH `>=0.4.0-rc.1 <0.5.0-0`（已驗證 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 社群外掛，與 DeepSeek 官方無關 · [简体中文](README.md) | [English](README-en.md) | 繁體中文 | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![dsh-github-bot 審批生命週期：建立、審查、更新、合併四個寫入階段均停在 tools/pre-execute 審批閘門等待人類批准](docs/assets/dsh-github-bot-hero-zh-light.webp)

## 簡介

`dsh-github-bot` 將 GitHub 的 Pull Request、程式碼審查、Issue、倉庫檢索與 CI 狀態門禁整合至 DeepSeek Harness。唯讀檢索工具開箱即用，所有會修改遠端狀態的寫入工具預設皆須通過 `tools/pre-execute` 人類審批閘門，且 GitHub Token 採逐次操作解析、永不落盤或寫入日誌。

![dsh-github-bot 互動工作流示範](docs/assets/dsh-github-bot-demo.gif)

## 快速上手

1. 將外掛安裝至目標 DSH profile：

```sh
dsh plugin --profile web add dsh-github-bot
```

2. 透過 `dsh-credentials`（建議）或環境變數（`GITHUB_TOKEN` / `GH_TOKEN`）設定 GitHub Token，並重新啟動 profile。
3. 在對話中以 `gh_review` 檢視 PR 或以 `gh_checks` 查詢 CI 狀態；需要執行 `review_post`、`pr_create` 等寫入工具時，於彈出的審批卡片中確認即可。

## 核心能力

- **寫入操作審批閘門**：`pr_create`、`pr_update`、`pr_merge`、`review_post`、`issue_open`、`issue_comment`、`issue_close` 預設均停在人類批准步驟。
- **唯讀優先檢索**：`gh_review`、`gh_issue`、`gh_search`、`gh_repo`、`gh_file`、`gh_repo_search`、`gh_checks` 可安全查詢 Diff、Issue、原始碼與 CI 檢查。
- **確定性審查引擎與 CI 門禁**：支援 `/ci` 與 `ci_run` 執行 PR 審查、發布冪等行內留言與狀態檢查結論，並提供 GitHub Actions Composite Action（`action.yml`）與輪詢審查機器人。
- **憑證隔離與限流退避**：每次呼叫即時解析憑證，遇 HTTP 429 自動退避重試。

## 工作原理

![dsh-github-bot 架構與審批流程](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. 唯讀工具按次解析 Token 呼叫 GitHub API，並依 `maxDiffChars` 上限回傳結構化摘要。
2. 寫入工具進入 `tools/pre-execute` 審批閘門，向使用者完整呈現目標倉庫、動作與摘要，批准後才執行。
3. CI 審查引擎以確定性規則檢查變更、去重行內留言並回報狀態結論，全程不將密鑰寫入磁碟。

## 命令、工具與介面

- **斜線命令**：`/ci` —— 對指定 PR 執行審查引擎、發布冪等行內留言並上報狀態檢查結論。
- **唯讀工具**：`gh_review`、`gh_issue`、`gh_search`、`gh_repo`、`gh_file`、`gh_repo_search`、`gh_checks`。
- **審批寫入工具**：`pr_create`、`pr_update`、`pr_merge`、`review_post`、`issue_open`、`issue_comment`、`issue_close`。
- **CI 執行工具**：`ci_run`。
- **Web 介面**：整合 DSH 外掛管理、設定面板與 UI 插槽，支援憑證來源配置與審批對話框。

## 配置

常用設定鍵（完整清單請參閱 [docs/configuration.md](docs/configuration.md)）：

| 設定鍵 | 說明 |
| --- | --- |
| `tokenSource` | 憑證來源（`dsh-credentials`、環境變數或自訂提供者） |
| `tokenRef` | `dsh-credentials` 中的憑證鍵名 |
| `defaultOwnerRepo` | 未指定倉庫時的預設 `owner/repo` |
| `autoCommit` | 建立 PR 前是否允許自動暫存提交本地變更 |
| `maxDiffChars` | 傳遞給審查引擎的最大 Diff 字元數 |
| `reviewMode` | 審查嚴格度與輸出風格 |
| `allowedActions` | 允許執行的 GitHub 操作白名單 |
| `allowUnattendedFullAccess` | 預設關閉，確保所有寫入工具皆須人類批准 |
| `enableWriteTools` | 是否註冊寫入工具的總開關 |
| `ci` | CI 審查引擎、輪詢機器人與狀態門禁設定 |

## 安全邊界、權限與已知限制

- 宣告能力：`tools:register`、`network:egress`、`fs:write`、`subprocess`。
- 寫入工具受 `tools/pre-execute` 攔截保護，`allowUnattendedFullAccess` 預設為 `false`。
- Token 逐次解析並自日誌與錯誤訊息中脫敏，詳見 [SECURITY.md](SECURITY.md) 與 [PRIVACY.md](PRIVACY.md)。
- 超過 `maxDiffChars` 的大型 Diff 會以確定性策略截斷，避免超出模型上下文。

## 相容性

- **DSH**：`>=0.4.0-rc.1 <0.5.0-0`（已驗證 `0.4.1-alpha.1` PTC 預設模式；peer 範圍亦相容 `0.3.x`）。
- **Node.js**：`^24.22.3 || >=26.13.1`。
- **平台**：DSH Web 客戶端（`platform: "web"`）與 GitHub Actions Composite Action（`action.yml`）。

## 擴充與進階

- 可在 GitHub Actions 工作流中引用 `action.yml`，將確定性 PR 審查接入狀態檢查門禁。
- 將 `enableWriteTools` 設為 `false` 並搭配 `allowedActions`，可建構純唯讀稽核配置。
- 更多進階選項與版本紀錄請參閱 [docs/configuration.md](docs/configuration.md) 與 [CHANGELOG.md](CHANGELOG.md)。

## FAQ

- **Token 會寫入 DSH 日誌嗎？** 不會。憑證採逐次解析，並從日誌與錯誤輸出中過濾。
- **能否僅啟用唯讀 PR 審查而不開放合併權限？** 可以，關閉 `enableWriteTools` 或限縮 `allowedActions` 即可。
- **遇到 GitHub API 速率限制怎麼處理？** 遇 HTTP 429 會自動執行指數退避重試。

## 生態與互操作

- 基於 `@perrylink/dsh-core` 與 DSH 標準服務（`dsh-credentials`、`dsh-user-approval`、`dsh-tools`、`dsh-jobs`）建構。
- 可與 PerryLink DSH 外掛生態中的本地審查與驗證外掛協同使用。

## 開發與授權條款

```sh
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權。本外掛為社群專案，與 DeepSeek 官方無關。
