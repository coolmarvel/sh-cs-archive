// 더하기 한 줄도 세 걸음 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const READ_MODIFY_WRITE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "count = count + 1 을 최적화 없이 번역하면 x86 에서 어떤 세 걸음이 되나?",
      en: "Translated without optimization, which three steps does count = count + 1 become on x86?",
    },
    choices: [
      { ko: "잠그기, 더하기, 풀기", en: "Lock, add, unlock" },
      { ko: "레지스터 저장, 더하기, 레지스터 복원", en: "Save registers, add, restore registers" },
      {
        ko: "메모리에서 레지스터로 읽기, 레지스터에 1 더하기, 레지스터를 메모리에 쓰기",
        en: "Read memory into a register, add 1 to the register, write the register to memory",
      },
      { ko: "읽기, 쓰기, 다시 읽어 확인하기", en: "Read, write, read again to check" },
    ],
    answer: 2,
    explanation: {
      ko: "mov 가 count 를 eax 로 가져오고, add 가 eax 에 1 을 더하고, 다시 mov 가 eax 를 count 에 쓴다. 잠금은 저절로 생기지 않고, 레지스터 저장과 복원은 문맥 교환 때 운영체제가 하는 일이다.",
      en: "mov brings count into eax, add adds 1 to eax, and another mov writes eax back to count. No lock appears by itself, and saving and restoring registers is what the operating system does on a context switch.",
    },
  },
  {
    prompt: {
      ko: "count 는 50 이다. T1 이 읽고 더해 eax 가 51 이 된 순간 인터럽트로 밀려나고, T2 가 세 명령을 모두 실행한다. 그 뒤 T1 이 돌아와 쓰기를 마치면 count 는?",
      en: "count is 50. T1 reads and adds so its eax is 51, then an interrupt switches it out and T2 runs all three instructions. When T1 comes back and finishes its write, what is count?",
    },
    choices: [
      { ko: "51", en: "51" },
      { ko: "52", en: "52" },
      { ko: "50", en: "50" },
      { ko: "102", en: "102" },
    ],
    answer: 0,
    explanation: {
      ko: "T2 는 아직 50 인 count 를 읽어 51 을 쓴다. T1 은 저장해 둔 eax 51 을 되살려 그대로 쓴다. 두 번 더했지만 51 이고, T2 의 증가가 지워진다. OSTEP 그림 26.7 의 차례다.",
      en: "T2 reads count while it is still 50 and writes 51. T1 gets its saved eax of 51 back and writes it as is. Two increments ran, but count is 51 and T2's increment is erased. This is the trace of OSTEP Figure 26.7.",
    },
  },
  {
    prompt: {
      ko: "실험에서 메모리에 바로 더하는 한 명령(addl, lock 없음)은 CPU 하나에서는 한 번도 잃지 않았지만 CPU 넷에서는 잃었다. 까닭으로 맞는 것은?",
      en: "In the experiment, the single instruction that adds straight to memory (addl, no lock) never lost an increment on one CPU but did on four CPUs. Why?",
    },
    choices: [
      {
        ko: "CPU 가 넷이면 컴파일러가 addl 을 세 명령으로 바꾼다",
        en: "With four CPUs the compiler turns addl into three instructions",
      },
      {
        ko: "CPU 가 하나면 운영체제가 addl 앞뒤를 잠근다",
        en: "With one CPU the operating system locks around addl",
      },
      {
        ko: "CPU 가 넷이면 캐시가 꺼진다",
        en: "With four CPUs the caches are turned off",
      },
      {
        ko: "인터럽트는 명령 경계에서만 받으니 논리 CPU 하나에서는 addl 한 명령이 쪼개지지 않지만, CPU 가 여럿이면 다른 CPU 가 그 명령의 읽기와 쓰기 사이에 같은 메모리를 다룰 수 있다",
        en: "Interrupts are taken only on instruction boundaries, so one logical CPU does not split a single addl, but with several CPUs another CPU can touch the same memory between that instruction's read and write",
      },
    ],
    answer: 3,
    explanation: {
      ko: "CPU 하나에서 계산만 하던 스레드가 밀려나는 것은 인터럽트 때문이고, 인터럽트는 명령과 명령 사이에서만 받는다. CPU 가 여럿이면 두 CPU 가 정말로 같은 때에 같은 메모리를 읽고 쓸 수 있으므로 lock 접두사가 있어야 원자적이다.",
      en: "On one CPU a thread that is only computing is switched out by an interrupt, and interrupts are taken only between instructions. With several CPUs, two CPUs can really read and write the same memory at the same time, so the lock prefix is needed for atomicity.",
    },
  },
  {
    prompt: {
      ko: "여러 동작을 원자적으로 묶는다는 것은 무슨 뜻인가?",
      en: "What does it mean to make a group of actions atomic?",
    },
    choices: [
      { ko: "아주 빨리 끝나게 한다", en: "They finish very quickly" },
      {
        ko: "다른 쪽이 보기에 모두 일어났거나 하나도 일어나지 않았고, 중간 모습은 보이지 않는다",
        en: "To everyone else, either all of them happened or none did, and no in-between state is visible",
      },
      { ko: "코드를 한 줄로 쓴다", en: "They are written as one line of code" },
      { ko: "커널 모드에서 실행한다", en: "They run in kernel mode" },
    ],
    answer: 1,
    explanation: {
      ko: "OSTEP 은 이것을 전부 아니면 전혀로 설명한다. 한 줄로 쓴 코드도 세 명령이 될 수 있고, 빠르기나 실행 모드는 원자성과 상관이 없다.",
      en: "OSTEP puts it as all or nothing. Even a single line of code can become three instructions, and speed or execution mode has nothing to do with atomicity.",
    },
  },
];
