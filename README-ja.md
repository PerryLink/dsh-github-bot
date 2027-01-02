# dsh-github-bot

**DeepSeek Harness から GitHub の PR・コードレビュー・Issue・CI を直接操作。すべての書き込みは人間の承認を必須とし、トークンはログに一切出力しません。**

DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード検証済み） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · コミュニティプラグイン（DeepSeek 公式とは無関係） · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | 日本語 | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![dsh-github-bot 承認ライフサイクル：PR 作成・レビュー投稿・更新・マージの各書き込み段階は tools/pre-execute 承認ゲートで停止](docs/assets/dsh-github-bot-hero-en-light.webp)

## 概要

`dsh-github-bot` は GitHub の Pull Request、コードレビュー、Issue、リポジトリ調査、CI ステータスゲートを DeepSeek Harness に統合します。読み取り専用ツールはすぐに利用でき、リモートを変更するすべての書き込みツールは `tools/pre-execute` 承認ゲートで人間の許可を待ちます。GitHub トークンは操作ごとに解決され、ログやプロンプトには残りません。

![dsh-github-bot インタラクティブデモ](docs/assets/dsh-github-bot-demo.gif)

## クイックスタート

1. DSH プロファイルにプラグインをインストールします。

```sh
dsh plugin --profile web add dsh-github-bot
```

2. `dsh-credentials`（推奨）または環境変数（`GITHUB_TOKEN` / `GH_TOKEN`）で GitHub トークンを設定し、プロファイルを再起動します。
3. `gh_review` で PR を確認したり `gh_checks` で CI を照会し、`review_post` や `pr_create` などの書き込み操作は承認ダイアログで確認してから実行します。

## 主な機能

- **承認ゲート付き書き込み操作**：`pr_create`、`pr_update`、`pr_merge`、`review_post`、`issue_open`、`issue_comment`、`issue_close` はデフォルトで人間の承認を要求します。
- **読み取り専用の即時利用**：`gh_review`、`gh_issue`、`gh_search`、`gh_repo`、`gh_file`、`gh_repo_search`、`gh_checks` で Diff・Issue・コード・CI 結果を安全に調査できます。
- **決定論的レビューエンジンと CI ゲート**：`/ci` および `ci_run` による PR レビュー、冪等なインラインコメント投稿、ステータスチェック判定に加え、GitHub Actions Composite Action（`action.yml`）とポーリングレビューボットを提供します。
- **操作ごとのトークン分離とリトライ**：呼び出しごとに資格情報を解決し、HTTP 429 レート制限時は自動バックオフで再試行します。

## 動作の仕組み

![dsh-github-bot アーキテクチャと承認フロー](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. 読み取り系ツールは操作ごとにトークンを解決して GitHub API を照会し、`maxDiffChars` の範囲内で構造化サマリーを返します。
2. 書き込み系ツールは `tools/pre-execute` 承認ゲートに入り、対象リポジトリ・操作内容・要約を提示して承認後にのみ実行されます。
3. CI レビューエンジンは決定論的に差分を評価し、重複コメントを抑止しながらステータス判定を送信します。

## コマンド・ツール・UI

- **スラッシュコマンド**：`/ci` — 指定 PR に対してレビューエンジンを実行し、冪等なインラインコメントとステータス判定を送信します。
- **読み取り専用ツール**：`gh_review`、`gh_issue`、`gh_search`、`gh_repo`、`gh_file`、`gh_repo_search`、`gh_checks`。
- **承認付き書き込みツール**：`pr_create`、`pr_update`、`pr_merge`、`review_post`、`issue_open`、`issue_comment`、`issue_close`。
- **CI 実行ツール**：`ci_run`。
- **Web UI**：DSH プラグインマネージャー、設定画面、UI スロットと連携し、トークン設定と承認カードを提供します。

## 設定

主な設定キー（全項目は [docs/configuration.md](docs/configuration.md) を参照）：

| キー | 説明 |
| --- | --- |
| `tokenSource` | トークン取得元（`dsh-credentials`、環境変数など） |
| `tokenRef` | `dsh-credentials` 内の参照キー |
| `defaultOwnerRepo` | 省略時のデフォルト `owner/repo` |
| `autoCommit` | PR 作成前にローカル変更の自動コミットを許可するか |
| `maxDiffChars` | レビューエンジンに渡す最大 Diff 文字数 |
| `reviewMode` | レビュー厳格度と出力形式 |
| `allowedActions` | 許可する GitHub 操作のホワイトリスト |
| `allowUnattendedFullAccess` | デフォルト無効。書き込み操作を承認ゲート配下に維持 |
| `enableWriteTools` | 書き込みツール登録のマスタースイッチ |
| `ci` | CI レビューエンジン、ポーリングボット、ステータスゲートの設定 |

## セキュリティ境界・権限・既知の制限

- 宣言ケーパビリティ：`tools:register`、`network:egress`、`fs:write`、`subprocess`。
- 書き込みツールは `tools/pre-execute` により保護され、`allowUnattendedFullAccess` の既定値は `false` です。
- トークンは操作ごとに解決されログから除外されます。詳細は [SECURITY.md](SECURITY.md) と [PRIVACY.md](PRIVACY.md) を参照してください。
- `maxDiffChars` を超える大きな差分は決定論的に切り詰められます。

## 互換性

- **DSH**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC モード検証済み、`0.3.x` にも対応）。
- **Node.js**：`^24.22.3 || >=26.13.1`。
- **プラットフォーム**：DSH Web クライアント（`platform: "web"`）および GitHub Actions Composite Action（`action.yml`）。

## 拡張と高度な使い方

- `action.yml` を GitHub Actions ワークフローに組み込み、決定論的 PR レビューを必須ステータスチェックとして運用できます。
- `enableWriteTools: false` と `allowedActions` を組み合わせることで、厳格な読み取り専用監査プロファイルを構成できます。
- 詳細は [docs/configuration.md](docs/configuration.md) と [CHANGELOG.md](CHANGELOG.md) を参照してください。

## FAQ

- **トークンは DSH のログに保存されますか？** いいえ。操作ごとに解決され、ログやエラー出力から除外されます。
- **マージ権限を与えずに読み取り専用レビューだけ利用できますか？** はい。`enableWriteTools: false` または `allowedActions` で制御できます。
- **GitHub API のレート制限時はどうなりますか？** HTTP 429 に対して自動でバックオフ再試行を行います。

## エコシステムと相互運用性

- `@perrylink/dsh-core` および DSH 標準サービス（`dsh-credentials`、`dsh-user-approval`、`dsh-tools`、`dsh-jobs`）上で構築されています。
- PerryLink DSH プラグイン群のローカルレビュー・検証プラグインと自然に連携します。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

ライセンスは [Apache-2.0](LICENSE) です。コミュニティプラグインであり DeepSeek 公式とは無関係です。
