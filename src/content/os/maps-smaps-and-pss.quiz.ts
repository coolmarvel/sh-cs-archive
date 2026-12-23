import type { QuizQuestion } from "@/lib/quiz";

export const MAPS_SMAPS_AND_PSS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 프로세스만 쓰는 MAP_SHARED 파일 매핑(rw-s, 8 kB)의 smaps 에 Shared_Clean 0 kB, Private_Clean 8 kB 가 나왔다. 왜인가?",
      en: "For an 8 kB MAP_SHARED file mapping (rw-s) used by only one process, smaps prints Shared_Clean 0 kB and Private_Clean 8 kB. Why?",
    },
    choices: [
      {
        ko: "지금 그 페이지를 이 프로세스 하나(PTE 1개)만 매핑해서다. smaps 의 Shared 와 Private 는 매핑 플래그가 아니라 현재 매핑 수다",
        en: "Only one PTE currently maps those pages; smaps Shared/Private reflects live mapping count, not the VMA flag",
      },
      {
        ko: "커널이 MAP_SHARED 를 무시하고 MAP_PRIVATE 로 바꿨다",
        en: "The kernel ignored MAP_SHARED and converted it to MAP_PRIVATE",
      },
      {
        ko: "파일이 디스크에 쓰이지 않아 공유로 셀 수 없다",
        en: "Pages cannot be counted as shared until flushed to disk",
      },
      {
        ko: "8 kB 이하의 작은 파일은 항상 Private 로 표시된다",
        en: "Files of 8 kB or smaller are always reported as Private",
      },
    ],
    answer: 0,
    explanation: {
      ko: "커널 문서 filesystems/proc.html 대로 MAP_SHARED 매핑에 속한 페이지라도 지금 PTE 하나만 걸려 있으면 Private 로 센다. 다른 프로세스가 같은 페이지를 매핑하는 순간 Shared 로 넘어가고 Pss 가 절반이 된다.",
      en: "Per filesystems/proc.html, even a MAP_SHARED page is counted as Private while only a single PTE maps it. As soon as another process maps it, it moves to Shared and Pss halves.",
    },
  },
  {
    prompt: {
      ko: "8 kB 파일을 MAP_PRIVATE 로 매핑해 두 페이지를 모두 읽고 0번 페이지만 고쳐 썼다. 이때 smaps 의 변화로 옳은 것은?",
      en: "An 8 kB file is mapped with MAP_PRIVATE, both pages are read, and only page 0 is written. Which smaps breakdown matches?",
    },
    choices: [
      {
        ko: "파일 매핑이므로 Anonymous 는 여전히 0 kB 다",
        en: "Anonymous stays 0 kB because it is a file-backed mapping",
      },
      {
        ko: "Private_Clean 4 kB, Private_Dirty 4 kB, Anonymous 4 kB 가 된다",
        en: "Private_Clean 4 kB, Private_Dirty 4 kB, and Anonymous 4 kB",
      },
      {
        ko: "두 페이지 모두 복사되어 Anonymous 가 8 kB 가 된다",
        en: "Both pages are copied so Anonymous becomes 8 kB",
      },
      {
        ko: "Shared_Dirty 4 kB 가 늘어난다",
        en: "Shared_Dirty increases by 4 kB",
      },
    ],
    answer: 1,
    explanation: {
      ko: "MAP_PRIVATE 에서 고친 0번 페이지만 쓰기 시 복사로 개인 익명 사본이 되므로 Private_Dirty 4 kB 와 Anonymous 4 kB 가 생긴다. 쓰지 않은 1번 페이지는 캐시 그대로라 Private_Clean 4 kB 로 남는다.",
      en: "In MAP_PRIVATE, writing page 0 turns only that page into a private anonymous COW copy (Private_Dirty 4 kB, Anonymous 4 kB), while untouched page 1 remains Private_Clean 4 kB.",
    },
  },
  {
    prompt: {
      ko: "10개 프로세스가 1,000 kB 공유 라이브러리를 함께 매핑하고 각자 200 kB 개인 힙을 쓴다. 프로세스 하나의 RSS 와 PSS 는?",
      en: "Ten processes share a 1,000 kB library and each has a 200 kB private heap. What are one process's RSS and PSS?",
    },
    choices: [
      { ko: "RSS 1,200 kB, PSS 1,200 kB", en: "RSS 1,200 kB, PSS 1,200 kB" },
      { ko: "RSS 300 kB, PSS 1,200 kB", en: "RSS 300 kB, PSS 1,200 kB" },
      { ko: "RSS 1,200 kB, PSS 300 kB", en: "RSS 1,200 kB, PSS 300 kB" },
      { ko: "RSS 200 kB, PSS 100 kB", en: "RSS 200 kB, PSS 100 kB" },
    ],
    answer: 2,
    explanation: {
      ko: "RSS 는 공유 1,000 kB 를 통째로 더해 1,200 kB 다. PSS 는 공유 1,000 kB 를 10으로 나눈 100 kB 에 개인 200 kB 를 더해 300 kB 이고, 10개 프로세스의 PSS 합(3,000 kB)이 실제 물리 RAM(1,000 + 2,000 kB)과 같다.",
      en: "RSS counts the full 1,000 kB library plus 200 kB private = 1,200 kB. PSS divides 1,000 kB by 10 (= 100 kB) plus 200 kB = 300 kB, and summing PSS across 10 processes (3,000 kB) equals actual RAM.",
    },
  },
  {
    prompt: {
      ko: "실행 중인 프로세스 한 개를 종료했을 때 다른 프로세스와 겹치지 않는 전용 메모리를 파악하고, 그중 즉시 반환될 익명 페이지를 보려면 어느 smaps 지표를 봐야 하나?",
      en: "To see a single process's uniquely mapped memory and the private anonymous pages freed immediately on exit, which smaps metrics should you inspect?",
    },
    choices: [
      {
        ko: "Size (가상 주소 예약 크기 전체)",
        en: "Size (the entire virtual address reservation)",
      },
      {
        ko: "Shared_Clean 만 본다",
        en: "Shared_Clean alone",
      },
      {
        ko: "Private_Dirty 와 Private_Clean (그리고 그 안의 Anonymous 부분집합)",
        en: "Private_Dirty and Private_Clean (and the Anonymous subset within them)",
      },
      {
        ko: "모든 프로세스의 RSS 합",
        en: "The sum of RSS across all processes",
      },
    ],
    answer: 2,
    explanation: {
      ko: "Shared 페이지는 다른 프로세스가 여전히 매핑하고 있어 한 프로세스가 끝나도 바로 풀리지 않는다. Private_Dirty 와 Private_Clean 의 합이 단독 매핑(USS)이며, Anonymous 는 여기에 추가로 더하는 값이 아니라 그 안에 포함된 파일 없는 익명 페이지로, 종료 시 즉시 해제된다(파일 기반 Private_Clean 은 페이지 캐시에 남을 수 있다).",
      en: "Shared pages remain mapped by other processes when one process exits. Private_Dirty + Private_Clean is the uniquely mapped set (USS); Anonymous is a subset already counted inside it (not added on top), and private anonymous pages are freed immediately on exit while file-backed Private_Clean pages may stay in the page cache.",
    },
  },
];
