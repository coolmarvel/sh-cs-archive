---
title: 체인지로그
created: 2026-12-15
updated: 2026-12-28
domain: development
---

# 체인지로그 (릴리스 단위)

사람용 요약 - 릴리스(버전 승격, 배포) 단위로만 기록한다. 세부 이력은 `session-log.md`.

## v1.48.0 (2026-12-28)

- 운영체제 스무째 묶음을 마쳤다: 윈도우 서비스의 계정, 세션 0, svchost, 실패와 복구를 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다. 큰 레슨 "윈도우 서비스와 프로세스" 는 빠지고, 그 주소는 작은 레슨 여덟 편의 묶음 쪽을 보여 준다. 이것으로 네트워크와 운영체제의 큰 레슨을 모두 나눴다.
- 레슨: 서비스의 계정: 나는 열리는데 서비스는 못 여는 파일 / 세션 0: 서비스가 띄운 창은 보이지 않는다 / svchost.exe: 같은 이름이 수십 개인 까닭 / 실패와 복구: 죽은 서비스를 누가 다시 띄우나.
- 새로 적은 것: 내 계정으로 돌려도 `Z:` 가 없는 까닭, 1069 를 이벤트 번호로 가리는 법, 창을 띄운 서비스가 멎는 까닭, 진짜 `svchost.exe` 를 가리는 법, 실행 중인 채 멎은 서비스를 아무도 다시 띄우지 않는 까닭.

## v1.47.0 (2026-12-28)

- 운영체제 마지막 묶음의 첫 단계: 윈도우 서비스를 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다.
- 레슨: 윈도우 서비스: 로그인하지 않아도 도는 프로그램 / 서비스의 상태: 서비스가 스스로 보고한 말 / 시작 유형: 자동인데 왜 멈춰 있나 / 의존 관계: 먼저 떠야 하는 서비스.
- 새로 적은 것: 서비스 파일을 더블클릭하면 1063 이고 보통 프로그램을 등록하면 1053 인 까닭, 실행 중이라고 나오는데 일을 하지 않는 서비스, 자동인데 멈춰 있는 서비스를 종료 코드와 이벤트 로그로 가리는 법, 시작 유형을 바꾼 뒤 시스템 종료로는 확인되지 않는 까닭(빠른 시작).

## v1.46.0 (2026-12-28)

- 운영체제 열아홉째 묶음을 마쳤다: 두 곳을 겹쳐 보는 HKEY_CLASSES_ROOT, 연결 프로그램, 32비트 프로그램이 보는 다른 자리, .reg 파일을 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다. 큰 레슨 "윈도우 레지스트리 구조" 는 빠지고, 그 주소는 작은 레슨 여덟 편의 묶음 쪽을 보여 준다.
- 레슨: HKEY_CLASSES_ROOT: 두 곳을 겹쳐 본 화면 / 확장자와 연결 프로그램: 더블클릭하면 무엇이 열리나 / WOW6432Node: 같은 키를 열었는데 값이 다르다 / .reg 파일: 되돌리기가 아니라 덮어쓰기.
- 새로 적은 것: 더블클릭했을 때 엉뚱한 프로그램이 열리는 까닭과 볼 곳, `%1` 에 따옴표가 없으면 경로가 갈라지는 일, 관리자가 고쳤는데 다른 사람에게는 그대로인 까닭, 성공했다는데 적히지 않은 .reg 파일의 줄.

## v1.45.0 (2026-12-26)

- 운영체제 열아홉째 묶음의 첫 단계: 윈도우 레지스트리를 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다.
- 레슨: 레지스트리의 키와 값: 폴더와 파일을 닮은 나무 / 레지스트리 값의 종류: 꼬리표이지 검사가 아니다 / 뿌리 키 다섯: 진짜는 둘뿐이다 / 하이브: 레지스트리가 사는 파일.
- 새로 적은 것: 종류를 잘못 저장해 Path 가 다음 로그인부터 망가지는 길, 같은 10 이 16 으로 들어가는 자리, 내가 적은 값이 서비스에는 보이지 않는 까닭, 로그인하지 않은 사람의 설정을 고치는 법.
- 옛 레슨 "윈도우 레지스트리 구조" 는 나머지 주제(HKEY_CLASSES_ROOT, 연결 프로그램, 32비트 프로그램의 자리, .reg 파일)를 나눌 때까지 그대로 있고, 맨 앞에서 새 레슨을 알려 준다.

## v1.44.0 (2026-12-26)

- 운영체제 열여덟째 묶음을 마쳤다: PowerShell 이 명령을 찾는 차례, 프로그램이 프로그램을 띄울 때 찾는 곳, 엉뚱한 프로그램이 실행되는 까닭을 언어 없는 작은 레슨 세 편과 새 장면으로 나눴다. 큰 레슨 "윈도우 환경 변수와 PATH" 는 빠지고, 그 주소는 작은 레슨 여섯 편의 묶음 쪽을 보여 준다.
- 레슨: PowerShell 이 명령을 찾는 차례 / 프로그램이 프로그램을 띄울 때: 찾는 곳 여섯 / 이름은 같은데 다른 프로그램: 지금 폴더와 따옴표.
- 새로 적은 것: PowerShell 에서 `sc stop` 을 치면 서비스가 멈추는 대신 파일이 생기는 까닭, 실행 창에서는 되는 `excel` 이 명령 창에서는 안 되는 까닭, 내려받은 폴더에서 친 명령이 낯선 파일을 실행하는 일과 막는 법.

## v1.43.0 (2026-12-26)

- 운영체제 열여덟째 묶음의 첫 단계: 윈도우의 환경 변수와 PATH 를 언어 없는 작은 레슨 세 편과 새 장면으로 나눴다.
- 레슨: 환경 변수: 프로세스마다 따로 가진 목록 / 시스템 변수와 사용자 변수: 열린 창은 왜 모를까 / PATH 와 PATHEXT: 이름만 치면 무엇이 실행될까.
- 새로 적은 것: 배치 파일이 정한 값이 PowerShell 에서 사라지는 까닭, 편집기 안의 터미널이 새 값을 모르는 까닭, `setx` 로 Path 를 고치면 폴더가 잘려 나가는 일과 그때 되찾는 법.
- 옛 레슨 "윈도우 환경 변수와 PATH" 는 나머지 세 주제(PowerShell 이 찾는 차례, 프로그램이 프로그램을 띄울 때, 엉뚱한 프로그램)를 나눌 때까지 그대로 있고, 맨 앞에서 새 레슨을 알려 준다.

## v1.42.0 (2026-12-26)

- 운영체제 열일곱째 묶음을 마쳤다: 윈도우의 긴 경로, 알려진 폴더, 두 시스템 폴더, WSL 을 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다. 큰 레슨 "윈도우 드라이브와 경로" 는 빠지고, 그 주소는 작은 레슨 여덟 편의 묶음 쪽을 보여 준다.
- 레슨: 긴 경로: 260칸에 들어가지 않는 파일 / 알려진 폴더: 적어 두지 말고 묻는다 / System32 와 SysWOW64: 같은 경로, 다른 파일 / WSL 의 두 파일 시스템: 파일은 도구 옆에.
- 새로 적은 것: `xcopy` 백업은 긴 파일을 빼고도 성공으로 끝날 수 있다. 탐색기에는 보이는 파일을 32비트 프로그램이 없다고 하는 까닭과, `/mnt/c` 에 둔 ssh 열쇠가 거절당하는 까닭도 있다.

## v1.41.0 (2026-12-26)

- 운영체제 열일곱째 묶음의 첫 단계: 윈도우의 드라이브와 경로를 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다. 이번에는 윈도우 컴퓨터에서 직접 실험하며 썼다.
- 레슨: 드라이브 문자와 볼륨: 문자는 이름표다 / 윈도우 경로의 종류: 앞부분이 기준을 정한다 / 경로 정규화: 파일을 찾기 전의 다섯 단계 / 윈도우의 파일 이름: 적은 이름과 생긴 이름.
- 새로 적은 것: `D:report.txt` 가 가리키는 파일은 창에서 `cd` 한 자리에 따라 달라지고, `memo:b.txt` 를 만들면 오류 없이 빈 `memo` 가 생긴다. 리눅스에서 만든 저장소를 윈도우에서 받을 때 막히는 이름도 있다.
- 옛 레슨 "윈도우 드라이브와 경로" 는 나머지 네 주제(긴 경로, 알려진 폴더, System32, WSL)를 나눌 때까지 그대로 있고, 맨 앞에서 새 레슨을 알려 준다.

## v1.40.0 (2026-12-26)

- 운영체제 열여섯째 묶음을 마쳤다: systemd timer 를 언어 없는 작은 레슨 다섯 편과 새 장면으로 나눴다. 큰 레슨 "cron 과 systemd timer" 는 빠지고, 그 주소는 작은 레슨 열두 편의 묶음 쪽을 보여 준다.
- 레슨: systemd timer: 언제와 무엇을 두 파일로 / OnCalendar: 요일과 날짜가 모두 맞아야 한다 / 놓친 실행: Persistent=true 로 한 번 따라잡기 / 늦게 울리는 timer: 모으기와 일부러 흩기 / 벽시계 대신 지난 시간으로: OnBootSec 과 systemd-run.
- 새로 적은 것: timer 를 멈췄다 켤 때의 동작이 systemd 판마다 다르다. 잠든 노트북이 깨어났을 때 cron 과 timer 가 하는 일도 다르다.
- 마지막 레슨에 cron 과 timer 를 나란히 놓고 고르는 표가 있다.

## v1.39.0 (2026-12-26)

- 운영체제 열여섯째 묶음의 둘째 단계: cron 작업을 맡겨 두려면 알아야 할 세 가지를 작은 레슨 세 편과 새 장면으로 더했다.
- 레슨: 출력은 어디로 가나: 메일과 버려짐 / 겹쳐 도는 작업과 flock: 하나만 돌게 하기 / cron 의 시간대와 서머타임: 서버의 시계 하나.
- 데비안 cron 의 소스에 맞춰 시계가 앞으로 뛰는 밤과 뒤로 돌아가는 밤을 1분씩 따라가 본다.

## v1.38.0 (2026-12-26)

- 운영체제 열여섯째 묶음의 첫 단계: 예약 작업을 다루는 cron 을 언어 없는 작은 레슨 네 편과 새 장면으로 나눴다. 데비안 cron 의 소스와 설명서를 다시 읽고 맞췄다.
- 레슨: crontab 의 다섯 칸: 매분 시각을 맞춰 본다 / 일 칸과 요일 칸: 하나만 맞아도 돈다 / crontab 이 사는 세 곳: 누구로 도나 / cron 이 주는 환경: 터미널에서는 되던 명령.
- 바로잡음: `/etc/cron.d` 에서 기록도 없이 건너뛰는 것은 이름이 규칙에 어긋난 파일뿐이다. 주인, 권한, 줄이 틀린 파일은 저널에 남기고 무시한다.
- 옛 레슨 "cron 과 systemd timer" 는 나머지를 나눌 때까지 그대로 있고, 맨 앞에서 새 레슨을 알려 준다.

## v1.37.2 (2026-12-26)

- 쪽이 가벼워졌다. 모든 쪽에 통째로 실리던 검색 목록을 파일 하나로 빼고, 검색칸에 들어갈 때만 받는다. 레슨 한 쪽의 HTML 이 432KB 에서 163KB 로, 내려받는 크기(gzip)로는 127KB 에서 30KB 로 줄었다.
- 검색 목록을 받는 중이거나 받지 못했을 때를 글로 알린다. 받지 못했으면 다음 글자를 칠 때 다시 받는다.
- 개발: 결정과 잰 값은 ADR-0019 에 적었다.

## v1.37.1 (2026-12-26)

- 휴대폰에서 갈피(지금 페이지까지의 길)의 마지막 칸이 다른 칸보다 위로 뜨던 것을 같은 글자 줄에 맞췄다.
- "디스크가 아닌 곳" 레슨의 모바일 장면에서 상자를 넘치던 글자를 줄였다.
- 개발: 모든 쪽의 HTML 을 읽는 시험이 쪽 수가 늘어도 제한 시간 안에 끝나게 했다.

## v1.37.0 (2026-12-26)

- 운영체제 열다섯째 묶음: systemd 와 유닛을 언어 없는 작은 레슨 열한 편과 새 장면으로 나눴다. 자바와 스프링으로 풀던 서비스 이야기를 빼고, 어떤 프로그램에나 맞는 규칙으로 다시 썼다. systemd 262 의 매뉴얼과 소스를 다시 읽고 맞췄다.
- 레슨: systemd 와 유닛 파일: 칸마다 쓰이는 때가 다르다 / 드롭인: 본 파일은 두고 한 줄만 덮는다 / 유닛의 상태: ACTIVE 와 SUB / Type=: 언제 시작을 마쳤다고 칠까 / Wants= 는 부르고 After= 는 줄을 세운다 / start 는 지금, enable 은 부팅 때 / target: 부팅이 맞춰 서는 지점 / 다시 띄우기: 10초에 다섯 번까지 / 멈추기: 부탁하고, 기다리고, 끝낸다 / 서비스로 도는 프로그램: 어떻게 끝나야 깨끗한가 / 저널: 한곳에 모으고 골라 본다.
- 바로잡음: `systemctl cat` 은 systemd 가 읽어 쥔 내용이 아니라 디스크에 있는 파일을 보여 준다. 옛 레슨이 반대로 적었다. 지금 쥔 값은 `systemctl show` 로 본다.
- 옛 주소 `/learn/os/systemd-units/` 는 묶음 쪽(`/learn/os/linux/system/systemd/`)을 보여 준다.
- 개발: 윈도우에서도 같은 명령으로 검사한다. `scripts/light.sh` 가 윈도우를 알고, `npm run serve:out` 이 Docker 없이 http://localhost:8084 를 띄운다(ADR-0018). `scripts/preview-scene.mjs` 는 장면을 브라우저 없이 그림으로 보여 준다.

## v1.36.0 (2026-12-24)

