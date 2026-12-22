import type { QuizQuestion } from "@/lib/quiz";

export const VIRTUAL_ADDRESS_AND_PAGE_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "두 프로세스 A 와 B 가 똑같은 가상 주소 0x2A7C 에 각각 10 과 99 를 썼는데 서로의 값이 망가지지 않았다. 그 까닭은?",
      en: "Processes A and B both write to virtual address 0x2A7C (values 10 and 99) without corrupting each other. Why?",
    },
    choices: [
      {
        ko: "프로세스마다 페이지 표가 따로 있어 같은 가상 주소 0x2A7C 가 서로 다른 물리 프레임으로 번역되기 때문이다",
        en: "Each process has its own page table, so virtual address 0x2A7C translates to two different physical frames",
      },
      {
        ko: "CPU 가 한 프로세스의 쓰기가 끝날 때까지 다른 프로세스의 주소를 자동으로 +4096 이동시키기 때문이다",
        en: "The CPU automatically shifts the second process's address by +4096",
      },
      {
        ko: "두 프로세스가 같은 물리 프레임을 쓰되 시분할로 값을 디스크에 번갈아 저장하기 때문이다",
        en: "Both share one physical frame and swap their values to disk on every access",
      },
      {
        ko: "가상 주소는 읽기 전용이라 쓰기 시에는 항상 새 파일을 만들기 때문이다",
        en: "Virtual addresses are read-only and writes always create new files",
      },
    ],
    answer: 0,
    explanation: {
      ko: "프로세스마다 자기만의 페이지 표(CR3)를 가지므로, A 의 표는 0x2A 를 프레임 0x3F 로, B 의 표는 0x2A 를 프레임 0x61 로 번역한다. 표에 없는 남의 프레임은 주소로 가리킬 수조차 없어 격리가 성립한다.",
      en: "Each process has its own page table loaded in CR3, so A maps page 0x2A to frame 0x3F while B maps 0x2A to frame 0x61. Neither can even name a frame absent from its table.",
    },
  },
  {
    prompt: {
      ko: "여러 프로세스가 같은 공유 라이브러리(libc) 코드를 실행할 때 물리 메모리를 아끼는 방법은?",
      en: "How does paging save physical RAM when many processes run the same shared library (libc) code?",
    },
    choices: [
      {
        ko: "프로세스마다 라이브러리 코드를 물리 메모리에 하나씩 복사해 둔다",
        en: "It copies the library code into a separate physical frame for each process",
      },
      {
        ko: "여러 프로세스의 페이지 표 칸이 읽기 전용 물리 프레임 하나를 함께 가리키게 매핑한다",
        en: "Multiple processes' page tables point to the same read-only physical frame",
      },
      {
        ko: "라이브러리 코드는 물리 메모리에 올리지 않고 매 명령마다 디스크에서 읽는다",
        en: "It never loads library code into RAM and reads every instruction from disk",
      },
      {
        ko: "모든 프로세스가 하나의 페이지 표 전체를 공유한다",
        en: "All processes share a single entire page table",
      },
    ],
    answer: 1,
    explanation: {
      ko: "각 프로세스의 페이지 표는 서로 다른 가상 페이지 번호를 쓰더라도 같은 읽기 전용 물리 프레임을 가리킬 수 있다. 덕분에 공유 라이브러리 코드는 RAM 에 한 벌만 올려 두고 모든 프로세스가 나눠 쓴다.",
      en: "Different processes can map different virtual pages to the exact same read-only physical frame, keeping only one copy of shared library code in RAM.",
    },
  },
  {
    prompt: {
      ko: "실험에서 mmap 으로 1 GiB 를 PROT_NONE 으로 예약하고 앞 64 MiB 를 mprotect 로 rw-p 로 열었지만 아직 쓰지 않았다. 이때 VmSize 와 RssAnon 의 변화로 옳은 것은?",
      en: "In the lab, a process reserved 1 GiB with PROT_NONE and opened the first 64 MiB as rw-p with mprotect without touching it yet. How did VmSize and RssAnon change?",
    },
    choices: [
      {
        ko: "VmSize 와 RssAnon 모두 즉시 1 GiB 늘어난다",
        en: "Both VmSize and RssAnon grew immediately by 1 GiB",
      },
      {
        ko: "VmSize 는 64 MiB 만 늘고 RssAnon 은 1 GiB 는다",
        en: "VmSize grew by 64 MiB while RssAnon grew by 1 GiB",
      },
      {
        ko: "VmSize 는 약 1 GiB 늘지만, 실제로 건드리기 전까지 RssAnon 은 늘지 않는다",
        en: "VmSize grew by 1 GiB, while RssAnon stayed unchanged until pages were touched",
      },
      {
        ko: "mprotect 를 부른 순간 64 MiB 의 물리 프레임이 즉시 모두 붙는다",
        en: "Calling mprotect immediately attached all 64 MiB of physical frames",
      },
    ],
    answer: 2,
    explanation: {
      ko: "실험에서 1 GiB 예약과 64 MiB rw-p 열기 뒤 VmSize 는 2,692 kB 에서 1,051,268 kB 로 늘었지만 RssAnon(104 kB)과 minflt(418)는 그대로였다. 물리 프레임은 앞 64 MiB 에 실제로 썼을 때 비로소 65,536 kB 늘었다.",
      en: "After the 1 GiB reservation and 64 MiB mprotect, VmSize jumped from 2,692 kB to 1,051,268 kB while RssAnon (104 kB) and minflt (418) did not budge. Physical frames attached only when the 64 MiB were actually touched.",
    },
  },
  {
    prompt: {
      ko: "운영 서버에서 메모리 사용량을 볼 때 ps 의 VSZ(VmSize)만 보고 판단하면 흔히 겪는 착각은?",
      en: "What common mistake happens when judging a process's memory usage solely by VSZ (VmSize)?",
    },
    choices: [
      {
        ko: "VSZ 는 예약만 해 두고 아직 물리 프레임이 붙지 않은 가상 주소까지 모두 합산하므로 실제 RAM 사용량보다 훨씬 크게 보일 수 있다",
        en: "VSZ includes reserved virtual ranges with no physical frames attached, making RAM usage look far larger than reality",
      },
      {
        ko: "VSZ 는 스왑 공간 크기만 보여 주므로 RAM 사용량이 빠진다",
        en: "VSZ only shows swap usage and omits RAM",
      },
      {
        ko: "VSZ 는 공유 라이브러리를 빼고 세므로 항상 RSS 보다 작다",
        en: "VSZ excludes shared libraries and is always smaller than RSS",
      },
      {
        ko: "VSZ 는 4 KiB 단위 페이지 개수이지 바이트나 키비바이트가 아니다",
        en: "VSZ is a raw page count rather than a byte or KiB size",
      },
    ],
    answer: 0,
    explanation: {
      ko: "VSZ(VmSize)는 PROT_NONE 예약 구간이나 아직 건드리지 않은 매핑까지 모두 더한 가상 주소 크기다. 실제 상주 물리 메모리를 보려면 VmRSS(및 RssAnon 등 세부 항목)를 함께 봐야 한다.",
      en: "VSZ (VmSize) sums every virtual mapping including PROT_NONE reservations and untouched pages. To inspect resident physical memory, look at VmRSS and its breakdown such as RssAnon.",
    },
  },
];
