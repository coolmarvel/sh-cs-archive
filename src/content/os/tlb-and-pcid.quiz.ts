import type { QuizQuestion } from "@/lib/quiz";

export const TLB_AND_PCID_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TLB 부재(TLB miss)와 페이지 부재(page fault)의 차이를 바르게 설명한 것은?",
      en: "Which statement correctly distinguishes a TLB miss from a page fault?",
    },
    choices: [
      {
        ko: "TLB 부재는 하드웨어가 페이지 표를 읽어 혼자 해결하고, 페이지 부재는 표에도 유효한 답이 없어 커널 예외 처리기를 부른다",
        en: "A TLB miss is resolved by hardware walking the page table, while a page fault traps to the OS kernel because the table lacks a valid entry",
      },
      {
        ko: "TLB 부재는 항상 디스크를 읽어야 하고, 페이지 부재는 디스크를 읽지 않는다",
        en: "A TLB miss always reads from disk, while a page fault never touches disk",
      },
      {
        ko: "TLB 부재가 나면 프로세스가 SIGSEGV 로 종료된다",
        en: "A TLB miss terminates the process with SIGSEGV",
      },
      {
        ko: "TLB 부재와 페이지 부재는 같은 사건을 하드웨어와 운영체제가 다르게 부르는 말이다",
        en: "TLB miss and page fault are two names for the exact same event",
      },
    ],
    answer: 0,
    explanation: {
      ko: "TLB 부재는 캐시에 번역이 없을 뿐 표에는 답이 있어 x86 하드웨어가 스스로 표를 걷고 끝낸다. 표 칸의 P=0 이거나 권한 위반일 때만 페이지 부재 예외로 운영체제가 개입한다.",
      en: "On a TLB miss the translation still exists in the page table, so x86 hardware walks the table silently. Only P=0 or a permission violation traps to the OS as a page fault.",
    },
  },
  {
    prompt: {
      ko: "PCID 를 지원하는 x86-64 리눅스에서 한 CPU 가 프로세스 A 에서 B 로, 곧바로 다시 A 로 문맥 교환했다. A 의 TLB 항목에 대해 옳은 설명은?",
      en: "On x86-64 Linux with PCID, a CPU switches from process A to B and right back to A. What is true about A's TLB entries?",
    },
    choices: [
      {
        ko: "CR3 를 쓸 때마다 TLB 전체가 비워지므로 A 는 돌아와서 모든 표를 다시 걸어야 한다",
        en: "Every CR3 write flushes the entire TLB, so A must re-walk every page",
      },
      {
        ko: "B 가 같은 가상 주소를 쓰면 A 의 TLB 항목을 그대로 써서 A 의 프레임을 읽는다",
        en: "If B accesses the same virtual address, it reuses A's TLB entry and reads A's frame",
      },
      {
        ko: "A 의 항목은 A 의 PCID 표시를 단 채 남을 수 있어, 돌아온 A 가 표를 걷지 않고 바로 적중할 수 있다",
        en: "A's entries can stay tagged with A's PCID, allowing A to hit without walking tables on return",
      },
      {
        ko: "리눅스는 모든 프로세스에 영구 고유 PCID 를 주므로 천 개 프로세스의 항목이 영원히 남는다",
        en: "Linux gives every process a permanent unique PCID so thousands of processes never lose slots",
      },
    ],
    answer: 2,
    explanation: {
      ko: "PCID 는 항목마다 주소 공간 번호를 붙여 B 와 A 의 같은 가상 주소가 섞이지 않게 하면서 CR3 교체 시 전체 비우기를 피한다. 다만 리눅스는 CPU 마다 동적 ASID 풀(v6.12 기준 6개)을 돌려 쓰므로 오래 쉰 프로세스의 항목은 밀려날 수 있다.",
      en: "PCID tags entries so B never matches A's mappings while skipping full flushes on CR3 writes. Linux recycles a small per-CPU dynamic pool (6 slots in v6.12), so long-idle processes can still be evicted.",
    },
  },
  {
    prompt: {
      ko: "리눅스 커널이 한 프로세스의 단일 페이지 매핑을 해제(munmap)하거나 권한을 바꿀 때, TLB 전체 비우기 대신 invlpg 명령을 쓰는 주된 이유는?",
      en: "When Linux unmaps or changes permissions on a single page, why use invlpg instead of flushing the entire TLB?",
    },
    choices: [
      {
        ko: "다른 유효한 페이지들의 TLB 항목까지 함께 날아가는 피해를 막아 정밀하게 해당 페이지만 무효화하기 위해서다",
        en: "To invalidate only that specific page without evicting unrelated valid TLB entries",
      },
      {
        ko: "invlpg 는 디스크에 더티 페이지를 자동으로 저장해 주기 때문이다",
        en: "Because invlpg automatically writes dirty pages to disk",
      },
      {
        ko: "TLB 전체 비우기는 x86-64 에서 지원되지 않기 때문이다",
        en: "Because full TLB flushes do not exist on x86-64",
      },
      {
        ko: "invlpg 를 쓰면 페이지 표 자체를 고치지 않아도 되기 때문이다",
        en: "Because invlpg updates the page table automatically",
      },
    ],
    answer: 0,
    explanation: {
      ko: "TLB 전체를 비우면 명령 한 번으로 끝나지만 무관한 영역의 번역까지 모두 사라져 이후 TLB 부재가 쏟아진다. 페이지 몇 개만 바꿀 때는 invlpg 로 해당 주소만 골라 지우는 편이 효율적이다.",
      en: "A full flush wipes every unrelated translation and triggers a burst of refills afterward. For a few changed pages, invlpg surgically removes only the stale entry.",
    },
  },
  {
    prompt: {
      ko: "페이지 표의 전역(G, Global) 비트가 켜진 TLB 항목의 역할과 PTI(Page Table Isolation)가 켜졌을 때의 변화는?",
      en: "What does the Global (G) bit do on a TLB entry, and how does Page Table Isolation (PTI) affect it?",
    },
    choices: [
      {
        ko: "G 비트는 모든 프로세스가 공유하는 커널 매핑이 CR3 교체 후에도 남게 하며, PTI 가 켜지면 사용자 표와 공유되지 않는 커널 영역에서는 꺼진다",
        en: "The G bit lets shared kernel entries survive CR3 switches, and PTI disables it on kernel mappings not shared with the user page table",
      },
      {
        ko: "G 비트는 사용자 힙 메모리가 모든 프로세스에 공개되게 만든다",
        en: "The G bit exposes user heap memory to every process",
      },
      {
        ko: "G 비트가 켜진 페이지는 항상 1 GiB 큰 페이지가 된다",
        en: "Pages with G=1 are always 1 GiB huge pages",
      },
      {
        ko: "PTI 가 켜지면 모든 사용자 페이지에 G 비트를 켠다",
        en: "PTI enables the G bit on every user page",
      },
    ],
    answer: 0,
    explanation: {
      ko: "전역 G 비트는 커널 주소 공간 번역이 CR3 교체 때 지워지지 않게 한다. 하지만 PTI 환경에서는 사용자 모드 표에서 커널 대부분을 떼어 내므로, 양쪽 표에 함께 매핑된 최소 영역 외에는 전역 비트를 끈다.",
      en: "Global entries persist across CR3 reloads for shared kernel mappings. Under PTI, most kernel structures are excluded from the user page table, so Linux disables global pages for them.",
    },
  },
];