- 운영체제 열넷째 묶음: 리눅스 프로세스와 시그널을 언어 없는 작은 레슨 여섯 편과 새 장면으로 나눴다. 자바(`Runtime.addShutdownHook`, `Process.destroy`/`destroyForcibly`, `-Xrs`, `Terminator`)와 파이썬을 빼고 POSIX 와 리눅스 커널 규칙(`signal(7)`, `sigaction(2)`, `kill(2)`, `signal-safety(7)`, `sigprocmask(2)`, `execve(2)`, `wait(2)`, `_exit(2)`, `pid_namespaces(7)`, `credentials(7)`, `termios(3)`, `ps(1)`, `proc_pid_status(5)`), GNU Bash, `systemd.kill(5)`, Docker, Kubernetes 규칙으로 개념 자체를 설명한다(`fork`/`exec`/`wait`/좀비/고아는 기존 `FORK_GROUP` 레슨과 연결).
- 레슨: 시그널과 기본 동작: 잡을 수 없는 SIGKILL 과 SIGSTOP / kill 명령과 시그널 전달 권한: PID, -PGID, kill -0 / 작업 제어와 프로세스 그룹: Ctrl+C, Ctrl+Z, bg/fg, ps 상태 / 시그널 처리기와 안전성: async-signal-safe, 차단 합쳐짐, fork/exec / 점잖게 끝내기: SIGTERM, 유예, SIGKILL 과 컨테이너 PID 1 / 종료 상태와 128+N: 130, 137, 143 과 WIFSIGNALED 대 WIFEXITED.
- 공용 시그널 시뮬레이션 모형(`src/animations/linux-signals-and-defaults/model.ts`)과 우분투 24.04(WSL2) 셸/C 직접 실측을 반영했다(`sigaction(SIGKILL/SIGSTOP) -> EINVAL(22)`, `bash trap KILL` 의 `SigCgt` 9번 비트 미설정, `kill -0`/`ESRCH` 및 `set -m` 그룹 `-PGID` 종료, `S -> T -> S`, 비대화형 `&` 작업의 `SigIgn 0x7` 및 `kill -INT` 생존, `sigprocmask` 차단 중 3회 전송 -> 해제 시 1회 전달, `fork`+`execl("/bin/sh")` 뒤 `SigIgn 0x801` 유지 및 `SIGUSR1` 초기화, `trap` 일꾼 `SIGTERM` `0`/임시 파일 삭제 대 `SIGKILL` `137`/잔류, `exit 300 -> 44`/`126`/`127`/`130`/`137`/`143`/`kill -l`, `WIFEXITED` 대 `WIFSIGNALED`). 옛 주소 `/learn/os/linux-signals/` 는 묶음 쪽(`/learn/os/linux/process/signals/`)을 보여 준다.
- 옛 `src/animations/signals/`, `src/content/os/linux-signals.*`, `src/app/globals.css` 의 미사용 `.stage-sig-edge` ~ `.stage-sig-cell--zombie` 규칙(84줄, 공용 `.stage-sig-term*` 은 유지), `DESIGN.md` 의 옛 시그널 장면 줄, `e2e/smoke.spec.ts` 의 옛 재생기 시험을 정리하고 목차 트리 시험을 `systemd-units` 로 옮겼으며, `page-faults-and-demand-paging` 과 `thrashing-and-oom` 의 내부 링크를 새 레슨 주소로 갱신했다.

## v1.35.0 (2026-12-24)

- 운영체제 열셋째 묶음: 리눅스 파일 권한과 umask 를 언어 없는 작은 레슨 여섯 편과 새 장면으로 나눴다. 자바(`PosixFilePermission`, `PosixFilePermissions`, `AccessDeniedException`, `Files.get/setPosixFilePermissions`)를 빼고 POSIX 와 리눅스 커널 규칙(`path_resolution(7)`, `credentials(7)`, `inode(7)`, `capabilities(7)`, `symlink(7)`, `unlink(2)`, `chmod(2)`, `umask(2)`, `open(2)`, `mkdir(2)`, `execve(2)`, `pam_umask(8)`) 및 GNU Coreutils(`chmod(1)`, `ls`)로 개념 자체를 설명한다.
- 레슨: ls -l 읽기와 9개 권한 비트 / 한 부류만 본다: 커널의 권한 검사 순서 / 디렉터리의 r, w, x 와 파일 삭제 권한 / 8진수 권한 계산과 기호 모드 chmod / umask: 빼기가 아니라 비트를 끄는 마스크 / 특수 비트: setuid, setgid, sticky 와 해제 함정.
- 공용 권한 시뮬레이션 모형(`src/animations/ls-and-mode-bits/model.ts`)과 우분투 24.04(WSL2) 직접 실측을 반영했다(`0060` 소유자 읽기 거부, `rdir(0400)` `ls -l` `-?????????` 와 `xdir(0100)`/`wdir(0600)`, `rodir(0555)+f(0666)` 대 `okdir(0700)+f(0000)` 삭제, 기호 모드와 `(umask 022; chmod 444 sm; chmod +w sm) -> 644`, `umask 022/027/033` 파일/디렉터리 권한과 `(umask 027; bash -c "umask")` 상속, `passwd(4755)`/`/tmp(1777)`/`/etc/shadow(640)`, `4644(-rwSr--r--)`/`1776(drwxrwxrwT)`, `sgdir(2755) -> chmod 1777 -> 3777 -> chmod 00755 -> 755`, 심볼릭 링크 `chmod 644 slink` 대상 변경). 옛 주소 `/learn/os/linux-permissions/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/linux-permissions/`, `src/content/os/linux-permissions.*`, `src/app/globals.css` 의 미사용 `.stage-perm-*` 와 `.stage-bit*` 규칙(150줄), `DESIGN.md` 의 옛 리눅스 권한 장면 줄, `e2e/smoke.spec.ts` 의 옛 재생기 시험을 정리하고 `#anim-2` 주소 시험을 `windows-paths` 로 옮겼으며, `linux-path-resolution` 의 내부 링크를 새 묶음 주소(`/learn/os/linux/filesystem/permissions/`)로 갱신했다.

## v1.34.0 (2026-12-24)

- 운영체제 열둘째 묶음: inode 와 링크를 언어 없는 작은 레슨 다섯 편과 새 장면으로 나눴다. 자바(`Files.createLink`, `createSymbolicLink`, `isSameFile`, `NOFOLLOW_LINKS`, `fileKey`, `ATOMIC_MOVE`, `Map<String, Long>`, GC 비유)를 빼고 POSIX·리눅스 시스템 호출(`link`, `unlink`, `symlink`, `rename`, `stat`/`lstat`), ext4 구조(`directory.html`, `inodes.html`, `ifork.html`), `/proc/PID/fd`, `logrotate`, 윈도우 NTFS 비교로 개념 자체를 설명한다.
- 레슨: 이름은 파일 밖에: 디렉터리 표와 inode / 하드 링크: 같은 inode 에 이름 하나 더 / rm 이 지우는 것: unlink 와 열린 채 지운 파일 / 심볼릭 링크: 경로 파일, 매달린 링크, 끝 슬래시 함정 / 이름 바꾸기와 바꿔치기: rename, current 배포, 로그 교체.
- 공용 `MiniFs` 시뮬레이션 모형과 우분투 24.04(WSL2) 셸·C 직접 실측을 반영했다(삭제 뒤 동일 inode 번호 `2112958` 재사용, `/etc/mke2fs.conf` `inode_ratio=16384`, `du --inodes`, `ln` 의 `ctime` 만 갱신·`mtime` 유지, 디렉터리 링크 수 `2 -> 5`, `/tmp` 대 `/dev/shm` `EXDEV(18)`, `rm app.log` 뒤 `/proc/$$/fd/7 (deleted)` 복구와 `: >` 즉시 비우기, ext4 심볼릭 링크 `59B blocks=0` 대 `60B blocks=8`, 상대 경로 함정과 `ln -srf`, 매달린 링크 `>` 대 GNU `cp` 거절, 40회 성공 대 41회 `ELOOP(40)`, GNU `rm -rf dl/` 무오류 대상 비움, `sed -i` 대 `--follow-symlinks`, `mv --no-copy`, 같은 inode `rename` 무동작, 배포 `current` `-n` 누락 대 `mv -T`, `copytruncate` 에서 `O_APPEND` 없음 시 앞 `00` 바이트 10B 대 있음 5B). 옛 주소 `/learn/os/linux-inode-links/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/inode-links/`, `src/content/os/linux-inode-links.*`, `DESIGN.md` 의 옛 `OS-020` 장면 줄, `e2e/smoke.spec.ts` 의 옛 재생기 시험을 정리하고 이웃 레슨(`linux-path-resolution`) 링크를 새 묶음 주소로 갱신했다.

## v1.33.0 (2026-12-23)

- 운영체제 열한째 묶음: 파일 서술자와 파이프를 언어 없는 작은 레슨 다섯 편과 새 장면으로 나눴다. 자바(`ProcessBuilder`, `ProcessBuilder.Redirect`)와 파이썬을 빼고 POSIX 와 리눅스 시스템 호출(`open`, `close`, `dup`, `dup2`, `dup3`, `pipe`, `fork`, `execve`, `fcntl`, `getrlimit`), `/proc/<pid>/fd`, POSIX 셸 리다이렉션과 파이프라인 규칙으로 개념 자체를 설명한다.
- 레슨: 파일 서술자: 번호표와 열린 파일 설명 / 리다이렉션: 셸이 실행 전에 fd 표를 고치는 법 / 순서가 중요하다: `> out 2>&1` 대 `2>&1 > out` / 파이프: 셸의 연결, EOF, SIGPIPE, 버퍼 막힘 / fork, exec 와 close-on-exec: fd 가 살아남을 때와 닫힐 때.
- 공용 `FdKernel` 시뮬레이션 모형과 우분투 24.04(WSL2) C 와 bash, dash 직접 실측을 반영했다(`close(0)` 뒤 `0` 재할당, `open` 두 번 `"BBAA"` 대 `dup` `"AAAABB"` 와 `fork` `"child parent"`, `RLIMIT_NOFILE` `EMFILE(24)`, `> out 2>&1` 대 `2>&1 > out`, `/bin/sh` dash `&>` `0`바이트 함정, `sort f > f` `0`바이트와 `chmod 0400` 실행 전 거부, `pipe()` `(3, 4)` 와 `65,536`B `EAGAIN(11)`, `pipe:[inode]`, `yes | head -n 1` `PIPESTATUS 141 0` 과 `EPIPE(32)`, 쓰는 끝 누수 막힘, `O_CLOEXEC` 과 `dup2`/`dup3` 및 `execve` 뒤 `EBADF(9)`). 옛 주소 `/learn/os/linux-fd-pipes/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/linux-fd/`, `src/content/os/linux-fd-pipes.*`, `src/app/globals.css` 의 미사용 `.stage-fd-*` 규칙, `DESIGN.md` 의 옛 서술자 표 장면 줄, `e2e/smoke.spec.ts` 의 옛 재생기 시험을 정리하고 이웃 레슨(`socket-descriptor`, `close-wait`) 링크를 새 레슨 주소로 갱신했다.

## v1.32.0 (2026-12-23)

- 운영체제 열째 묶음: 리눅스 디렉터리와 마운트를 언어 없는 작은 레슨 다섯 편과 새 장면으로 나눴다. 자바(`File.listRoots`, `java.io.tmpdir`, `Map<String, FileSystem>`, `Path.normalize`, `toRealPath`)를 빼고 리눅스 VFS, FHS 3.0, `hier(7)`, `mount(8)`, `umount(8)`, `fstab(5)`, `findmnt(8)`, `path_resolution(7)`, `realpath(3)`, `stat(2)`/`lstat(2)`, Linux Kernel v6.12 `proc`/`sysfs`/`DEVTMPFS` 문서로 개념 자체를 설명한다.
- 레슨: 나무 하나: 왜 리눅스에는 C: 드라이브가 없나 / 주요 디렉터리: /, /etc, /usr, /var, /home, /run / 디스크가 아닌 곳: /proc, /sys, /dev, tmpfs / 마운트: 파일 시스템을 붙이고 떼기 / 경로 해석: 커널이 이름을 한 조각씩 따라가는 법.
- 공용 `VfsModel` 시뮬레이션 모형과 우분투 24.04(WSL2) 호스트 직접 관찰을 반영했다(`findmnt`, usrmerge 심볼릭 링크 통합, `stat /proc/self/status` 크기 0B 와 `cat`/`head` 호출자 PID 즉석 생성, `/sys/class/net/lo`, `/dev/null`(1, 3)과 `/dev/zero`(1, 5), 마운트 가림과 `EBUSY`, `/..` 동일 inode, `realpath a/link/..` -> `/x/y`, `ENOENT(2)`/`ENOTDIR(20)`/`EACCES(13)`/`ELOOP(40)` 및 `stat -L` 40회 통과 대 41회 `ELOOP`). 옛 주소 `/learn/os/linux-directories/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/linux-paths/`, `src/content/os/linux-directories.*`, `DESIGN.md` 의 옛 리눅스 경로 장면 줄, `e2e/smoke.spec.ts` 의 옛 재생기 시험을 정리했다.

## v1.31.0 (2026-12-23)

- 운영체제 아홉째 묶음: 메모리 매핑과 mmap 을 언어 없는 작은 레슨 여섯 편과 새 장면으로 나눴다. 자바(`FileChannel.map`, `MappedByteBuffer`, `Arena`)를 빼고 POSIX·리눅스 시스템 호출(`mmap`, `read`/`pread`, `pwrite`, `ftruncate`, `mincore`, `msync`, `munmap`, `fork`), `/proc` 인터페이스(`maps`, `smaps`, `pagemap`), 리눅스 커널 소스(`mm/memory.c`, `mm/vma.c`), 윈도우 Win32 파일 매핑(`CreateFileMappingW`, `MapViewOfFile`, `FILE_MAP_COPY`)으로 개념 자체를 설명한다.
- 레슨: read 와 mmap: 복사하느냐, 붙이느냐 / MAP_SHARED 와 MAP_PRIVATE: 공유와 개인 / 페이지 캐시와 첫 접근 부재: 작은 부재, 큰 부재, 쓰기 알림 / 쓰기 시 복사, 0 페이지, 그리고 fork / maps, smaps, 그리고 RSS 대 PSS 읽기 / msync, munmap, 그리고 윈도우의 파일 매핑.
- 공용 `MmapKernel` 시뮬레이션 모형과 C 시험 프로그램 7종으로 실측값을 실었다(`close(fd)` 유지·100B 꼬리 0 유지·`SIGBUS(7)` 대 `SIGSEGV(11)`, 16 KiB 1회 읽기 `pread` 약 12 ~ 16배 우위 대 32 MiB 무작위 50만 읽기 `mmap` 약 31 ~ 36배 우위, `MAP_PRIVATE` 미수정 페이지의 외부 `pwrite` 노출, 8 KiB 냉각 파일 `maj+1`·`readahead`/`do_fault_around` `mincore=[1,1]` `Rss 8 kB`·첫 쓰기 알림 `min+1`, `/proc/self/pagemap` 0 페이지·`fork` COW·`wp_page_reuse`, `/proc/self/smaps` 1-PTE `Private_Clean` -> 2-PTE `Shared_Clean`/`Pss 4 kB` 및 `Anonymous 4 kB`, 32 MiB `MS_ASYNC` 0.002 ~ 0.003 ms no-op 대 `MS_SYNC` 21.34 ~ 30.44 ms 및 `munmap` 뒤 8,192페이지 캐시 유지). 옛 주소 `/learn/os/mmap/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/mmap/`, `src/content/os/mmap.*`, `DESIGN.md` 의 옛 메모리 매핑 장면 줄, `e2e/smoke.spec.ts` 옛 시험을 정리하고 `fork-returns-twice` 와 `lock-owner-death` 의 내부 링크를 새 레슨 주소로 갱신했다.

