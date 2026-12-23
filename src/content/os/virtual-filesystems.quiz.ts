// 디스크가 아닌 곳: /proc, /sys, /dev, tmpfs 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const VIRTUAL_FILESYSTEMS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "터미널에서 cat /proc/self/status 를 실행하면 Name: 줄에는 무엇이 나오나?",
      en: "When you run cat /proc/self/status in a terminal, what appears on the Name: line?",
    },
    choices: [
      { ko: "bash", en: "bash" },
      { ko: "init", en: "init" },
      { ko: "cat", en: "cat" },
      { ko: "kernel", en: "kernel" },
    ],
    answer: 2,
    explanation: {
      ko: "/proc/self 는 그 경로를 읽는 프로세스 자신의 /proc/<PID> 를 가리킨다. 실제로 파일을 여는 프로세스가 cat 이므로 Name: cat 이 출력된다.",
      en: "/proc/self resolves to /proc/<PID> of whichever process opens it. Since cat opens the file, Name: cat is printed.",
    },
  },
  {
    prompt: {
      ko: "stat 으로 조회한 /proc/self/status 크기가 0바이트인데도 읽으면 여러 줄이 출력되는 까닭은?",
      en: "Why does stat report size 0 bytes for /proc/self/status even though reading it outputs many lines?",
    },
    choices: [
      {
        ko: "디스크에 저장된 파일이 아니라 read 시점에 커널이 메모리 상태를 글자로 생성하기 때문이다",
        en: "Nothing is stored on disk; the kernel formats live memory state into text when read is called",
      },
      {
        ko: "파일이 압축되어 있어 0바이트로 표시된다",
        en: "The file is compressed so its size appears as 0",
      },
      {
        ko: "stat 은 관리자 권한이 없으면 항상 0 을 돌려준다",
        en: "stat always returns 0 without root permission",
      },
      {
        ko: "실제 파일은 /tmp 에 있고 크기를 숨겨 놓았다",
        en: "The real file sits in /tmp with its size hidden",
      },
    ],
    answer: 0,
    explanation: {
      ko: "procfs 파일은 디스크 블록에 내용을 보관하지 않으며, 프로세스가 read 를 호출하는 순간 커널이 현재 자료 구조를 문자열로 만들어 돌려준다.",
      en: "procfs entries store no content in disk blocks; on read, the kernel generates text on demand from live kernel data structures.",
    },
  },
  {
    prompt: {
      ko: "문자 장치 파일 /dev/null 에 데이터를 쓰고 이어서 읽으면 어떤 일이 일어나나?",
      en: "What happens when you write bytes to /dev/null and then read from it?",
    },
    choices: [
      {
        ko: "쓰기는 실패(EACCES)하고 읽기는 마지막으로 쓴 줄을 돌려준다",
        en: "Writes fail with EACCES and reads return the last line written",
      },
      {
        ko: "쓰기는 모두 버려지며 성공하고, 읽기는 즉시 0바이트(EOF)로 끝난다",
        en: "Writes succeed while discarding all data, and reads immediately return 0-byte EOF",
      },
      {
        ko: "데이터가 RAM 에 임시 저장되었다가 재부팅 때 지워진다",
        en: "Data is kept in RAM until reboot",
      },
      {
        ko: "읽으면 0 바이트가 무한히 채워져 나온다",
        en: "Reads return an endless stream of zero bytes",
      },
    ],
    answer: 1,
    explanation: {
      ko: "/dev/null 은 쓰는 데이터를 모두 버리고 읽으면 즉시 끝(EOF, 0바이트)을 돌려준다. 0 바이트를 끝없이 돌려주는 장치는 /dev/zero 다.",
      en: "/dev/null discards all writes and immediately returns EOF (0 bytes) on read. Returning endless zero bytes is /dev/zero.",
    },
  },
  {
    prompt: {
      ko: "/proc, /sys 와 견주어 tmpfs 가 결정적으로 다른 점은?",
      en: "What is the key difference between tmpfs and virtual filesystems such as /proc or /sys?",
    },
    choices: [
      {
        ko: "tmpfs 는 반드시 외장 USB 디스크에 저장된다",
        en: "tmpfs is always stored on an external USB disk",
      },
      {
        ko: "tmpfs 는 재부팅해도 모든 파일을 영구 보존한다",
        en: "tmpfs preserves all files permanently across reboots",
      },
      {
        ko: "tmpfs 는 읽기 전용이라 파일을 만들 수 없다",
        en: "tmpfs is read-only and cannot create files",
      },
      {
        ko: "tmpfs 는 커널 상태 창이 아니라 사용자가 만든 실제 파일과 디렉터리를 RAM(+스왑)에 저장한다",
        en: "tmpfs is not a kernel status view; it stores real user files and directories in volatile RAM (and swap)",
      },
    ],
    answer: 3,
    explanation: {
      ko: "/proc 과 /sys 는 커널 정보 창이지만, tmpfs 는 일반 파일 시스템을 메모리(RAM 과 스왑) 위에 구현해 사용자가 파일을 읽고 쓸 수 있게 하며 재부팅 시 비워진다.",
      en: "While /proc and /sys expose kernel state, tmpfs implements a real filesystem in RAM (and swap) where programs store files that vanish on reboot.",
    },
  },
];
