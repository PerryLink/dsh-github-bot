# dsh-github-bot

**Permita que o agente gerencie PRs, revisões, Issues e CI do GitHub diretamente: toda escrita aguarda aprovação humana e tokens nunca vão para os logs.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (verificado em `0.4.1-alpha.1` modo PTC padrão) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Plugin comunitário, sem vínculo oficial com a DeepSeek · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | Português | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![Ciclo de aprovação do dsh-github-bot: criação, revisão, atualização e merge de PR param no portão tools/pre-execute](docs/assets/dsh-github-bot-hero-en-light.webp)

## Visão geral

`dsh-github-bot` integra Pull Requests, revisões de código, Issues, inspeção de repositórios e portões de status de CI do GitHub ao DeepSeek Harness. Ferramentas somente leitura funcionam imediatamente, enquanto toda ferramenta de escrita passa pelo portão de aprovação humana `tools/pre-execute`. Tokens do GitHub são resolvidos por operação e nunca gravados em logs ou prompts.

![Demonstração interativa do dsh-github-bot](docs/assets/dsh-github-bot-demo.gif)

## Início rápido

1. Instale o plugin no seu perfil DSH:

```sh
dsh plugin --profile web add dsh-github-bot
```

2. Configure um token do GitHub via `dsh-credentials` (recomendado) ou variáveis de ambiente (`GITHUB_TOKEN` / `GH_TOKEN`) e reinicie o perfil.
3. Inspecione um PR com `gh_review` ou os checks de CI com `gh_checks`, e aprove ações de escrita como `review_post` ou `pr_create` no cartão de confirmação.

## Recursos principais

- **Escritas protegidas por aprovação**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment` e `issue_close` aguardam confirmação humana por padrão.
- **Inspeção somente leitura pronta para uso**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search` e `gh_checks` consultam diffs, issues, código e verificações de CI sem alterar o repositório.
- **Motor de revisão determinístico e portão de CI**: Use `/ci` ou `ci_run` para revisar PRs, publicar comentários inline idempotentes e enviar vereditos de status, além de uma Composite Action do GitHub Actions (`action.yml`) e um bot de revisão por polling.
- **Isolamento de token por operação e backoff**: Resolve credenciais por chamada e aplica retentativa automática em limites HTTP 429.

## Como funciona

![Arquitetura e fluxo de aprovação do dsh-github-bot](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. Requisições somente leitura resolvem o token por chamada, consultam a API do GitHub e retornam resumos limitados por `maxDiffChars`.
2. Requisições de escrita entram em `tools/pre-execute`, exibindo repositório e resumo antes de qualquer execução.
3. O motor de revisão de CI avalia diffs de forma determinística e publica vereditos sem duplicar comentários ou persistir segredos em disco.

## Comandos, ferramentas e interface

- **Comando slash**: `/ci` — executa o motor de revisão para o PR solicitado, publica comentários inline idempotentes e reporta o veredito de status.
- **Ferramentas somente leitura**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **Ferramentas de escrita com aprovação**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **Ferramenta de CI**: `ci_run`.
- **Interface web**: Integra-se ao gerenciador de plugins, configurações e slots de UI do DSH para credenciais e diálogos de aprovação.

## Configuração

Principais chaves (veja a referência completa em [docs/configuration.md](docs/configuration.md)):

| Chave | Finalidade |
| --- | --- |
| `tokenSource` | Origem das credenciais (`dsh-credentials`, variável de ambiente ou provedor configurado) |
| `tokenRef` | Chave de referência dentro de `dsh-credentials` |
| `defaultOwnerRepo` | Repositório padrão `owner/repo` quando omitido |
| `autoCommit` | Define se commits locais podem ser preparados antes de criar PR |
| `maxDiffChars` | Limite máximo de caracteres de diff enviados ao motor de revisão |
| `reviewMode` | Rigor e estilo de saída da revisão |
| `allowedActions` | Lista de operações permitidas no GitHub |
| `allowUnattendedFullAccess` | Desativado por padrão; mantém escritas sob aprovação humana |
| `enableWriteTools` | Chave geral para registrar ferramentas de escrita |
| `ci` | Opções do motor de revisão de CI, bot por polling e portão de status |

## Limites de segurança, permissões e limitações conhecidas

- Capacidades declaradas: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Ferramentas de escrita exigem `tools/pre-execute` e `allowUnattendedFullAccess` inicia como `false`.
- Tokens são resolvidos por operação e removidos de logs e erros; veja [SECURITY.md](SECURITY.md) e [PRIVACY.md](PRIVACY.md).
- Diffs acima de `maxDiffChars` são truncados de maneira determinística.

## Compatibilidade

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (verificado em `0.4.1-alpha.1` modo PTC; faixa peer cobre também `0.3.x`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Plataforma**: Cliente web DSH (`platform: "web"`) e Composite Action do GitHub Actions (`action.yml`).

## Extensões e uso avançado

- Utilize `action.yml` em workflows do GitHub Actions para rodar a revisão determinística como status check obrigatório.
- Combine `enableWriteTools: false` com `allowedActions` para perfis estritamente somente leitura.
- Consulte [docs/configuration.md](docs/configuration.md) e [CHANGELOG.md](CHANGELOG.md) para detalhes avançados e histórico.

## FAQ

- **Tokens são salvos nos logs do DSH?** Não. Credenciais são resolvidas por requisição e removidas de logs e erros.
- **Posso usar apenas revisão somente leitura sem permissão de merge?** Sim, definindo `enableWriteTools: false` ou restringindo `allowedActions`.
- **Como limites de taxa da API do GitHub são tratados?** Respostas HTTP 429 acionam backoff automático com retentativa.

## Ecossistema e interoperabilidade

- Construído sobre `@perrylink/dsh-core` e serviços padrão do DSH (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`).
- Combina naturalmente com os demais plugins locais de revisão e verificação da suíte PerryLink para DSH.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Plugin comunitário, sem afiliação com a DeepSeek.
