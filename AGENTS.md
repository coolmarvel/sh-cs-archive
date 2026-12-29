# AGENTS.md - sh-cs-archive

이 파일은 **모든 AI 코딩 에이전트**(Claude Code, Codex, Cursor, Copilot 등)를 위한 진입점이다.
도구에 상관없이 아래 규칙을 따른다. Claude Code 전용 상세(부팅 프로토콜·하네스)는 `CLAUDE.md`.
이 파일을 자동 로드하지 않는 에이전트에는 리드 또는 실행 연결부가 명시적으로 전달한다.
도구별 설정 파일·슬래시 명령의 자동 호환을 가정하지 않는다.

## 이 프로젝트가 무엇인가

CS(운영체제, 네트워크, 자료구조와 알고리즘, 데이터베이스) 개념을 글, 단계별 애니메이션, 퀴즈로 공부하는 개인 학습 사이트.
로그인과 저장이 없는 정적 사이트이고 로컬에서는 Docker 의 작업 컨테이너가 http://localhost:8084 에 띄운다(ADR-0021). Docker 가 없으면 `npm run serve:out`.
스택: Next.js 16 App Router 정적 내보내기 + MDX + TypeScript, SVG + Motion 애니메이션, Shiki, sh-design-system(classic 라이트,
맑은 고딕, 굵게 없음) + Tailwind 4, Vitest, Playwright(desktop, mobile), npm. 근거: `docs/brief.md`, `docs/adr/0002-stack.md`.

## 절대 규칙 (위반 금지)

1. **작업 전에 읽는다**: `docs/current-state.md`, `docs/todo.md`, session-log 최신 1~2개 블록, 작업 관련 계획 순서로. 전체 과거 이력은 필요할 때 검색한다.
2. **코드를 바꾸면 같은 작업 단위에 문서를 갱신한다**: current-state + session-log 최상단 블록 + todo. 팀에서는 리드만 통합 문서를 갱신하고 worker는 결과를 반환한다. 규칙은 `docs/writing-guide.md`와 `docs/agent-workflow.md`.
3. **검증 없이 전달하지 않는다**: `npm run verify` 통과가 커밋의 전제. 화면·경로·레슨 변경은 `npm run verify:full`(verify + e2e)까지. 빌드와 검사는 작업 컨테이너 안에서 돌린다: `npm run docker:up`, `npm run docker:run -- <명령>`.
4. **`.env` 를 직접 수정하지 않는다.** `.env.example` 수정 또는 사용자에게 요청.
5. **`git add -A` / `git add .` 금지.** 파일을 지정해서 stage 한다. 검증 통과 후 에이전트가 커밋하고 origin 이 있으면 푸시한다(사용자 위임). 원격 저장소 생성 같은 외부 리소스 생성은 사용자 확인 후. 로컬 git identity 를 설정하지 않는다.
6. **스택·구조 변경은 ADR 로**: 구조적 결정은 `docs/adr/NNNN-*.md` 에 근거와 함께 기록한다.
7. **버전은 에이전트가 판단해 올린다**: 수정은 PATCH, 새 레슨과 새 화면 기능은 MINOR, v1.0 기준 달성은 MAJOR. 상세는 `CLAUDE.md` 버전 정책 (사용자 위임 2026-12-15).
8. **브리프가 판정 기준**: 설계 논쟁·스코프 논쟁은 `docs/brief.md` 로 돌아와 판정한다.
9. **도메인 근거와 완료 증거**: 레슨 내용 규칙은 `docs/domain-contract.md`의 확인 상태를 따른다. 실행하지 않은 검사를 통과했다고 보고하지 않는다. 훅은 도구별 실제 차단 검증이 필요하다.
10. **화면은 `DESIGN.md` 를 따른다**: `--sh-*` 토큰만 쓰고, 400 넘는 글자 굵기를 쓰지 않고, 움직임은 재생기 무대 안에서만.
11. **특수기호 금지**: 문서·주석·커밋 메시지·UI 문구에 em-dash, 유니코드 화살표, 원문자, 이모지를 쓰지 않는다. 예외는 아래 Next.js 관리 블록(도구가 다시 쓴다).

## 커밋 컨벤션

Conventional Commits - `<type>: <한국어 제목>` + 리스트형 본문 + `Co-Authored-By` 트레일러.
type: feat, fix, refactor, chore, docs, style, test, perf, ci, build, revert, init, remove, rename, hotfix.

## 더 읽을 것

- `CLAUDE.md` - 부팅 프로토콜, 변경 후 자동 규칙, 코드 지도, 하네스 상세
- `docs/brief.md` - 왜/무엇 SSOT · `docs/writing-guide.md` - 문서 규칙
- `docs/agent-workflow.md` - 위임·예산·검증·통합 계약
- `docs/domain-contract.md` - 레슨 내용 규칙·기준 예시·assumed/unknown
- `DESIGN.md` - 디자인 계약 (17절 프로젝트 규칙)

<!-- 아래 두 블록은 next dev 가 다시 쓰는 관리 영역이다. 지우거나 고치지 않고, 바뀌면 그대로 커밋한다 (ADR-0002). -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
