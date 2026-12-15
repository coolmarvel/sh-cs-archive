---
title: TODO
created: 2026-12-15
updated: 2026-12-15
domain: development
---

# TODO (미해결·향후 작업만, 완료분은 session-log 로)

우선순위: **P1** 다음 릴리스에서 다뤄야 함 · **P2** 가까운 로드맵 · **P3** 품질 · **P4** 아이디어.
항목에는 대상 파일 경로와 (있다면) 과거 사고 근거를 함께 적는다.

## P1 - 다음 릴리스에서 다뤄야 함

M1 순서와 상세는 `plans/0001-mvp.md`.

- [ ] 재생기 직접 입력, 전체 화면, 시나리오 프리셋 - `src/components/player/step-player.tsx`

## P2 - 가까운 로드맵


- [ ] 콘텐츠 확장은 `plans/0003-content-roadmap.md` 순서로 (소챕터마다 커밋, 푸시)
- [ ] 목차 기본 펼침: 레슨이 많아지면 현재 레슨이 든 묶음만 펼치는 방식 검토 - `src/components/shell/site-nav.tsx`

- [ ] 갤러리 화면 (주제별 애니메이션 목록)
- [ ] v1.0: 레슨 수 기준은 v0.20.0 에 채움(19개). 남은 것은 domain-contract 의 레슨 규칙을 사용자가 confirmed 로 바꾸는 일(사용자 확인 대기) - `docs/domain-contract.md`
- [ ] L2 스위치, 라우터, L4 장비 레슨

## P3 - 품질

- [ ] e2e 가 본문 칸(`main`) 안의 가로 넘침을 재지 않는다(문서 전체만 잰다). 점이 없는 긴 인라인 코드가 모바일에서 줄을 넘쳐도 뒤에 마침표가 없으면 잡히지 않는다(v0.38.0 세마포어 레슨 사고). 모든 쪽에서 `main.scrollWidth <= clientWidth` 검사를 더하고, 걸리는 쪽을 고친다 - `e2e/smoke.spec.ts`
- [ ] 교착 상태 레슨: 장면은 풀린 잠금을 첫 대기자가 곧바로 얻고 스레드 차례를 시나리오마다 정해 둔 순서로 돌린다(실제 JVM 은 깨우는 차례를 보장하지 않음, 본문에 적음). 깨우는 차례가 바뀌면 결과가 달라지는 시나리오(공정 잠금과 비공정 잠금)를 장면에 더할지 검토.
- [ ] cron 레슨이 길다(한국어 약 460줄, 표 13개). 다시 읽고 "단조 timer", "타이머 살펴보기" 의 일부나 자바 절의 표를 줄일지 정한다. 즉석 timer(`systemd-run --on-active=`)가 첫 실행 뒤 내려간 실험 한 번의 까닭은 기록만으로 몰라 레슨에서 반복 여부를 말하지 않았다.
- [ ] HTTPS 레슨: 엿보는 쪽 띠의 칩 앞말(`chosen`, `suite`, `server key` 같은 것)은 줄의 필드 이름이라 두 언어 같게 두었다. 한국어 화면에서 앞말만 우리말로 바꿀지 정한다(바꾸면 장면 부품에서만, `observerView` 와 e2e 는 그대로). "직접 해 보기" 는 shop.example 하나만 띄워 SNI 표의 blog.example 줄은 재현하지 못한다.



- [ ] iOS Safari 는 글자 16px 미만 입력칸에 초점이 가면 화면을 확대한다(검색칸 13px). 실기기 확인 뒤 터치 화면에서만 입력 글자를 16px 로 할지 결정 - ADR-0009, `globals.css` `(pointer: coarse)`

