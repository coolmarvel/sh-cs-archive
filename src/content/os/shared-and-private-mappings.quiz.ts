import type { QuizQuestion } from "@/lib/quiz";

export const SHARED_AND_PRIVATE_MAPPINGS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "파일 없이 부모 프로세스와 fork 로 만든 자식 프로세스가 같은 물리 메모리를 함께 읽고 쓰려면 어떤 mmap 조합을 써야 하나?",
      en: "Which mmap combination lets a parent and forked child read and write the same physical memory without any backing file?",
    },
    choices: [
      {
        ko: "MAP_PRIVATE | MAP_ANONYMOUS",
        en: "MAP_PRIVATE | MAP_ANONYMOUS",
      },
      {
        ko: "MAP_SHARED | MAP_ANONYMOUS",
        en: "MAP_SHARED | MAP_ANONYMOUS",
      },
      {
        ko: "파일 fd + MAP_PRIVATE",
        en: "File fd + MAP_PRIVATE",
      },
      {
        ko: "PROT_NONE | MAP_PRIVATE",
        en: "PROT_NONE | MAP_PRIVATE",
      },
    ],
    answer: 1,
    explanation: {
      ko: "mmap 매핑은 fork 를 지나도 속성이 유지된다. MAP_SHARED 와 MAP_ANONYMOUS 를 함께 주면 파일 없이 부모와 자식이 같은 프레임을 공유하는 메모리가 생긴다. MAP_PRIVATE 는 fork 뒤 쓰기 시 복사로 갈라진다.",
      en: "mmap regions keep their attributes across fork. Combining MAP_SHARED and MAP_ANONYMOUS creates fileless shared memory between parent and child, whereas MAP_PRIVATE triggers copy-on-write.",
    },
  },
  {
    prompt: {
      ko: "파일을 MAP_SHARED 로 매핑하고 s[0] 에 X 를 쓴 직후, 아직 msync 를 부르지 않은 상태에서 pread 로 0번 바이트를 읽으면 무엇이 나오나?",
      en: "Right after writing X to s[0] in a MAP_SHARED file mapping, before calling msync, what does pread return for byte 0?",
    },
    choices: [
      {
        ko: "디스크가 갱신되지 않았으므로 옛 값 A 가 나온다",
        en: "The old value A because disk has not been updated yet",
      },
      {
        ko: "msync 전에는 EAGAIN 오류가 난다",
        en: "An EAGAIN error until msync completes",
      },
      {
        ko: "같은 페이지 캐시 프레임을 읽으므로 X 가 곧바로 나온다",
        en: "X immediately, because pread reads the same page cache frame",
      },
      {
        ko: "0 바이트가 나온다",
        en: "A zero byte",
      },
    ],
    answer: 2,
    explanation: {
      ko: "공유 파일 매핑과 read/pread 는 모두 커널의 같은 페이지 캐시 프레임을 가리킨다. 디스크 되쓰기가 끝나기 전이라도 캐시에 반영된 X 가 pread 에 즉시 보인다.",
      en: "Both MAP_SHARED and read/pread access the exact same kernel page cache frame, so X is visible to pread immediately even before msync flushes it to disk.",
    },
  },
  {
    prompt: {
      ko: "8,192바이트 파일을 MAP_PRIVATE 로 매핑해 0번 페이지만 Y 로 고쳤다. 그 뒤 다른 프로세스가 파일의 1번 페이지(오프셋 4,096)에 Z 를 썼다. 옳은 설명은?",
      en: "An 8,192-byte file is mapped with MAP_PRIVATE and only page 0 is modified to Y. Another process then writes Z to page 1 (offset 4,096) of the file. Which statement is true?",
    },
    choices: [
      {
        ko: "MAP_PRIVATE 는 완벽한 스냅숏이므로 1번 페이지도 절대 Z 가 보이지 않는다",
        en: "MAP_PRIVATE is a full snapshot, so page 1 can never show Z",
      },
      {
        ko: "아직 쓰지 않은 1번 페이지는 페이지 캐시를 그대로 볼 수 있어 Z 가 보일 수 있다",
        en: "Untouched page 1 can still reference the page cache and show Z",
      },
      {
        ko: "0번 페이지의 Y 도 파일로 되돌아가 덮어씌워진다",
        en: "The Y written to page 0 is reverted back to the file contents",
      },
      {
        ko: "외부 쓰기가 일어나는 순간 MAP_PRIVATE 매핑이 자동으로 해제된다",
        en: "The MAP_PRIVATE mapping is automatically unmapped on external writes",
      },
    ],
    answer: 1,
    explanation: {
      ko: "MAP_PRIVATE 는 쓰기 전까지 캐시 페이지를 공유하며, mmap(2) 는 매핑 이후 밑의 파일 변경이 보이는지 정하지 않는다. 실제로 실험에서 쓰지 않은 1번 페이지는 외부 pwrite 의 Z 를 그대로 읽었다.",
      en: "MAP_PRIVATE shares page cache frames until written, and mmap(2) leaves visibility of subsequent file updates unspecified. In our lab, untouched page 1 immediately read the external Z.",
    },
  },
  {
    prompt: {
      ko: "/proc/<pid>/maps 에서 한 줄의 권한 열이 rw-p 이고 경로 칸이 비어 있다면 어떤 매핑인가?",
      en: "In /proc/<pid>/maps, a line has permissions rw-p and a blank pathname column. What kind of mapping is it?",
    },
    choices: [
      { ko: "읽기 전용 공유 파일 매핑", en: "Read-only shared file mapping" },
      { ko: "읽고 쓸 수 있는 개인 익명 매핑", en: "Read-write private anonymous mapping" },
      { ko: "읽고 쓸 수 있는 공유 파일 매핑", en: "Read-write shared file mapping" },
      { ko: "이미 munmap 으로 해제된 영역", en: "A region already released by munmap" },
    ],
    answer: 1,
    explanation: {
      ko: "rw- 는 읽고 쓰기 가능, 네 번째 글자 p 는 개인(쓰기 시 복사) 매핑, 빈 경로는 어떤 파일에도 속하지 않는 익명 매핑을 뜻한다.",
      en: "rw- allows reading and writing, the fourth letter p stands for private (copy-on-write), and a blank pathname denotes an anonymous mapping.",
    },
  },
];
