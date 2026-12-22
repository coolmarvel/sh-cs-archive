// 빈 프레임이 없을 때: 참조열과 부재 세기 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_FAULT_COUNTING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "빈 프레임이 없어 리눅스가 페이지 하나를 회수한다. 디스크 쓰기 없이 즉시 프레임을 비울 수 있는 페이지는?",
      en: "With no free frames left, Linux reclaims one page. Which page can be freed immediately without any disk write?",
    },
    choices: [
      {
        ko: "실행 파일에서 읽어 와 수정한 적 없는 코드 페이지",
        en: "An unmodified code page read from an executable file",
      },
      {
        ko: "프로그램이 값을 써 둔 힙(익명) 페이지",
        en: "A heap (anonymous) page written to by the program",
      },
      {
        ko: "write 로 수정해 아직 디스크에 쓰지 않은 파일 페이지",
        en: "A file page modified with write and not yet flushed to disk",
      },
      {
        ko: "스왑에서 다시 읽어 온 뒤 값을 고친 익명 페이지",
        en: "An anonymous page paged back in from swap and modified again",
      },
    ],
    answer: 0,
    explanation: {
      ko: "수정한 적 없는 파일 페이지는 디스크 원본과 같아 즉시 버릴 수 있다. 수정한 파일 페이지는 파일에 되써야 하고, 값을 쓴 익명 페이지는 스왑 공간에 내려 둔 뒤에야 비울 수 있다.",
      en: "An unmodified file page matches the copy on disk, so it can be dropped immediately. Dirty file pages must flush to the file, and written anonymous pages must write out to swap first.",
    },
  },
  {
    prompt: {
      ko: "서로 다른 페이지 6종이 등장하는 참조열을 4칸 프레임으로 처리할 때, 어떤 교체 정책을 써도 피할 수 없는 최소 부재 수는?",
      en: "When running a reference string containing 6 distinct pages on 4 frames, what is the minimum number of faults unavoidable under any policy?",
    },
    choices: [
      { ko: "4번", en: "4" },
      { ko: "6번", en: "6" },
      { ko: "0번", en: "0" },
      { ko: "10번", en: "10" },
    ],
    answer: 1,
    explanation: {
      ko: "처음에는 메모리가 비어 있으므로 서로 다른 6종 페이지가 처음 접근될 때마다 필수 부재(compulsory miss)가 한 번씩 난다. 따라서 최소 6번의 부재는 어떤 정책으로도 줄일 수 없다.",
      en: "Because memory starts empty, the first reference to each of the 6 distinct pages causes a compulsory miss. No policy can achieve fewer than 6 faults.",
    },
  },
  {
    prompt: {
      ko: "리눅스 서버의 /proc/meminfo 에서 MemFree 가 200 MiB 로 작지만 Cached 가 6 GiB, MemAvailable 이 5.8 GiB 다. 이 상태의 올바른 해석은?",
      en: "In /proc/meminfo, MemFree is only 200 MiB while Cached is 6 GiB and MemAvailable is 5.8 GiB. What is the right diagnosis?",
    },
    choices: [
      {
        ko: "메모리가 거의 바닥나 곧 OOM killer 가 호출된다",
        en: "Memory is nearly exhausted and the OOM killer is imminent",
      },
      {
        ko: "깨끗한 파일 캐시를 필요할 때 회수할 수 있어 약 5.8 GiB 가 여유롭다",
        en: "Clean page cache can be reclaimed on demand, leaving roughly 5.8 GiB available",
      },
      {
        ko: "Cached 는 익명 힙 메모리이므로 스왑 없이는 줄일 수 없다",
        en: "Cached is anonymous heap memory and cannot shrink without swap",
      },
      {
        ko: "MemFree 와 MemAvailable 은 늘 같은 값이어야 하므로 커널 버그다",
        en: "MemFree and MemAvailable should match, so this is a kernel bug",
      },
    ],
    answer: 1,
    explanation: {
      ko: "리눅스는 남는 RAM 을 파일 페이지 캐시로 활용하고 필요하면 깨끗한 페이지를 즉시 비워 내준다. 따라서 스왑 없이 새로 쓸 수 있는 여유는 MemFree 가 아니라 MemAvailable 로 읽는다.",
      en: "Linux uses idle RAM as page cache and reclaims clean cache pages on demand. MemAvailable estimates how much memory is available for new workloads without swapping.",
    },
  },
  {
    prompt: {
      ko: "한 번도 쓰지 않고 읽기만 한 익명 메모리 페이지를 회수해야 할 때 스왑 공간에 쓰지 않아도 되는 까닭은?",
      en: "Why does an anonymous page that was only read and never written not need to be written out to swap?",
    },
    choices: [
      {
        ko: "익명 페이지는 아예 페이지 표에 올라가지 않기 때문이다",
        en: "Anonymous pages are never entered into page tables",
      },
      {
        ko: "실행 파일 안에 이미 초기값이 들어 있기 때문이다",
        en: "Its initial contents already live inside the executable file",
      },
      {
        ko: "읽기만 한 익명 페이지는 공유된 0 페이지를 가리켜 수정된 내용이 없기 때문이다",
        en: "Unwritten anonymous pages point to a shared zero page with no dirty data",
      },
      {
        ko: "커널이 스왑 공간에 쓰기를 무조건 건너뛰기 때문이다",
        en: "The kernel always skips writing anonymous pages to swap",
      },
    ],
    answer: 2,
    explanation: {
      ko: "리눅스 커널 개념 문서대로 익명 메모리를 읽기만 하면 0 으로 채운 특별한 물리 페이지를 가리킨다. 실제 쓰기가 일어나 새 페이지가 더티가 되기 전까지는 스왑에 저장할 내용이 없다.",
      en: "Per Linux's mm concepts guide, reading an unwritten anonymous page maps the shared zero page. Until a write allocates and modifies a private frame, there is nothing dirty to swap out.",
    },
  },
];
