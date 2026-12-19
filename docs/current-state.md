---
title: 현재 작업 상태
created: 2026-12-15
updated: 2026-12-19
domain: development
---

# 현재 작업 상태

현재 인수인계의 SSOT. 약 40줄 이내로 유지하고 상세 이력은 session-log 를 링크한다. 리드 또는 단일 작업자만 갱신한다.

- 현재 목표: 공개한 레슨 54편을 모두 작은 레슨과 새 장면으로 나누기(`plans/0005-small-lessons.md`, 사용자 피드백 2026-12-17). **14/54 완료**(네트워크 14묶음, 작은 레슨 111편): NAT 와 사설 주소, OSI 7계층, 이더넷과 ARP, 서브넷과 라우팅, TCP 와 UDP, IP 헤더와 TTL(각 7편), TCP 연결, 포트와 소켓, TCP 흐름 제어(각 10편), DNS 이름 풀이(8편), DHCP 로 주소 받기, ICMP 와 ping, IP 조각화와 MTU(각 7편), HTTP 요청과 응답(10편). 현재 공개 레슨 총 152개(`src/content/catalog.ts`)
- 진행 중 task_id / 담당자: Antigravity 가 2차 네트워크 마지막 1편(HTTPS 와 TLS) 이어서 진행 중. 사용자 지시: 소챕터(묶음)마다 검증, 커밋, 푸시하며 버전은 에이전트가 판단(CLAUDE.md 버전 정책). main 푸시가 곧 운영 배포
- 작업 기준 revision / 미커밋 변경: v1.21.0(HTTP 요청과 응답 10편 나누기 완료). 커밋, 푸시 직후 미커밋 변경 없음
- 원격 저장소: https://github.com/coolmarvel/sh-cs-archive (공개)
- 다음 행동 (사용자 지정 순서 2026-12-18, 상세 절차는 `plans/0005-small-lessons.md` 하단 참고):
  1. **2차 네트워크 마지막 (1편)**: **HTTPS 와 TLS**(`https-tls`, `todo.md` P3 의 **RFC 9846 개정** 함께 반영)
  2. **3차 운영체제 (20편)**: 프로세스 상태 전이 ~ 윈도우 서비스(자료구조보다 먼저)
  3. **4차 자료구조와 알고리즘 (10편)**: 배열과 연결 리스트 ~ 동적 계획법
  4. **5차 데이터베이스 (9편)**: SQL 조인 ~ 복제
  5. **마무리**: 저장소 밖 옛 방식 초안 3편(위상 정렬, VLAN 과 스패닝 트리, 주소창의 URL) 새 스타일 전환, 남은 옛 장면 부품, CSS, 링크, 사례 정리 -> 이후 `plans/0003-content-roadmap.md` 새 주제를 작은 레슨 스타일로 추가
- 작업 규칙 요약: 본보기 `network/nat-translation`, 규칙 `docs/writing-guide.md`("레슨 글", "장면"), 새 장면 도구 `src/components/stage/*`. **독립 사실 재대조 필수**(옛 confirmed 문장도 원문 재확인). **PC 부하 낮게**(`scripts/light.sh` 필수, 무거운 명령 한 번에 하나, `E2E_WORKERS=3`). 본문, 요약에는 가운뎃점 대신 쉼표나 조사 사용(줄바꿈 시험 CASE-025), 단일 시나리오 단계 링크에는 `s=0` 생략.
- 막힌 사항 / unknown: 로컬 Docker Desktop 엔진이 WSL 에서 꺼져 있어 v1.12.0 ~ v1.21.0 동안 `npm run docker:up` 미실행(정적 `out/` 서버로 Playwright e2e 통과, 운영 배포는 Vercel 자동 빌드). Docker Desktop 이 켜지면 `npm run docker:up` 으로 http://localhost:8084 갱신 필요. 레슨 규칙은 모두 confirmed(v1.0.2). `global-not-found` 는 Next 실험 기능(ADR-0003).
- 최근 검증: `npm run verify` 통과(Vitest 199파일 2,210개, 훅 31건, 빌드 429쪽). 정적 `out/` 서버로 Playwright 전체 e2e 607 통과, 8 건너뜀, `CASE-360` 1건 실패 -> `http-redirects` 표 셀 축약 후 `npm run verify` 재통과 및 `CASE-360`(전체 쪽 1/1), `http-redirects` 장면(2/2), 홈(2/2) 재통과 확인. Docker 갱신은 미실행
- 산출물: 운영 https://sh-cs-archive.coolmarvel.com (Vercel, main 푸시마다 자동 배포, ADR-0013, `guides/deploy.md`). 로컬 Docker 컨테이너 `sh-cs-archive-web`, http://localhost:8084 (restart unless-stopped)
- 관련 계획: [0001-mvp](plans/0001-mvp.md), [0002-reference-algomaster](plans/0002-reference-algomaster.md), [0003-content-roadmap](plans/0003-content-roadmap.md), [0004-readability](plans/0004-readability.md), [0005-small-lessons](plans/0005-small-lessons.md)
- 관련 이력: [session-log](session-log.md)
- 미해결 목록: [todo](todo.md)

이전 revision 의 검증 결과는 현재 revision 의 통과 증거가 아니다.
