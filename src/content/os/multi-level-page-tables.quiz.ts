import type { QuizQuestion } from "@/lib/quiz";

export const MULTI_LEVEL_PAGE_TABLES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "x86-64 4단계 페이징에서 TLB 부재가 났고 페이지 걷기 캐시에도 쓸 항목이 없다. 4 KiB 페이지 하나를 번역해 데이터를 읽을 때 CPU 가 읽는 표 칸의 수는?",
      en: "Under x86-64 four-level paging, a TLB miss occurs with no useful page walk cache entry. How many table entries does the CPU read to translate one 4 KiB page?",
    },
    choices: [
      { ko: "1개 (PTE 만 읽는다)", en: "1 (only the PTE)" },
      { ko: "2개 (PGD 와 PTE 만 읽는다)", en: "2 (only PGD and PTE)" },
      { ko: "3개 (PUD 와 PMD 를 합쳐 읽는다)", en: "3 (PUD and PMD combined)" },
      {
        ko: "4개 (PGD, PUD, PMD, PTE 칸을 하나씩 읽는다)",
        en: "4 (one entry each from PGD, PUD, PMD, and PTE)",
      },
    ],
    answer: 3,
    explanation: {
      ko: "CR3 가 가리키는 PGD 부터 9비트 번호로 PUD, PMD, PTE 까지 표 칸을 네 번 읽고 나서야 실제 데이터를 읽는다. TLB 없이 메모리 접근 한 번에 총 다섯 번 메모리에 닿는 셈이다.",
      en: "Starting from CR3, the CPU walks four 9-bit indexes through PGD, PUD, PMD, and PTE before finally accessing the data, totaling five memory accesses without a TLB.",
    },
  },
  {
    prompt: {
      ko: "x86-64 4단계 페이지 표에서 단계마다 9비트(512칸)씩 쓰는 까닭은?",
      en: "Why does each level of an x86-64 four-level page table use a 9-bit index (512 entries)?",
    },
    choices: [
      {
        ko: "64비트(8바이트) 칸 512개가 정확히 4,096바이트(4 KiB 페이지 하나)에 딱 맞기 때문이다",
        en: "512 entries of 8 bytes (64 bits) fit in exactly 4,096 bytes, one 4 KiB page",
      },
      {
        ko: "CPU 레지스터가 한 번에 9개씩만 숫자를 더할 수 있기 때문이다",
        en: "CPU registers can only add 9 numbers at once",
      },
      {
        ko: "4단계 표는 최대 512개의 프로세스만 지원하기 때문이다",
        en: "Four-level tables only support up to 512 processes",
      },
      {
        ko: "리눅스 커널이 512 MiB 이상 메모리를 쓸 수 없기 때문이다",
        en: "The Linux kernel cannot address more than 512 MiB of RAM",
      },
    ],
    answer: 0,
    explanation: {
      ko: "512 x 8바이트 = 4,096바이트로 하위 페이지 표 하나가 정확히 물리 프레임 하나에 담긴다. 덕분에 커널이 페이지 표용 메모리를 일반 4 KiB 프레임 할당기로 그대로 관리할 수 있다.",
      en: "512 times 8 bytes equals 4,096 bytes, so every page table occupies exactly one 4 KiB physical frame and can be managed by the normal frame allocator.",
    },
  },
  {
    prompt: {
      ko: "48비트 주소 공간을 다단계 계층 표로 나누면 프로세스당 512 GiB 평면 표보다 메모리를 크게 아끼는 핵심 이유는?",
      en: "What is the key reason a multi-level page table saves huge amounts of memory compared to a 512 GiB flat table?",
    },
    choices: [
      {
        ko: "표 칸 크기를 8바이트에서 1바이트로 줄이기 때문이다",
        en: "It shrinks each table entry from 8 bytes to 1 byte",
      },
      {
        ko: "쓰지 않는 거대한 빈 구간의 상위 표 칸을 P=0 으로 비워 두고 그 아래 하위 표들을 아예 할당하지 않기 때문이다",
        en: "Upper-level entries for unused address holes stay P=0, so no lower-level tables are allocated beneath them",
      },
      {
        ko: "하위 표를 모두 디스크에 압축해 두고 필요할 때만 읽기 때문이다",
        en: "It compresses all lower tables onto disk",
      },
      {
        ko: "가상 주소를 32비트로 잘라 버리기 때문이다",
        en: "It truncates virtual addresses to 32 bits",
      },
    ],
    answer: 1,
    explanation: {
      ko: "대부분의 프로세스는 주소 공간의 아주 작은 일부(코드, 힙, 스택 등)만 사용한다. 계층 표는 빈 PGD 칸 하나를 P=0 으로 두면 512 GiB 구간 전체의 하위 표를 만들지 않아 수십 KiB 만으로 충분하다.",
      en: "Most virtual address space is unused. Leaving one PGD entry with P=0 avoids allocating any sub-tables for that entire 512 GiB span, cutting table overhead to tens of KiB.",
    },
  },
  {
    prompt: {
      ko: "x86-64 표 칸(PTE)의 A(Accessed) 비트와 D(Dirty) 비트에 대한 설명으로 옳은 것은?",
      en: "Which statement accurately describes the A (Accessed) and D (Dirty) bits in an x86-64 PTE?",
    },
    choices: [
      {
        ko: "A 와 D 는 페이지 접근과 쓰기가 일어날 때 CPU 하드웨어가 켜고, 운영체제가 페이지 교체나 디스크 되쓰기에 활용한다",
        en: "CPU hardware sets A on access and D on writes, and the OS reads them for page replacement and dirty write-back",
      },
      {
        ko: "A 와 D 는 컴파일러가 실행 파일 안에 미리 적어 두는 고정 값이다",
        en: "A and D are static flags written by the compiler into the executable",
      },
      {
        ko: "D 비트가 0 이면 그 페이지는 실행이 금지된다",
        en: "When D is 0, executing code from the page is forbidden",
      },
      {
        ko: "A 비트가 1 이면 쓰기 권한이 꺼져 있다는 뜻이다",
        en: "A=1 means write permission is disabled",
      },
    ],
    answer: 0,
    explanation: {
      ko: "하드웨어가 접근 시 A(비트 5), 쓰기 시 D(비트 6)를 자동으로 켠다. 운영체제는 D=1 인 파일 페이지만 디스크에 되쓰고, A 비트로 최근 쓰인 페이지를 가려낸다. 실행 금지는 NX(비트 63)의 역할이다.",
      en: "Hardware automatically sets A (bit 5) on access and D (bit 6) on writes. The OS writes back only dirty (D=1) file pages and inspects A for replacement; execution blocking is controlled by NX (bit 63).",
    },
  },
];
