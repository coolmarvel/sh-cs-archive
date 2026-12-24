---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-24
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: (1) 레슨에서 자바와 특정 언어, 프레임워크 빼기(`plans/0006-no-language-lessons.md`, 사용자 지시 2026-12-21). (2) 공개한 레슨 54편을 모두 작은 레슨과 새 장면으로 나누기(`plans/0005-small-lessons.md`, 사용자 피드백 2026-12-17). **27/54 완료**(네트워크 15묶음 전체 + 운영체제 12묶음: 프로세스 상태 전이 3편, fork, exec, wait 9편, CPU 스케줄링 11편, 경쟁 상태와 뮤텍스 12편, 세마포어와 생산자 소비자 7편, 교착 상태 6편, 페이징과 주소 변환 6편, 페이지 교체 7편, 메모리 매핑 6편, 리눅스 디렉터리와 마운트 5편, 파일 서술자와 파이프 5편, inode 와 링크 5편, 작은 레슨 195편). 현재 공개 레슨 총 **223개**(`src/content/catalog.ts`). 나누기를 모두 마치면 `plans/0003-content-roadmap.md` 의 아직 만들지 않은 항목을 같은 작은 레슨 방식으로 만든다(사용자 확인 2026-12-21).
- 진행 중 task_id / 담당자: Antigravity 가 `v1.33.0` 뒤를 이어 3차 운영체제 열둘째 묶음 **inode 와 링크**(`v1.34.0`, 언어 없이 5편)를 마침. 사용자 지시: 소챕터(묶음)마다 검증, 커밋, 푸시하며 버전은 에이전트가 판단(CLAUDE.md 버전 정책). main 푸시가 곧 운영 배포.
- 작업 기준 revision / 미커밋 변경: `v1.34.0`(inode 와 링크 5편). 커밋과 푸시 직후 미커밋 변경 없음.
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동 (사용자 지정 순서 2026-12-18, 언어 없이 설계 `plans/0006` 4절, 상세 절차는 `plans/0005-small-lessons.md` 하단):
  1. **3차 운영체제 (8편 남음)**: **리눅스 권한**(`linux-permissions`, v1.35.0, 언어 없이 설계) ~ 윈도우 서비스
  2. **4차 자료구조와 알고리즘 (10편)**: 배열과 연결 리스트 ~ 동적 계획법
  3. **5차 데이터베이스 (9편)**: SQL 조인 ~ 복제
  4. **마무리**: 저장소 밖 옛 방식 초안 3편(위상 정렬, VLAN 과 스패닝 트리, 주소창의 URL) 새 스타일 전환, 남은 옛 장면 부품, CSS, 링크, 사례 정리 -> 이후 `plans/0003-content-roadmap.md` 새 주제를 작은 레슨 스타일로 추가
- 작업 규칙 요약: 본보기 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"), 새 장면 도구 `src/components/stage/*`. **독립 사실 재대조 필수**(옛 confirmed 문장도 원문 재확인). **PC 부하 낮게**(`scripts/light.sh` 필수, 무거운 명령 한 번에 하나, `E2E_WORKERS=3`). 레슨 묶음 검증은 `npm run verify` + `npm run e2e:changed`(ADR-0017, 공용 코드 변경 시 자동 `full`). 본문과 요약에 가운뎃점 금지(`CASE-025`), 단일 시나리오 단계 링크 `s=0` 생략.
- 막힌 사항 / unknown: WSL 에서 Docker Desktop 이 꺼져 있어 이번 커밋에서는 `npm run docker:up`(http://localhost:8084)을 건너뛰고 로컬 정적 서버로 `out/` 의 Playwright E2E 를 검증함. Docker Desktop 을 켜면 `npm run docker:up` 으로 로컬 컨테이너를 갱신할 수 있다. 레슨 규칙은 모두 confirmed. `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증: `v1.34.0` `scripts/light.sh npm run verify` 통과(Vitest 268파일 2,187건, 훅 31건, 정적 빌드 637쪽). `out/` 로컬 정적 서버로 새 장면 `e2e/stage.spec.ts` 10/10 통과(10.3초) 및 모바일 수정 2장면 재검증 4/4 통과(5.8초), 변경 레슨과 이웃 1편 지정 `E2E_SLUGS=... npm run e2e:changed` 176 통과, 10 건너뜀, 실패 0(2.9분, 637쪽 전체 HTML 정적 검사와 홈/탐색/옛 주소/스모크 포함). 홈 `레슨 223개`(desktop, mobile), 옛 주소 `/learn/os/linux-inode-links/` 묶음 쪽, 새 장면 5개 스크린샷 및 재촬영 4장 육안 확인.
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬 Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (Docker Desktop 켜져 있을 때)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0004-readability](plans/0004-readability.md), [0005-small-lessons](plans/0005-small-lessons.md), [0006-no-language-lessons](plans/0006-no-language-lessons.md), [ADR-0017](adr/0017-e2e-optimization.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
