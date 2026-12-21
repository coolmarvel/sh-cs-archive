// vfork, posix_spawn, clone 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const VFORK_POSIX_SPAWN_CLONE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "copy-on-write 인데도 부모의 메모리가 클수록 fork 가 느려지는 까닭은?",
      en: "With copy-on-write, why does fork still get slower as the parent's memory grows?",
    },
    choices: [
      {
        ko: "메모리 내용을 모두 자식에게 복사하므로",
        en: "Because it copies all memory contents to the child",
      },
      {
        ko: "디스크의 스왑에 메모리를 내려 두므로",
        en: "Because it writes memory out to swap on disk",
      },
      {
        ko: "페이지 표의 칸을 복사하고, 그 칸들을 쓰기 금지로 바꿔야 하므로",
        en: "Because it must copy the page table entries and mark them read-only",
      },
      {
        ko: "자식이 부모의 스레드를 모두 다시 만들므로",
        en: "Because the child recreates all of the parent's threads",
      },
    ],
    answer: 2,
    explanation: {
      ko: "내용은 먼저 쓰는 쪽이 그때 복사하지만, 페이지 표는 fork 할 때 복사한다. 4 KiB 페이지로 채운 512 MiB 부모는 칸이 131,072 개라, 실험에서 fork 가 4.3 ms 걸렸다.",
      en: "Contents are copied later by whoever writes first, but the page table is copied at fork. A 512 MiB parent filled with 4 KiB pages has 131,072 entries, and fork took 4.3 ms in the experiment.",
    },
  },
  {
    prompt: {
      ko: "vfork 로 만든 자식이 exec 하기 전에 해도 되는 일은?",
      en: "What may a child created by vfork do before it execs?",
    },
    choices: [
      {
        ko: "exec 나 _exit 를 부르는 일뿐. 부모의 메모리를 함께 쓰고 부모는 멈춰 있다",
        en: "Only call exec or _exit; it shares the parent's memory while the parent is stopped",
      },
      { ko: "무엇이든. 메모리가 따로이므로", en: "Anything; its memory is separate" },
      { ko: "printf 로 진행 상황을 찍는 일", en: "Print its progress with printf" },
      {
        ko: "vfork 를 부른 함수에서 return 하는 일",
        en: "Return from the function that called vfork",
      },
    ],
    answer: 0,
    explanation: {
      ko: "자식이 쓰는 스택과 변수가 곧 부모의 것이다. return 하면 부모의 스택을 망가뜨리고, exit 를 부르면 부모의 stdio 버퍼를 비우게 된다.",
      en: "The stack and variables the child uses are the parent's own. Returning wrecks the parent's stack, and calling exit flushes the parent's stdio buffers.",
    },
  },
  {
    prompt: {
      ko: "pthread_create 가 fork 와 달리 clone 에 넘기는 플래그 가운데, 결과를 같은 프로세스의 스레드로 만드는 것은?",
      en: "Of the flags pthread_create passes to clone that fork does not, which one makes the result a thread of the same process?",
    },
    choices: [
      { ko: "CLONE_VFORK", en: "CLONE_VFORK" },
      { ko: "CLONE_THREAD", en: "CLONE_THREAD" },
      { ko: "SIGCHLD", en: "SIGCHLD" },
      { ko: "CLONE_CHILD_SETTID", en: "CLONE_CHILD_SETTID" },
    ],
    answer: 1,
    explanation: {
      ko: "CLONE_THREAD 는 새 태스크를 부모와 같은 스레드 그룹에 넣는다. CLONE_VM 으로 메모리를, CLONE_FILES 로 서술자 표를 함께 쓴다. 커널 안에서는 fork 와 똑같이 kernel_clone 을 지난다.",
      en: "CLONE_THREAD puts the new task in the parent's thread group, while CLONE_VM shares memory and CLONE_FILES the descriptor table. Inside the kernel it goes through kernel_clone, just like fork.",
    },
  },
];
