// 주요 디렉터리: /, /etc, /usr, /var, /home, /run 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const FHS_KEY_DIRECTORIES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "재부팅해도 남아 있어야 하는 임시 파일을 FHS 3.0 기준으로 두어야 할 곳은?",
      en: "Per FHS 3.0, where should temporary files go if they must survive a reboot?",
    },
    choices: [
      { ko: "/tmp", en: "/tmp" },
      { ko: "/run", en: "/run" },
      { ko: "/var/tmp", en: "/var/tmp" },
      { ko: "/proc", en: "/proc" },
    ],
    answer: 2,
    explanation: {
      ko: "FHS 3.0 에 따르면 /var/tmp 의 파일은 부팅할 때 지우면 안 된다. /run 은 반드시 비워야 하고 /tmp 는 비우기를 권하며 보존을 가정하면 안 된다.",
      en: "Per FHS 3.0, files in /var/tmp must not be deleted at boot. /run must be cleared at boot, and /tmp is recommended to be cleared and must not be assumed persistent.",
    },
  },
  {
    prompt: {
      ko: "백그라운드 서비스가 계속 쌓는 로그 파일은 FHS 기준으로 어느 디렉터리에 두는 것이 맞나?",
      en: "According to the FHS, where should a background service write its growing log files?",
    },
    choices: [
      { ko: "/etc", en: "/etc" },
      { ko: "/var/log", en: "/var/log" },
      { ko: "/usr/bin", en: "/usr/bin" },
      { ko: "/run", en: "/run" },
    ],
    answer: 1,
    explanation: {
      ko: "/var 는 크기가 계속 바뀌는 가변 데이터를 두는 자리이고 로그는 /var/log 다. /etc 는 설정, /usr/bin 은 실행 파일, /run 은 재부팅 때 비우는 실행 상태다.",
      en: "/var holds variable data whose size changes, with logs under /var/log. /etc is for configuration, /usr/bin for binaries, and /run for boot-cleared runtime state.",
    },
  },
  {
    prompt: {
      ko: "서비스의 실행 중 PID 파일이나 유닉스 도메인 소켓처럼 재부팅하면 사라져도 되는 실행 상태는 어디에 두나?",
      en: "Where do runtime PID files and Unix domain sockets belong when they should be cleared on reboot?",
    },
    choices: [
      { ko: "/run", en: "/run" },
      { ko: "/var/lib", en: "/var/lib" },
      { ko: "/etc", en: "/etc" },
      { ko: "/boot", en: "/boot" },
    ],
    answer: 0,
    explanation: {
      ko: "/run 은 부팅 이후의 시스템 실행 상태(PID 파일, 소켓 등)를 두며 부팅 때 반드시 비워진다. /var/lib 은 재부팅 뒤에도 유지해야 하는 영구 상태 자리다.",
      en: "/run holds runtime system state since boot (PID files, sockets) and must be cleared at boot. /var/lib holds persistent state that must survive reboots.",
    },
  },
  {
    prompt: {
      ko: "우분투 24.04 같은 현대 리눅스 배포판에서 ls -ld /bin 을 실행하면 흔히 무엇을 보게 되나?",
      en: "What do you commonly see when running ls -ld /bin on a modern distribution like Ubuntu 24.04?",
    },
    choices: [
      {
        ko: "/bin 이 커널 가상 파일 시스템 proc 으로 마운트되어 있다",
        en: "/bin is mounted on the virtual proc filesystem",
      },
      {
        ko: "/bin 이 사용자 홈 디렉터리 /home/bin 을 가리킨다",
        en: "/bin points to /home/bin",
      },
      {
        ko: "/bin 이 삭제되어 접근하면 ENOENT 오류가 난다",
        en: "/bin no longer exists and returns ENOENT",
      },
      {
        ko: "/bin 이 usr/bin 으로 향하는 심볼릭 링크로 통합되어 있다",
        en: "/bin is a symbolic link merged into usr/bin",
      },
    ],
    answer: 3,
    explanation: {
      ko: "우분투 24.04 를 비롯한 현대 배포판은 usrmerge 를 적용해 /bin, /sbin, /lib 을 각각 usr/bin, usr/sbin, usr/lib 을 가리키는 심볼릭 링크로 통합한다.",
      en: "Modern distributions such as Ubuntu 24.04 use usrmerge, making /bin, /sbin, and /lib symbolic links pointing into usr/bin, usr/sbin, and usr/lib.",
    },
  },
];
