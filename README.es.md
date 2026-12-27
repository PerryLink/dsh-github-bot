# dsh-github-bot

[![npm](https://img.shields.io/npm/v/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-github-bot/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-github-bot/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm downloads](https://img.shields.io/npm/dm/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-github-bot?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-github-bot?ref=badge)

**Deja que tu agente gestione PRs, revisiones, issues y CI en GitHub: cada escritura espera aprobación humana y los tokens nunca llegan a los registros.**
*让 agent 直接处理 GitHub 的 PR、审查、Issue 与 CI——每个写操作先拿人类批准，token 永不落日志。*

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (verificado `v0.4.0-rc.1`) · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Complemento comunitario, sin afiliación con DeepSeek · [简体中文](README.md) | [English](README.en.md) | Español | [Português](README.pt.md) | [हिन्दी](README.hi.md)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,098** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-github-bot); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

```sh
dsh plugin --profile web add dsh-github-bot
```

![dsh-github-bot approval lifecycle diagram showing create, review, update, and merge stages gated behind tools/pre-execute human approval with per-operation token resolution and 429 retry](docs/assets/dsh-github-bot-hero-en-light.webp)

## Descripción general

`dsh-github-bot` lleva los flujos completos de GitHub a DeepSeek Harness: las herramientas de lectura (metadatos de repositorio, archivos, diffs de PR, comentarios, verificaciones de CI, búsqueda) funcionan listas para usar, mientras que cada herramienta de escritura (crear/actualizar/fusionar PR, publicar revisión, abrir/comentar/cerrar issue, ejecutar CI) pasa por `ctx.approval` (`ask` por defecto, fail-closed sin un respondedor). Las revisiones usan por defecto un analizador estático determinista (cero tokens), acompañado de una acción compuesta de GitHub Actions (`action.yml`), un bot de revisión por sondeo y una puerta de verificación de estado.

![Animated terminal capture of a real dsh-github-bot test run](docs/assets/dsh-github-bot-demo.gif)

> **Nota:** El nombre del paquete npm es `dsh-github-bot` (anteriormente `@perrylink/dsh-github`, ahora archivado); el paquete `dsh-github` es un proyecto no relacionado.

## Inicio rápido

```sh
# 1. Instalar (elige una opción)
dsh plugin --profile web add dsh-github-bot
# o canal git: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# o tarball local: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz

# 2. Proporciona un token de GitHub (tokenSource: auto resuelve credentials -> env -> gh)
export GITHUB_TOKEN=ghp_...
# Recomendado: guárdalo en $DSH_HOME/.credentials.yaml, o inicia sesión con gh auth login

# 3. Verifica el montaje
dsh --profile web --dump-config | grep -A3 'id: dsh-github-bot'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-github-bot'
```

> **Consejo:** También disponible en DSH Desktop Market mediante la fuente de catálogo `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json`. Desinstala con `dsh plugin --profile web remove dsh-github-bot`.

### Permisos, red y costo de un vistazo

| Elemento | Detalles |
|---|---|
| **Permisos locales** | `network:outbound`, `filesystem:write` (salida de informes en modo CI bajo `ci.reportDir`); todas las escrituras fallan en cerrado a través de `ctx.approval` |
| **Modelo y contexto** | El modo predeterminado `reviewMode: "static"` usa cero llamadas al LLM; `reviewMode: "model"` invoca `subagents` del host solo cuando se habilita |
| **Llamadas externas y costo** | `Free` (usa tu token de GitHub contra `api.github.com` o GitHub Enterprise con espera 429 basada en `Retry-After`) |
| **Desinstalación** | `dsh plugin --profile web remove dsh-github-bot` |

## Capacidades principales

- **15 herramientas de GitHub**: Ciclo completo de PR (`pr_create`, `pr_update`, `pr_merge`, `gh_review`, `review_post`), flujos de issues (`gh_issue`, `issue_open`, `issue_comment`, `issue_close`), lecturas de repositorio/búsqueda/verificaciones (`gh_repo`, `gh_file`, `gh_search`, `gh_repo_search`, `gh_checks`), más `ci_run` opcional.
- **4 familias de comandos**: `/pr create`, `/review` (start/stop/post), `/issue open` y `/ci` opcional (`scan`/`status`/`start`/`stop`/`run <pr>`).
- **Escrituras con puerta de aprobación e higiene de secretos**: Cada escritura se detiene en `tools/pre-execute`; los tokens se resuelven por operación directamente en el encabezado `Authorization` y nunca aparecen en registros, vistas, eventos ni errores.
- **Tareas de revisión en segundo plano y puerta CI**: `/review` se ejecuta sobre `ctx.jobs` usando `job_list`/`job_output`/`job_kill` del host; `action.yml` incluye una acción compuesta de CI con mínimos privilegios y puerta de comprobación de estado.

## Cómo funciona

![dsh-github-bot trust boundary diagram showing read tools passing straight to api.github.com while write tools stop at the tools/pre-execute approval gate with allowedActions, CI driver, and ctx.approval checks](docs/assets/dsh-github-bot-flow-v5-light.svg)

Las herramientas de lectura son seguras para concurrencia y respetan señales de cancelación; las herramientas de escritura pasan secuencialmente por la lista blanca `allowedActions` y la puerta de aprobación `tools/pre-execute`. Los comandos slash nunca escriben directamente: recopilan contexto de solo lectura e indican al agente que invoque herramientas protegidas.

## Comandos, herramientas e interfaz

### Superficie de herramientas y comandos

| Superficie | Tipo | Descripción |
|---|---|---|
| `pr_create` / `pr_update` / `pr_merge` | Herramienta (escritura) | Crear, actualizar (título/cuerpo/estado/base) y fusionar PRs (eliminación opcional de rama) |
| `gh_review` / `review_post` | Herramienta (lectura/escritura) | Leer diff/comentarios/CI/hallazgos estáticos de PR; publicar resumen o comentarios de revisión por línea |
| `gh_issue` / `issue_open` / `issue_comment` / `issue_close` | Herramienta (lectura/escritura) | Listar, abrir, comentar y cerrar issues |
| `gh_search` / `gh_repo` / `gh_file` / `gh_repo_search` / `gh_checks` | Herramienta (lectura) | Buscar issues/PRs, leer metadatos/archivos del repo, búsqueda GraphQL de repositorios y verificaciones de estado de PR |
| `ci_run` | Herramienta (escritura) | Herramienta de revisión CI puntual habilitada cuando `ci.enabled` es verdadero |
| `/pr create` · `/review` · `/issue open` · `/ci` | Comando | Encolar instrucciones de escritura o gestionar tareas de revisión en segundo plano y sondeo CI |

### Ejemplo de salida

Al llamar a `pr_create` (`{"title": "feat: shiny", "body": "desc"}`):

```text
created pull request #7: https://github.com/o/r/pull/7 (main <- feat/shiny)
```

Rama de fallo por falta de token:

```json
{
  "status": "error",
  "code": "no-token",
  "message": "no GitHub token found (source: credentials/env/gh)"
}
```

## Configuración

Todos los parámetros son campos `Config` de Schemastery; la tarjeta de ajustes en la página de Plugins informa si hay credenciales presentes y escribe en el archivo de credenciales del host. A continuación están las 10 claves más comunes; consulta [docs/configuration.md](docs/configuration.md) para las **25 claves** y un ejemplo completo de parche.

| Clave | Predeterminado | Significado |
|---|---|---|
| `tokenSource` | `auto` | `auto` (credentials → env → gh) o fijo `credentials` / `env` / `gh` |
| `tokenRef` | `GITHUB_TOKEN` | Referencia de credencial / nombre de variable de entorno |
| `defaultOwnerRepo` | — | `owner/repo` de respaldo cuando se omite y no existe origen git |
| `autoCommit` | `false` | Permitir que `/pr create` indique al modelo hacer commit + push primero |
| `maxDiffChars` | `8000` | Límite de caracteres para diffs de PR leídos durante la revisión |
| `reviewMode` | `static` | `static` (analizador determinista) o `model` (interfaz `subagents` del host) |
| `allowedActions` | `8 write actions` | Lista blanca de acciones de escritura evaluada antes de la aprobación |
| `allowUnattendedFullAccess` | `false` | Omitir avisos en sesiones `never` + `danger-full-access` (desactivado por defecto) |
| `enableWriteTools` | `true` | Registrar herramientas de escritura; establecer `false` para solo lectura con mínimos privilegios |
| `ci` | `{ enabled: false, … }` | Bot de revisión por sondeo CI, puerta de verificación de estado y sección `ci_run` |

## Límites de seguridad, permisos y limitaciones

- **Mejor ajuste**: Equipos y desarrolladores que desean flujos de trabajo de PR/Issue/CI en GitHub asistidos por agente con aprobación humana estricta en cada escritura y cero fugas de tokens.
- **No objetivos**: Nunca omite aprobaciones ni sandboxes del host; nunca guarda tokens de GitHub en configuraciones, registros ni errores; no emite vocabulario personalizado de eventos de sesión.
- **Manejo de contenido no confiable**: `formatPostBody` escapa nombres de archivo derivados de diffs y el contenido externo de GitHub se marca como no confiable en las vistas de herramientas. Consulta [PRIVACY.md](PRIVACY.md) y [SECURITY.md](SECURITY.md).
- **Limitaciones conocidas**: Los registros de revisión en segundo plano residen en memoria del proceso (limitados por `maxReviewRecords`, se borran al reiniciar) y requieren `dsh-tool-jobs` en el perfil; `reviewMode: "model"` consume tokens y requiere un proveedor `subagents` registrado.

## Compatibilidad

| Dimensión | Estado |
|---|---|
| **Host** | DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (verificado en `v0.4.0-rc.1`, con pruebas de compatibilidad 0.2) |
| **Node.js** | `>=24.9.0 <25 || >=26.13.1` (probado históricamente en `^22.19.0 \|\| >=24.0.0`) |
| **Plataforma** | Todas las plataformas (Complemento host + tarjeta de ajustes web; acceso saliente REST/GraphQL de GitHub) |
| **Modelos** | Cualquiera (la revisión estática predeterminada es determinista; la revisión con modelo es opcional) |

## Extensiones y uso avanzado

### Configuración de GitHub Actions con permisos mínimos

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

Fija `dsh-version` y `plugin-version` para ejecuciones reproducibles y prefiere un PAT detallado limitado solo a estos cuatro permisos.

## Preguntas frecuentes

1. **¿Dónde se guarda mi token de GitHub? ¿Puede filtrarse en registros o errores?**
   Guárdalo en `$DSH_HOME/.credentials.yaml` coincidiendo con `tokenRef`. Los tokens se resuelven por operación solo en el encabezado `Authorization` y nunca entran en configuraciones, registros, vistas ni errores.
2. **¿Las escrituras se ejecutarán silenciosamente si no hay un respondedor de aprobación conectado?**
   No. Las herramientas de escritura se detienen en `ask` en `tools/pre-execute` y fallan en cerrado sin un respondedor.
3. **¿Qué requiere la tarea de revisión en segundo plano y persiste tras reinicios?**
   Requiere `dsh-tool-jobs` en el perfil. Los informes de revisión viven en memoria (límite `maxReviewRecords`) y se reinician al reiniciar el proceso.
4. **¿La revisión predeterminada consume tokens del LLM?**
   No. `reviewMode: "static"` es un analizador determinista de cero tokens; solo `reviewMode: "model"` llama a un LLM.

## Ecosistema e interoperabilidad

- Distribución y guías: [Gitee Mirror](https://gitee.com/perrylink/dsh-github-bot) · [dshfind](https://dshfind.com/plugins/PerryLink/dsh-github-bot) · [OpenSSF Scorecard](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-github-bot) · [DSH Market](https://dsh.market/) · [Plugin Guide](https://perrylink.github.io/dsh-plugin-guide/)
- Interoperabilidad: Herramientas con espacio de nombres, cero conflictos de servicio/slot/ruta HTTP, `tools/pre-execute` delega limpiamente mediante `next()` (`dsh-plugin-doctor` K10–K13 todos `pass`).
- Catálogo completo de los 99 complementos PerryLink: [Plugin Family](docs/family.md).
- Créditos: [@PerryLink](https://github.com/PerryLink), [@JosephTian876](https://github.com/JosephTian876) (#11), [@womeimingzi11](https://github.com/womeimingzi11) (#14), [@AraragiEro](https://github.com/AraragiEro) (#6), [@alexchenzl](https://github.com/alexchenzl) (#5).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build && pnpm run typecheck && pnpm test
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:readmes
```

<!-- automd:footer -->
Consulta [CONTRIBUTING](CONTRIBUTING.md), [SECURITY](SECURITY.md), [PRIVACY](PRIVACY.md) y [CHANGELOG](CHANGELOG.md). Licenciado bajo [Apache-2.0](LICENSE).
<!-- /automd:footer -->