## v1.30.0 (2026-12-22)

- 운영체제 여덟째 묶음: 페이지 교체를 언어 없는 작은 레슨 일곱 편과 새 장면으로 나눴다. 공용 정책 시뮬레이션 엔진(`OPT`, `FIFO`, `LRU`, 시계), 의사 코드, 리눅스 `/proc/meminfo`, `/proc/vmstat`, `/proc/sys/vm/*`, `mm/workingset.c`, cgroup v2 인터페이스(`memory.high`, `memory.max`, `memory.events`)로 개념 자체를 설명한다.
- 레슨: 빈 프레임이 없을 때: 참조열과 부재 세기 / OPT: 미래를 아는 최적의 잣대 / FIFO 와 Belady 의 이상 현상 / LRU: 최근을 보고 미래를 짐작하기 / 시계 알고리즘과 리눅스 활성/비활성 목록 / 더티 페이지, 워터마크, 회수와 swappiness / 작업 집합, 스래싱, 그리고 OOM killer.
- C 시험 프로그램과 리눅스 호스트 관찰로 실측값을 실었다(64 MiB 깨끗한 페이지 `POSIX_FADV_DONTNEED` 0.97 ~ 1.98 ms 대 더티 미동기화 16,384페이지 잔류 및 `fsync` 후 해제 39.05 ~ 44.16 ms, 64 MiB `MADV_RANDOM` 냉각 재부재 2,293 ~ 2,485 ms·`majflt 16,384` 대 상주 적중 0.39 ~ 0.42 ms, `RLIMIT_AS` 초과 `mmap` `ENOMEM(12)` 생존 대 `SIGKILL` 종료 137, 무작위 2만 건 FIFO 이상 현상 21건 0.105% 및 300건 LRU 스택 성질 검증). 옛 주소 `/learn/os/page-replacement/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/page-replacement/`, `src/content/os/page-replacement.*`, `DESIGN.md` 의 옛 페이지 교체 장면 줄, `e2e/smoke.spec.ts` 옛 시험을 정리하고 옛 주소 시험에 `/learn/os/page-replacement/` 를 추가했다.

## v1.29.0 (2026-12-22)

- 운영체제 일곱째 묶음: 페이징과 주소 변환을 언어 없는 작은 레슨 여섯 편과 새 장면으로 나눴다. 리눅스 시스템 호출(`mmap`, `mprotect`, `madvise`, `getrusage`, `sysconf`), `/proc` 인터페이스(`maps`, `status`, `smaps_rollup`, `clear_refs`), x86-64 페이지 표 비트와 `CR3`/TLB/PCID 하드웨어 동작으로 개념 자체를 설명한다.
- 레슨: 가상 주소와 페이지 표: 왜 한 단계를 거치나 / 페이지 크기와 주소 나누기: 위치는 번역하지 않는다 / 4단계 페이지 표와 표 칸 비트 / 페이지 부재, 요구 페이징과 SIGSEGV / TLB 와 문맥 교환: PCID 가 지키는 캐시 / 큰 페이지(2 MiB, 1 GiB)와 THP.
- C 시험 프로그램으로 네 가지 실험을 새로 돌려 실측값을 실었다(1 GiB 예약·64 MiB 열기·쓰기 `VmSize`/`VmRSS`/`RssAnon`/`minflt` 변화, `getconf PAGESIZE` 와 주소 나누기, 256 MiB 요구 페이징 대 `MAP_POPULATE` 38.6 ~ 42.5 ms 선불 뒤 1.3 ms 쓰기 및 `PROT_READ` `SIGSEGV`, 4,096바이트 간격 포인터 체인 작업 크기별 1.1 ns -> 140 ns 지연과 512 MiB 4 KiB 196.4 ns/hop 대 2 MiB THP 137.3 ns/hop 약 30% 단축, 512 MiB 무작위 배열 읽기 약 19% 단축). 옛 주소 `/learn/os/paging-address-translation/` 은 묶음 쪽을 보여 준다.
- 옛 `src/animations/paging/` 와 `src/content/os/paging-address-translation.*`, `DESIGN.md` 의 옛 페이징 장면 줄을 정리하고 `pcb-and-context-switch` 링크를 새 레슨 주소(`/learn/os/tlb-and-pcid/`)로 갱신했다.

## v1.28.0 (2026-12-22)

- 운영체제 여섯째 묶음: 교착 상태를 언어 없는 작은 레슨 여섯 편과 새 장면으로 나눴다. 의사 코드, POSIX 함수(`pthread_mutex_lock`, `pthread_mutex_trylock`, `pthread_mutex_clocklock`, `fcntl(F_SETLKW)`, `sem_wait`), 리눅스 커널(`/proc/<pid>/task/<tid>/wchan`, `lockdep`, `mm/rmap.c`), PostgreSQL(`deadlock_timeout`, `40P01`, `lock_timeout`)으로 개념 자체를 설명한다.
- 레슨: 반대 순서로 잠그면 왜 영원히 멈추나 / 교착 상태의 네 조건 / 자원 할당 그래프와 기다림 그래프 / 기다림 그래프로 찾기: 탐지, lockdep, 복구 / 잠금 순서로 순환 대기 깨기 / trylock 물러서기와 라이브락.
- C 시험 프로그램으로 여섯 가지 실험을 돌려 실측값을 실었다(반대 순서 백만 번 이체 5/5 멈춤, 굵은 잠금 하나 대 계좌별 순서 잠금 약 5.2배 차이, R1=2 다중 자원 고리 40 ms 해소, `PTHREAD_MUTEX_ERRORCHECK` 와 `fcntl(F_SETLKW)` 의 `EDEADLK` 및 `SIGUSR1` 무효, 계좌 ID 와 메모리 주소 정렬 153 ~ 162 ms 완료, 고정 대기 대 무작위 백오프 시간 초과 약 2.8배 및 재시도 약 2.1배 감소). 옛 주소 `/learn/os/deadlock-lock-order/` 는 묶음 쪽을 보여 준다.
- 옛 `src/animations/deadlock/`, `src/content/os/deadlock-lock-order.*`, `src/app/globals.css` 의 미사용 `.stage-dl-*` 규칙과 `DESIGN.md` 의 옛 교착 상태 장면 줄을 정리하고, 이웃 레슨(`mutex-basics`, `check-then-act`) 링크를 새 묶음 주소로 갱신했다.

## v1.27.0 (2026-12-22)

- 운영체제 다섯째 묶음: 세마포어와 생산자 소비자를 언어 없는 작은 레슨 일곱 편과 새 장면으로 나눴다. 의사 코드, POSIX 함수(`sem_wait`, `sem_post`, `pthread_cond_wait`, `pthread_cond_clockwait`, `pthread_cond_broadcast`), 리눅스 동작(`sem_getvalue`, `pipe`, `mq_send`)으로 개념 자체를 설명한다.
- 레슨: 세마포어: 정수와 두 동작 / 이진 세마포어와 뮤텍스의 차이 / 세마포어로 만든 유한 버퍼 / 조건 변수: 잠금을 놓고 잠들기 / 조건 변수는 왜 if 가 아니라 while 인가 / 조건 변수 둘: 맞는 쪽만 깨우기 / 막는 유한 큐: 용량, 배압, 종료.
- C 시험 프로그램으로 일곱 가지 실험을 돌려 실측값을 실었다(동시 3개 제한, 주인 없는 `sem_post` 와 ERRORCHECK `EPERM`, 세마포어 버퍼 바른 순서 대 잠금 먼저 교착, 사라지는 신호 대 세마포어 기억, `if` 언더플로 대 `while`, 1CV `signal` 멈춤 대 `broadcast` 대 2CV 헛깨어남, 용량 2, 64, 1024 의 시간과 잠듦 수). 옛 주소 `/learn/os/semaphore-producer-consumer/` 는 묶음 쪽을 보여 준다.
- e2e 검증과 TS 언어 서버 메모리 최적화(`ADR-0017`): 장면 도구 레슨의 단계 링크 범위 검사를 Vitest(`src/content/links.test.ts`)로 이관하고, `CASE-331` 과 `CASE-028` 을 병렬 HTML 파싱으로 합쳤으며, 중복 페이지 이동 4개 레이아웃 검사를 페이지 1회 방문 단일 스윕으로 통합했다. 레슨 묶음용 변경분 검증(`npm run e2e:changed`, `npm run verify:changed`)과 `.vscode/settings.json` 및 `tsconfig.json` 메모리·제외 설정을 추가했다.

## v1.26.0 (2026-12-21)

- 운영체제 넷째 묶음: 경쟁 상태와 뮤텍스를 작은 레슨 열두 편과 새 장면으로 나눴다. 레슨에 언어를 넣지 않고 의사 코드, POSIX 함수, 리눅스 시스템 호출, CPU 명령으로 설명한다.
- 레슨: 경쟁 상태와 임계 구역 / 더하기 한 줄도 세 걸음 / 두 스레드가 백만 번씩: 얼마나 잃나 / 뮤텍스: 열쇠가 하나뿐인 방 / 같은 스레드가 두 번 잠그면: 뮤텍스의 종류 / 잠금을 쥔 채 사라지면 / 쓴 차례와 보이는 차례 / 보이는 것과 끼어들지 못하는 것 / CAS: 잠그지 않고 바꾸기 / 스핀락: 기다리며 도는 잠금 / 다툴 때만 커널로: futex / 확인하고 행동하기: 두 걸음 사이의 틈.
- 실험은 모두 C 와 셸로 컨테이너에서 돌렸다(백만 번 더하기에서 잃는 수, 저장 버퍼 시험, CAS 실패 수, 스핀락과 뮤텍스의 시간, 확인하고 만들기 경쟁 등). 옛 주소 /learn/os/race-mutex/ 는 묶음 쪽을 보여 준다.

## v1.25.2 (2026-12-21)

- 레슨에서 자바를 빼는 일의 둘째 단계(사용자 지시). 이미 나눈 작은 레슨 94편에서 자바 절, 코드, 비유를 빼고 시스템 호출, 셸 도구, 프로토콜 바이트, 의사 코드로 개념을 다시 썼다.
- 자바로 보던 실험은 C 와 셸로 다시 돌렸다(소켓, TCP 연결과 흐름 제어, NAT, CRC-32, ALPN).
- 쓰지 않은 확인 에이전트가 원문을 다시 대조해 짚은 곳(IP 재조립 표, WNOHANG, curl 의 -L 등)을 고쳤다.

## v1.25.1 (2026-12-21)

- 레슨에서 자바를 빼는 일의 첫 단계(사용자 지시). 자바만 다루던 레슨 일곱 편(JVM DNS 캐시, isReachable, 자바 큰 UDP, HTTP/2 와 자바 HttpClient, 자바 신뢰 저장소, Thread.State, ProcessBuilder)을 뺐다. 공개 레슨은 173편.
- 뺀 레슨의 옛 주소는 그 레슨이 있던 묶음 쪽을 보여 주어 링크가 깨지지 않는다.
- 이웃 레슨의 안내 문단과 묶음 요약에서 뺀 레슨을 지우고, 지속 연결 레슨의 HTTP/2 문장을 RFC 9113 에 맞춰 고쳐 썼다.

## v1.25.0 (2026-12-21)

- 3차 운영체제 셋째 묶음: "CPU 스케줄링 비교" 를 작은 레슨 열한 편으로 나눔: 스케줄링: 언제 고르고 무엇으로 재나, FCFS 와 호위 효과, SJF 와 SRTF: 짧은 일 먼저, 다음 CPU 버스트 짐작하기: 지수 평균, 라운드 로빈과 퀀텀 크기, 우선순위 스케줄링, 기아와 에이징, 우선순위 역전과 우선순위 상속, MLFQ: 지난 모습으로 짐작하는 큐, 리눅스 CFS, EEVDF 와 nice, 리눅스 실시간 정책: FIFO 와 RR, 윈도우 스레드 우선순위와 부스트. 옛 주소는 묶음의 쪽을 보여 준다
- 간트 장면 다섯이 함께 쓰는 정책 엔진(FCFS, SJF, SRTF, RR, 우선순위, 에이징, 입출력)과 MLFQ, CFS, 실시간, 윈도우 모형을 새로 만들고 OSTEP, UIC 예제와 무작위 300벌로 검사
- 실험을 모두 다시 돌림: nice 몫과 그룹 몫, FIFO 와 RR 의 번갈아 돌기, fair 서버의 5 %, PTHREAD_PRIO_INHERIT 의 우선순위 역전. 리눅스 6.12 의 fair 서버를 새로 다룸
- 옛 장면 `src/animations/cpu-scheduling/` 과 옛 레슨 파일을 정리
- 레슨에 자바나 특정 언어, 프레임워크를 넣지 않는다는 규칙(사용자 2026-12-21)을 이 묶음부터 적용: 자바 레슨 한 편을 빼고, 자바 실행기 절과 자바 코드를 언어 없는 설명과 의사 코드로 바꿈

## v1.24.0 (2026-12-21)

