---
title: 에이전트 작업 계약
created: 2026-12-15
updated: 2026-12-30
domain: development
status: draft
---

# 에이전트 작업 계약

운영 정책의 SSOT다. 이 파일만으로 실행기나 예산 차단이 설치되지는 않는다. 킥오프에서 실제 명령과 적용 상태를 채운다. 단일 에이전트가 기본이며 팀 실행은 필요할 때만 사용한다.

## 프로젝트 설정

현재 모드에 필요한 항목만 채운다. 단일 모드에서 리드와 구현자는 같은 에이전트이며 worker·어댑터 설정은 `not-applicable`로 둘 수 있다. 미사용 항목을 채우려고 실행기를 만들거나 추가 모델을 호출하지 않는다.

| 항목 | 값 |
|---|---|
| 운영 모드 | single |
| 실행 방식 | 대화형 |
| 리드 도구 및 버전 | Claude Code 2.1.347, 모델 claude-opus-5-5 (2026-12-15 킥오프) |
| 구현 도구 및 버전 | 리드와 같음 (single) |
| 검사를 돌리는 곳 | 작업 컨테이너 `sh-cs-archive-dev` (ADR-0021). `npm run docker:up` 으로 켜고 `npm run docker:run -- <명령>` 으로 돌린다. 아래 명령은 모두 그 안에서 |
| 빠른 검증 명령과 cwd | `npm run verify` (프로젝트 루트): typecheck, lint, format:check, Vitest, 훅 합성 검사, build |
| 변경분 통합 검증 명령과 cwd | `npm run verify:changed` (루트): verify + `npm run e2e:changed` (ADR-0017, 레슨·장면만 바뀐 묶음 작업용. 공용 코드 변경 시 자동 full) |
| 장면만 볼 때 | `npm run scenes -- sheet <slug>`, `film`, `audit` (ADR-0022). 사이트를 빌드하지 않고 장면만 묶어 그린다. 그림은 `.scenes/` |
| 전체 통합 검증 명령과 cwd | `npm run verify:full` (루트): verify + `playwright test` 전체. e2e 대상은 `E2E_BASE_URL`, 기본 http://localhost:8084 |
| 릴리스 검증과 산출물 | verify:full 통과 + `test-results/screens/` 의 desktop, mobile 스크린샷 육안 확인(`docker compose cp dev:/repo/test-results/screens <폴더>`). 산출물은 작업 컨테이너가 띄운 http://localhost:8084 |
| 테스트 데이터와 외부 서비스 격리 | 외부 서비스 없음. 테스트 데이터는 코드 안의 합성 값 |
| 허용 수정 경로 | 과제 카드에서 지정. `design-tokens/`, `.claude/data/`, `.claude/skills/` 는 도구 산출물이라 직접 고치지 않는다 |
| 동시 worker / 재시도 상한 | not-applicable (single) |
| 호출별 시간 / 과제 총예산 | 미설정, 실행기 없음 |
| usage / 결과 저장 위치 | 미설정, 비밀정보는 저장하지 않음 |
| CLI별 보호 장치 확인 | 아래 "보호 장치 적용 상태" 표 |

모델과 에이전트를 별도로 기록한다. CLI 외 API/SDK 기반 에이전트에도 같은 작업·결과 계약을 적용하고 실행 연결부만 교체한다. 사용량 단위가 다른 도구의 토큰·크레딧을 임의로 합산하지 않는다.

## 보호 장치 적용 상태 (2026-12-15)

| 장치 | Claude Code | Codex, Cursor 등 |
|---|---|---|
| `env-guard.sh` (.env, .env.* 수정 차단, PreToolUse Edit/Write/MultiEdit/NotebookEdit) | 합성 stdin 검사 통과(`npm run test:hooks`). 실제 세션 차단 관찰 기록 없음 | 미적용, AGENTS.md 규칙 4 만 |
| `git-add-guard.sh` (git add -A, --all, ., .env 차단, PreToolUse Bash) | 합성 stdin 검사 통과. 실제 세션 차단 관찰 기록 없음 | 미적용, AGENTS.md 규칙 5 만 |
| `format.sh` (Prettier, PostToolUse Edit/Write/MultiEdit) | 합성 입력으로 ts 정리, md 미변경 확인 | 미적용, `npm run format` 수동 |
| Remote Control 차단 키 (`.claude/settings.json`) | 설정만 존재, 동작 확인 안 함 | 해당 없음 |

훅 입력 계약: Claude Code 는 도구 입력을 stdin JSON(`tool_input.file_path`, `tool_input.command`)으로 넘긴다. 종료 코드 2 는 차단이며 stderr 가 에이전트에게 보인다. `timeout` 단위는 초.

## 환경 메모

- 포트: 8084 = 이 프로젝트. 8080~8082 다른 서비스, 8083 sh-design-system 쇼케이스. 8085 = 장면의 시험대(작업 컨테이너 안에서만, e2e 가 도는 동안).
- Playwright 브라우저: 작업 컨테이너의 이미지에 들어 있다. 패키지 버전을 바꾸면 `deploy/dev.Dockerfile` 의 태그도 같은 판으로 바꾼다 (1.66.0 은 chromium 1259).
- Docker 는 Docker Desktop 을 쓴다(WSL 없이 `docker-vmm` 엔진). 메모리 상한은 4GB 다(사용자가 정함, 2026-12-29). 상한을 바꾸거나 Docker Desktop 을 끄는 일은 사용자에게 먼저 묻는다.
- 2026-12-24 부터 개발 PC 는 윈도우(`D:\develop`, Git Bash)다. Docker 가 없는 PC 에서는 무거운 명령을 `bash scripts/light.sh <명령>` 으로 감싸고 `npm run serve:out` 으로 띄운다(ADR-0018).

