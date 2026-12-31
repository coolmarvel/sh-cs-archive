---
title: TODO
created: 2026-12-15
updated: 2027-01-01
domain: development
---

# TODO (미해결·향후 작업만, 완료분은 session-log 로)

우선순위: **P1** 다음 릴리스에서 다뤄야 함 · **P2** 가까운 로드맵 · **P3** 품질 · **P4** 아이디어.
항목에는 대상 파일 경로와 (있다면) 과거 사고 근거를 함께 적는다.

## P1 - 다음 릴리스에서 다뤄야 함

M1 순서와 상세는 `plans/0001-mvp.md`.

지금은 없음.

## P2 - 가까운 로드맵


- [ ] 콘텐츠 확장은 `plans/0003-content-roadmap.md` 순서로 (소챕터마다 커밋, 푸시). 사용자 확인(2026-12-21): 레슨 나누기(P1)를 모두 마친 뒤, 아직 만들지 않은 항목을 나누기 때와 같은 작은 레슨 묶음과 새 장면으로 만든다

- [ ] 직접 입력을 다른 장면으로 넓히기(목록은 `plans/0003-content-roadmap.md` 화면과 품질) - `src/animations/*/frames.ts` 의 `input`, ADR-0024

## P3 - 품질

- [ ] 옛 레슨의 네 문장 넘는 문단 나누기: 한 문단 세 문장(`docs/writing-guide.md` 레슨 글 3)은 나중에 정한 것이라, 먼저 나온 레슨에 네 문장 넘는 문단이 두 언어를 합쳐 1,038개 남아 있다(네트워크 117, 운영체제 406, 데이터베이스 167, 자료구조와 알고리즘 348). 뜻은 바꾸지 않고 나눈다. 다 나누면 `readability.test.ts` 에 문장 수 검사를 더한다 - `src/content/*/*.mdx`
- [ ] 한국어 레슨의 목록 말끝 맞추기: 새 레슨(v1.7.0 부터)은 장면 안내와 번호 목록을 평서형(`~다`)으로 쓰는데, 먼저 나온 레슨 40편의 목록 일부는 `~니다` 다. 뜻을 바꾸지 않고 한 번에 고친다 - `src/content/*/*.ko.mdx`


- [ ] 실제 아이폰에서 입력칸(검색, 직접 입력)에 초점이 갈 때 쪽이 확대되지 않는지 확인. v2.20.0 에서 터치 화면의 입력칸 글자를 16px 로 키웠지만 실기기로 보지는 못했다 - ADR-0024, `globals.css` `(pointer: coarse)`

- [ ] 라우팅 표 레슨: 영어판 윈도우의 `route print` 열 이름("On-link")은 관찰하지 않았다. 영어 쪽에는 한국어 출력을 그대로 보이고 풀어 적었다. 영어 윈도우가 있는 곳에서 확인 - `src/content/network/routing-table.en.mdx`
- [ ] 윈도우 서비스 묶음: 사용자의 PC 라 서비스를 만들거나 시작하거나 멈추거나 죽여 보지 않고 문서와 읽기 명령으로만 확인했다. 시험용 윈도우가 생기면 직접 볼 것: SCM 이 시작하다 멎은 서비스를 끝내는지(7022 뒤), `오류로 중지된 경우 작업 사용` 이 다시 시작한 다음부터 듣는지, 도메인에서 컴퓨터 계정이 서버에 보이는 모습, 7031 과 7038 과 7041 의 실제 기록, 윈도우 11 의 같은 화면 - `src/content/os/windows-service-*.mdx`, `src/content/os/windows-session-0.*.mdx`, `src/content/os/windows-svchost.*.mdx`
- [ ] ICMP 레슨: 윈도우 `ping /i`, `ping /f /l`, `tracert` 는 실행하지 않고 마이크로소프트 문서로만 적었고, ICMPv6 절은 관찰 없이 RFC 만 근거다. `traceroute -T` 는 루트로만 돌렸다. 윈도우와 IPv6 가 되는 곳에서 확인 - `src/content/network/icmp-echo-and-ping.ko.mdx`, `icmp-traceroute.ko.mdx`, `icmp-pmtud.ko.mdx`, `icmp-blackhole-and-v6.ko.mdx`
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

