# dsh-github-bot

**에이전트가 GitHub PR, 코드 리뷰, Issue 및 CI를 직접 처리하되, 모든 쓰기 작업은 사람 승인을 거치고 토큰은 로그에 남기지 않습니다.**

DSH `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 검증) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 커뮤니티 플러그인(DeepSeek 공식 무관) · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | 한국어 | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![dsh-github-bot 승인 수명 주기: PR 생성, 리뷰 게시, 업데이트, 병합 쓰기 단계는 tools/pre-execute 승인 게이트에서 정지](docs/assets/dsh-github-bot-hero-en-light.webp)

## 개요

`dsh-github-bot`은 DeepSeek Harness에 GitHub Pull Request, 코드 리뷰, Issue, 저장소 탐색 및 CI 상태 게이트를 통합합니다. 읽기 전용 도구는 즉시 사용할 수 있으며, 원격 상태를 변경하는 모든 쓰기 도구는 `tools/pre-execute` 승인 게이트에서 사람의 확인을 거칩니다. GitHub 토큰은 작업마다 해석되며 로그나 프롬프트에 기록되지 않습니다.

![dsh-github-bot 인터랙티브 데모](docs/assets/dsh-github-bot-demo.gif)

## 빠른 시작

1. DSH 프로파일에 플러그인을 설치합니다.

```sh
dsh plugin --profile web add dsh-github-bot
```

2. `dsh-credentials`(권장) 또는 환경 변수(`GITHUB_TOKEN` / `GH_TOKEN`)로 GitHub 토큰을 구성한 뒤 프로파일을 재시작합니다.
3. `gh_review`로 PR을 검토하거나 `gh_checks`로 CI 상태를 확인하고, `review_post`나 `pr_create` 같은 쓰기 작업은 승인 카드에서 확인합니다.

## 핵심 기능

- **승인 게이트 기반 쓰기 보호**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`는 기본적으로 모두 사람 승인을 요구합니다.
- **즉시 사용 가능한 읽기 전용 도구**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`로 Diff, Issue, 코드, CI 검사를 안전하게 조회합니다.
- **결정적 리뷰 엔진 및 CI 게이트**: `/ci`와 `ci_run`으로 PR 리뷰를 실행하고 멱등 인라인 댓글과 상태 검사 결과를 게시하며, GitHub Actions Composite Action(`action.yml`)과 폴링 리뷰 봇을 함께 제공합니다.
- **작업별 토큰 격리 및 재시도**: 호출마다 자격 증명을 해석하고 HTTP 429 제한 시 자동 백오프 재시도를 수행합니다.

## 작동 방식

![dsh-github-bot 아키텍처 및 승인 흐름](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. 읽기 도구는 호출마다 토큰을 해석해 GitHub API를 조회하고 `maxDiffChars` 범위 내 구조화 요약을 반환합니다.
2. 쓰기 도구는 `tools/pre-execute` 승인 게이트에 진입해 대상 저장소와 변경 요약을 표시한 뒤 승인 시에만 실행됩니다.
3. CI 리뷰 엔진은 결정적 규칙으로 Diff를 평가하고 중복 댓글 없이 상태 판정을 게시합니다.

## 명령어, 도구 및 UI

- **슬래시 명령어**: `/ci` — 대상 PR에 리뷰 엔진을 실행하고 멱등 인라인 리뷰 댓글 및 상태 검사 결과를 게시합니다.
- **읽기 전용 도구**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`.
- **승인 필요 쓰기 도구**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`.
- **CI 실행 도구**: `ci_run`.
- **웹 UI**: DSH 플러그인 관리자, 설정, UI 슬롯과 연동되어 토큰 구성과 승인 카드를 제공합니다.

## 구성

주요 설정 키(전체 목록은 [docs/configuration.md](docs/configuration.md) 참고):

| 키 | 설명 |
| --- | --- |
| `tokenSource` | 자격 증명 소스(`dsh-credentials`, 환경 변수 등) |
| `tokenRef` | `dsh-credentials` 내부 참조 키 |
| `defaultOwnerRepo` | 프롬프트에서 생략 시 기본 `owner/repo` |
| `autoCommit` | PR 생성 전 로컬 변경 자동 커밋 허용 여부 |
| `maxDiffChars` | 리뷰 엔진에 전달할 최대 Diff 문자 수 |
| `reviewMode` | 리뷰 엄격도 및 출력 스타일 |
| `allowedActions` | 허용할 GitHub 작업 화이트리스트 |
| `allowUnattendedFullAccess` | 기본 비활성화. 모든 쓰기 도구를 사람 승인 아래 유지 |
| `enableWriteTools` | 쓰기 도구 등록 마스터 스위치 |
| `ci` | CI 리뷰 엔진, 폴링 봇, 상태 체크 게이트 옵션 |

## 보안 경계, 권한 및 알려진 제한 사항

- 선언 권한: `tools:register`, `network:egress`, `fs:write`, `subprocess`.
- 쓰기 도구는 `tools/pre-execute`로 보호되며 `allowUnattendedFullAccess` 기본값은 `false`입니다.
- 토큰은 작업마다 해석되고 로그에서 마스킹됩니다. 자세한 내용은 [SECURITY.md](SECURITY.md)와 [PRIVACY.md](PRIVACY.md)를 확인하세요.
- `maxDiffChars`를 초과하는 대형 Diff는 결정적으로 절단됩니다.

## 호환성

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 검증, `0.3.x` 호환 포함).
- **Node.js**: `^24.22.3 || >=26.13.1`.
- **플랫폼**: DSH 웹 클라이언트(`platform: "web"`) 및 GitHub Actions Composite Action(`action.yml`).

## 확장 및 고급 사용법

- GitHub Actions 워크플로에 `action.yml`을 연결해 결정적 PR 리뷰 상태 게이트를 운영할 수 있습니다.
- `enableWriteTools: false`와 `allowedActions`를 조합해 엄격한 읽기 전용 감사 프로파일을 구성할 수 있습니다.
- 자세한 고급 옵션과 변경 이력은 [docs/configuration.md](docs/configuration.md)와 [CHANGELOG.md](CHANGELOG.md)를 참고하세요.

## FAQ

- **토큰이 DSH 로그에 저장되나요?** 아니요. 요청마다 해석되며 로그와 오류 출력에서 제거됩니다.
- **병합 권한 없이 읽기 전용 PR 리뷰만 사용할 수 있나요?** 네. `enableWriteTools: false` 또는 `allowedActions`로 제한하면 됩니다.
- **GitHub API 호출 제한은 어떻게 처리되나요?** HTTP 429 응답 시 자동 백오프 후 재시도합니다.

## 생태계 및 상호운용성

- `@perrylink/dsh-core`와 DSH 표준 서비스(`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`)를 기반으로 합니다.
- PerryLink DSH 플러그인 제품군의 로컬 리뷰·검증 플러그인과 자연스럽게 연동됩니다.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek 공식과 무관합니다.