- [ ] 격리 수준 레슨: 출처의 PostgreSQL 링크가 `/docs/current/` 라 판이 바뀌면 절이 옮겨 갈 수 있다(실험은 17, 읽은 문서는 19). 판 고정(`/docs/17/`) 여부를 정할 것(자바 `leaveOnCall` 은 v0.27.1 에서 PostgreSQL 17.12 에 돌려 확인) - `src/content/db/isolation-levels.*.mdx`
- [ ] 서브넷과 라우팅 레슨: `ip route add` 뒤 `fibmatch` 출력 줄과 영어판 윈도우의 열 이름("On-link")은 관찰하지 않았다(본문 출처 절에 적힘). 영어 윈도우가 있는 곳에서 확인 - `src/content/network/subnet-routing.*.mdx`
- [ ] 윈도우 서비스 레슨: 영어 윈도우의 `sc.exe`, `tasklist` 출력 이름표는 관찰하지 못해 영어판은 번역한 이름표를 보인다(본문에 적힘). 실제 서비스를 시작, 멈춤, 비정상 종료시키지 않아 장면의 검사점, 대기 힌트, PID 는 예시 값. procrun, winsw 는 실행 못 함(자바 코드는 v0.27.1 에서 두 스레드로 대신 확인). `sc qc` 와 `sc query` 의 종류 값이 다른 까닭은 문서에서 찾지 못함 - `src/content/os/windows-services.*.mdx`
- [ ] ICMP 레슨: 윈도우 `ping /i`, `ping /f /l`, `tracert` 는 실행하지 않고 마이크로소프트 문서로만 적었고, ICMPv6 절은 관찰 없이 RFC 만 근거다. `traceroute -T` 는 루트로만 돌렸다. 윈도우와 IPv6 가 되는 곳에서 확인 - `src/content/network/icmp-ping.ko.mdx`
- [ ] 잠금 레슨: MySQL 오류 `3572` 의 문구와 "`tuple` 잠금은 그 행을 기다리는 줄의 맨 앞" 이라는 풀이는 관찰로만 확인했다(본문에 그렇게 적음). PostgreSQL 소스 `heapam.c` 의 튜플 잠금 주석과 MySQL 오류 참조의 `ER_LOCK_NOWAIT` 항목을 원문으로 대조하면 확인으로 바꿀 수 있다. 장면의 좁은 배치 오류 상자는 다섯 줄 자리를 늘 비워 두어 오류 없는 단계에서 아래가 비어 보인다
- [ ] DNS 레슨: 이 기기에 `dig` 가 없어 본문의 dig 명령은 출력 없이 실었고, `nslookup`, `ipconfig /displaydns` 의 영어판 이름표는 관찰하지 못했다(본문에 적힘). 장면의 com 서버 a.gtld-servers.net 192.5.6.30 은 실제 값(`dig +trace` 와 맞춰 보라고)이라 바뀌면 고칠 것 - `src/content/network/dns-resolution.*.mdx`, `src/animations/dns/frames.ts`
- [ ] 격리 수준 장면은 기록 줄 최대 11 칸을 늘 비워 둬 짧은 시나리오(6 줄)에서 아래가 비어 보인다. 시나리오 사이 높이가 바뀌지 않게 하려는 선택인데, 비는 자리가 거슬리면 시나리오 묶음별 높이 검토 - `src/animations/isolation/layout.ts`
- [ ] `global-not-found` 는 Next 실험 기능. Next 를 올릴 때 404.html 생성과 e2e `없는 주소는 두 언어 404 화면` 을 다시 확인 - ADR-0003
- [ ] 훅이 실제 Claude Code 세션에서 차단하는지 관찰 기록 (지금은 합성 입력 검사만) - `scripts/hooks/`, `docs/agent-workflow.md`
- [ ] sh-design-system 에 굵기 옵션(테마)이 생기면 `src/app/globals.css` 의 굵게 덮어쓰기 제거 (ADR-0002 결과)
- [ ] sh-design-system 에 알릴 결함: 아무것도 고르지 않은 라디오 묶음이 `:indeterminate` 에 걸려 `.sh-check` 가 네모를 그린다. 지금은 `src/app/globals.css` 에서 보정 (DESIGN.md 17.5)

- [ ] e2e 흔들림: "스페이스바: 재생기에 초점이 있으면 재생/일시정지, 밖이면 페이지 스크롤" 이 v0.27.1 전체 실행에서 desktop 한 번 실패(본문 문단을 누른 뒤 Space 에도 scrollTop 그대로). 단독 10번은 모두 통과. 문단 누르기 뒤 초점이 재생기 밖으로 옮겨졌는지(`document.activeElement`)를 먼저 기다리게 고칠지 볼 것 - `e2e/smoke.spec.ts`

## P4 - 아이디어

- [ ] systemd 장면에 Type=notify 와 Type=exec 의 차이 시나리오(같은 유닛 뒤에 선 서비스가 언제 시작하나), RestartSteps= 로 늘어나는 간격. 실제 기계의 network-online.target 기다림과 reset-failed 뒤 NRestarts 값은 아직 관찰하지 않음 - `src/animations/systemd/frames.ts`
- [ ] NAT 장면에 UDP 매핑과 타이머 만료 시나리오: 지금은 TCP 셋뿐이다. UDP 30초(conntrack 기본), 응답이 오면 120초로 늘고, 줄이 지워진 뒤 들어온 답은 막히는 순서를 더하면 RFC 4787 REQ-5 와 keep-alive 까닭이 보인다 - `src/animations/nat/frames.ts`
- [ ] MVCC 장면에 셋째 트랜잭션 시나리오: 지금 세 시나리오는 T1 이 T2 보다 늦게 xid 를 받아 늘 스냅숏 xmax 이상이라, 진행 중 목록(xip)이 차는 판정(`xmin-in-xip`, `xmax-in-xip`)이 나오지 않는다. 먼저 xid 를 받은 T3 가 돌고 있는 동안 T2 가 스냅숏을 찍는 순서를 더하면 보인다 - `src/animations/mvcc/frames.ts`
