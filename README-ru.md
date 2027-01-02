# dsh-github-bot

**Позвольте агенту напрямую работать с PR, код-ревью, Issue и CI в GitHub: любая операция записи требует подтверждения человека, а токены никогда не попадают в логи.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (проверено на `0.4.1-alpha.1` в режиме PTC по умолчанию) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Плагин сообщества, не связан с DeepSeek · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | Русский

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![Жизненный цикл подтверждений dsh-github-bot: создание, публикация ревью, обновление и слияние PR останавливаются на шлюзе tools/pre-execute](docs/assets/dsh-github-bot-hero-en-light.webp)

## Обзор

`dsh-github-bot` интегрирует Pull Request, код-ревью, Issue, поиск по репозиторию и шлюзы статусных проверок CI GitHub в DeepSeek Harness. Инструменты только для чтения работают сразу, а все изменяющие инструменты проходят через шлюз подтверждения человеком `tools/pre-execute`. Токены GitHub разрешаются на каждую операцию и никогда не записываются в журналы.

![Интерактивная демонстрация dsh-github-bot](docs/assets/dsh-github-bot-demo.gif)

## Быстрый старт

1. Установите плагин в ваш профиль DSH:

```sh
dsh plugin --profile web add dsh-github-bot
```

2. Настройте токен GitHub через `dsh-credentials` (рекомендуется) или переменные окружения (`GITHUB_TOKEN` / `GH_TOKEN`) и перезапустите профиль.
3. Проверьте PR с помощью `gh_review` или статусы CI через `gh_checks`, а при вызове операций записи вроде `review_post` или `pr_create` подтвердите действие в карточке одобрения.

## Основные возможности

- **Запись только после подтверждения**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment` и `issue_close` по умолчанию ожидают одобрения человека.
- **Чтение из коробки**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search` и `gh_checks` безопасно инспектируют diff, Issue, файлы и CI-проверки.
- **Детерминированный движок ревью и CI-шлюз**: `/ci` и `ci_run` запускают ревью PR, публикуют идемпотентные встроенные комментарии и статусные вердикты, дополняя Composite Action для GitHub Actions (`action.yml`) и polling-бота ревью.
- **Изоляция токенов и автоматический retry**: Учётные данные разрешаются на каждый вызов, а при HTTP 429 применяется автоматический backoff.

## Как это работает

![Архитектура и поток подтверждений dsh-github-bot](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. Запросы на чтение получают токен на вызов, обращаются к GitHub API и возвращают структурированные сводки в пределах `maxDiffChars`.
2. Запросы на запись попадают в `tools/pre-execute`, показывая целевой репозиторий и сводку изменений до выполнения.
3. Движок CI-ревью детерминированно анализирует diff и публикует вердикты без дублирования комментариев и без сохранения секретов на диске.

## Команды, инструменты и интерфейс

- **Слэш-команда**: `/ci` — запускает движок ревью для указанного PR, публикует идемпотентные комментарии и вердикт статусной проверки.
- **Инструменты только для чтения**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **Инструменты записи с подтверждением**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **Инструмент CI**: `ci_run`.
- **Веб-интерфейс**: Интеграция с менеджером плагинов, настройками и UI-слотами DSH для настройки источника токена и диалогов подтверждения.

## Конфигурация

Основные ключи (полный справочник в [docs/configuration.md](docs/configuration.md)):

| Ключ | Назначение |
| --- | --- |
| `tokenSource` | Источник учётных данных (`dsh-credentials`, переменная окружения и т. д.) |
| `tokenRef` | Ключ ссылки внутри `dsh-credentials` |
| `defaultOwnerRepo` | Репозиторий `owner/repo` по умолчанию |
| `autoCommit` | Разрешить автоматическую подготовку локальных коммитов перед созданием PR |
| `maxDiffChars` | Максимальный объём diff в символах для движка ревью |
| `reviewMode` | Строгость и стиль вывода ревью |
| `allowedActions` | Белый список разрешённых операций GitHub |
| `allowUnattendedFullAccess` | Отключено по умолчанию; удерживает все записи за подтверждением человека |
| `enableWriteTools` | Главный переключатель регистрации инструментов записи |
| `ci` | Параметры движка CI-ревью, polling-бота и шлюза статусных проверок |

## Границы безопасности, разрешения и известные ограничения

- Объявленные возможности: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- Инструменты записи защищены шлюзом `tools/pre-execute`, а `allowUnattendedFullAccess` по умолчанию равен `false`.
- Токены разрешаются на каждую операцию и вырезаются из логов и ошибок; см. [SECURITY.md](SECURITY.md) и [PRIVACY.md](PRIVACY.md).
- Diff больше `maxDiffChars` усекается детерминированно.

## Совместимость

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (проверено на `0.4.1-alpha.1` PTC; диапазон peer также охватывает `0.3.x`).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **Платформа**: Веб-клиент DSH (`platform: "web"`) и Composite Action GitHub Actions (`action.yml`).

## Расширения и продвинутое использование

- Подключайте `action.yml` в GitHub Actions для запуска детерминированного PR-ревью как обязательной проверки статуса.
- Сочетайте `enableWriteTools: false` с `allowedActions` для строгого режима аудита только для чтения.
- Подробнее см. [docs/configuration.md](docs/configuration.md) и [CHANGELOG.md](CHANGELOG.md).

## Часто задаваемые вопросы (FAQ)

- **Сохраняются ли токены в логах DSH?** Нет. Они разрешаются на каждый запрос и исключаются из логов и ошибок.
- **Можно ли использовать только чтение PR без прав на слияние?** Да, задайте `enableWriteTools: false` или ограничьте `allowedActions`.
- **Как обрабатываются лимиты GitHub API?** При HTTP 429 автоматически запускаются backoff и повтор.

## Экосистема и совместимость

- Построен на `@perrylink/dsh-core` и стандартных сервисах DSH (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`).
- Органично сочетается с локальными плагинами ревью и верификации из набора PerryLink для DSH.

## Разработка и лицензия

```sh
pnpm install
pnpm run check
```

Лицензия [Apache-2.0](LICENSE). Плагин сообщества, не аффилирован с DeepSeek.