## 어댑터 기능 확인 (외부 에이전트 연결 시)

단일 대화형 작업에는 이 표를 적용하지 않는다. 팀에서도 별도 실행기 제작은 필수가 아니다. 사용하는 도구의 기존 기능과 실제 제한을 기록한다.

| 기능 | 지원 상태 | 실제 확인 방법 / 대체 제어 |
|---|---|---|
| 구조화 출력 및 스키마 검사 | 미확인 | 미작성 |
| 사용량 수집과 단위 | 미확인 | 미제공 값은 unknown |
| 읽기 전용 / 수정 경로 격리 | 미확인 | 프롬프트 지시만으로 격리 판정 금지 |
| 취소 / 자식 작업 종료 | 미확인 | 미작성 |
| 호출별 / 팀 전체 예산 제한 | 미확인 | 개별 상한과 누적 상한 구분 |

지원 상태는 verified, unsupported, unknown으로 구분한다. 필요한 기능이 미지원이면 외부 실행기로 보완하거나 그 기능을 요구하는 역할에 배정하지 않는다. 모델 이름을 바꾸는 것과 새 에이전트의 실행 안전성을 확인하는 것은 별개다.

## 작업 흐름

단일 모드에서는 아래 리드와 worker 역할을 같은 에이전트가 수행한다. 별도 위임·worker 응답·통합용 호출을 생략하고 변경 범위에 맞는 검증을 수행한다. 작은 작업은 기존 계획이나 이력에 목표·범위·완료 기준·검증 결과를 기록하는 것으로 충분하다.

1. 리드는 `current-state.md`, todo, 최신 session-log 1~2개 블록, 관련 계획만 읽는다.
2. 작업 카드에 수용 기준과 도메인 근거를 정한다. unknown인 규칙은 모델이 만들어 채우지 않는다.
3. 작은 작업은 직접 처리한다. 위임하면 한 worker에 한 결과물과 수정 범위를 부여한다.
4. worker는 관련 검사를 실행하고 증거를 반환한다. 리드는 결과와 실제 diff를 대조한다.
5. 통합 후 통합 상태를 검증한다. 변경이 없는 범위의 검증 반복은 근거가 있을 때만 한다.
6. 리드가 current-state, session-log, todo와 필요한 버전을 한 번 갱신한다.

여러 worker가 공통 문서나 같은 파일을 동시에 수정하지 않는다. worktree를 사용할 때 기준 commit과 기존 미커밋 변경의 취급을 기록한다. worktree 밖의 DB, 포트, 서버도 별도 격리가 필요하다. 커밋/푸시는 사용자 또는 해당 프로젝트에서 명시적으로 승인한 정책을 따른다.

## 작업 카드

다음은 위임 또는 복잡한 작업에 쓰는 예시이며, 모든 수정에 새 파일을 만들 의무는 없다. 단일 모드에서는 worker 예산 항목을 적용하지 않는다.

```yaml
task_id: TASK-001
objective: "사용자가 확인할 결과"
base_revision: "commit + 필요한 미커밋 변경 식별"
owner: "lead 또는 worker 식별자"
cwd: "과제 전용 경로"
read_first: []
allowed_write_paths: []
out_of_scope: []
acceptance_criteria: []
domain_evidence: []
checks: []
budget:
  max_worker_calls: 1
  max_retries: 1
  wall_time_seconds: 900
  total_estimated_usd: null
  enforcement: "not-configured"
stop_conditions: ["권한 부족", "필수 근거 없음", "예산 도달"]
```

null은 무제한 사용 승인이 아니라 미설정이다. 무인 실행 전 예산과 집계 범위를 정한다. 이 YAML 예시는 실행 가능한 runner 설정이 아니며 실제 어댑터의 입력 검증이 필요하다.

## 결과 계약

작업자는 task_id(사용 시), status(completed/failed/blocked), 변경 파일, 근거 경로, 검사별 명령·cwd·종료 코드·로그 경로(보관 시), 미검증 항목, 남은 위험을 보고한다. 단일 대화형 작업에서는 짧은 완료 보고와 상태 기록으로 남기고, 자동 처리할 때만 결과 스키마를 강제한다. 사용 중인 도구에서 확인 가능한 모델·버전·시간·usage를 기록하며 실행기가 있으면 이를 자동 수집한다. 모델의 자체 추산으로 usage를 채우지 않는다.

완료 판정은 수용 기준 충족과 통합 검증 증거가 있을 때만 한다. timeout, 예산 도달, 잘못된 출력 형식, 환경 오류는 완료가 아니다. 검사 미실행은 실패와 구분해 기록하고 통과로 바꾸지 않는다.

## 재시도와 리뷰

팀에서 단일 모드로 돌아갈 때 진행 중 worker의 종료·완료를 확인하고 결과를 회수한다. 단일에서 팀으로 바꿀 때 작업 기준과 미커밋 변경, 완료/미완료 범위, 검증 결과, 파일 소유권을 전달한다. 모드 전환으로 재시도·사용량 이력을 초기화하지 않는다.

동일 실패가 2회 반복되면 새 근거 없이 재호출하지 않는다. 리뷰어는 구현자의 결론 대신 수용 기준과 diff에서 출발한다. 모델 간 다수결로 정답을 결정하지 않는다. 기대값·품질 기준을 변경해 검사를 통과시키려면 근거를 별도로 기록한다.