- 3차 운영체제 둘째 묶음: "fork, exec, wait" 를 작은 레슨 열 편으로 나눔: fork: 한 번 부르고 두 번 돌아온다, 출력이 두 번 나오는 까닭: 버퍼도 복사된다, exec: 프로그램만 갈아 끼운다, wait 와 상태 값, 좀비와 고아, 그리고 입양, 이중 fork 와 프로세스 나무, 셸이 명령 한 줄을 돌리는 순서, 스레드가 여럿일 때 fork 는 위험하다, vfork, posix_spawn, clone, 자바 ProcessBuilder 가 프로세스를 띄우는 법. 옛 주소는 묶음의 쪽을 보여 준다
- 실험을 모두 다시 돌려(gcc:14, eclipse-temurin:21-jdk, strace) 출력과 시간을 레슨에 실음. 잠금이 복사되는 fork, 서술자가 새는 틈, clone 플래그, 메모리 크기별 fork 시간, 자바의 jspawnhelper 와 destroy 를 새로 다룸
- 옛 장면 `src/animations/fork-exec/` 와 옛 레슨 파일을 정리

## v1.23.0 (2026-12-21)

- 3차 운영체제 첫 묶음: "프로세스 상태 전이" 를 작은 레슨 네 편으로 나눔: 다섯 상태와 여섯 전이, 입출력 완료 뒤 왜 Ready 인가, PCB 와 문맥 교환, 자바 Thread.State 와 OS 상태. 옛 주소는 묶음의 쪽을 보여 준다
- `globals.css` 에서 옛 프로세스 상태 장면 전용 규칙(`.stage-state-name`, `.stage-edge-label*`, `.stage-token*`) 28줄을 정리(`array-linked-list` 와 공유하는 `.stage-arrowhead*` 는 유지)

## v1.22.0 (2026-12-20)

- "HTTPS 와 TLS" 를 작은 레슨 일곱 편으로 나누고 RFC 8446 근거를 2026년 7월 RFC 9846 으로 개정(네트워크 15묶음 전체 완료): HTTPS 와 TLS 레코드, TLS 1.3 핸드셰이크와 1-RTT, 인증서 검사: 이름, 기간, 사슬, SNI, ALPN 과 줄 위 평문, TLS 1.2 비교: 2-RTT 와 평문, 세션 티켓, 0-RTT, 양자 내성, 자바 PKIX 오류와 신뢰 저장소. 옛 주소는 묶음의 쪽을 보여 준다
- `layer-protocols` 의 RFC 8446 출처와 `layer-protocols`, `arp-spoofing` 의 옛 `https-tls` 링크를 갱신
- `globals.css` 에서 옛 HTTPS 장면의 `.stage-https-*` 규칙 181줄을 정리

## v1.21.0 (2026-12-19)

- "HTTP 요청과 응답" 을 작은 레슨 열 편으로 나눔: 메시지 한 통: 시작 줄과 헤더, Host 헤더와 가상 호스트, 메서드: 안전함과 멱등성, 상태 코드와 자바의 404, Content-Length 와 chunked, Content-Type, charset, MIME, 지속 연결, 파이프라이닝, 쿠키, 캐시와 조건부 요청: ETag, 304, 리다이렉트: 301, 302, 307, 308, HTTP/2, HTTP/3 과 HttpClient. 옛 주소는 묶음의 쪽을 보여 준다
- `globals.css` 에서 옛 HTTP 장면의 `.stage-http-*` 규칙 89줄을 정리

## v1.20.0 (2026-12-19)

- "IP 조각화와 MTU" 를 작은 레슨 일곱 편으로 나눔: MTU 와 터널 오버헤드, 조각 나누기와 8바이트 오프셋, 재조립, 구멍, 조각 손실, 16비트 ID 고갈과 조각화의 약점, TCP MSS, 경로 MTU, MSS 고정, IPv6 조각화: 출발지만 쪼갠다, 자바 DatagramSocket 과 큰 UDP. 옛 주소는 묶음의 쪽을 보여 준다
- `globals.css` 에서 옛 IP 조각화 장면의 `.stage-ipf-*` 규칙 41줄을 정리

## v1.19.0 (2026-12-19)

- "ICMP 와 ping, traceroute" 를 작은 레슨 일곱 편으로 나눔: ICMP 메시지와 오류 규칙, ping: Echo 와 핑 소켓, traceroute 와 Port Unreachable, ICMP 오류 속도 제한, 경로 MTU 와 Frag Needed, PMTUD 블랙홀과 ICMPv6, 자바 InetAddress.isReachable. 옛 주소는 묶음의 쪽을 보여 준다
- `globals.css` 에서 옛 ICMP 장면의 `.stage-icmp-*` 와 더 이상 쓰지 않는 `.stage-route`, `.stage-node*`, `.stage-chip-pkt*` 규칙 143줄을 정리

## v1.18.0 (2026-12-19)

- "DHCP 로 주소 받기" 를 작은 레슨 일곱 편으로 나눔: 네 메시지: 주소 받기, DHCP 메시지와 옵션, 임대와 타이머: T1, T2, 두 서버, 옛 주소, NAK, 충돌, 반납, 예약과 가짜 서버, 다른 서브넷의 서버: 릴레이, 서버가 없을 때: 169.254 와 DHCPv6. 옛 주소는 묶음의 쪽을 보여 준다
- `globals.css` 에서 옛 DNS 와 DHCP 장면이 함께 쓰던 `.stage-dns-*` CSS 규칙을 모두 정리

## v1.17.0 (2026-12-18)

- "DNS 이름 풀이" 를 작은 레슨 여덟 편으로 나눔: 이름 나무와 위임, 누가 누구에게 묻나, DNS 메시지와 레코드, TTL 과 캐시, 없다는 답도 캐시한다, UDP 53·EDNS·TCP, 운영체제의 이름 풀이, 자바와 JVM DNS 캐시. 옛 주소는 묶음의 쪽을 보여 준다

## v1.16.0 (2026-12-18)

- "TCP 흐름 제어와 혼잡 제어" 를 작은 레슨 열 편으로 나눔: 받는 창과 혼잡 창, 받는 창과 슬라이딩 윈도우, 64 KiB 를 넘는 창, 창 0 과 창 탐색, 네이글과 지연 ACK, 느린 시작과 혼잡 회피, 빠른 재전송과 빠른 회복, 시간 초과와 혼잡 창, CUBIC 과 BBR, ss 로 병목 찾기. 옛 주소는 묶음의 쪽을 보여 준다
- `plans/0005-small-lessons.md` 의 남은 순서를 사용자 지정(네트워크 나머지 -> 운영체제 -> 자료구조와 알고리즘 -> 데이터베이스)으로 갱신하고 다음 에이전트 인수인계 절차를 정리

## v1.15.0 (2026-12-18)

- "포트와 소켓" 을 작은 레슨 열 편으로 나눔: 포트 번호, 소켓과 파일 디스크립터, 듣는 소켓과 연결 소켓, 연결을 가르는 네 값, 임시 포트와 고갈, 0.0.0.0 과 127.0.0.1, Address already in use, SO_REUSEADDR: 다시 켜기, UDP 소켓, ss 와 netstat 읽기. 옛 주소는 묶음의 쪽을 보여 준다

## v1.14.0 (2026-12-18)

- "TCP 3-way 핸드셰이크와 연결 종료" 를 작은 레슨 열 편으로 나눔: 연결은 양쪽의 기록, 3-way 핸드셰이크, ISN: 시작 번호 고르기, 연결이 안 될 때, accept 를 기다리는 줄, seq 와 ack 따라가기, FIN: 연결 끊기, TIME-WAIT: 먼저 닫은 쪽, CLOSE-WAIT 가 쌓일 때, TCP 상태 열한 가지. 옛 주소는 묶음의 쪽을 보여 준다

## v1.13.0 (2026-12-18)

- "IP 헤더와 TTL" 을 작은 레슨 일곱 편으로 나눔: IP 가 하는 일, IPv4 헤더 20바이트 읽기, Protocol 칸이 하는 일, TTL: 라우터마다 하나씩 줄어드는 수명, TTL 로 길 찾기: tracert, IP 헤더 체크섬, IPv6 헤더와 비교. 옛 주소는 묶음의 쪽을 보여 준다

## v1.12.0 (2026-12-18)

- "TCP 와 UDP: 세그먼트와 데이터그램" 을 작은 레슨 일곱 편으로 나눔: 전송 계층이 하는 일, UDP 헤더: 8바이트, UDP: 보내면 그것으로 끝, TCP 헤더: 20바이트, 순서 번호와 확인 응답, 잃은 조각 다시 보내기, 바이트 흐름과 메시지. 옛 주소는 묶음의 쪽을 보여 준다
- 입체 상자(`Block`) 안 두 줄 글자의 세로 간격을 고쳐 좁은 화면의 한국어 칸에서도 글자가 붙지 않게 함

## v1.11.0 (2026-12-17)

- "서브넷과 라우팅 표" 를 작은 레슨 일곱 편으로 나눔: IP 주소는 32비트 수, 접두사 길이와 넷마스크, 서브넷의 첫 주소와 끝 주소, 서브넷 나누기, 같은 서브넷인가, 라우팅 표 읽기, 가장 긴 접두사가 이긴다. 옛 주소는 묶음의 쪽을 보여 준다
- 틀린 설명을 고침: `ip route` 출력의 `onlink` 를 되살려 설명하고, 첫 주소와 끝 주소를 기계에 주지 않는 근거를 RFC 1122 로 바로잡음

## v1.10.0 (2026-12-17)

- "OSI 7계층과 캡슐화" 를 작은 레슨 일곱 편으로 나눔: 일곱 계층이 하는 일, 캡슐화, 세그먼트와 패킷과 프레임, 글자에서 비트로, 계층별 프로토콜 이름, TCP/IP 4계층, 장비와 계층
- "이더넷 프레임과 MAC, ARP" 를 작은 레슨 일곱 편으로 나눔: 주소가 둘인 이유, 이더넷 프레임, MAC 주소 읽기, ARP, ARP 캐시의 수명, 스위치의 MAC 표, ARP 를 믿을 수 있을까
- ARP 캐시: 확인에 세 번 실패하면 곧바로 모두에게 묻는다고 잘못 적었던 것을 고침. 실패로 적고, 다음에 보낼 때 모두에게 묻는다
- NAT 일곱 편의 애니메이션에서 빠진 설명을 채움: 보이는 블록, 수, 장비를 모두 설명하고 마지막 단계에서 정리한다
- 좁은 창의 영어 화면에서 단계 수가 잘리던 것을 고침
- 열네 편 모두 새 장면으로 다시 그림. 옛 주소는 묶음의 쪽을 보여 준다

## v1.9.0 (2026-12-17)

- 모든 레슨의 애니메이션 크기가 같다. 재생기가 화면 안에 다 들어와 위가 잘리지 않는다
- 1배속이 느려졌다. 설명 길이에 맞춰 한 단계에 2.4 ~ 5.5초 머물고, 남은 시간을 얇은 줄로 보인다
- 새 장면 도구: 입체 상자와 장치, 단계 사이에서 이어지는 움직임, 가운데에 놓인 단순한 그림
- "NAT 와 사설 주소" 를 작은 레슨 일곱 편으로 나눔: 사설 주소와 공인 주소, 주소를 바꿔 적기, NAPT, 체크섬, 포트 포워딩과 헤어핀, 표의 수명, CGN. 옛 주소는 이 묶음의 쪽을 보여 준다
- 표의 짧은 이름이 두 줄로 갈라지지 않는다

## v1.8.0 (2026-12-16)

- 새 레슨: 자료구조와 알고리즘 > 자료구조 > 배열과 연결 리스트(옮김과 걸음 세기, ListIterator, 용량과 1.5배 늘리기, 메모리와 캐시 줄, ArrayDeque 의 원형 배열, 반복 중 빼기의 함정)

## v1.7.0 (2026-12-16)

- 새 레슨: 데이터베이스 > 설계 > 정규화: 1NF, 2NF, 3NF(세 이상 현상, 함수적 종속과 키, BCNF, 무손실 분해, 외래 키, 반정규화와 이력, JPA 와 JDBC)

## v1.6.1 (2026-12-16)

- 레슨 오른쪽 쪽 목차가 화면보다 길면 스스로 스크롤하고, 읽는 절을 따라간다
- 고침: 쪽 목차와 검색 결과의 절 이름에서 밑줄과 별표가 빠지던 것(`pg_stat_activity`, `count(*)`)

## v1.6.0 (2026-12-16)

- 새 레슨: 네트워크 > 응용 계층 > DHCP 로 주소 받기(네 메시지, 임대와 갱신, 서버가 둘일 때, 거절과 침묵, 169.254 주소, 자바로 메시지 만들기)

## v1.5.0 (2026-12-16)

- 새 레슨: 운영체제 > 리눅스 > inode 와 하드 링크, 심볼릭 링크(링크 수, 열린 채 지운 파일, 끝 슬래시의 함정, 이름 바꿔치기와 로그 교체, 자바의 원자적 이동)

## v1.4.0 (2026-12-16)

- 새 레슨: 운영체제 > 리눅스 > fork, exec, wait 와 프로세스 나무(상태 값, 좀비와 입양, 이중 fork, 셸의 순서, 자바의 프로세스 띄우기)
- 기존 레슨 34편을 읽기 쉽게 다듬음. 이것으로 모든 레슨이 한눈에 보기, 용어 표, 짧은 문단, 글 옆 정지 장면을 갖춤
- 휴대폰에서 긴 코드 뒤의 조사가 두 줄로 갈라지던 것을 고침
- 설명 고침: SIGKILL 이 늦게 듣는 D 상태, `AtomicInteger` 의 속 동작, 닫지 않은 자바 소켓

## v1.3.0 (2026-12-16)

- 새 레슨: 자료구조와 알고리즘 > 자료구조 > 이진 탐색 트리와 균형(찾기, 넣기, 지우기, 한 줄 나무, 회전과 레드블랙, `TreeMap`)
- 기존 레슨 11편을 읽기 쉽게 다듬음: 한눈에 보기, 용어 표, 짧은 문단, 글 옆 정지 장면(복제, WAL, 잠금, IP 조각화, HTTP, ICMP, NAT, 페이지 교체, mmap, systemd, cron)
- 틀린 설명 고침: 복제의 새 타임라인, 윈도우 파일 매핑 닫기, `TreeMap` 의 높이

## v1.2.0 (2026-12-16)

- 새 레슨: 자료구조와 알고리즘 > 동적 계획법 > 동적 계획법: 메모와 표 채우기(피보나치, 0/1 배낭, 1차원 배열, `computeIfAbsent` 의 함정)

