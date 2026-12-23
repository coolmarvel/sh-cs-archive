import type { QuizQuestion } from "@/lib/quiz";

export const MSYNC_MUNMAP_AND_WINDOWS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스 2.6.19 이후 커널에서 msync(p, len, MS_ASYNC) 는 무엇을 하나?",
      en: "On Linux kernels since 2.6.19, what does msync(p, len, MS_ASYNC) do?",
    },
    choices: [
      {
        ko: "더티 페이지를 즉시 디스크에 쓰고 끝날 때까지 기다린다",
        en: "Writes dirty pages to disk immediately and waits until finished",
      },
      { ko: "매핑을 해제하고 디스크에 쓴다", en: "Unmaps the region and flushes it to disk" },
      {
        ko: "같은 파일을 매핑한 다른 프로세스의 매핑을 무효로 만든다",
        en: "Invalidates other processes' mappings of the same file",
      },
      {
        ko: "사실상 아무 일도 하지 않는다(no-op). 커널이 더티 페이지를 추적해 필요할 때 내보낸다",
        en: "Effectively nothing (a no-op): the kernel already tracks dirty pages and flushes them as needed",
      },
    ],
    answer: 3,
    explanation: {
      ko: "msync(2) 설명서는 리눅스 2.6.19 부터 MS_ASYNC 가 사실상 no-op 이라고 적는다. 32 MiB 실험에서도 MS_ASYNC 는 0.002 ~ 0.003 ms, 디스크 쓰기를 기다리는 MS_SYNC 는 21.34 ~ 30.44 ms 가 걸렸다.",
      en: "msync(2) notes that since Linux 2.6.19 MS_ASYNC is effectively a no-op because the kernel properly tracks dirty pages. In our 32 MiB lab, MS_ASYNC took 0.002-0.003 ms while MS_SYNC waited 21.34-30.44 ms.",
    },
  },
  {
    prompt: {
      ko: "MAP_SHARED 파일 매핑과 MAP_PRIVATE 파일 매핑(0번 페이지 수정됨)을 모두 munmap 했다. 두 물리 프레임은 어떻게 되나?",
      en: "Both a MAP_SHARED file mapping and a MAP_PRIVATE file mapping (with page 0 modified) are unmapped with munmap. What happens to the frames?",
    },
    choices: [
      {
        ko: "파일 페이지 캐시 프레임은 캐시에 남아 재사용되고, MAP_PRIVATE 익명 복사본은 해제된다",
        en: "The file page cache frame stays cached for reuse, while the MAP_PRIVATE anonymous copy is freed",
      },
      {
        ko: "둘 다 즉시 물리 메모리에서 지워져 다음 read 가 큰 부재를 낸다",
        en: "Both are evicted from RAM immediately so the next read causes a major fault",
      },
      {
        ko: "MAP_PRIVATE 익명 복사본이 디스크 파일에 저장된 뒤 해제된다",
        en: "The MAP_PRIVATE anonymous copy is flushed to disk and then freed",
      },
      {
        ko: "둘 다 프로세스가 끝날 때까지 절대 해제되지 않는다",
        en: "Neither is ever freed until the process exits",
      },
    ],
    answer: 0,
    explanation: {
      ko: "munmap 은 VMA 와 PTE 를 지운다. 파일 페이지 캐시 프레임은 다음 read 나 mmap 을 위해 캐시에 남고(32 MiB 실험에서 8,192/8,192 전부 상주 유지), 참조가 0 이 된 익명 복사본은 즉시 풀린다.",
      en: "munmap tears down VMA and PTEs. Page cache frames stay resident for future reads or mappings (all 8,192/8,192 pages stayed resident in our 32 MiB lab), whereas unreferenced private anonymous copies are freed immediately.",
    },
  },
  {
    prompt: {
      ko: "윈도우에서 MapViewOfFile 에 FILE_MAP_COPY 를 주어 매핑한 페이지에 프로세스가 처음 썼을 때 일어나는 일은?",
      en: "On Windows, when a process first writes to a page mapped via MapViewOfFile with FILE_MAP_COPY, what happens?",
    },
    choices: [
      {
        ko: "변경이 즉시 원본 디스크 파일에 쓰인다",
        en: "The change is immediately written to the original disk file",
      },
      {
        ko: "쓰기 권한이 없어 예외가 발생하고 프로세스가 종료된다",
        en: "An access violation occurs because FILE_MAP_COPY is read-only",
      },
      {
        ko: "원래 페이지를 프로세스 전용 새 페이지로 복사하며, 새 페이지는 페이징 파일이 받쳐 준다",
        en: "Windows copies the page to a private page for that process, backed by the paging file",
      },
      {
        ko: "같은 파일 매핑 객체를 연 다른 모든 프로세스에도 변경이 보인다",
        en: "The change becomes visible to every other process sharing the mapping object",
      },
    ],
    answer: 2,
    explanation: {
      ko: "Microsoft Learn 문서대로 FILE_MAP_COPY 는 쓰기 시 복사 뷰를 만든다. 쓰기가 일어나면 시스템이 원래 페이지를 프로세스만의 새 페이지로 복사하고, 새 페이지는 페이징 파일이 받쳐 주어 리눅스 MAP_PRIVATE 의 익명 사본과 같은 역할을 한다.",
      en: "Per Microsoft Learn, FILE_MAP_COPY creates a copy-on-write view: writing copies the original page into a private page backed by the paging file, analogous to Linux MAP_PRIVATE.",
    },
  },
  {
    prompt: {
      ko: "윈도우에서 파일 매핑 객체와 뷰를 완전히 닫으려면 어떤 호출이 필요한가?",
      en: "On Windows, which calls are required to fully release a file mapping object and its mapped view?",
    },
    choices: [
      {
        ko: "CloseHandle 만 부르면 모든 뷰가 자동으로 해제된다",
        en: "Calling CloseHandle alone automatically unmaps all views",
      },
      {
        ko: "UnmapViewOfFile 로 모든 뷰를 풀고 CloseHandle 로 객체 핸들을 닫아야 하며, 둘의 순서는 상관없다",
        en: "Release all views with UnmapViewOfFile and close the object handle with CloseHandle, in either order",
      },
      {
        ko: "반드시 CloseHandle 을 먼저 부른 뒤 UnmapViewOfFile 을 불러야 한다",
        en: "CloseHandle must always be called strictly before UnmapViewOfFile",
      },
      {
        ko: "파일 핸들만 닫으면 매핑 객체와 뷰가 모두 닫힌다",
        en: "Closing the original file handle closes both the mapping object and all views",
      },
    ],
    answer: 1,
    explanation: {
      ko: "Microsoft Learn 문서대로 파일 매핑 객체를 완전히 닫으려면 모든 뷰를 UnmapViewOfFile 로 풀고 객체 핸들을 CloseHandle 로 닫아야 하며, 두 호출의 순서는 상관없다.",
      en: "Per Microsoft Learn, fully closing a file mapping object requires calling both UnmapViewOfFile for all views and CloseHandle for the object handle, in either order.",
    },
  },
];
