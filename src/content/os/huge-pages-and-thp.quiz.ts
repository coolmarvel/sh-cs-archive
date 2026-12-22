import type { QuizQuestion } from "@/lib/quiz";

export const HUGE_PAGES_AND_THP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "x86-64 에서 2 MiB 큰 페이지 하나를 TLB 항목 하나로 매핑할 때, 4 KiB 기본 페이지 몇 개 분량의 범위를 덮나?",
      en: "When one TLB entry maps a 2 MiB huge page on x86-64, how many 4 KiB pages' worth of memory does it cover?",
    },
    choices: [
      { ko: "256개", en: "256" },
      { ko: "512개", en: "512" },
      { ko: "1,024개", en: "1,024" },
      { ko: "2,048개", en: "2,048" },
    ],
    answer: 1,
    explanation: {
      ko: "2 MiB / 4 KiB = 512 다. PMD 칸이 PS=1 로 2 MiB 프레임을 직접 가리켜 PTE 단계가 사라지므로, 같은 TLB 칸 수로 512배 넓은 메모리를 덮는다.",
      en: "2 MiB divided by 4 KiB is 512. Because the PMD entry maps the 2 MiB frame directly with PS=1 and skips the PTE level, each TLB entry spans 512x as much memory.",
    },
  },
  {
    prompt: {
      ko: "x86-64 4단계 페이징에서 2 MiB 큰 페이지의 TLB 부재가 났을 때 표 걷기가 끝나는 단계와 읽는 표 칸의 수는?",
      en: "Under x86-64 four-level paging, when a 2 MiB huge page misses the TLB, at which level does the walk stop and how many table entries are read?",
    },
    choices: [
      { ko: "PGD 에서 끝나 1칸 읽는다", en: "Stops at PGD after 1 entry" },
      { ko: "PUD 에서 끝나 2칸 읽는다", en: "Stops at PUD after 2 entries" },
      { ko: "PMD(PS=1) 에서 끝나 3칸 읽는다", en: "Stops at PMD (PS=1) after 3 entries" },
      { ko: "PTE 까지 내려가 4칸 읽는다", en: "Walks all the way to PTE (4 entries)" },
    ],
    answer: 2,
    explanation: {
      ko: "2 MiB 페이지는 PGD, PUD, PMD 세 단계를 읽고 PMD 칸의 PS(비트 7)=1 을 보고 바로 2 MiB 프레임으로 간다(아래 21비트가 위치). 1 GiB 큰 페이지는 PUD(PS=1) 에서 2칸 만에 끝난다.",
      en: "A 2 MiB page reads PGD, PUD, and PMD, sees PS (bit 7)=1 in the PMD, and jumps straight to the 2 MiB frame (21-bit offset). A 1 GiB page stops even earlier at PUD after 2 entries.",
    },
  },
  {
    prompt: {
      ko: "리눅스 /sys/kernel/mm/transparent_hugepage/enabled 가 madvise 로 설정된 서버에서, 프로그램이 특정 512 MiB 익명 버퍼에 THP 를 적용하려면 어떻게 해야 하나?",
      en: "On a Linux host where /sys/kernel/mm/transparent_hugepage/enabled is set to madvise, how does a program opt a specific 512 MiB anonymous buffer into THP?",
    },
    choices: [
      {
        ko: "해당 영역에 madvise(addr, len, MADV_HUGEPAGE) 를 호출한다",
        en: "Call madvise(addr, len, MADV_HUGEPAGE) on that region",
      },
      {
        ko: "모든 변수를 전역 변수로 선언하면 자동으로 적용된다",
        en: "Declare all variables global and it applies automatically",
      },
      {
        ko: "madvise 모드에서는 어떤 프로그램도 THP 를 쓸 수 없다",
        en: "No program can use THP in madvise mode",
      },
      {
        ko: "getconf PAGESIZE 의 반환값을 2097152 로 덮어쓴다",
        en: "Overwrite getconf PAGESIZE to return 2097152",
      },
    ],
    answer: 0,
    explanation: {
      ko: "madvise 정책은 기본적으로 4 KiB 를 쓰되 madvise(MADV_HUGEPAGE) 로 명시한 영역에만 THP 를 적용한다. 실제 적용량은 /proc/PID/smaps_rollup 의 AnonHugePages 에서 확인할 수 있다.",
      en: "In madvise mode, THP is applied only to regions marked with madvise(MADV_HUGEPAGE), and actual backing can be verified via AnonHugePages in /proc/PID/smaps_rollup.",
    },
  },
  {
    prompt: {
      ko: "Transparent HugePages(THP)를 모든 프로세스에 무조건 켤 때 나타날 수 있는 부작용이 아닌 것은?",
      en: "Which of the following is NOT a known drawback of enabling Transparent HugePages (THP) unconditionally?",
    },
    choices: [
      {
        ko: "듬성듬성 쓰는 작은 영역도 2 MiB 단위로 잡혀 메모리 사용량(RSS)이 불어날 수 있다",
        en: "Sparse small allocations can bloat resident memory in 2 MiB chunks",
      },
      {
        ko: "메모리가 조각난 시스템에서 연속 2 MiB 공간을 만들려다 압축 지연이 튈 수 있다",
        en: "Memory compaction on fragmented hosts can trigger latency spikes",
      },
      {
        ko: "fork 뒤 쓰기 시 복사(COW) 단위가 커져 복사나 분할 비용이 늘 수 있다",
        en: "Copy-on-write after fork can incur higher copy or split overhead",
      },
      {
        ko: "2 MiB 페이지에서는 페이지 표의 권한 비트(R/W, NX)가 전혀 동작하지 않는다",
        en: "Permission bits such as R/W and NX stop working on 2 MiB pages",
      },
    ],
    answer: 3,
    explanation: {
      ko: "PMD 큰 페이지 칸에도 P, R/W, U/S, A, D, NX 같은 권한과 상태 비트가 그대로 동작한다. THP 의 실제 대가는 내부 단편화(메모리 낭비), 단편화 압축 지연, COW 증폭이다.",
      en: "PMD huge-page entries still enforce P, R/W, U/S, A, D, and NX flags normally. The real trade-offs of THP are internal fragmentation, compaction stalls, and COW overhead.",
    },
  },
];