## v1.1.0 (2026-12-16)

- 새 레슨: 운영체제 > 프로세스 > CPU 스케줄링 비교(FCFS, SJF, SRTF, 라운드 로빈, MLFQ, 리눅스, 윈도우, 자바)
- 레슨 글 옆의 정지 장면: 재생기의 한 단계를 그림으로 보이고 그 단계로 이어 줌
- 레슨을 더 잘게 나눠 쓰는 글 규칙과 문단 길이 검사. 기존 레슨은 차례로 다듬음

## v1.0.2 (2026-12-16)

- 초기 레슨 23개의 사실을 출처와 다시 대조해 고침. 큰 것: BFS 에서 꺼낼 때 표시하면 거리가 틀릴 수 있음과 미로 거리 7, 다익스트라 예시 그래프의 DFS 순서, SQL 조인의 해시 찾기 횟수, TCP 신뢰성과 창의 구분, DNS 의 위임과 NODATA 구별, 서브넷 마스크가 다른 두 기계, 이더넷 로컬 주소, 윈도우 드라이브별 현재 디렉터리
- 레슨 내용 규칙 46개가 모두 confirmed

## v1.0.1 (2026-12-16)

- 탭 아이콘(favicon): 쌓인 기록 세 층 가운데 지금 층에 재생 표시. 밝은 탭과 어두운 탭, 애플 홈 화면용까지
- 운영 주소에 사용자 도메인 연결: https://sh-cs-archive.coolmarvel.com

## v1.0.0 (2026-12-16)

- 첫 운영 배포: https://sh-cs-archive.vercel.app (Vercel). GitHub 저장소를 연결해 main 에 푸시할 때마다 운영에 자동으로 올라간다
- 1.0.0 은 사용자가 운영 배포와 함께 선언했다. 이때 레슨 47개(운영체제 17, 네트워크 14, 자료구조와 알고리즘 7, 데이터베이스 8, 사용법 1), 레슨마다 애니메이션과 퀴즈, 두 언어. 레슨 규칙 confirmed 는 사용자 확인 대기
- 배포 설정: `vercel.json`(정적 `out/`, 끝 슬래시, 보안 머리글, 정적 파일 캐시), `.vercelignore`, Node 24 고정, `npm run deploy:site`(예비 경로)
- 문서: ADR-0013 Vercel 배포, 배포 가이드 `docs/guides/deploy.md`

## v0.50.0 (2026-12-16)

- 새 레슨: 네트워크 > 전송 계층 > TCP 흐름 제어와 혼잡 제어. 받는 쪽 버퍼가 정하는 받는 창과 창 크기 조절, 창 0 과 창 탐색 타이머, SWS 와 네이글, 지연 ACK, 보내는 쪽이 어림하는 혼잡 창 cwnd 와 ssthresh, 느린 시작과 혼잡 회피, 중복 ACK 셋과 빠른 재전송, 빠른 회복, 타임아웃과 RTO 두 배, 리눅스 CUBIC 과 PRR, BBR, `ss -i` 읽기, 자바 소켓 버퍼와 TCP_NODELAY. 실험 출력: 느린 읽기, CUBIC 과 Reno, 창 크기 조절, 네이글
- 장면: 보내는 쪽과 받는 쪽 16칸 띠, 이번 단계의 조각과 ACK, cwnd, ssthresh, rwnd 그래프, 값 줄. 시나리오 넷(받는 창과 창 0, 느린 시작과 혼잡 회피, 중복 ACK 셋, 타임아웃)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크
- TCP 와 UDP 레슨의 빠른 재전송 항목에서 이 레슨으로 링크

## v0.49.0 (2026-12-16)

- 새 레슨: 데이터베이스 > 복구 > 복제와 WAL 보내기 (PostgreSQL 19). 대기 서버가 받은 WAL 을 계속 다시 하는 스트리밍 복제, walsender 와 walreceiver, pg_stat_replication 의 네 위치로 재는 지연, WAL 을 붙잡는 복제 슬롯, synchronous_commit 단계와 synchronous_standby_names, 멈춘 동기 대기 서버와 취소 경고, 대기 서버의 질의 충돌과 40001, 승격과 타임라인, pg_rewind, 자바의 25006 과 방금 쓴 값 읽기(remote_apply, WAIT FOR LSN), MySQL 반동기 복제. 실험 16개의 출력
- 장면: 앱 띠와 결과 칩, 두 서버의 위치와 행과 최근 WAL, 두 서버 사이의 w 와 r 메시지, pg_stat_replication 과 슬롯 칸, 타임라인 기록. 시나리오 넷(비동기와 WAIT FOR LSN, 동기 커밋 단계, 동기 대기 서버가 멈추면, 승격과 타임라인)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크
- WAL 레슨의 LSN 문단에서 이 레슨으로 링크
- 시험: 모든 페이지를 도는 e2e 의 시간 한도를 쪽 수에 맞추고, 단계 링크 시험은 재생기와 시나리오마다 한 번만 눌러 빨라짐

## v0.48.0 (2026-12-16)

- 새 레슨: 자료구조와 알고리즘 > 탐색 > 이진 탐색. 반씩 버리기와 최악 floor(log2 n) + 1 번, 불변식과 닫힌 구간, 반열린 구간(섞으면 끝나지 않는 까닭), (lo + hi) / 2 오버플로와 2006년 JDK 버그, 11억 칸 배열에서 실제로 넘치는 실험, 없을 때 돌려주는 -(넣을 자리) - 1, lowerBound 와 upperBound, 조건으로 찾기(정수 제곱근, git bisect), Arrays.binarySearch 와 Collections.binarySearch(LinkedList 의 반복자 이동), 함정 모음
- 장면: 코드 패널 옆 15칸 배열, 이번 단계의 셈 줄, 후보 구간 괄호, 버린 반에 붙는 견줌 기호, lo, mid, hi 포인터, 남은 후보 수, 돌려준 값 칩, 넣을 자리 경계선과 반열린 구간의 끝 다음 자리. 시나리오 다섯(있는 키, 없는 키, 같은 값 여럿, lowerBound, upperBound)
- 퀴즈 7문항, 시나리오마다 바로 가기 링크
- 자료구조와 알고리즘에 새 묶음 "탐색", 병합 정렬과 퀵 정렬 레슨의 가운데 인덱스 넘침 함정에서 이 레슨으로 링크

## v0.47.0 (2026-12-16)

- 새 레슨: 운영체제 > 메모리 > 메모리 매핑과 mmap. read 의 복사와 mmap 의 매핑, 파일 매핑과 익명 매핑, MAP_SHARED 와 MAP_PRIVATE, 페이지 캐시를 가리키는 표 칸, 첫 접근의 큰 부재와 작은 부재, 공유 쓰기 매핑의 첫 쓰기 부재(더러운 페이지 추적), 쓰기 시 복사와 fork, 0 페이지, maps, smaps, pagemap 읽기, msync 와 munmap, 윈도우의 CreateFileMapping 과 MapViewOfFile, 자바의 FileChannel.map 과 MappedByteBuffer 가 풀리는 때. C 와 자바 실험 출력
- 장면: 호출 띠와 사건 칩(큰 부재, 작은 부재, 쓰기 허용, 복사, 새 페이지, 복사 없음, 디스크에 씀), 프로세스의 영역과 페이지 표 칸, 물리 프레임(캐시, 익명, 0 페이지, 매핑 수, 더러움), 디스크, 칸에서 프레임으로 가는 선, 누적 부재. 시나리오 셋(MAP_SHARED 파일, MAP_PRIVATE 파일, 익명 매핑과 fork)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크
- 운영체제 메모리 묶음 설명에 메모리 매핑을 더함

## v0.46.1 (2026-12-16)

- 레슨 열 곳의 13쪽을 가리키는 리눅스 커널 문서 링크 34개를 판이 없는 docs.kernel.org 에서 릴리스 판 7.3 주소로 고정했다. 쓸 때 읽은 7.4-rc7 빌드와 7.3 판을 쪽마다 비교해 레슨이 인용한 값과 용어가 모두 같은 것을 확인했다.

## v0.46.0 (2026-12-16)

- 새 레슨: 운영체제 > 메모리 > 페이지 교체. 참조열과 부재 세기, 잣대인 OPT, FIFO 와 Belady 의 이상 현상, LRU 와 스택 성질, A 비트와 시계 알고리즘, 더티 페이지 되쓰기, 리눅스의 회수(kswapd, 워터마크, MGLRU, workingset), 스왑과 swappiness, OOM killer 와 cgroup 한도, 자바 힙과 GC 가 스왑을 만날 때, 컨테이너 한도와 기본 힙 크기, LinkedHashMap 으로 만드는 LRU 캐시
- 장면: 참조열(순번, 쓰기 w, 부재 F 와 적중 H 칩), 프레임마다 페이지와 정책이 보는 값(들어온 때, 마지막 사용, 다음 사용, 시계의 A 와 D), 바늘, 내보냄과 되쓰기 칩, 규칙 한 줄, 누적 수. 시나리오 다섯(OPT, FIFO 3칸, FIFO 4칸, LRU, 시계)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크
- 운영체제 메모리 묶음 설명에 페이지 교체를 더함

## v0.45.0 (2026-12-16)

- 새 레슨: 자료구조와 알고리즘 > 자료구조 > 해시 테이블과 충돌 처리. 배열과 칸 번호, hashCode 와 equals 약속, HashMap 의 섞기 h ^ (h >>> 16) 와 (n - 1) & hash, 사슬, 부하율 0.75 와 문턱, 늘릴 때 hash & oldCap 으로 lo 와 hi 를 가르는 방법, 한 칸 8개와 64칸 규칙의 트리, 열린 주소법(IdentityHashMap 의 선형 탐사, CPython 의 묘비), 바뀌는 키와 순서의 함정, 자바 실험 다섯
- 장면: OpenJDK 21 HashMap 과 같은 순서로 도는 셈 띠(hashCode, hash, 칸 번호, 크기, 문턱, equals 와 compareTo 수, 돌려준 값), 16칸씩 줄을 바꾸는 칸 배열과 매단 사슬, 늘리기의 옛 배열과 새 배열, 트리가 된 칸의 레드블랙 트리와 get 이 지나는 길(빨강 노드는 점선). 시나리오 셋(넣기와 사슬, 16칸에서 32칸으로, 충돌과 트리)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크

## v0.44.1 (2026-12-16)

- 레슨 글의 바로 가기 링크가 있는 재생기, 시나리오, 단계를 가리키는지와 두 언어 글의 링크가 같은지를 검사한다. 한 칸씩 밀린 링크가 공개되기 전에 잡힌다

## v0.44.0 (2026-12-16)

- 새 레슨: 네트워크 > 전송 계층 > 포트와 소켓. 포트 번호의 세 범위와 임시 포트, 파일 디스크립터 뒤의 소켓, 듣는 소켓과 accept 가 만드는 연결 소켓, 연결을 가르는 네 값, Address already in use 와 TIME-WAIT, SO_REUSEADDR, 0.0.0.0 과 127.0.0.1, 연결 없는 UDP 소켓, ss 와 netstat 읽기
- 장면: 서버 하나와 클라이언트 둘의 소켓 표를 ss 처럼(주인 pid/fd, 종류, 상태 칩, 로컬, 상대, reuse, TIME-WAIT 남은 초), 아래 띠에 오간 조각과 시스템 호출. 시나리오 넷(한 포트에 연결 셋, 이미 쓰는 포트, TIME-WAIT 뒤 다시 켜기, UDP 소켓)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크

## v0.43.2 (2026-12-16)

- 바깥 출처 링크 118개(54쪽)를 읽은 판으로 고정했다. GitHub 소스(리눅스, OpenJDK, 스프링, nginx)의 master, main 은 지금 커밋으로, systemd 매뉴얼 latest 는 262 로, 스프링 javadoc current 는 7.1.0 으로, BIND 매뉴얼 latest(개발판)는 안정판 9.20.31 로
- 판을 고정하지 않은 주소를 잡는 검사를 PostgreSQL 에서 GitHub, systemd, 스프링, Read the Docs 까지 넓혔다

## v0.43.1 (2026-12-16)

- 인덱스와 B-트리, SQL 조인, GROUP BY 와 집계, 트랜잭션 격리 수준 레슨의 PostgreSQL 문서 링크 66개를 읽은 판인 19판 주소로 고정했다. 판을 고정하지 않으면 새 판이 나올 때 절 번호와 문장이 바뀐다(17판과 19판을 비교하니 29쪽 가운데 18쪽이 달랐다)
- 판을 고정하지 않은 PostgreSQL 문서 링크를 잡는 검사를 더했다

## v0.43.0 (2026-12-16)

- 새 레슨: 운영체제 > 메모리 > 페이징과 주소 변환. 가상 주소와 물리 주소, 페이지 크기와 위치 비트, 한 층 표와 x86-64 4단계 표, 표 칸의 P, W, U, A, D, NX 비트, minor 와 major 페이지 부재, TLB 와 PCID, 큰 페이지, 자바 힙이 가상 공간을 잡고 닿을 때 RSS 가 느는 까닭
- 장면: 16비트 장난감 기계(256바이트 페이지, 16칸 표 두 단계, 4칸 TLB). 접근 줄(가상 주소를 1단계, 2단계, 위치로 나눈 칸과 물리 주소), CPU 와 TLB, 두 표, 메모리 영역, 페이지 부재의 오류 코드, 누적 수. 시나리오 넷(TLB 와 표 걷기, 페이지 부재, PCID 로 교환, TLB 비우고 교환)
- 퀴즈 6문항, 시나리오마다 바로 가기 링크, 카탈로그 운영체제에 "메모리" 묶음

## v0.42.1 (2026-12-16)

- 목차 기본 펼침: 주제만 펼치고 그 아래 묶음은 접되, 지금 페이지까지 가는 길은 펼친다. 펼쳐 둔 묶음은 다른 페이지로 가도 남고, 지금 길을 접은 뜻은 그 페이지에서만 지킨다(ADR-0012). 홈 목차가 주제와 묶음 이름으로 줄고, 휴대폰 서랍에서 지금 레슨이 바로 보인다

## v0.42.0 (2026-12-16)

