// "한 부류만 본다: 커널의 권한 검사 순서" 확인 퀴즈 (OS-004)
import type { QuizQuestion } from "@/lib/quiz";

export const PERMISSION_CHECK_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "파일 own 의 소유자가 sh, 그룹이 dev, 모드가 0060(----rw----)입니다. 사용자 sh 가 dev 그룹에도 속해 있을 때 cat own 의 결과는?",
      en: "File own is owned by sh, group dev, mode 0060 (----rw----). If user sh also belongs to group dev, what happens when sh runs cat own?",
    },
    choices: [
      {
        ko: "그룹 dev 에 rw- 가 있으므로 정상적으로 읽힌다.",
        en: "It succeeds because group dev has rw-.",
      },
      {
        ko: "소유자 묶음 --- 만 보고 바로 거부(EACCES)되어 읽지 못한다.",
        en: "It fails with EACCES because the kernel checks only the owner class (---) and stops.",
      },
      {
        ko: "소유자와 그룹 권한을 합쳐(OR) 읽기만 허용된다.",
        en: "Owner and group bits are ORed, allowing read.",
      },
      { ko: "파일이 빈 파일처럼 0바이트로 읽힌다.", en: "It reads 0 bytes as if empty." },
    ],
    answer: 1,
    explanation: {
      ko: "커널은 소유자 -> 그룹 -> 그 밖 순서로 처음 일치한 한 부류만 판정합니다. sh 는 소유자와 일치하므로 --- 만 보고 그룹으로 내려가지 않습니다.",
      en: "The kernel checks owner -> group -> others and stops at the first matching class. Since sh matches owner, --- is final and it never falls through to group.",
    },
  },
  {
    prompt: {
      ko: "파일 /srv/team/report.txt 의 모드는 644(-rw-r--r--)인데, dev 그룹이 아닌 kim 이 읽으려 하자 Permission denied 가 났습니다. 가장 먼저 의심할 원인은?",
      en: "/srv/team/report.txt has mode 644 (-rw-r--r--), yet kim (not in group dev) gets Permission denied trying to read it. What should you suspect first?",
    },
    choices: [
      {
        ko: "report.txt 에 실행(x) 비트가 꺼져 있다.",
        en: "report.txt lacks the execute (x) bit.",
      },
      {
        ko: "상위 디렉터리 /srv/team 등에 kim 이 지나갈 검색(x) 권한이 없다.",
        en: "An ancestor directory such as /srv/team lacks search (x) permission for kim.",
      },
      { ko: "644 는 소유자만 읽을 수 있는 모드다.", en: "Mode 644 only lets the owner read." },
      { ko: "kim 의 홈 디렉터리가 700 이다.", en: "kim's home directory is 700." },
    ],
    answer: 1,
    explanation: {
      ko: "경로 해석 중 지나가는 모든 상위 디렉터리마다 x 권한이 필요합니다. /srv/team 이 750 이나 754 라면 kim 은 길목에서 EACCES 로 막혀 파일 권한은 보지도 못합니다.",
      en: "Every prefix directory along the path requires x permission. If /srv/team is 750 or 754, kim is blocked with EACCES before report.txt is even checked.",
    },
  },
  {
    prompt: {
      ko: "사용자 sh 를 usermod -aG dev sh 로 dev 그룹에 추가했는데, 이미 열어 둔 터미널에서는 여전히 dev 그룹 파일에 접근이 거부됩니다. 이유는?",
      en: "After adding sh to group dev with usermod -aG dev sh, an already-open terminal still gets Permission denied on dev-group files. Why?",
    },
    choices: [
      {
        ko: "보조 그룹은 파일 권한 검사에 쓰이지 않기 때문이다.",
        en: "Supplementary groups are never used in permission checks.",
      },
      {
        ko: "프로세스의 보조 그룹 목록은 로그인 시점에 복사되어 기존 셸에는 반영되지 않기 때문이다.",
        en: "Supplementary groups are loaded into process credentials at login, so existing shells keep the old list.",
      },
      {
        ko: "dev 그룹 파일마다 chmod 를 다시 실행해야 하기 때문이다.",
        en: "You must re-run chmod on every dev file.",
      },
      {
        ko: "커널을 재부팅해야 그룹 변경이 적용되기 때문이다.",
        en: "Group changes only take effect after a kernel reboot.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "커널은 실행 중인 프로세스의 자격 증명(fsuid, fsgid, 보조 그룹 목록)을 봅니다. 다시 로그인하거나 newgrp dev 로 새 세션을 열어야 새 그룹이 들어갑니다.",
      en: "The kernel checks the running process's credentials (fsuid, fsgid, supplementary groups). Re-logging in or running newgrp dev updates the session.",
    },
  },
  {
    prompt: {
      ko: "일반 프로세스가 파일을 열 때 리눅스 커널이 소유자 일치 여부를 비교하는 프로세스 식별자는?",
      en: "Which process credential does the Linux kernel compare against a file's owner UID during file access checks?",
    },
    choices: [
      { ko: "프로세스 번호(PID)", en: "Process ID (PID)" },
      {
        ko: "파일 시스템 사용자 ID(fsuid, 보통 euid 와 같음)",
        en: "Filesystem UID (fsuid, normally equal to euid)",
      },
      { ko: "터미널 장치 번호(TTY)", en: "Terminal device number (TTY)" },
      { ko: "부모 프로세스 ID(PPID)", en: "Parent process ID (PPID)" },
    ],
    answer: 1,
    explanation: {
      ko: "리눅스 커널은 파일 시스템 권한 검사에 fsuid 와 fsgid(평소에는 euid, egid 와 동일) 및 보조 그룹 목록을 사용합니다.",
      en: "The Linux kernel uses fsuid, fsgid (normally equal to euid and egid), and supplementary groups for filesystem permission checks.",
    },
  },
];
