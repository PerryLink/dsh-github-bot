# dsh-github-bot 完整配置参考

所有可调项均为 Schemastery `Config` 字段，可在 `cordis.yml` / `cordis.patch.yml` 中修改。按 `id` 定向覆盖会替换整行，请重述所有需要的键。

## 全部 25 个配置键

| 键 | 默认值 | 含义 |
|---|---|---|
| `tokenSource` | `auto` | `auto`（credentials → env → gh）或指定 `credentials` / `env` / `gh` |
| `tokenRef` | `GITHUB_TOKEN` | 凭证接缝引用名 / 环境变量名 |
| `defaultOwnerRepo` | — | 调用未指定且 git 无 origin 时的兜底 `owner/repo` |
| `autoCommit` | `false` | `/pr create` 是否允许指示模型先 commit+push |
| `prCommandName` | `pr` | `/pr` 命令名；已被占用时自动回退为 `gh-<name>` |
| `reviewCommandName` | `review` | `/review` 命令名；已被占用时自动回退为 `gh-<name>` |
| `issueCommandName` | `issue` | `/issue` 命令名；已被占用时自动回退为 `gh-<name>` |
| `maxDiffChars` | `8000` | 审查读取 PR diff 的字符数上限 |
| `renderExcerptChars` | `2000` | 渲染进工具输出的 diff 摘要字符数上限 |
| `maxComments` | `20` | `gh_review` 列出 PR 评论的上限 |
| `reviewJobTimeoutMs` | `600000` | 单个后台审查 job 的截止时间（超时以 `timeout` 失败） |
| `maxReviewRecords` | `50` | 内存审查 job 记录上限；最旧的已终态记录先淘汰 |
| `maxFileChars` | `12000` | `gh_file` 读取文件内容的字符数上限 |
| `maxFindings` | `50` | 每次审查分析器发现数上限 |
| `maxLineLength` | `300` | 行长度超过该值时分析器报超长行发现 |
| `reviewMode` | `static` | 评审引擎：`static`（确定性分析器）或 `model`（经宿主 `subagents` 接缝） |
| `modelReviewProvider` | — | `reviewMode: "model"` 使用的 subagent provider 名；缺省用第一个注册的 provider |
| `maxRetries` | `3` | 单请求的 429 重试次数 |
| `retryBaseMs` | `500` | 重试退避基数（逐次翻倍） |
| `retryMaxWaitMs` | `60000` | 重试退避上限 |
| `requestTimeoutMs` | `30000` | 单次请求硬超时；超时即中止 fetch |
| `apiBaseUrl` | `https://api.github.com` | GitHub REST 基地址（支持 GitHub Enterprise） |
| `allowedActions` | `8 项写动作` | 写动作白名单；名单外直接拒绝，先于审批 |
| `allowUnattendedFullAccess` | `false` | 在 approval policy 为 `never` 且 sandbox 为 `danger-full-access` 的会话中是否不经提示放行写动作；CI 请用 `ci.autoApprove` |
| `enableWriteTools` | `true` | 是否注册写工具；设为 `false` 仅发布读工具（least privilege） |
| `workspaceDir` | 进程 cwd | 只读 git 检查的工作目录 |
| `ci` | `{ enabled: false, … }` | CI 集成段：轮询式审查机器人、状态检查门禁与一次性 `ci_run` 工具（含全部 `ci.*` 子键） |

`allowedActions` 默认值：`pr.create`, `pr.merge`, `pr.update`, `review.post`, `issue.create`, `issue.comment`, `issue.close`, `ci.run`。

## Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-github-bot
      name: dsh-github-bot
      config:
        tokenSource: auto
        defaultOwnerRepo: PerryLink/dsh-github-bot
        autoCommit: false
```
