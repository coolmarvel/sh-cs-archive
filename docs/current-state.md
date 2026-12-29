---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-29
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: (0) 작은 레슨 나누기를 마치면 곧바로 **모든 장면의 그림을 다시 만든다**(`plans/0007-scene-quality.md`, 사용자 피드백 2026-12-29, v2.0.0 부터). (1) 레슨에서 자바와 특정 언어, 프레임워크 빼기(`plans/0006-no-language-lessons.md`, 사용자 지시 2026-12-21). (2) 공개한 레슨 54편을 모두 작은 레슨과 새 장면으로 나누기(`plans/0005-small-lessons.md`, 사용자 피드백 2026-12-17). **53/54 완료**(네트워크 15묶음 전체 + 자료구조와 알고리즘 10묶음 전체(배열과 연결 리스트 7편, 이진 탐색 5편, 이진 탐색 트리 8편, 힙 8편, 해시 테이블 8편, 정렬 12편, 너비 우선 탐색 8편, 깊이 우선 탐색 8편, 최단 경로 7편, 동적 계획법 8편) + 운영체제 20묶음 전체: 프로세스 상태 전이 3편, fork, exec, wait 9편, CPU 스케줄링 11편, 경쟁 상태와 뮤텍스 12편, 세마포어와 생산자 소비자 7편, 교착 상태 6편, 페이징과 주소 변환 6편, 페이지 교체 7편, 메모리 매핑 6편, 리눅스 디렉터리와 마운트 5편, 파일 서술자와 파이프 5편, inode 와 링크 5편, 리눅스 파일 권한과 umask 6편, 리눅스 프로세스와 시그널 6편, systemd 와 유닛 11편, cron 과 systemd timer 12편, 윈도우 드라이브와 경로 8편, 윈도우 환경 변수와 PATH 6편, 윈도우 레지스트리 8편, 윈도우 서비스 8편 + 데이터베이스: SQL 조인 10편, GROUP BY 8편, 격리 수준 10편, 색인과 B-트리 10편, 잠금 8편, MVCC 8편, WAL 8편, 정규화 12편. 나누는 중인 복제 7편을 더해 작은 레슨 420편). 현재 공개 레슨 총 **422개**(`src/content/catalog.ts`). 나누기를 모두 마치면 `plans/0003-content-roadmap.md` 의 아직 만들지 않은 항목을 같은 작은 레슨 방식으로 만든다(사용자 확인 2026-12-21).
- 진행 중 task_id / 담당자: Claude Code 가 4차 자료구조와 알고리즘의 **배열과 연결 리스트** 일곱 편(`v1.49.0`), **이진 탐색** 다섯 편(`v1.50.0`), **이진 탐색 트리** 여덟 편(`v1.51.0`), **힙과 우선순위 큐** 여덟 편(`v1.52.0`), **해시 테이블** 여덟 편(`v1.53.0`), **정렬** 열두 편(`v1.54.0` ~ `v1.55.0`), **너비 우선 탐색** 여덟 편(`v1.56.0`), **깊이 우선 탐색** 여덟 편(`v1.57.0`, 위상 정렬 포함), **최단 경로** 일곱 편(`v1.58.0`), **동적 계획법** 여덟 편(`v1.59.0`)을 마쳐 4차가 끝남. 5차 데이터베이스의 첫 묶음 **SQL 조인** 열 편(뜻 여섯 편 `v1.60.0`, 실행하는 방법 네 편 `v1.61.0`)을 마침. 둘째 묶음 **GROUP BY** 여덟 편(`v1.62.0` ~ `v1.63.0`)도 마침. 셋째 묶음 **격리 수준** 열 편(`v1.64.0` ~ `v1.65.0`)도 마침. 넷째 묶음 **색인과 B-트리** 열 편(`v1.66.0` ~ `v1.67.0`)도 마침. 다섯째 묶음 **잠금과 교착 상태** 여덟 편(`v1.68.0` ~ `v1.69.0`)도 마침. 여섯째 묶음 **MVCC 와 스냅숏** 여덟 편(`v1.70.0` ~ `v1.71.0`)도 마침. 일곱째 묶음 **WAL 과 장애 복구** 여덟 편(`v1.72.0` ~ `v1.73.0`)도 마침. 여덟째 묶음 **정규화** 열두 편(`v1.74.0` ~ `v1.76.0`)도 마침. 마지막 묶음 **복제** 는 열한 편을 세 단계로 올린다. 앞의 네 편(`v1.77.0`)과 동기 복제, 동기 대기 서버가 멈출 때, 질의 충돌(`v1.78.0`)을 마쳤고, 다음이 승격, 타임라인과 되감기, 논리 복제, MySQL 의 복제와 옛 레슨 `replication` 빼기(`v1.79.0`). 사용자 지시: 소챕터(묶음)마다 검증, 커밋, 푸시하며 보고 뒤에도 멈추지 않고 다음 묶음으로 간다. 버전은 에이전트가 판단(CLAUDE.md 버전 정책). main 푸시가 곧 운영 배포.
- 작업 기준 revision / 미커밋 변경: `v1.78.0`(복제의 가운데 세 편. 옛 레슨 `replication` 은 묶음 끝에 남아 있음). 미커밋 변경 없음.
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동 (사용자 지정 순서 2026-12-18, 언어 없이 설계 `plans/0006` 4절, 상세 절차는 `plans/0005-small-lessons.md` 하단):
  1. **5차 데이터베이스 (남은 1편)**: 복제의 3단계(`v1.79.0`). 묶음마다 옛 레슨과 그 장면, 그 장면만 쓰는 CSS, `DESIGN.md` 의 규칙, e2e 시험을 함께 뺀다. 정지 장면(`step-still.tsx`)은 이제 옛 복제 레슨만 쓰므로 이 묶음에서 뺀다. 코드 패널(`code-panel.tsx`)은 이제 '이 아카이브 읽는 법' 의 배열 합 장면만 쓴다. `.stage-bt-link` CSS 둘은 옛 복제 장면이 쓴다. 시간은 이 PC 에서 잰 값으로만 적는다(언어 이름은 쓰지 않음)
  2. **마무리**: 저장소 밖 옛 방식 초안 2편(VLAN 과 스패닝 트리, 주소창의 URL) 새 스타일 전환, 남은 옛 장면 부품, CSS, 링크, 사례 정리 -> 이후 `plans/0003-content-roadmap.md` 새 주제를 작은 레슨 스타일로 추가
