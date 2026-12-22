import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_SIZE_AND_ADDRESS_SPLIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "4 KiB 페이지를 쓰는 x86-64 리눅스에서 가상 주소 0x7f3a12345678 의 가상 페이지 번호(VPN)와 페이지 안 위치(offset)는?",
      en: "On x86-64 Linux with 4 KiB pages, what are the VPN and offset of virtual address 0x7f3a12345678?",
    },
    choices: [
      { ko: "VPN 0x7f3a123456, 위치 0x78", en: "VPN 0x7f3a123456, offset 0x78" },
      { ko: "VPN 0x7f3a1234, 위치 0x5678", en: "VPN 0x7f3a1234, offset 0x5678" },
      { ko: "VPN 0x7f3a12345, 위치 0x678", en: "VPN 0x7f3a12345, offset 0x678" },
      { ko: "VPN 0x7f3a12, 위치 0x345678", en: "VPN 0x7f3a12, offset 0x345678" },
    ],
    answer: 2,
    explanation: {
      ko: "4 KiB 는 2의 12제곱(4,096)이므로 아래 12비트, 곧 16진수 세 자리 0x678 이 위치다. 나머지 위쪽 비트 0x7f3a12345 가 가상 페이지 번호가 된다.",
      en: "4 KiB is 2^12 (4,096), so the low 12 bits (three hex digits, 0x678) are the offset and the remaining upper bits 0x7f3a12345 are the VPN.",
    },
  },
  {
    prompt: {
      ko: "페이지 크기가 64 KiB 인 시스템이라면 페이지 안 위치(offset)는 가상 주소의 아래 몇 비트인가?",
      en: "On a system with 64 KiB pages, how many low bits of a virtual address form the page offset?",
    },
    choices: [
      { ko: "12비트", en: "12 bits" },
      { ko: "14비트", en: "14 bits" },
      { ko: "16비트", en: "16 bits" },
      { ko: "20비트", en: "20 bits" },
    ],
    answer: 2,
    explanation: {
      ko: "64 KiB 는 65,536 = 2의 16제곱 바이트이므로 페이지 안 위치를 나타내는 데 아래 16비트(16진수 네 자리)가 필요하다.",
      en: "64 KiB equals 65,536 = 2^16 bytes, so indexing every byte inside one page requires the low 16 bits (four hex digits).",
    },
  },
  {
    prompt: {
      ko: "가상 주소 0x7f3a12345fff 가 물리 주소 0x1a2b3fff 로 번역되었다. 바로 다음 바이트 0x7f3a12346000 의 물리 주소에 대해 옳은 설명은?",
      en: "Virtual address 0x7f3a12345fff translates to physical address 0x1a2b3fff. What is true about the very next byte, 0x7f3a12346000?",
    },
    choices: [
      {
        ko: "반드시 0x1a2b4000 에 놓인다",
        en: "It is guaranteed to live at 0x1a2b4000",
      },
      {
        ko: "위치는 0x000 이지만 VPN 이 바뀌었으므로 물리 프레임 번호는 0x1a2b4 와 전혀 다른 곳일 수 있다",
        en: "Its offset is 0x000, yet because the VPN changed its physical frame can be anywhere in RAM, not necessarily 0x1a2b4",
      },
      {
        ko: "같은 페이지에 속하므로 프레임 0x1a2b3 을 그대로 쓴다",
        en: "It stays on the same page and still uses frame 0x1a2b3",
      },
      {
        ko: "페이지 경계에 걸려 두 프레임에 반씩 나뉜다",
        en: "It straddles the boundary and splits across two frames",
      },
    ],
    answer: 1,
    explanation: {
      ko: "0x...5fff 에 1을 더하면 위치는 0x000 으로 돌아오고 VPN 이 0x7f3a12346 으로 바뀐다. 새 VPN 은 페이지 표의 다른 칸을 쓰므로 물리 메모리의 전혀 다른 프레임에 매핑될 수 있다.",
      en: "Adding 1 to 0x...5fff wraps the offset to 0x000 and increments the VPN to 0x7f3a12346, which maps independently through its own page-table entry to any physical frame.",
    },
  },
  {
    prompt: {
      ko: "리눅스 getpagesize(2) 설명서가 페이지 크기 4096 을 코드에 상수로 적지 말라고 권하는 까닭과 올바른 조회 방법은?",
      en: "Why does Linux getpagesize(2) advise against hardcoding 4096, and what should portable programs call instead?",
    },
    choices: [
      {
        ko: "아키텍처마다 페이지 크기가 다를 수 있으므로 sysconf(_SC_PAGESIZE) 로 실행 시 조회한다",
        en: "Page sizes differ across architectures, so query sysconf(_SC_PAGESIZE) at runtime",
      },
      {
        ko: "리눅스는 프로세스마다 매초 페이지 크기를 무작위로 바꾸기 때문이다",
        en: "Linux randomly changes page size every second per process",
      },
      {
        ko: "4096 은 2의 거듭제곱이 아니라서 정렬이 깨지기 때문이다",
        en: "4096 is not a power of two and breaks alignment",
      },
      {
        ko: "getpid() 의 반환값을 4096 으로 나누어 페이지 크기를 구해야 한다",
        en: "Programs should compute page size by dividing getpid() by 4096",
      },
    ],
    answer: 0,
    explanation: {
      ko: "x86-64 리눅스 기본은 4 KiB 지만 일부 ARM64 나 다른 아키텍처는 16 KiB 나 64 KiB 페이지를 쓴다. 프로그램에서는 sysconf(_SC_PAGESIZE), 셸에서는 getconf PAGESIZE 로 묻는다.",
      en: "While x86-64 Linux defaults to 4 KiB, other architectures can use 16 KiB or 64 KiB pages. Query sysconf(_SC_PAGESIZE) in code or getconf PAGESIZE in the shell.",
    },
  },
];
