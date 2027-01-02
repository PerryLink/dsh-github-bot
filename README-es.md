# dsh-github-bot

**Deja que tu agente gestione PRs, revisiones, Issues y CI de GitHub directamente: cada escritura exige aprobación humana y los tokens nunca aparecen en los registros.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (verificado en `0.4.1-alpha.1` modo PTC predeterminado) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Plugin comunitario, sin afiliación con DeepSeek · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | Español | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![Ciclo de aprobación de dsh-github-bot: creación, revisión, actualización y fusión de PR se detienen en la compuerta tools/pre-execute](docs/assets/dsh-github-bot-hero-en-light.webp)

## Resumen

`dsh-github-bot` integra Pull Requests, revisiones de código, Issues, exploración de repositorios y compuertas de estado de CI de GitHub en DeepSeek Harness. Las herramientas de solo lectura funcionan de inmediato, mientras que toda herramienta de escritura se detiene en `tools/pre-execute` para confirmación humana. Los tokens se resuelven por operación y nunca se escriben en logs ni prompts.

![Demostración interactiva de dsh-github-bot](docs/assets/dsh-github-bot-demo.gif)

## Inicio rápido

1. Instala el plugin en tu perfil de DSH:

```sh
dsh plugin --profile web add dsh-github-bot
```

2. Configura un token de GitHub mediante `dsh-credentials` (recomendado) o variables de entorno (`GITHUB_TOKEN` / `GH_TOKEN`) y reinicia el perfil.
3. Inspecciona un PR con `gh_review` o los checks de CI con `gh_checks`, y aprueba acciones de escritura como `review_post` o `pr_create` cuando aparezca la tarjeta de confirmación.

## Capacidades principales

- **Escrituras protegidas por aprobación**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment` e `issue_close` esperan confirmación humana por defecto.
- **Inspección de solo lectura lista para usar**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search` y `gh_checks` consultan diffs, issues, código y checks sin modificar el repositorio.
- **Motor de revisión determinista y compuerta de CI**: Ejecuta `/ci` o `ci_run` para revisar PRs, publicar comentarios en línea idempotentes y emitir veredictos de estado, junto con una Composite Action de GitHub Actions (`action.yml`) y un bot de revisión por sondeo.
- **Aislamiento de tokens por operación y reintentos**: Resuelve credenciales por llamada y aplica retroceso automático ante respuestas HTTP 429.

## Cómo funciona

![Arquitectura y flujo de aprobación de dsh-github-bot](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. Las consultas de solo lectura resuelven el token por llamada, consultan la API de GitHub y devuelven resúmenes acotados por `maxDiffChars`.
2. Las operaciones de escritura entran en `tools/pre-execute`, mostrando repositorio destino y resumen del cambio antes de ejecutarse.
3. El motor de revisión de CI evalúa diffs de forma determinista y publica veredictos sin duplicar comentarios ni guardar secretos en disco.

## Comandos, herramientas e interfaz

- **Comando slash**: `/ci` — ejecuta el motor de revisión sobre el PR solicitado, publica comentarios en línea idempotentes y reporta el veredicto de estado.
- **Herramientas de solo lectura**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **Herramientas de escritura con aprobación**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **Herramienta de CI**: `ci_run`.
- **Interfaz web**: Se integra con el gestor de plugins, ajustes y ranuras UI de DSH para configurar credenciales y revisar solicitudes de aprobación.

## Configuración

Claves principales (consulta la referencia completa en [docs/configuration.md](docs/configuration.md)):

| Clave | Propósito |
| --- | --- |
| `tokenSource` | Origen de credenciales (`dsh-credentials`, variable de entorno u otro proveedor) |
| `tokenRef` | Clave de referencia dentro de `dsh-credentials` |
| `defaultOwnerRepo` | Valor predeterminado `owner/repo` cuando se omite |
| `autoCommit` | Permite preparar commits locales antes de crear un PR |
| `maxDiffChars` | Límite máximo de caracteres de diff para el motor de revisión |
| `reviewMode` | Nivel de rigor y formato de la revisión |
| `allowedActions` | Lista explícita de operaciones permitidas en GitHub |
| `allowUnattendedFullAccess` | Desactivado por defecto; mantiene las escrituras bajo aprobación humana |
| `enableWriteTools` | Interruptor principal para registrar herramientas de escritura |
| `ci` | Opciones del motor de revisión CI, bot por sondeo y compuerta de estado |

## Límites de seguridad, permisos y limitaciones conocidas

- Capacidades declaradas: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Las herramientas de escritura pasan por `tools/pre-execute` y `allowUnattendedFullAccess` viene en `false`.
- Los tokens se resuelven por operación y se redactan de logs y errores; consulta [SECURITY.md](SECURITY.md) y [PRIVACY.md](PRIVACY.md).
- Los diffs que superan `maxDiffChars` se truncan de manera determinista.

## Compatibilidad

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (verificado en `0.4.1-alpha.1` modo PTC; rango peer también cubre `0.3.x`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Plataforma**: Cliente web de DSH (`platform: "web"`) y Composite Action de GitHub Actions (`action.yml`).

## Extensiones y uso avanzado

- Usa `action.yml` en flujos de GitHub Actions para ejecutar el motor determinista de revisión como verificación obligatoria.
- Combina `enableWriteTools: false` con `allowedActions` para perfiles de auditoría estrictamente de solo lectura.
- Consulta [docs/configuration.md](docs/configuration.md) y [CHANGELOG.md](CHANGELOG.md) para opciones avanzadas e historial.

## Preguntas frecuentes (FAQ)

- **¿Se guardan los tokens en los logs de DSH?** No. Se resuelven por solicitud y se eliminan de logs y errores.
- **¿Puedo revisar PRs en modo solo lectura sin habilitar permisos de fusión?** Sí, configurando `enableWriteTools: false` o limitando `allowedActions`.
- **¿Cómo se manejan los límites de tasa de GitHub?** Las respuestas HTTP 429 activan retroceso exponencial y reintento automático.

## Ecosistema e interoperabilidad

- Construido sobre `@perrylink/dsh-core` y servicios estándar de DSH (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`).
- Se complementa de forma natural con otros plugins de revisión y verificación de PerryLink para DSH.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE). Plugin comunitario, sin afiliación con DeepSeek.