- 작업 규칙 요약: **한 단계가 끝날 때마다 검증, 커밋, 푸시해 운영에 반영**(사용자 지시 2026-12-26. 편수가 많은 묶음은 서너 편씩 나눠 올린다). 본보기 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"), 새 장면 도구 `src/components/stage/*`. **독립 사실 재대조 필수**(옛 confirmed 문장도 원문 재확인). **PC 부하 낮게**(`scripts/light.sh` 필수, 무거운 명령 한 번에 하나, `E2E_WORKERS=3`). 레슨 묶음 검증은 `npm run verify` + `npm run e2e:changed`(ADR-0017, 공용 코드 변경 시 자동 `full`). 본문과 요약에 가운뎃점 금지(`CASE-025`), 단일 시나리오 단계 링크 `s=0` 생략.
- 개발 환경 (2026-12-24 포맷 뒤): 윈도우 10, `D:\develop\sh-cs-archive`, Git Bash, Node 는 nvm-windows. WSL 이 꺼져 있어 Docker Desktop 을 켤 수 없다. `npm run serve:out` 이 Docker 대신 `out/` 을 http://localhost:8084 에 띄운다(ADR-0018). 리눅스 실험이 필요하면 옛 관찰 기록과 공식 문서만 쓴다.
- 막힌 사항 / unknown: 없음. 레슨 규칙은 모두 confirmed. `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증 (v1.78.0, 2026-12-29, 윈도우): 타입, 린트, 서식, 훅, Vitest 3,953건, 빌드 통과. `npm run e2e:changed` 104건 가운데 통과 96, 건너뜀 8, 실패 0. `serve:out` 으로 돌렸고 Docker 는 돌리지 않음
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬은 http://localhost:8084 (`npm run serve:out`, Docker 가 켜져 있으면 `npm run docker:up`)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0004-readability](plans/0004-readability.md), [0005-small-lessons](plans/0005-small-lessons.md), [0006-no-language-lessons](plans/0006-no-language-lessons.md), [ADR-0017](adr/0017-e2e-optimization.md), [ADR-0018](adr/0018-windows-without-docker.md), [ADR-0019](adr/0019-search-index-file.md), [ADR-0020](adr/0020-recover-from-missing-files.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