- 새 레슨: 데이터베이스 > 복구 > WAL 과 장애 복구. 커밋이 WAL 을 디스크에 내린 뒤에야 답하는 까닭, LSN 과 insert, write, flush 위치, 더러운 페이지와 체크포인트, kill -9 뒤 REDO 위치부터 다시 하기와 페이지 LSN 비교, 찢어진 페이지와 `full_page_writes`, 기다리지 않는 커밋 `synchronous_commit = off`, `fsync = off` 가 다른 까닭, 자바의 flush 와 force, InnoDB 와 비교
- 장면: 트랜잭션 칩, 메모리(공유 버퍼, WAL 버퍼, WAL 위치)와 디스크(데이터 파일, WAL 파일, pg_control), 서버 로그 띠. 시나리오 셋(커밋과 체크포인트, 장애와 다시 하기, 기다리지 않는 커밋), 위치 값과 로그 줄은 PostgreSQL 17.12 실험 그대로
- 퀴즈 6문항, 시나리오마다 바로 가기 링크

## v0.41.1 (2026-12-16)

- 장면이 있는 레슨 34개의 시나리오 설명 끝에 "바로 가기" 링크(항목 103개, 링크 257개). 누르면 재생기가 그 시나리오의 그 단계로 바뀐다
- SQL 조인 레슨: 해시 조인은 키가 있는 직원 행만 찾아보므로 "찾기 4번" 을 "찾기 3번" 으로 고침(장면과 같게)
- 프로세스 상태 레슨: "섞어서" 시나리오에는 같은 시각에 겹치는 사건이 없다는 점을 밝힘

## v0.41.0 (2026-12-16)

- 새 화면 기능: 재생기 전체 화면. 조작 줄 끝의 단추나 키보드 F 로 재생기 하나를 화면 가득 키운다. 장면은 남는 높이를 다 쓰고 비율을 지켜 가운데에 맞추며, 스페이스바, 화살표, Home 은 그대로 듣는다. F, Esc, 단추로 끝낸다. 요소 전체 화면을 지원하지 않는 브라우저(아이폰 Safari)에서는 단추가 없다
- 휴대폰 조작 줄: 윗줄에 단계 단추와 속도, 아랫줄에 진행 막대, 주소 복사, 전체 화면. 360 폭에서도 두 줄
- 사용법 레슨의 조작 표에 전체 화면 줄

## v0.40.0 (2026-12-16)

- 새 화면 기능: 레슨 글 안의 단계 링크. 장면 아래 시나리오 설명 끝의 "바로 가기: 5단계, 6단계" 를 누르면 같은 쪽의 재생기가 그 시나리오와 단계로 바뀌고 재생기로 스크롤한다. 쪽을 다시 불러오지 않고, 브라우저의 뒤로 가기로 앞에 본 단계로 돌아간다. 교착 상태, 세마포어, IP 조각화 레슨에 먼저 둠
- 사용법 레슨의 조작 표에 "바로 가기" 링크 줄

## v0.39.0 (2026-12-16)

- 새 레슨: 네트워크 > 인터넷 계층 > IP 조각화와 MTU. MTU 와 68, 576, Identification, MF, 8바이트 단위 Fragment Offset, 조각을 또 쪼개기, 목적지에서만 다시 맞추기와 시한, 조각 하나를 잃으면 데이터그램이 통째로 사라지는 까닭과 Time Exceeded 코드 1, 16비트 Identification 의 한계, DF 와 경로 MTU 찾기(Frag Needed), TCP 의 MSS, 자바 DatagramSocket 의 큰 데이터그램, IPv6 는 출발지만 쪼갬, 쪼개기가 깨지기 쉬운 이유
- 장면: 노드 A, R, B 와 MTU 1500, 576 링크, 패킷 칩, 헤더 표, A 가 기억한 경로 MTU 와 MSS, B 의 다시 맞추기 막대(구멍 범위), 조각 카운터. 시나리오 라우터가 쪼갬, 조각 잃음, DF 와 경로 MTU
- 확인 퀴즈 6문항

## v0.38.0 (2026-12-16)

- 새 레슨: 운영체제 > 동기화 > 세마포어와 생산자 소비자. 세는 세마포어와 이진 세마포어, acquire 와 release, 주인 없는 허가와 공정성, 세마포어 셋으로 만든 유한 버퍼와 mutex 를 바깥에 둔 교착 상태(덤프는 보고하지 않음), wait 와 notify, if 가 아니라 while, notify 와 notifyAll, ReentrantLock 과 Condition 두 개, BlockingQueue 의 네 가지 꼴
- 장면: 생산자와 소비자 칸, 버퍼 두 칸, 세마포어 상자 셋 또는 모니터 상자(주인, 입구, 대기 집합). 시나리오 바른 순서, 뮤텍스 먼저, if 로 기다림
- 확인 퀴즈 6문항

## v0.37.1 (2026-12-16)

- 묶음 페이지(예: /learn/os/linux/)도 주제 페이지처럼 제목 아래에 요약 한 줄을 보인다. 묶음 21개 모두 두 언어 요약

## v0.37.0 (2026-12-16)

- 새 화면 기능: 애니메이션 단계 주소. `레슨 주소?s=1&step=3#anim-1` 을 열면 그 쪽의 첫째 재생기가 둘째 시나리오의 3단계로 열리고 그 재생기로 스크롤한다. 조작 줄 끝의 "이 단계 주소 복사" 단추가 지금 시나리오와 단계로 주소 표시줄을 바꾸고 클립보드에 복사한다. 장면 35개는 고치지 않았다
- 재생기 상태 칸(재생 중, 정지, 끝, 주소 복사 결과)을 읽기 프로그램이 알린다
- 사용법 레슨의 조작 표에 주소 복사 줄

## v0.36.0 (2026-12-16)

- 새 레슨: 운영체제 > 동기화 > 교착 상태와 잠금 순서. 두 잠금을 반대 순서로 잡는 두 스레드, 네 조건과 고침마다 깨는 조건, 기다림 그래프의 고리, jstack 과 jcmd Thread.print 의 Found one Java-level deadlock 과 synchronized, ReentrantLock 판의 차이, ThreadMXBean 의 두 메서드, 계좌 번호 순서로 잠그기, tryLock 시한과 물러서기, 라이브락, lockInterruptibly, 데이터베이스와 JVM 의 차이
- 장면: 두 스레드 칸(Thread.State 칩, 쥔 잠금, 코드의 다음 줄과 실행한 줄), 잠금 상자 A, B(주인, 기다리는 스레드), 기다림 그래프(고리, 검사기 보고, tryLock false). 시나리오 반대 순서, 같은 순서, tryLock 물러서기
- 확인 퀴즈 6문항

## v0.35.0 (2026-12-16)

- 새 레슨: 운영체제 > 리눅스 > 시스템 > cron 과 systemd timer. crontab 다섯 칸과 다음 실행 시각 구하기, 사용자 crontab 과 /etc/cron.d, cron 이 주는 작은 환경과 % 와 버려지는 출력, 일과 요일 두 칸의 OR 규칙, 시간대와 서머타임, systemd timer 의 OnCalendar= 와 systemd-analyze calendar, Persistent= 로 꺼진 동안 따라잡기, AccuracySec= 와 RandomizedDelaySec=, 단조 timer, 스프링 @Scheduled 의 여섯 칸과 fixedRate, fixedDelay
- 장면: 다음 실행(칸별 값 띠와 후보 자리, 월, 날짜, 시, 분 차례의 확인 칩), 날짜 두 칸(2026년 12월 달력에 일 칸 네모, 요일 칸 동그라미, 도는 날), 꺼진 동안(시간 축 위 cron, timer, Persistent timer 세 줄의 실행, 놓친 실행, stamp). 넓은 640 x 250, 좁은 400 x 344
- 확인 퀴즈 6문항

## v0.34.0 (2026-12-16)

- 새 레슨: 네트워크 > 응용 계층 > HTTPS 와 TLS 핸드셰이크. HTTPS 가 더하는 인증, 기밀성, 무결성, TLS 레코드 머리와 TLS 1.3 의 바깥 형식 23, ClientHello 부터 Finished 까지 한 왕복과 ECDHE, 인증서의 이름, 기간, 사슬 검사와 실패 경고, SNI 와 ALPN, 줄에서 보이는 것, TLS 1.2 의 왕복 둘, 세션 티켓과 0-RTT, 자바의 PKIX 오류와 신뢰 저장소. 값은 nginx, OpenSSL, curl, 자바 실험에서 잡은 바이트
- 장면: 두 생명선 사이 레코드 사다리(선 색은 보호 키, 읽지 않은 레코드 점선, 경고 칩, 왕복 경계), 끝점 카드의 보내기, 받기 키 칩과 고른 값, 인증서 검사 칸과 보낸 사슬 칸, 엿보는 쪽이 읽는 평문 값 띠. 시나리오 TLS 1.3, 믿을 수 없는 인증서, TLS 1.2. 넓은 배치와 휴대폰 배치

## v0.33.2 (2026-12-16)

- 퀴즈: 틀렸을 때 "정답은 ... 입니다" 문구에 든 정답 보기 글도 보기처럼 줄바꿈을 다듬어 `A->C->B` 같은 조각이 두 줄로 갈라지지 않는다
- 재생기: 초점이 재생기 안에 있는 동안 상태 줄 가운데에 키 안내(스페이스바, 좌우 화살표, Home). 터치 화면에서는 보이지 않는다. 사용법 레슨의 조작 표에 스페이스바와 초점 설명
- 검사: 줄바꿈 e2e 가 모든 레슨 재생기의 모든 시나리오, 모든 단계 설명과 답한 뒤의 퀴즈 해설까지 본다

## v0.33.1 (2026-12-16)

- 목차 검색: 검색칸에서 아래 화살표로 첫 결과에 들어가 위아래 화살표, Home, End 로 결과 사이를 옮기고, 결과에서 Esc 나 첫 결과의 위 화살표로 검색칸에 돌아온다. 검색칸의 Enter 는 첫 결과를 연다. 사용법 레슨의 조작 표에 적음

## v0.33.0 (2026-12-16)

- 새 레슨: 데이터베이스 > 트랜잭션 > 잠금과 교착 상태. PostgreSQL 의 행 잠금 넷과 충돌표, 표 잠금과 기다리는 ALTER TABLE 뒤에 줄을 서는 SELECT, `pg_locks` 와 `pg_stat_activity` 로 기다림 보기, `lock_timeout`, `NOWAIT`, `SKIP LOCKED`, 1초 뒤 교착 검사와 `40P01`, 같은 순서로 막기, JDBC, 스프링, JPA 에서 다시 하기, MySQL InnoDB 와 비교
- 장면: 두 트랜잭션 칸(상태 칩, 마지막 답, 줄인 SQL), 행 카드(확정 잔액, 확정 전 값, 잠금, 기다리는 줄), 대기 그래프와 고리, 검사 결과, psql 오류 상자. 기다리기, 교착 상태, 같은 순서 세 시나리오, 넓은 배치와 좁은 배치

## v0.32.0 (2026-12-16)

- 네트워크 레슨 "ICMP 와 ping, traceroute": 유형과 코드, 오류에 담기는 원래 헤더, ping 의 Echo 바이트와 식별자, UDP 탐침과 Port Unreachable 로 끝나는 traceroute, 속도 제한, Frag Needed 로 찾는 경로 MTU 와 블랙홀, ICMPv6, 자바 isReachable. 장면은 ping, traceroute, 경로 MTU 세 시나리오

## v0.31.2 (2026-12-16)

- 코드 패널: 칸보다 긴 줄이 접히면 다음 줄을 그 줄의 들여쓰기보다 4칸 안에서 시작하고, 줄 번호는 첫 줄 옆에 둔다

## v0.31.1 (2026-12-16)

- OSI 7계층 장면에 좁은 배치. 휴대폰에서 가로로 밀지 않고 두 계층 더미를 위에, PDU 를 그 아래 띠에 본다. 이로써 코드 패널 없는 장면이 모두 휴대폰 배치를 갖는다

## v0.31.0 (2026-12-15)

- 새 레슨: 운영체제 > 동기화 > 경쟁 상태와 뮤텍스. 충돌하는 접근과 데이터 경쟁(JLS 17.4), 읽기 더하기 쓰기로 나뉘는 `count++` 와 잃어버린 갱신, 두 스레드 백만 번 실험(그냥 int, volatile, synchronized, ReentrantLock, AtomicInteger, CPU 하나), 모니터와 `synchronized`, `ReentrantLock` 과 finally, happens-before, volatile 이 잠금이 아닌 이유, CAS 와 AtomicInteger, pthread 뮤텍스와 futex, 흔한 함정. 일회용 컨테이너(OpenJDK 21.0.13.1)에서 관찰
- 장면: 코드 한 벌에 스레드마다 다음 줄 칩, 스레드 칸(상태, 지역 변수 r)과 공유 count, 읽기와 쓰기 화살표. 끼어들기(증가 하나를 잃음), 뮤텍스(기다리는 줄에서 멈췄다 깨어남), CAS(실패하고 다시 읽기) 세 시나리오, 넓은 배치와 좁은 배치
- 운영체제에 동기화 묶음

## v0.30.1 (2026-12-15)

- 리눅스 경로(마운트, 경로 해석)와 리눅스 권한(접근 검사, 숫자 모드와 umask) 장면에 좁은 배치. 휴대폰에서 가로로 밀지 않고 마운트 표와 판단 칸을 아래로 쌓아 본다

## v0.30.0 (2026-12-15)

- 새 레슨: 운영체제 > 리눅스 > 시스템 > systemd 와 유닛. PID 1 서비스 관리자, 유닛 파일과 드롭인, `Type=` 와 시작 완료, 요구(`Wants=`)와 순서(`After=`)를 따로 적는 의존, enable 과 target, ACTIVE 와 SUB 상태, `Restart=` 와 시작 횟수 제한, SIGTERM 에서 SIGKILL 까지의 멈춤과 cgroup, 자바 서비스와 `SuccessExitStatus=143`, journalctl. 일회용 컨테이너(systemd 259)에서 관찰
- 장면: 유닛 표(ACTIVE 칩 색, SUB, 작업, Main PID, 다시 시작 횟수)와 이번 단계의 저널. 시작 순서(After= 로 기다리는 작업), 죽으면 다시(10초 시작 띠와 거절), 멈추기(설정 셋: SuccessExitStatus=143, 없음, TimeoutStopSec=3s) 세 시나리오, 넓은 배치와 좁은 배치(유닛 카드)
- 코드 블록에 ini 색 입히기(유닛 파일)
- 리눅스 시그널, 윈도우 서비스 레슨에서 이 레슨으로 잇는 문장

