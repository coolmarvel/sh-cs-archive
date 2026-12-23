import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_CACHE_AND_MMAP_FAULTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "페이지 캐시에 없는 파일을 MAP_SHARED 로 매핑하고 p[0] 을 읽고, 다시 읽고, p[0] 에 썼다. 더티 페이지를 추적하는 파일 시스템에서 세 접근의 부재는?",
      en: "A file absent from the page cache is mapped with MAP_SHARED; p[0] is read, read again, then written. On a file system that tracks dirty pages, what faults occur?",
    },
    choices: [
      {
        ko: "큰 부재 1, 없음, 없음. 표 칸이 이미 찼으므로 쓰기는 부재가 없다",
        en: "Major 1, none, none: the PTE is already present so writing cannot fault",
      },
      { ko: "작은 부재 1, 작은 부재 1, 작은 부재 1", en: "Minor 1, minor 1, minor 1" },
      {
        ko: "큰 부재 1, 없음, 작은 부재 1. 첫 쓰기에서 복사 없이 더티를 기록한다",
        en: "Major 1, none, minor 1: the first write notifies the kernel to mark the page dirty without copying",
      },
      {
        ko: "모두 없음. mmap 호출 때 파일 전체가 올라온다",
        en: "None at all: mmap loads the entire file up front",
      },
    ],
    answer: 2,
    explanation: {
      ko: "mmap 은 영역만 만들고 페이지를 올리지 않아 첫 읽기가 디스크를 읽는 큰 부재다. 두 번째 읽기는 표 칸이 있어 부재가 없다. 공유 쓰기 매핑의 표 칸은 처음에 읽기 전용이라 첫 쓰기가 작은 부재를 내고, 커널은 복사 없이 쓰기를 허용하며 페이지를 더티로 기록한다.",
      en: "mmap only creates the VMA, so the first read is a major fault from disk. The second read hits the present PTE with 0 faults. Because the shared writable PTE starts read-only, the first write takes a minor fault so the kernel marks the page dirty and enables writes without copying.",
    },
  },
  {
    prompt: {
      ko: "앞의 공유 매핑이 0번 페이지를 캐시에 올려 둔 직후 같은 파일을 MAP_PRIVATE 로 매핑하고 p[0] 을 처음 읽었다. 어떤 부재가 나나?",
      en: "Right after the shared mapping brings page 0 into the page cache, the same file is mapped with MAP_PRIVATE and p[0] is read for the first time. What fault occurs?",
    },
    choices: [
      {
        ko: "큰 부재 1. 개인 매핑은 페이지 캐시를 쓰지 못한다",
        en: "Major 1: private mappings cannot use the page cache",
      },
      {
        ko: "작은 부재 1. 페이지가 이미 캐시에 있어 디스크 없이 표 칸만 채운다",
        en: "Minor 1: the page is already in the page cache, so only the PTE is filled without disk I/O",
      },
      {
        ko: "부재 0. mmap 이 캐시 페이지의 표 칸을 자동 연결한다",
        en: "0 faults: mmap links cached pages into PTEs automatically",
      },
      {
        ko: "쓰기 시 복사가 바로 일어나 익명 프레임이 생긴다",
        en: "Copy-on-write runs immediately and allocates an anonymous frame",
      },
    ],
    answer: 1,
    explanation: {
      ko: "MAP_PRIVATE 도 읽기에서는 페이지 캐시의 기존 프레임을 그대로 가리킨다. 디스크 입출력이 필요 없으므로 작은 부재(ru_minflt) 1번으로 표 칸만 연결한다.",
      en: "MAP_PRIVATE reads share existing page cache frames directly. Since no disk I/O is required, resolving the empty PTE counts as a single minor fault (ru_minflt).",
    },
  },
  {
    prompt: {
      ko: "8,192바이트 차가운 파일의 0번 바이트 p[0] 만 읽었는데 smaps 의 Rss 가 4 kB 가 아니라 8 kB 로 나왔고 다음 p[4096] 읽기는 부재가 0이었다. 까닭은?",
      en: "After reading only byte p[0] of a cold 8,192-byte file, smaps reported Rss 8 kB instead of 4 kB, and reading p[4096] took 0 faults. Why?",
    },
    choices: [
      {
        ko: "x86-64 리눅스의 기본 페이지 크기가 8 kB 이기 때문이다",
        en: "The default page size on x86-64 Linux is 8 kB",
      },
      {
        ko: "readahead 로 1번 페이지를 캐시에 미리 읽고 fault-around 가 그 PTE 까지 함께 걸었기 때문이다",
        en: "Readahead prefetched page 1 into cache and fault-around mapped its PTE in the same fault",
      },
      {
        ko: "smaps 가 항상 실제 Rss 의 두 배를 출력하기 때문이다",
        en: "smaps always reports double the actual Rss",
      },
      {
        ko: "MAP_SHARED 가 자동으로 MAP_POPULATE 를 켜기 때문이다",
        en: "MAP_SHARED automatically enables MAP_POPULATE",
      },
    ],
    answer: 1,
    explanation: {
      ko: "커널은 순차 읽기를 예상해 readahead 로 뒤 페이지를 페이지 캐시에 올리고, mm/memory.c 의 do_fault_around 가 캐시에 있는 이웃 페이지까지 함께 페이지 표에 걸어 후속 부재를 줄인다.",
      en: "The kernel prefetches nearby file pages via readahead and do_fault_around in mm/memory.c populates PTEs for neighboring cached pages to reduce future page faults.",
    },
  },
  {
    prompt: {
      ko: "파일 매핑 직후 페이지 표를 미리 채우고 파일을 미리 읽어 두어, 실제 요청 처리 중 첫 접근 페이지 부재를 줄이려면 어떤 플래그를 주나?",
      en: "Which mmap flag pre-populates page tables and triggers file read-ahead upfront to avoid lazy first-touch faults later?",
    },
    choices: [
      { ko: "MAP_ANONYMOUS", en: "MAP_ANONYMOUS" },
      { ko: "MAP_PRIVATE", en: "MAP_PRIVATE" },
      { ko: "MAP_POPULATE", en: "MAP_POPULATE" },
      { ko: "MS_ASYNC", en: "MS_ASYNC" },
    ],
    answer: 2,
    explanation: {
      ko: "mmap(2) 의 MAP_POPULATE 는 매핑의 페이지 표를 미리 채우며, 파일 매핑에서는 파일을 미리 읽게 해 이후 접근의 부재를 크게 줄인다.",
      en: "MAP_POPULATE in mmap(2) pre-populates page tables for the mapping and initiates read-ahead on file mappings, reducing blocking page faults on later accesses.",
    },
  },
];