- [ ] 셸이 한 줄을 읽는 법 레슨에서 문서로만 확인한 것을 실제로 보기: 맥의 zsh 와 BSD 의 `rm`, `find`, `xargs`(리눅스의 zsh 5.9 와 GNU 의 도구로 봄), busybox 의 `sh` 를 쓰는 작은 이미지에서 같은 줄 - `src/content/os/{values-split-again,when-no-name-matches,names-that-look-like-options,carrying-arguments-whole}.*.mdx`
- [ ] 실행 계획 레슨에서 문서로만 확인한 것을 실제로 보기: SQL Server 의 파라미터 스니핑과 한 문장에 계획 여럿 두기, 저장 장치에서 읽을 때의 `random_page_cost`(표를 모두 메모리에 올려 쟀음) - `src/content/db/one-plan-for-every-value.*.mdx`, `adding-up-the-cost.*.mdx`
- [ ] 바이트를 한 줄로 그리는 옛 장면(글자에 번호 붙이기, 번호를 바이트로 적기, 선 위의 바이트 등)을 새 부품 `Cells` 로 모으기. 그림이 그대로일 때만 - `src/components/stage/cells.tsx`
- [ ] 막대의 길이로 견주는 옛 장면을 새 부품 `Bars` 로 모으기. 그림이 그대로일 때만 - `src/components/stage/bars.tsx`
- [ ] 번호를 바이트로 적기 레슨에서 문서로만 확인한 것을 실제로 보기: 맥의 파일 이름(APFS, HFS+), 엑셀에서 바로 연 UTF-8 CSV - `src/content/network/one-letter-many-code-points.*.mdx`, `byte-order-mark.*.mdx`
- [ ] 글자에 번호 붙이기 레슨에서 문서로만 확인했거나 대신 만든 것을 실제로 보기: 윈도우의 git 이 줄 끝을 바꾸는 것(리눅스의 git 에 `core.autocrlf` 를 켜서 대신함), 메모장의 옛 판, macOS 의 줄 끝과 그 시스템의 `sed`, `cat` - `src/content/network/line-endings.*.mdx`
- [ ] NAT 통과 레슨에서 문서로만 확인했거나 대신 만든 것을 실제로 보기: 진짜 집 공유기와 사업자의 NAT 가 네 종류 가운데 어느 것인지(nftables 의 규칙으로 흉내 냄), 본문까지 고치는 실제 공유기, 거리가 있는 망에서 ICE 가 고르는 길(실험 망에는 늦어짐이 없음), 크로미움이 아닌 브라우저가 안쪽 주소를 적는 법 - `src/content/network/{my-outside-address,a-door-that-moves,a-relay-in-the-middle,trying-every-way}.*.mdx`
- [ ] 어느 서버로 보낼까 레슨에서 문서와 소스로만 확인한 것을 실제로 보기: nginx 의 `random two`, `hash`, `ip_hash` 와 보낼 서버가 없을 때의 답(502), 갓 켠 서버가 정말 느린지(자주 쓰는 것을 메모리에 담기 전), 브라우저가 쿠키를 버리는 때. 쿠키의 새 규격(rfc6265bis)이 나오면 RFC 6265 의 번호와 절을 바꾼다 - `src/content/network/{two-random-choices,consistent-hashing,next-server,back-to-the-same-server}.*.mdx`
- [ ] 부하 분산 장비 레슨에서 문서로만 확인했거나 대신 만든 것을 실제로 보기: 장비가 저절로 바뀌는 것(주소를 손으로 옮겨 대신함), 장비에서 TLS 를 끝내기와 이름까지 감춘(ECH) 접속, 조각을 싸서 다른 망으로 넘기기, 진짜 스위치와 상용 장비에서 ARP 대답의 차례와 모르는 조각을 버리는지, HAProxy 말고 다른 웹 서버가 모르는 첫 줄에 하는 답과 기록, 브라우저가 끊긴 연결 뒤에 다시 보내는 때 - `src/content/network/{when-the-balancer-falls,envelope-or-letter,direct-server-return,one-address-many-servers,the-address-a-server-sees}.*.mdx`
- [ ] 길이 여럿일 때 레슨에서 문서로만 확인했거나 대신 만든 것을 실제로 보기: 방화벽 둘이 표를 저절로 맞추는 것(`conntrackd`. 손으로 베껴 넣어 대신함)과 그때 답이 표보다 먼저 오는 것, 정해 둔 주소에 말을 걸어 보고 우선값을 깎는 것, 조각난 패킷이 다른 길로 갈라지는 라우터, 진짜 스위치에서 포트가 꺼질 때 표의 줄이 사라지는 것(리눅스 브리지로 봄) - `src/content/network/{stateful-return-path,gateway-blind-spots,equal-cost-paths,shared-gateway-address}.*.mdx`
- [ ] 라우팅 프로토콜 레슨에서 문서로만 확인했거나 대신 만든 것을 실제로 보기: 진짜 스위치 너머가 끊긴 때(프레임을 버리게 해 대신함), RIP 의 180초와 120초, OSPF 의 영역, 서명까지 확인하는 RPKI(목록을 손으로 적어 나눠 줌), 전용 칩이 있는 라우터 - `src/content/network/{noticing-a-dead-link,distance-vector,link-state,route-hijack,router-two-jobs}.*.mdx`
- [ ] 윈도우의 링크 레슨에서 문서로만 확인했거나 대신 확인한 것을 실제로 보기: 심볼릭 링크 만들기와 `/d` 를 빼먹은 링크, 심볼릭 링크를 지우고 베끼기(특권이나 개발자 모드가 있어야 한다), 두 컴퓨터 사이에서 오류 1463 과 `R2R:1`, 윈도우 11 의 탐색기가 정션을 베끼는 법, 휴지통을 거치는 지우기, 클라우드의 주문형 파일 - `src/content/os/windows-{symbolic-links,links-over-network,deleting-links,copying-links,reparse-points}.*.mdx`
- [ ] 윈도우의 NTFS 권한 레슨에서 문서로만 확인했거나 대신 확인한 것을 실제로 보기: 관리자 창의 `takeown` 과 `robocopy /B`, 관리자 창에서 만든 파일의 주인, 두 컴퓨터 사이의 공유(장면의 두 문), 윈도우 10 과 11 에서 새로 만든 공유의 처음 권한과 `공유...` 단추가 적는 곳, 탐색기 창에서 끌어 옮기기(셸의 옮기기를 스크립트로 불러 확인), 윈도우 11 의 관리자 보호 - `src/content/os/windows-{file-owner,share-permissions,move-copy-acl,access-token}.*.mdx`
- [ ] apt 레슨에서 문서와 코드로만 확인한 것을 실제 기계에서 보기: 나누어 풀리는 업데이트가 차례에 올라가는 순간, `needrestart` 가 서비스를 다시 띄우는 모습, 옛 커널로 켜기, 터미널이 아닌 곳의 `apt` 가 잠금을 2분 기다리다 그만두는 것, 데비안 13 의 `apt` 가 찍는 말 - `src/content/os/{upgrade-or-full-upgrade,unpack-then-configure,apt-trust-chain}.*.mdx`
- [ ] 푸시 때 시험 돌리기: Vercel 은 빌드만 하고 Vitest, Playwright 는 돌리지 않는다. 푸시 전 로컬 검증으로 충분한지, GitHub Actions 로 `npm run verify` 를 돌릴지 - `docs/adr/0013-vercel-deploy.md`
- [ ] systemd 레슨에서 문서로만 확인한 것을 실제 기계에서 관찰하기: `network-online.target` 이 부팅을 늦추는 정도, `Type=notify`, `RestartSteps=` 의 쉬는 시간. 지금 PC 에는 리눅스가 없다(WSL 꺼짐) - `src/content/os/systemd-targets.*.mdx`, `systemd-service-type.*.mdx`, `systemd-restart-limits.*.mdx`
- [ ] 윈도우 경로 레슨에서 문서로만 확인한 것을 실제 기계에서 보기: WSL 의 `/mnt/c` 와 `\\wsl$`(속도, `chmod`, 대소문자), 탐색기가 긴 경로를 여는지, ARM 윈도우의 `PROCESSOR_ARCHITECTURE` - `src/content/os/wsl-file-systems.*.mdx`, `windows-long-paths.*.mdx`, `system32-and-syswow64.*.mdx`
- [ ] 윈도우 환경 변수 레슨에서 대신 확인한 것을 실제로 보기: 실행 창(같은 함수를 부르는 시험 프로그램으로 확인), 시작 메뉴에서 여는 환경 변수 창, PowerShell 7 의 별칭(소스로 확인), 윈도우 11 의 `C:\` 권한 - `src/content/os/createprocess-search-order.*.mdx`, `windows-persistent-variables.*.mdx`, `powershell-command-lookup.*.mdx`, `windows-wrong-program.*.mdx`
- [ ] 윈도우 레지스트리 레슨에서 문서로만 확인한 것을 실제로 보기: ARM 윈도우의 `WowAA32Node`, 관리자가 `HKCR` 을 고쳤을 때 제 쪽에 적히는 일, 이동 프로필 - `src/content/os/registry-32-and-64-bit-views.*.mdx`, `registry-classes-root.*.mdx`, `registry-hives.*.mdx`
