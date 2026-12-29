---
title: TODO
created: 2026-12-15
updated: 2026-12-29
domain: development
---

# TODO (미해결·향후 작업만, 완료분은 session-log 로)

우선순위: **P1** 다음 릴리스에서 다뤄야 함 · **P2** 가까운 로드맵 · **P3** 품질 · **P4** 아이디어.
항목에는 대상 파일 경로와 (있다면) 과거 사고 근거를 함께 적는다.

## P1 - 다음 릴리스에서 다뤄야 함

M1 순서와 상세는 `plans/0001-mvp.md`.

- [ ] 레슨에서 자바와 특정 언어, 프레임워크 빼기 - `plans/0006-no-language-lessons.md` (사용자 지시 2026-12-21). CPU 스케줄링 묶음은 v1.25.0, 자바 전용 레슨 일곱 편 빼기는 v1.25.1, 작은 레슨 94편 고치기는 v1.25.2 에서 끝. 남은 일: 아직 나누지 않은 큰 레슨은 나눌 때 언어 없이 쓴다(plans/0005 와 함께)
- [ ] 공개한 레슨을 모두 작은 레슨과 새 장면으로 나누기 - `plans/0005-small-lessons.md` (53/54 완료, 작은 레슨 420편: 네트워크 15묶음 + 운영체제 프로세스 상태 전이, fork, exec, wait, CPU 스케줄링, 경쟁 상태와 뮤텍스, 세마포어와 생산자 소비자, 교착 상태, 페이징과 주소 변환, 페이지 교체, 메모리 매핑, 리눅스 디렉터리와 마운트, 파일 서술자와 파이프, inode 와 링크, 리눅스 파일 권한과 umask, 리눅스 프로세스와 시그널, systemd 와 유닛, cron 과 systemd timer, 윈도우 경로, 윈도우 환경 변수, 윈도우 레지스트리, 윈도우 서비스 + 자료구조와 알고리즘의 배열과 연결 리스트, 이진 탐색, 이진 탐색 트리, 힙, 해시 테이블, 정렬, 너비 우선 탐색, 깊이 우선 탐색, 최단 경로, 동적 계획법 끝(4차 끝). 5차 데이터베이스는 SQL 조인 열 편, GROUP BY 여덟 편, 격리 수준 열 편, 색인과 B-트리 열 편, 잠금 여덟 편, MVCC 여덟 편, WAL 여덟 편, 정규화 열두 편 끝, 복제는 앞의 일곱 편 끝, 다음은 승격, 타임라인과 되감기, 논리 복제, MySQL 의 복제)
- [ ] **모든 장면의 그림을 다시 만들기** - `plans/0007-scene-quality.md` (사용자 피드백 2026-12-29, 스크린샷 11장은 `feedback/`). 작은 레슨 나누기를 마친 바로 다음에, 새 주제보다 먼저 한다. v2.0.0 부터
- [ ] 재생기 직접 입력, 시나리오 프리셋 (전체 화면은 v0.41.0) - `src/components/player/step-player.tsx`

## P2 - 가까운 로드맵


- [ ] 콘텐츠 확장은 `plans/0003-content-roadmap.md` 순서로 (소챕터마다 커밋, 푸시). 사용자 확인(2026-12-21): 레슨 나누기(P1)를 모두 마친 뒤(그 사이에 장면 다시 만들기 P1 을 먼저 한다), 아직 만들지 않은 항목을 나누기 때와 같은 작은 레슨 묶음과 새 장면으로 만든다

- [ ] 갤러리 화면 (주제별 애니메이션 목록)
- [ ] 라우터, L4 장비 레슨 (L2 스위치는 NET-016 초안이 공개를 기다림)

## P3 - 품질

- [ ] 한국어 레슨의 목록 말끝 맞추기: 새 레슨(v1.7.0 부터)은 장면 안내와 번호 목록을 평서형(`~다`)으로 쓰는데, 먼저 나온 레슨 40편의 목록 일부는 `~니다` 다. 뜻을 바꾸지 않고 한 번에 고친다 - `src/content/*/*.ko.mdx`


