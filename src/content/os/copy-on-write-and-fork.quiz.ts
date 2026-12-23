import type { QuizQuestion } from "@/lib/quiz";

export const COPY_ON_WRITE_AND_FORK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "익명 MAP_PRIVATE 매핑을 만들고 p[0] 을 읽기만 했을 때 /proc/self/pagemap 에서 present=1, exclusive=0 이 나왔다. 까닭은?",
      en: "After creating an anonymous MAP_PRIVATE mapping and only reading p[0], /proc/self/pagemap shows present=1 and exclusive=0. Why?",
    },
    choices: [
      {
        ko: "커널이 새 프레임을 할당하지 않고 시스템 공용의 읽기 전용 0 페이지를 가리키게 했기 때문이다",
        en: "The kernel mapped the shared read-only zero page instead of allocating a fresh frame",
      },
      {
        ko: "익명 매핑은 항상 다른 모든 프로세스와 메모리를 공유하기 때문이다",
        en: "Anonymous mappings always share memory with every other process",
      },
      {
        ko: "p[0] 이 페이지 캐시의 디스크 파일을 가리키기 때문이다",
        en: "p[0] points to a disk file in the page cache",
      },
      {
        ko: "CAP_SYS_ADMIN 권한이 없으면 exclusive 비트가 항상 0 으로 가려지기 때문이다",
        en: "Without CAP_SYS_ADMIN the exclusive bit is always zeroed out",
      },
    ],
    answer: 0,
    explanation: {
      ko: "익명 페이지를 읽기만 하면 커널은 새 물리 프레임을 쓰지 않고 공용 읽기 전용 0 페이지에 매핑하므로 exclusive 비트가 0 이다. 쓸 때 비로소 수요 0 채우기로 단독 익명 프레임(exclusive=1)을 받는다. 권한 없이 가려지는 것은 0 ~ 54번 비트의 PFN 뿐이다.",
      en: "Reading an untouched anonymous page maps the shared read-only zero page, so exclusive is 0. Writing triggers demand zeroing and allocates an exclusive frame (exclusive=1). Only the PFN bits 0-54 are zeroed without CAP_SYS_ADMIN.",
    },
  },
  {
    prompt: {
      ko: "익명 개인 매핑의 페이지에 부모가 P 를 쓴 뒤 fork 했다. 자식이 C 를 써서 복사본으로 옮겨 간 다음 부모가 Q 를 쓴다. 이때 일어나는 일은?",
      en: "A parent writes P to an anonymous private mapping and calls fork. The child writes C and copies to a new frame. Then the parent writes Q. What happens?",
    },
    choices: [
      {
        ko: "부재 없이 바로 쓴다. 원본은 처음부터 부모의 것이다",
        en: "It writes with no fault because the original always belonged to the parent",
      },
      {
        ko: "부모도 새 프레임으로 복사한다. fork 뒤의 첫 쓰기는 언제나 복사한다",
        en: "The parent also copies to a new frame because the first write after fork always copies",
      },
      {
        ko: "부모의 쓰기가 자식의 C 를 덮어쓴다",
        en: "The parent's write overwrites the child's C",
      },
      {
        ko: "작은 부재가 나지만, 그 프레임을 이제 부모 혼자 매핑하므로 복사 없이 쓰기만 다시 허용된다",
        en: "A minor fault occurs, but because the parent is now the sole mapper, writes are re-enabled without copying",
      },
    ],
    answer: 3,
    explanation: {
      ko: "fork 가 양쪽 표 칸의 쓰기를 막아 두었으므로 부모의 쓰기도 작은 부재를 낸다. 하지만 자식이 이미 복사본으로 떠나 원래 프레임을 가리키는 곳은 부모 하나(exclusive=1)뿐이므로 do_wp_page 는 wp_page_reuse 로 복사 없이 쓰기만 다시 허용한다.",
      en: "Because fork marked both PTEs read-only, the parent's write still takes a minor fault. Since the child already moved to its copy, the parent is the sole owner (exclusive=1), so do_wp_page calls wp_page_reuse to re-enable writes without copying.",
    },
  },
  {
    prompt: {
      ko: "fork 직후 자식이 살아 있는 동안 부모가 먼저 공유 페이지에 R 을 썼다. 어느 쪽이 새 프레임으로 복사해 옮겨 가나?",
      en: "Right after fork, while the child is still alive, the parent writes R first to a shared page. Which process copies to a new frame?",
    },
    choices: [
      {
        ko: "자식이 새 프레임으로 복사하고 부모는 원본을 지킨다",
        en: "The child copies to a new frame while the parent keeps the original",
      },
      {
        ko: "먼저 쓴 부모가 새 프레임으로 복사하고 자식이 원본 프레임을 지킨다",
        en: "The parent, which wrote first, copies to a new frame while the child keeps the original",
      },
      {
        ko: "부모와 자식 둘 다 즉시 새 프레임으로 복사한다",
        en: "Both parent and child immediately copy to new frames",
      },
      {
        ko: "부모가 쓰면 자식에게도 R 이 보인다",
        en: "The parent's write becomes visible to the child as R",
      },
    ],
    answer: 1,
    explanation: {
      ko: "쓰기 시 복사에는 부모 우대가 없다. 둘이 공유하는 페이지에 먼저 쓰는 쪽이 wp_page_copy 로 새 프레임에 복사해 옮겨 가고, 다른 쪽이 원래 프레임을 지킨다.",
      en: "Copy-on-write does not favor the parent. Whichever process writes first triggers wp_page_copy to move to a new frame, leaving the original frame with the other process.",
    },
  },
  {
    prompt: {
      ko: "권한(CAP_SYS_ADMIN)이 없는 일반 프로세스가 /proc/self/pagemap 을 읽었을 때의 동작으로 옳은 것은?",
      en: "When an unprivileged process (without CAP_SYS_ADMIN) reads /proc/self/pagemap, which statement is accurate?",
    },
    choices: [
      {
        ko: "열기 자체가 EPERM 으로 실패해 아무 비트도 읽을 수 없다",
        en: "Opening the file fails with EPERM so no bits can be read",
      },
      {
        ko: "0 ~ 54번 비트 PFN 은 0 으로 채워지지만 63번 present 와 56번 exclusive 비트는 정상 확인된다",
        en: "PFN bits 0-54 are zeroed, while bit 63 (present) and bit 56 (exclusive) remain readable",
      },
      {
        ko: "물리 프레임 번호(PFN)는 보이지만 present 비트가 0 이 된다",
        en: "PFN is visible, but the present bit is zeroed",
      },
      {
        ko: "파일을 읽는 순간 모든 페이지에 쓰기 시 복사가 일어난다",
        en: "Reading pagemap triggers copy-on-write on every mapped page",
      },
    ],
    answer: 1,
    explanation: {
      ko: "커널 문서 pagemap.html 대로 리눅스 4.0부터 PFN 읽기에 CAP_SYS_ADMIN 이 필요하고 4.2부터 권한이 없으면 PFN 만 0 으로 채워진다. present(63)와 exclusive(56) 비트는 일반 권한에서도 읽을 수 있다.",
      en: "Per pagemap.html, reading the PFN requires CAP_SYS_ADMIN since Linux 4.0 and returns 0 without it since 4.2. The present (63) and exclusive (56) bits remain readable without privilege.",
    },
  },
];