## v0.29.0 (2026-12-15)

- 새 레슨: 네트워크 > 응용 계층 > HTTP 요청과 응답. 시작 줄과 헤더와 빈 줄, 헤더 줄의 규칙, Host, 메서드의 안전과 멱등, 상태 코드의 종류, Content-Length 와 chunked 로 정하는 본문의 끝(RFC 9112 6.3절), 지속 연결과 파이프라이닝, Content-Type 과 charset, 캐시와 ETag 와 304, 리다이렉트와 Location, HTTP/2 와 HTTP/3, 자바 HttpClient. nginx 컨테이너와 curl, 자바로 관찰
- 장면: 한 TCP 연결로 받은 바이트를 파서가 줄마다 읽으며 본문 길이 규칙을 고르는 모습. Content-Length, chunked, 본문 없는 응답(HEAD 의 응답과 304) 세 시나리오, 넓은 배치와 좁은 배치
- OSI 레슨의 응용 계층 표에서 HTTP, DNS 레슨으로 잇는 문장

## v0.28.0 (2026-12-15)

- 새 레슨: 네트워크 > 인터넷 계층 > NAT 와 사설 주소. 사설 주소가 바깥에 못 나가는 까닭, Basic NAT 와 NAPT, NAT 표와 conntrack, 바뀌는 칸과 체크섬 고치기(RFC 1624 식), 같은 포트를 쓴 두 PC, 매핑과 필터링, 들어오는 연결과 포트 포워딩, 헤어핀, 타이머, CGN 과 100.64.0.0/10, WSL 2, IPv6, 자바로 흉내 낸 NAPT 표와 체크섬, 리눅스 네트워크 이름 공간으로 직접 해 보기
- 장면: 공유기 R 과 안쪽 망(A, B), 바깥(S, C), 단계마다 지나는 패킷과 R 이 바꾼 칸, NAT 표. 나가는 연결, 두 PC 같은 포트, 들어오는 연결(규칙 없으면 막힘, 포트 포워딩 뒤 통과) 세 시나리오, 넓은 배치와 좁은 배치
- 서브넷 레슨의 사설 주소 절에서 이 레슨으로 잇는 문장

## v0.27.3 (2026-12-15)

- 윈도우 실행 파일 찾기(PATH) 장면의 좁은 배치(400): 찾는 곳마다 두 줄(위에 순서, 역할, 폴더, 아래에 이름 칩과 tool 파일), PATH 와 PATHEXT 도 두 줄

## v0.27.2 (2026-12-15)

- 윈도우 경로 장면의 좁은 배치(400): 휴대폰에서 줄이거나 가로로 밀지 않고 1배로 읽힌다. 이름표는 경로 위 줄, 경로는 12px, 단계 묶음은 폭 가득, 현재 디렉터리와 볼륨 표는 그 아래

## v0.27.1 (2026-12-15)

- 자바 코드가 든 레슨 21개의 코드를 OpenJDK 21.0.13.1 컨테이너에서 실제로 돌려 출처 줄을 "눈으로 대조" 에서 "실행해 확인" 으로 고침(B-트리, SQL 두 레슨은 sqlite-jdbc, 격리 수준은 PostgreSQL 17.12 와 JDBC). 다른 값은 하나도 없었다. 윈도우에서만 뜻이 있는 줄은 컴파일까지만
- TCP 핸드셰이크: `ss` 출력을 다른 언어 시험 프로그램의 것에서 자바 jshell 의 실제 출력으로 바꾸고, 자바 소켓이 IPv6 두 스택으로 열려 주소가 `*:9002`, `[::ffff:127.0.0.1]` 로 보이는 까닭과 `preferIPv4Stack` 을 더함

## v0.27.0 (2026-12-15)

- 새 레슨: 데이터베이스 > 트랜잭션 > MVCC 와 스냅숏. 행 버전과 xmin, xmax, ctid, 트랜잭션 ID 를 받는 때, 스냅숏의 판정 순서, pg_xact 와 힌트 비트, VACUUM 과 긴 트랜잭션, HOT, 트랜잭션 ID 의 한 바퀴와 얼리기, InnoDB 의 언두 로그와 비교. SQL 결과는 PostgreSQL 17.12 에서 관찰
- 장면: 행 하나의 버전이 든 페이지, pg_xact, T1 과 T2 의 상태, T2 스냅숏이 버전마다 내리는 판정과 까닭. 갱신 읽기(READ COMMITTED 와 REPEATABLE READ), 되돌린 갱신, 청소(VACUUM 이 T2 가 끝난 뒤에야 옛 버전을 redirect 로) 세 시나리오, 넓은 배치와 좁은 배치

## v0.26.0 (2026-12-15)

- 새 레슨: 자료구조 > 정렬 > 병합 정렬과 퀵 정렬. 분할 정복, 두 손가락 합치기와 안정성, Lomuto 와 양쪽에서 좁혀 오는 분할, 기준 고르기와 최악의 경우, 작은 쪽부터 재귀하기, 자바 Arrays.sort 의 Dual-Pivot Quicksort 와 TimSort, 비교자 계약
- 장면: 같은 배열 [5a, 8, 2, 5b, 9, 3] 을 병합 정렬(쓰기마다), 퀵 정렬(비교마다), 이미 정렬된 입력(분할마다)으로. 보조 배열과 손가락, 기준과 작은 무리와 제자리 색, 살아 있는 재귀 호출 막대, 코드 패널
- 레슨의 자바 코드와 jshell 결과를 OpenJDK 21 에서 실제로 실행해 확인
- 힙 레슨의 힙 정렬 절에서 이 레슨으로 링크

## v0.25.1 (2026-12-15)

- TCP 와 UDP 장면에 좁은 배치: 휴대폰에서는 두 상자가 위에 나란히, 네트워크 길이 그 아래 그림 폭 가득 놓여 가로 스크롤 없이 읽힌다
- 장면 위 입력 한 줄(자바 코드, 경로)이 좁은 화면에서 공백에서 줄을 바꾸지 못해 잘리던 것을 고침(TCP 와 UDP 의 UDP 한 줄)

## v0.25.0 (2026-12-15)

- 새 레슨: 운영체제 > 윈도우 > 시스템 > 윈도우 서비스와 프로세스. SCM 과 services.exe, 서비스 프로그램의 뼈대, 일곱 가지 상태와 제어 코드, 시작 유형과 지연 자동 시작, Services 키, 의존 관계, 서비스 계정, 세션 0, svchost 호스트 그룹, 실패와 복구 동작, 자바 애플리케이션을 서비스로
- 새 장면: SCM 이 서비스를 시작하고(서비스 잠금, 키 읽기, StartService 의 기본값, 보고), 의존 서비스 때문에 멈춤을 거절하고(1051, 1062), 실패한 서비스를 복구 동작대로 다시 시작하는 과정
- 퀴즈 6문항
- 레지스트리 레슨의 서비스 계정 SID 에서 이 레슨으로 링크, 서브넷과 라우팅 레슨의 Services 키 링크를 이 레슨으로 바로잡음(레지스트리 레슨은 Services 키를 다루지 않음)

## v0.24.0 (2026-12-15)

- 새 레슨: 네트워크 > 응용 계층(새 묶음) > DNS 이름 풀이. 이름 공간과 라벨, 영역과 위임과 glue, 루트 서버, 스텁과 재귀 리졸버와 권한 서버, 메시지 헤더와 네 구역, 자주 보는 레코드, TTL 과 캐시, 부정 캐시, UDP 512바이트와 TC 와 TCP, EDNS, 리눅스와 윈도우의 스텁 리졸버, 자바 InetAddress 의 캐시
- 새 장면: 재귀 리졸버가 루트, com, 권한 서버에게 차례로 물으며 위임을 캐시하고 답을 돌려주는 메시지 흐름(처음 묻기, 캐시와 CNAME, 없는 이름)
- 퀴즈 6문항
- 코드 블록 색 입히기에 PowerShell 을 더함(서브넷과 라우팅, DNS 레슨의 PowerShell 블록이 색 없이 나오던 것)

## v0.23.1 (2026-12-15)

- IP 헤더와 TTL 장면에 좁은 배치(400): 휴대폰에서 R3, B 와 바이트 열이 가로 스크롤 밖으로 잘리던 것을 고침. 노드 주소는 두 줄로 엇갈리고 바이트 표는 격자 아래로

## v0.23.0 (2026-12-15)

- 새 레슨: 네트워크 > 인터넷 계층 > 서브넷과 라우팅 표. 32비트 주소와 접두사 길이, 넷마스크, 네트워크와 브로드캐스트 주소 계산, /24 쪼개기, /31 과 /32, 사설과 문서용 주소, 같은 서브넷 판단, 라우팅 표와 가장 긴 접두사 일치, 기본 경로, 메트릭, 자바의 부호 있는 int 함정 셋, IPv6 한 줄, 직접 해 보기(`ip route get`, `route print`, `Get-NetRoute`)
- 새 장면: 목적지 하나를 표 다섯 줄과 비트 단위로 비교해 가장 긴 접두사를 고르고 다음 홉과 ARP 대상을 정한다(같은 서브넷, 더 긴 접두사, 기본 경로)
- 퀴즈 6문항

## v0.22.0 (2026-12-15)

- 새 레슨: 데이터베이스 > 트랜잭션(새 묶음) > 격리 수준과 이상 현상. ACID 의 I, 일곱 가지 이상 현상(두 트랜잭션 표), SQL 표준의 네 수준과 1995년 비판, PostgreSQL 의 스냅숏 격리와 SSI, MySQL InnoDB, 고치는 방법, JDBC 와 40001 다시 하기. 모든 결과를 PostgreSQL 17 과 MySQL 8.4 에서 두 세션으로 돌려 확인
- 새 장면: 두 트랜잭션의 시간 축(다시 읽기, 갱신 손실, 당직 두 명)과 행 버전 표. 시나리오마다 두 격리 수준을 바꿔 본다
- 퀴즈 6문항

## v0.21.2 (2026-12-15)

- 프로세스 상태도의 좁은 배치: 휴대폰에서 가로 스크롤 없이 세로로 쌓은 상태도(승인, 종료는 세로, 디스패치, 인터럽트는 가로 화살표)

## v0.21.1 (2026-12-15)

- 휴대폰과 태블릿(손가락으로 누르는 화면)에서 누르기 칸을 44px 로: 메뉴, 목차 트리 줄과 [+]/[-], 검색칸, 재생기 단추와 속도 선택, 시나리오 단추, 퀴즈 보기, 갈피와 홈 표의 링크. 재생기 진행 막대는 아래 줄에 전체 폭으로
- 휴대폰 목차 서랍이 200px 로 좁아 레슨 이름이 잘리던 문제: 화면의 85%(최대 384px)로

## v0.21.0 (2026-12-15)

- 새 레슨: 자료구조와 알고리즘 > 자료구조(새 묶음) > 힙과 우선순위 큐. 우선순위 큐와 힙, 배열에 담은 완전 이진 트리와 인덱스 계산, 넣기와 꺼내기, int 최소 힙 자바 코드, OpenJDK PriorityQueue 의 구멍 옮기기, 아래에서 위로 O(n) 만들기, 힙 정렬, 가장 큰 k 개, 자바 PriorityQueue 메모
- 새 장면: 최소 힙(넣기, 꺼내기, 한꺼번에 만들기). 트리와 배열이 같은 원소를 함께 보이고 바꾸기에서 함께 움직인다. 레슨 코드와 같은 자바 코드 패널
- 퀴즈 6문항

## v0.20.0 (2026-12-15)

- 새 레슨: 네트워크 > 전송 계층 > TCP 3-way 핸드셰이크와 연결 종료. TCB 와 송수신 변수(SND.UNA, SND.NXT, RCV.NXT), 세 조각인 이유와 옛 SYN 거르기, ISN, 데이터와 ack, 상태 열한 가지, FIN 과 반쪽 닫기, TIME-WAIT 와 2MSL(리눅스 60초), CLOSE-WAIT, RST 와 SYN 재전송, SYN 에 실리는 옵션, ss 와 nc 로 직접 보기, 자바 Socket 과 ServerSocket
- 새 장면: TCP 연결(연결 맺기, 데이터와 ACK, 연결 끊기). 두 레인 사이의 비스듬한 조각 화살표, 상태가 바뀐 자리 표시, 조각 기록 표와 번호 표, 2MSL 점선. 처음부터 넓은 배치와 좁은 배치
- 이 레슨으로 준비 중 레슨이 없어졌다. TCP 와 UDP 레슨의 "준비 중" 문장을 링크로 바꿈
- 퀴즈 6문항

## v0.19.0 (2026-12-15)

- 새 레슨: 운영체제 > 윈도우 > 시스템(새 묶음) > 윈도우 레지스트리 구조. 키와 값과 기본값, 값의 종류(REG_SZ, REG_EXPAND_SZ, REG_MULTI_SZ, REG_DWORD), 다섯 뿌리 키 가운데 진짜와 보기, HKEY_USERS 와 SID, 하이브 파일(NTUSER.DAT, UsrClass.dat), HKCR 합친 보기, 32비트 프로그램의 WOW6432Node 리디렉션, reg 와 PowerShell 로 읽고 쓰기, 자바 Preferences
- 새 장면: 윈도우 레지스트리(HKCU 값 읽기, HKCR 합친 보기, 32비트 리디렉션). regedit 같은 키 나무, 별칭과 하이브 메모, 값 표. 처음부터 넓은 배치와 좁은 배치
- 퀴즈 6문항

## v0.18.0 (2026-12-15)

- 새 레슨: 운영체제 > 리눅스 > 프로세스와 시그널(새 묶음) > 리눅스 프로세스와 시그널. fork, exec, wait, 종료 상태와 128+N, 좀비와 고아(subreaper), ps 상태 글자, 시그널의 처리 방식과 잡을 수 없는 SIGKILL, SIGSTOP, kill 과 프로세스 그룹, 터미널 키와 작업 제어, 점잖게 끝내기(docker stop, systemd, 쿠버네티스), 자바의 종료 훅
- 새 장면: 리눅스 프로세스와 시그널(만들기와 거두기, SIGTERM 과 SIGKILL, 고아). 프로세스 나무와 ps 표, 부모와 자식을 잇는 선 위의 시그널 화살표, 입양된 고아가 PID 1 아래로 옮겨 가는 움직임
- 화면 기능: 넓은 장면의 좁은 배치(ADR-0008). 휴대폰에서 이더넷과 ARP, 시그널 장면이 가로 스크롤 없이 400 단위 세로 배치로 보인다
- 퀴즈 6문항