- [ ] iOS Safari 는 글자 16px 미만 입력칸에 초점이 가면 화면을 확대한다(검색칸 13px). 실기기 확인 뒤 터치 화면에서만 입력 글자를 16px 로 할지 결정 - ADR-0009, `globals.css` `(pointer: coarse)`

- [ ] 라우팅 표 레슨: 영어판 윈도우의 `route print` 열 이름("On-link")은 관찰하지 않았다. 영어 쪽에는 한국어 출력을 그대로 보이고 풀어 적었다. 영어 윈도우가 있는 곳에서 확인 - `src/content/network/routing-table.en.mdx`
- [ ] 윈도우 서비스 묶음: 사용자의 PC 라 서비스를 만들거나 시작하거나 멈추거나 죽여 보지 않고 문서와 읽기 명령으로만 확인했다. 시험용 윈도우가 생기면 직접 볼 것: SCM 이 시작하다 멎은 서비스를 끝내는지(7022 뒤), `오류로 중지된 경우 작업 사용` 이 다시 시작한 다음부터 듣는지, 도메인에서 컴퓨터 계정이 서버에 보이는 모습, 7031 과 7038 과 7041 의 실제 기록, 윈도우 11 의 같은 화면 - `src/content/os/windows-service-*.mdx`, `src/content/os/windows-session-0.*.mdx`, `src/content/os/windows-svchost.*.mdx`
- [ ] ICMP 레슨: 윈도우 `ping /i`, `ping /f /l`, `tracert` 는 실행하지 않고 마이크로소프트 문서로만 적었고, ICMPv6 절은 관찰 없이 RFC 만 근거다. `traceroute -T` 는 루트로만 돌렸다. 윈도우와 IPv6 가 되는 곳에서 확인 - `src/content/network/icmp-echo-and-ping.ko.mdx`, `icmp-traceroute.ko.mdx`, `icmp-pmtud.ko.mdx`, `icmp-blackhole-and-v6.ko.mdx`
- [ ] 장면의 무대 설명(`aria-label`)이 영어 쪽에서도 한국어다: `describe(state)` 가 언어를 받지 않는다(`src/components/stage/scene-player.tsx`). 영어에서는 단계 설명글을 쓰는 식으로 공용 부품에서 고친다. 공용 부품이라 전체 e2e 가 필요하니 나누기를 마친 뒤에 한다(2026-12-29 재대조에서 나옴)
- [ ] DNS 레슨: 이 기기에 `dig` 가 없어 본문의 dig 명령은 출력 없이 실었고, `nslookup`, `ipconfig /displaydns` 의 영어판 이름표는 관찰하지 못했다(본문에 적힘). 장면의 com 서버 a.gtld-servers.net 192.5.6.30 은 실제 값(`dig +trace` 와 맞춰 보라고)이라 바뀌면 고칠 것 - `src/content/network/recursive-and-iterative.*.mdx`, `src/content/network/os-stub-resolver.*.mdx`, `src/animations/recursive-and-iterative/scene.tsx`
- [ ] `global-not-found` 는 Next 실험 기능. Next 를 올릴 때 404.html 생성과 e2e `없는 주소는 두 언어 404 화면` 을 다시 확인 - ADR-0003
- [ ] CPU 스케줄링 묶음: 윈도우 장면은 마이크로소프트 문서의 규칙을 옮긴 모형이고 윈도우에서 재지 않았다. 부스트 크기는 문서에 없어 +2 를 예로 썼다(본문에 적힘). 윈도우가 있는 곳에서 `SetThreadPriority` 와 부스트를 관찰하면 확인으로 바꿀 수 있다 - `src/animations/windows-thread-priority/model.ts`
- [ ] CPU 스케줄링 묶음: 윈도우 장면은 밀려난 스레드를 제 줄 끝에 둔다(마이크로소프트 문서 Context Switches). 재대조 에이전트가 *Windows Internals* 는 밀려난 스레드를 줄 앞에, 퀀텀이 끝난 스레드를 줄 끝에 둔다고 기억했지만 책을 구하지 못해 확인하지 못했다. 책을 구하면 대조하고, 다르면 본문에 두 설명을 함께 적는다 - `src/content/os/windows-thread-priority.*.mdx`
- [ ] 실험 VM(WSL2 6.18)은 CPU 시간이 `sleep` 의 시계보다 약 6 % 빨리 세어진다(루프 하나만 5초에 532 틱). 까닭을 모르니 레슨은 몫을 합에 대한 비율로만 적었다. 다른 기계에서 같은 그룹 실험을 돌려 비교 - `src/content/os/linux-cfs-and-nice.*.mdx`
- [ ] 훅이 실제 Claude Code 세션에서 차단하는지 관찰 기록 (지금은 합성 입력 검사만) - `scripts/hooks/`, `docs/agent-workflow.md`
- [ ] sh-design-system 에 굵기 옵션(테마)이 생기면 `src/app/globals.css` 의 굵게 덮어쓰기 제거 (ADR-0002 결과)
- [ ] sh-design-system 에 알릴 결함: 아무것도 고르지 않은 라디오 묶음이 `:indeterminate` 에 걸려 `.sh-check` 가 네모를 그린다. 지금은 `src/app/globals.css` 에서 보정 (DESIGN.md 17.5)

