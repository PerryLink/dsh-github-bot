# dsh-github-bot

[![npm](https://img.shields.io/npm/v/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-github-bot/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-github-bot/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm downloads](https://img.shields.io/npm/dm/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-github-bot?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-github-bot?ref=badge)

**Deixe seu agente lidar com PRs, revisões, issues e CI no GitHub — toda escrita aguarda aprovação humana e tokens nunca chegam aos logs.**
*让 agent 直接处理 GitHub 的 PR、审查、Issue 与 CI——每个写操作先拿人类批准，token 永不落日志。*

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (verificado `v0.4.0-rc.1`) · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Plugin comunitário, sem afiliação com a DeepSeek · [简体中文](README.md) | [English](README.en.md) | [Español](README.es.md) | Português | [हिन्दी](README.hi.md)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,098** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-github-bot); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

```sh
dsh plugin --profile web add dsh-github-bot
```

![dsh-github-bot approval lifecycle diagram showing create, review, update, and merge stages gated behind tools/pre-execute human approval with per-operation token resolution and 429 retry](docs/assets/dsh-github-bot-hero-en-light.webp)

## Visão geral

`dsh-github-bot` traz fluxos completos do GitHub para o DeepSeek Harness: ferramentas de leitura (metadados do repositório, arquivos, diffs de PR, comentários, verificações de CI, busca) funcionam imediatamente, enquanto toda ferramenta de escrita (criar/atualizar/mesclar PR, publicar revisão, abrir/comentar/fechar issue, executar CI) passa por `ctx.approval` (`ask` por padrão, fail-closed sem respondedor). As revisões usam por padrão um analisador estático determinístico (zero tokens), acompanhado de uma ação composta do GitHub Actions (`action.yml`), bot de revisão por polling e gate de status-check.

![Animated terminal capture of a real dsh-github-bot test run](docs/assets/dsh-github-bot-demo.gif)

> **Nota:** O nome do pacote npm é `dsh-github-bot` (anteriormente `@perrylink/dsh-github`, agora arquivado); o pacote `dsh-github` é um projeto não relacionado.

## Início rápido

```sh
# 1. Instalar (escolha uma opção)
dsh plugin --profile web add dsh-github-bot
# ou canal git: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# ou tarball local: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz

# 2. Forneça um token do GitHub (tokenSource: auto resolve credentials -> env -> gh)
export GITHUB_TOKEN=ghp_...
# Recomendado: salve em $DSH_HOME/.credentials.yaml ou faça login via gh auth login

# 3. Verifique a montagem
dsh --profile web --dump-config | grep -A3 'id: dsh-github-bot'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-github-bot'
```

> **Dica:** Também disponível no DSH Desktop Market pela fonte de catálogo `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json`. Remova com `dsh plugin --profile web remove dsh-github-bot`.

### Permissões, rede e custo em resumo

| Item | Detalhes |
|---|---|
| **Permissões locais** | `network:outbound`, `filesystem:write` (saída de relatórios em modo CI sob `ci.reportDir`); todas as escritas falham fechado via `ctx.approval` |
| **Modelo e contexto** | O padrão `reviewMode: "static"` usa zero chamadas de LLM; `reviewMode: "model"` invoca `subagents` do host apenas quando optado |
| **Chamadas externas e custo** | `Free` (usa seu token do GitHub contra `api.github.com` ou GitHub Enterprise com backoff 429 via `Retry-After`) |
| **Desinstalação** | `dsh plugin --profile web remove dsh-github-bot` |

## Capacidades principais

- **15 ferramentas do GitHub**: Ciclo completo de PR (`pr_create`, `pr_update`, `pr_merge`, `gh_review`, `review_post`), fluxos de issues (`gh_issue`, `issue_open`, `issue_comment`, `issue_close`), leituras de repo/busca/verificações (`gh_repo`, `gh_file`, `gh_search`, `gh_repo_search`, `gh_checks`), além de `ci_run` opcional.
- **4 famílias de comandos**: `/pr create`, `/review` (start/stop/post), `/issue open` e `/ci` opcional (`scan`/`status`/`start`/`stop`/`run <pr>`).
- **Escritas controladas por aprovação e higiene de segredos**: Toda escrita pausa em `tools/pre-execute`; tokens são resolvidos por operação diretamente no cabeçalho `Authorization` e nunca aparecem em logs, renderizações, eventos ou erros.
- **Tarefas de revisão em segundo plano e gate de CI**: `/review` executa em `ctx.jobs` usando `job_list`/`job_output`/`job_kill` do host; `action.yml` fornece uma ação composta de CI com privilégio mínimo e gate de status-check.

## Como funciona

![dsh-github-bot trust boundary diagram showing read tools passing straight to api.github.com while write tools stop at the tools/pre-execute approval gate with allowedActions, CI driver, and ctx.approval checks](docs/assets/dsh-github-bot-flow-v5-light.svg)

Ferramentas de leitura são seguras para concorrência e respeitam sinais de cancelamento; ferramentas de escrita passam sequencialmente pela lista de permissão `allowedActions` e pelo gate de aprovação `tools/pre-execute`. Comandos slash nunca escrevem diretamente — coletam contexto somente leitura e orientam o agente a invocar ferramentas protegidas.

## Comandos, ferramentas e interface

### Superfície de ferramentas e comandos

| Superfície | Tipo | Descrição |
|---|---|---|
| `pr_create` / `pr_update` / `pr_merge` | Ferramenta (escrita) | Criar, atualizar (título/corpo/estado/base) e mesclar PRs (exclusão opcional de branch) |
| `gh_review` / `review_post` | Ferramenta (leitura/escrita) | Ler diff/comentários/CI/achados estáticos de PR; publicar resumo ou comentários de revisão por linha |
| `gh_issue` / `issue_open` / `issue_comment` / `issue_close` | Ferramenta (leitura/escrita) | Listar, abrir, comentar e fechar issues |
| `gh_search` / `gh_repo` / `gh_file` / `gh_repo_search` / `gh_checks` | Ferramenta (leitura) | Pesquisar issues/PRs, ler metadados/arquivos do repo, busca GraphQL de repositórios e verificações de status de PR |
| `ci_run` | Ferramenta (escrita) | Ferramenta pontual de revisão de CI habilitada quando `ci.enabled` é verdadeiro |
| `/pr create` · `/review` · `/issue open` · `/ci` | Comando | Enfileirar instruções de escrita ou gerenciar tarefas de revisão em segundo plano e polling de CI |

### Exemplo de saída

Ao chamar `pr_create` (`{"title": "feat: shiny", "body": "desc"}`):

```text
created pull request #7: https://github.com/o/r/pull/7 (main <- feat/shiny)
```

Ramo de falha por ausência de token:

```json
{
  "status": "error",
  "code": "no-token",
  "message": "no GitHub token found (source: credentials/env/gh)"
}
```

## Configuração

Todos os ajustes são campos `Config` do Schemastery; o cartão de configurações na página Plugins informa presença de credencial e grava no arquivo de credenciais do host. As 10 chaves mais comuns estão abaixo; consulte [docs/configuration.md](docs/configuration.md) para todas as **25 chaves** e um exemplo completo de patch.

| Chave | Padrão | Significado |
|---|---|---|
| `tokenSource` | `auto` | `auto` (credentials → env → gh) ou fixo `credentials` / `env` / `gh` |
| `tokenRef` | `GITHUB_TOKEN` | Referência de credencial / nome da variável de ambiente |
| `defaultOwnerRepo` | — | `owner/repo` alternativo quando omitido e sem origem git |
| `autoCommit` | `false` | Permitir que `/pr create` instrua o modelo a fazer commit + push primeiro |
| `maxDiffChars` | `8000` | Limite de caracteres para diffs de PR lidos na revisão |
| `reviewMode` | `static` | `static` (analisador determinístico) ou `model` (camada `subagents` do host) |
| `allowedActions` | `8 write actions` | Lista de permissão de ações de escrita avaliada antes da aprovação |
| `allowUnattendedFullAccess` | `false` | Pular prompts em sessões `never` + `danger-full-access` (desativado por padrão) |
| `enableWriteTools` | `true` | Registrar ferramentas de escrita; defina `false` para privilégio mínimo somente leitura |
| `ci` | `{ enabled: false, … }` | Bot de revisão por polling de CI, gate de status-check e seção `ci_run` |

## Limites de segurança, permissões e limitações

- **Melhor uso**: Equipes e desenvolvedores que desejam fluxos de PR/Issue/CI no GitHub assistidos por agente com aprovação humana estrita em cada escrita e zero vazamento de tokens.
- **Não objetivos**: Nunca contorna aprovações ou sandboxes do host; nunca grava tokens do GitHub em config, logs ou erros; não emite vocabulário personalizado de eventos de sessão.
- **Tratamento de conteúdo não confiável**: `formatPostBody` escapa nomes de arquivo vindos de diffs e conteúdo externo do GitHub é marcado como não confiável nas renderizações das ferramentas. Consulte [PRIVACY.md](PRIVACY.md) e [SECURITY.md](SECURITY.md).
- **Limitações conhecidas**: Registros de revisão em segundo plano ficam na memória do processo (limitados por `maxReviewRecords`, limpos ao reiniciar) e exigem `dsh-tool-jobs` no perfil; `reviewMode: "model"` consome tokens e exige um provedor `subagents` registrado.

## Compatibilidade

| Dimensão | Status |
|---|---|
| **Host** | DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (verificado em `v0.4.0-rc.1`, com testes de compatibilidade 0.2) |
| **Node.js** | `>=24.9.0 <25 || >=26.13.1` (testado historicamente em `^22.19.0 \|\| >=24.0.0`) |
| **Plataforma** | Todas as plataformas (Plugin host + cartão de configurações Web; acesso de saída REST/GraphQL do GitHub) |
| **Modelos** | Qualquer um (revisão estática padrão é determinística; revisão por modelo é opcional) |

## Extensões e uso avançado

### Configuração do GitHub Actions com permissões mínimas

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

Fixe `dsh-version` e `plugin-version` para execuções reproduzíveis e prefira um PAT granular limitado apenas a essas quatro permissões.

## Perguntas frequentes

1. **Onde meu token do GitHub fica armazenado? Pode vazar em logs ou erros?**
   Armazene-o em `$DSH_HOME/.credentials.yaml` correspondendo a `tokenRef`. Os tokens são resolvidos por operação apenas no cabeçalho `Authorization` e nunca entram em configs, logs, renderizações ou erros.
2. **Escritas serão concluídas silenciosamente se nenhum respondedor de aprovação estiver anexado?**
   Não. Ferramentas de escrita param em `ask` no `tools/pre-execute` e falham fechado sem um respondedor.
3. **O que a tarefa de revisão em segundo plano exige e ela persiste após reinicializações?**
   Exige `dsh-tool-jobs` no perfil. Relatórios de revisão vivem em memória (limite `maxReviewRecords`) e são limpos ao reiniciar.
4. **A revisão padrão gasta tokens de LLM?**
   Não. `reviewMode: "static"` é um analisador determinístico sem tokens; apenas `reviewMode: "model"` chama um LLM.

## Ecossistema e interoperabilidade

- Distribuição e guias: [Gitee Mirror](https://gitee.com/perrylink/dsh-github-bot) · [dshfind](https://dshfind.com/plugins/PerryLink/dsh-github-bot) · [OpenSSF Scorecard](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-github-bot) · [DSH Market](https://dsh.market/) · [Plugin Guide](https://perrylink.github.io/dsh-plugin-guide/)
- Interoperabilidade: Ferramentas com namespace, zero conflitos de serviço/slot/rota HTTP, `tools/pre-execute` delega de forma limpa via `next()` (`dsh-plugin-doctor` K10–K13 todos `pass`).
- Catálogo completo de todos os 99 plugins PerryLink: [Plugin Family](docs/family.md).
- Créditos: [@PerryLink](https://github.com/PerryLink), [@JosephTian876](https://github.com/JosephTian876) (#11), [@womeimingzi11](https://github.com/womeimingzi11) (#14), [@AraragiEro](https://github.com/AraragiEro) (#6), [@alexchenzl](https://github.com/alexchenzl) (#5).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build && pnpm run typecheck && pnpm test
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:readmes
```

<!-- automd:footer -->
Veja [CONTRIBUTING](CONTRIBUTING.md), [SECURITY](SECURITY.md), [PRIVACY](PRIVACY.md) e [CHANGELOG](CHANGELOG.md). Licenciado sob [Apache-2.0](LICENSE).
<!-- /automd:footer -->