## v0.17.0 (2026-12-15)

- 새 레슨: 네트워크 > 데이터 링크 계층(새 묶음) > 이더넷 프레임과 MAC, ARP. 14바이트 헤더와 FCS, 최소와 최대 크기와 패딩, EtherType, MAC 의 그룹 비트와 로컬 비트, ARP 메시지와 캐시, 리눅스 이웃 상태, 스위치의 배우기, 보내기, 넘쳐 보내기, 잊기, 게이트웨이 판단, ARP 스푸핑
- 새 장면: 이더넷과 ARP(ARP 요청과 응답, 스위치 배우기, 다른 네트워크로). 선 위의 프레임 칩, 스위치 판단 줄, ARP 캐시와 MAC 표, 프레임 칸
- 다듬기: 재생기 제목이 좁은 화면에서 잘리지 않고 줄을 바꾼다
- 퀴즈 6문항

## v0.16.0 (2026-12-15)

- 새 레슨: 데이터베이스 > SQL > 인덱스와 B-트리. 페이지 단위 읽기와 전체 스캔, 인덱스가 담는 것, B+트리의 찾기, 범위 읽기, 넣기와 쪼개기, 여러 열 인덱스의 왼쪽 열 규칙, 플래너가 인덱스를 쓰지 않는 경우, SQLite 와 PostgreSQL 실행 계획 읽기, JDBC
- 새 장면: B+트리 인덱스(찾기, 범위 읽기, 넣기와 쪼개기). 코드 패널, 리프 연결, 넘친 노드와 새 노드, 안쪽 노드를 쪼갤 때 떠서 올라가는 키
- 퀴즈 6문항

## v0.15.1 (2026-12-15)

- 다듬기: 목차 검색이 주제와 묶음 페이지(레슨 목록)도 찾는다. "리눅스" 를 찾으면 리눅스 묶음 페이지가 맨 위에 나오고 그 아래 레슨들

## v0.15.0 (2026-12-15)

- 새 레슨: 자료구조 > 그래프 > 다익스트라 최단 경로. 완화와 distTo, 자바 PriorityQueue 와 낡은 항목, 가장 가까운 정점부터 확정하는 이유, 시간과 공간, 경로 되짚기, 음수 간선과 벨만-포드, OSPF, 퀴즈 6문항
- 장면: 기본(게으른 우선순위 큐), BFS 와 비교(간선 3개 무게 12, 간선 4개 무게 11), 음수 간선(꺼낸 순간 확정이 틀리는 경우)

## v0.14.1 (2026-12-15)

- 고침(피드백 두 번): 쪽 목차가 보일 때 여백이 맞지 않던 것. 넓은 본문 칸(1240px 이상)은 왼쪽 목차 | 본문 | 쪽 목차 세 영역이고, 쪽 목차는 오른쪽 끝에 붙으며 본문은 두 목차 사이 가운데에 놓인다(창 약 1540px 부터 보임)
- 다듬기(피드백): 쪽 목차 항목을 한 줄로 줄이고("..."), 마우스를 올리거나 키보드 초점이 가면 전체 제목을 한 줄 말풍선으로. 왼쪽 목차와 같은 점선 트리로 절 단계를 보인다

## v0.14.0 (2026-12-15)

- 새 레슨: 데이터베이스 > SQL > SQL GROUP BY 와 집계. 조인 레슨과 같은 예시 테이블(salary 열 추가)로 해시로 묶기, WHERE 와 HAVING 이 거르는 시점, 정렬해서 묶기 재생기, 집계와 NULL, SELECT 에 쓸 수 있는 열(SQLite 의 bare column), 절의 처리 순서와 별칭, LEFT JOIN 과 count, 엔진의 정렬과 해시 집계, JDBC, 퀴즈 6문항

## v0.13.0 (2026-12-15)

- 새 화면 기능: 넓은 화면(본문 열 오른쪽 여백이 140px 이상, 기본 목차 폭으로 창 약 1900px 부터)의 레슨 오른쪽 쪽 목차. 절 제목 목록, 지금 읽는 절 표시, 누르면 그 절로. 보통 화면과 휴대폰은 그대로
- 고침: 영어 BFS 레슨의 DFS 링크가 한국어 페이지로 가던 것. 모든 레슨 안 링크의 언어 접두사와 주소를 검사하는 테스트를 더했다
- 다듬기: 서술자 레슨 제목을 "리눅스 파일 서술자와 파이프" 로 줄여 목차에서 잘리지 않게, 서술자 장면에서 exec 전 자식 표 이름을 "sh 자식" 으로

## v0.12.0 (2026-12-15)

- 새 레슨: 운영체제 > 리눅스 > 입출력 > 리눅스 파일 서술자, 리다이렉션, 파이프. 셸이 자식의 서술자 표를 fork, open, dup2, close, pipe, execvp 로 고치는 순서를 코드 패널과 함께 보는 재생기(> out.txt 2>&1, 2>&1 > out.txt, ls | wc -l), 열린 파일 설명, /proc/self/fd, close-on-exec, 자바 ProcessBuilder, 흔한 함정, 퀴즈 6문항
- 다듬기: DFS 장면에서 아직 빈 방문 순서와 끝난 순서에 "-" 를 보인다

## v0.11.0 (2026-12-15)

- 새 레슨: 자료구조와 알고리즘 > 그래프 > 깊이 우선 탐색(DFS). BFS 와 같은 예시 그래프에서 호출 스택이 쌓이고 걷히는 재귀, 이웃을 한꺼번에 쌓는 스택 반복문(순서가 달라지고 edgeTo 를 덮어씀), pathTo 와 BFS 길 비교 재생기, 전위와 후위 순서, 연결 요소, StackOverflowError, 퀴즈 6문항
- 다듬기: BFS 레슨에서 DFS 레슨으로 잇는 링크, 영어 철자를 neighbor 로 맞춤

## v0.10.0 (2026-12-15)

- 새 레슨: 데이터베이스 > SQL > SQL 조인: 행이 짝지어지는 방법. 자바 코드 패널과 함께 직원 표와 부서 표의 짝을 잇는 재생기(중첩 루프 INNER, LEFT, 해시 조인), NULL 의 세 값, ON 과 WHERE 의 함정, count 함정, EXPLAIN, JDBC, 퀴즈 6문항. 데이터베이스 주제의 첫 레슨

## v0.9.0 (2026-12-15)

- 새 레슨: 운영체제 > 윈도우 > 셸과 실행 > 윈도우 환경 변수와 PATH. 환경 블록과 상속, 사용자와 시스템 변수, 새 창에서만 보이는 이유, 같은 실험 폴더에서 명령 프롬프트, PowerShell, CreateProcess 가 서로 다른 tool 을 고르는 재생기(4 시나리오), 퀴즈 6문항

## v0.8.0 (2026-12-15)

- 새 레슨: 자료구조와 알고리즘 > 그래프 > 너비 우선 탐색(BFS). 자바 코드 패널과 함께 그래프, 큐, marked/distTo/edgeTo 배열이 단계마다 바뀌는 재생기(기본, 꺼낼 때 표시하는 실수, 격자 미로 최단 경로), 퀴즈 6문항. 자료구조 주제의 첫 레슨
- 고침: 코드 패널의 영역 이름이 영어 페이지에서도 "코드"였던 것, umask 장면의 줄 이름 열을 좁혀 휴대폰에서 더 많이 보이게
- 다듬기: 코드 패널 옆 장면이 0.8배로 줄던 것(BFS 표 글자), BFS 미로의 벽은 빗금, 경로 선은 거리 숫자 아래

## v0.7.0 (2026-12-15)

- 새 레슨: 운영체제 > 리눅스 > 파일 시스템 > 리눅스 파일 권한과 umask. 경로 칸마다 한 부류만 보는 권한 검사 재생기(그룹으로 통과, 소유자 묶음만, 길목에서 막힘), 숫자 모드와 umask 비트 계산 재생기(빼기와 비교), 퀴즈 6문항

## v0.6.0 (2026-12-15)

- 새 레슨: 네트워크 > 인터넷 계층 > IP 헤더와 TTL. 라우터마다 TTL 과 체크섬이 바뀌는 헤더 격자 재생기(실제 바이트, TTL 0 과 ICMP Time Exceeded), 퀴즈 6문항
- 고침: v0.5.1 에서 괄호가 든 재생기 제목의 낱말 사이가 크게 벌어지던 문제

## v0.5.1 (2026-12-15)

- 영문, 숫자, 코드 뒤에 띄어 쓴 조사(을, 를, 이, 가 ...)가 혼자 다음 줄로 넘어가지 않게. 제목, 목차, 갈피, 재생기 제목과 단추까지

## v0.5.0 (2026-12-15)

- 새 레슨: 네트워크 > 전송 계층 > TCP 와 UDP: 세그먼트와 데이터그램. 같은 손실과 순서 바뀜을 겪는 TCP, UDP 재생기, 퀴즈 6문항
- 휴대폰에서 재생기 입력 줄의 긴 코드가 잘리지 않게

## v0.4.0 (2026-12-15)

- 새 레슨: 운영체제 > 윈도우 > 파일 시스템 > 윈도우 드라이브와 경로. 정규화 다섯 단계 재생기(시나리오 6개), 퀴즈 6문항
- 역슬래시가 ₩ 모양으로 보이지 않게

## v0.3.1 (2026-12-15)

- 단어와 짧은 경로가 줄 사이에서 갈라지지 않게(SMTP, NetBIOS, TCP/IP, 6계층(표현)). 모든 페이지를 네 가지 창 폭으로 검사
- 상태 전이 표의 화살표가 세로 한 줄에 선다. 표 칸과 명령 출력 블록에 여백

## v0.3.0 (2026-12-15)

- 주제 페이지와 묶음 페이지: `/learn/os/`, `/learn/os/linux/` 처럼 그 아래 레슨을 표로. 갈피, 목차, 홈 표의 주제와 단원 이름이 링크
- 갈피를 본문 칸 왼쪽 위로, 본문 열을 창 폭에 따라 최대 1200px 까지, 글자를 한 단계 크게

## v0.2.1 (2026-12-15)

- 홈 표: 주제 | 단원 | 레슨 | 상태. 같은 주제와 같은 단원은 칸을 합치고, 상태 칩은 칸 가운데, 칸 위아래 여백. 좁은 화면은 단원을 레슨 위 갈피로

## v0.2.0 (2026-12-15)

- 새 레슨: 운영체제 > 리눅스 > 파일 시스템 "리눅스 디렉터리 구조와 마운트". 마운트 장면(꽂기, 붙이기, 가려짐, 떼기)과 경로 해석 장면 4개(경로 조각 사슬, 지나온 가지, 마운트 표 연결선), 퀴즈 6문항
- 버전 정책: 버전은 에이전트가 판단해 올린다(수정 PATCH, 새 레슨과 화면 기능 MINOR)

## v0.1.8 (2026-12-15)

- OSI 재생기: 6계층부터 데이터를 UTF-8 바이트로 보이고 6계층에 글자 -> 바이트 표. 계층 더미를 TCP/IP 4계층 묶음 틀로 감싸고 칸마다 대표 예. 헤더 값 말풍선(포트, IP 주소, 문서용 MAC, EtherType)
- OSI 레슨: "상자 안에 든 것은 글자가 아니라 바이트" 절, 퀴즈 6번

## v0.1.7 (2026-12-15)

- OSI 재생기: PDU 를 상자 안의 상자로 그려 캡슐화가 보이게. 구성 한 줄, 같은 계층 표시, 매체 신호 흐름, 범례
- 강조 테두리가 이웃 조각에 가려지던 문제, 영어 화면 글자 넘침 수정

## v0.1.6 (2026-12-15)

- 재생기: 초점이 재생기 안에 있을 때 스페이스바로 재생/일시정지, 밖에서는 페이지 스크롤. 무대를 누르면 재생기에 초점
- OSI 재생기: 데이터를 Hello World 로, 매체 단계 글자 겹침 수정, 새 헤더가 제자리에서 나타나게
- OSI 레슨: 표에 나온 이름(HTTP, MIME, XDR, TCP, UDP, 세그먼트, 패킷 등) 풀이 절 추가

## v0.1.5 (2026-12-15)

- 재생기 그림(상태도, OSI)을 무대 폭에 맞춰 크게. 글씨가 작게 줄어 깨지던 문제 수정. 좁은 화면은 가로 스크롤

## v0.1.4 (2026-12-15)

- 네트워크 레슨 "OSI 7계층과 캡슐화" 공개: 캡슐화와 역캡슐화 재생기(웹 요청, OSI 모델 그대로), 확인 퀴즈 5문항, 영어판

## v0.1.3 (2026-12-15)

- 목차를 주제 > 묶음 > 레슨 여러 단계로, 묶음마다 접고 펼치기
- 목차 폭을 끌어서 조절 (본문 열 폭은 그대로)
- 레슨 출처의 바깥 링크를 글자 링크 + 사이트 이름으로, 새 탭에서 열기
- 레슨 문서가 세로로 늘어나던 결함 수정

## v0.1.2 (2026-12-15)

- 레슨 끝 확인 퀴즈 부품 (4지선다, 즉시 채점, 해설, 다시 풀기)
- 운영체제 레슨 "프로세스 상태 전이" 공개: CPU 1개 스케줄링 애니메이션, 시나리오 3개, 한국어와 영어

## v0.1.1 (2026-12-15)

- 목차 위 검색칸: 레슨 제목, 개념어, 절 제목으로 찾기
- 영어 화면(`/en`)과 메뉴바 언어 전환, 한국어는 그대로 기본
- 목차 트리 왼쪽 여백, 본문 가운데 정렬, 메뉴바 사이트 이름 제거, 레슨 끝 이전/다음

## v0.1.0 (2026-12-15)

- 프로젝트 킥오프: 브리프, 스택 ADR, MVP 계획
- 정적 학습 사이트 뼈대: 홈, 레슨 경로, 목차 트리, 상태 줄, 404
- 공통 단계 재생기와 예제 애니메이션(배열의 합)
- Docker(nginx) 로 localhost:8084 에서 열기, 데스크톱과 모바일 e2e