- [ ] e2e 흔들림: "스페이스바: 재생기에 초점이 있으면 재생/일시정지, 밖이면 페이지 스크롤" 이 v0.27.1 전체 실행에서 desktop 한 번 실패(본문 문단을 누른 뒤 Space 에도 scrollTop 그대로). 단독 10번은 모두 통과. 문단 누르기 뒤 초점이 재생기 밖으로 옮겨졌는지(`document.activeElement`)를 먼저 기다리게 고칠지 볼 것 - `e2e/smoke.spec.ts`

## P4 - 아이디어

- [ ] 푸시 때 시험 돌리기: Vercel 은 빌드만 하고 Vitest, Playwright 는 돌리지 않는다. 푸시 전 로컬 검증으로 충분한지, GitHub Actions 로 `npm run verify` 를 돌릴지 - `docs/adr/0013-vercel-deploy.md`
- [ ] systemd 레슨에서 문서로만 확인한 것을 실제 기계에서 관찰하기: `network-online.target` 이 부팅을 늦추는 정도, `Type=notify`, `RestartSteps=` 의 쉬는 시간. 지금 PC 에는 리눅스가 없다(WSL 꺼짐) - `src/content/os/systemd-targets.*.mdx`, `systemd-service-type.*.mdx`, `systemd-restart-limits.*.mdx`
- [ ] 윈도우 경로 레슨에서 문서로만 확인한 것을 실제 기계에서 보기: WSL 의 `/mnt/c` 와 `\\wsl$`(속도, `chmod`, 대소문자), 탐색기가 긴 경로를 여는지, ARM 윈도우의 `PROCESSOR_ARCHITECTURE` - `src/content/os/wsl-file-systems.*.mdx`, `windows-long-paths.*.mdx`, `system32-and-syswow64.*.mdx`
- [ ] 윈도우 환경 변수 레슨에서 대신 확인한 것을 실제로 보기: 실행 창(같은 함수를 부르는 시험 프로그램으로 확인), 시작 메뉴에서 여는 환경 변수 창, PowerShell 7 의 별칭(소스로 확인), 윈도우 11 의 `C:\` 권한 - `src/content/os/createprocess-search-order.*.mdx`, `windows-persistent-variables.*.mdx`, `powershell-command-lookup.*.mdx`, `windows-wrong-program.*.mdx`
- [ ] 윈도우 레지스트리 레슨에서 문서로만 확인한 것을 실제로 보기: ARM 윈도우의 `WowAA32Node`, 관리자가 `HKCR` 을 고쳤을 때 제 쪽에 적히는 일, 이동 프로필 - `src/content/os/registry-32-and-64-bit-views.*.mdx`, `registry-classes-root.*.mdx`, `registry-hives.*.mdx`
- [ ] 단계 주소의 `s=0-1` 꼴(옵션 묶음 둘)을 쓰는 장면이 없어졌다: 옛 MVCC 장면이 마지막이었다. 옛 데이터베이스 장면을 모두 뺀 뒤 `src/lib/player/step-link.ts` 와 `src/components/player/step-link-dom.ts` 에서 묶음 둘을 다루는 곳을 함께 정리할지 정한다(ADR-0010)
