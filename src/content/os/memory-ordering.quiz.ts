// 쓴 차례와 보이는 차례 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const MEMORY_ORDERING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "CPU 둘에서 T1 은 x = 1 뒤 r1 = y, T2 는 y = 1 뒤 r2 = x 를 돌렸더니 r1 = 0, r2 = 0 이 나왔습니다. 무엇이 일어났나요?",
      en: "On two CPUs, T1 runs x = 1 then r1 = y, and T2 runs y = 1 then r2 = x. The result is r1 = 0, r2 = 0. What happened?",
    },
    choices: [
      {
        ko: "두 쓰기가 각자의 저장 버퍼에 머무는 동안 두 읽기가 메모리의 옛 값을 읽었다",
        en: "Both writes were still in their store buffers while both reads took the old values from memory",
      },
      {
        ko: "한 CPU 의 쓰기들이 다른 CPU 마다 서로 다른 차례로 보였다",
        en: "One CPU's writes were seen in a different order by each of the other CPUs",
      },
      {
        ko: "두 스레드가 CPU 하나에서 번갈아 돌았다",
        en: "The two threads took turns on a single CPU",
      },
      {
        ko: "메모리가 두 쓰기를 모두 잃어버렸다",
        en: "Memory lost both writes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "쓰기는 먼저 그 CPU 의 저장 버퍼에 들어가고, 버퍼의 쓰기는 다른 CPU 의 읽기에 보이지 않는다. 두 읽기가 그동안 메모리의 0 을 가져가고 쓰기는 나중에 메모리에 닿는다. 한 CPU 의 쓰기는 모든 CPU 에 같은 차례로 보이며, CPU 하나에서는 이 결과가 나오지 않았다.",
      en: "A write first goes into its CPU's store buffer, where other CPUs cannot see it. Both reads take the 0 from memory meanwhile, and the writes reach memory later. One CPU's writes are seen in the same order by all CPUs, and on a single CPU this result never appeared.",
    },
  },
  {
    prompt: {
      ko: "x86 의 메모리 순서 규칙에서 차례가 바뀔 수 있는 짝은 무엇인가요?",
      en: "Under the x86 memory-ordering rules, which pair may be reordered?",
    },
    choices: [
      { ko: "읽기 뒤의 읽기", en: "A read followed by another read" },
      { ko: "쓰기 뒤의 쓰기", en: "A write followed by another write" },
      {
        ko: "쓰기 뒤에 다른 주소를 읽는 읽기",
        en: "A write followed by a read of a different location",
      },
      {
        ko: "쓰기 뒤에 같은 주소를 읽는 읽기",
        en: "A write followed by a read of the same location",
      },
    ],
    answer: 2,
    explanation: {
      ko: "Intel 설명서는 읽기가 다른 주소에 쓴 앞의 쓰기와는 차례가 바뀔 수 있지만 같은 주소에 쓴 앞의 쓰기와는 바뀌지 않는다고 적는다. 같은 주소라면 자기 버퍼의 값을 받는다. 읽기끼리, 쓰기끼리, 읽기 뒤의 쓰기는 차례를 지킨다.",
      en: "Intel's manual says a read may be reordered with an older write to a different location but not with an older write to the same location, where it gets the value from its own buffer. Reads with reads, writes with writes, and a write after a read keep their order.",
    },
  },
  {
    prompt: {
      ko: "T1 이 data = 42 를 쓰고 unlock(m) 한 뒤 T2 가 lock(m) 하고 data 를 읽으면 42 가 보장되는 까닭은?",
      en: "T1 writes data = 42 and calls unlock(m); then T2 calls lock(m) and reads data. Why is 42 guaranteed?",
    },
    choices: [
      {
        ko: "잠금이 걸린 동안에는 다른 CPU 가 모두 멈추기 때문이다",
        en: "Because every other CPU stops while the lock is held",
      },
      {
        ko: "POSIX 가 잠그기와 풀기에 메모리를 맞추라고 요구하고, x86 의 구현은 쓰기 차례 규칙과 잠금 명령으로 그 요구를 지키기 때문이다",
        en: "Because POSIX requires lock and unlock to synchronize memory, and the x86 implementation meets that with the write-ordering rules and locked instructions",
      },
      {
        ko: "data 와 잠금 낱말 m 이 같은 주소에 있기 때문이다",
        en: "Because data and the lock word m live at the same address",
      },
      {
        ko: "unlock(m) 이 data 를 다른 스레드의 레지스터로 곧장 보내기 때문이다",
        en: "Because unlock(m) sends data straight into the other thread's register",
      },
    ],
    answer: 1,
    explanation: {
      ko: "POSIX 는 pthread_mutex_lock 과 pthread_mutex_unlock 이 메모리를 맞추라고 요구한다. 실험의 glibc 는 잠글 때 lock cmpxchg, 풀 때 xchg 를 썼다. x86 에서는 쓰기끼리 차례가 바뀌지 않고 잠금 명령은 버퍼부터 비우니, 풀기 전의 쓰기가 잠금 낱말보다 먼저 메모리에 닿는다. 그래서 풀기, 잠그기로 이어진 앞뒤 관계가 생긴다.",
      en: "POSIX requires pthread_mutex_lock and pthread_mutex_unlock to synchronize memory. The glibc in the experiment used lock cmpxchg to lock and xchg to unlock. On x86 writes are not reordered with each other and a locked instruction drains the buffer first, so the writes before the unlock reach memory before the lock word does. That is how the unlock-then-lock ordering is made.",
    },
  },
  {
    prompt: {
      ko: "두 스레드가 같은 변수를 만지는데 하나는 원자적이지 않은 쓰기이고, 어느 쪽도 다른 쪽보다 먼저라는 앞뒤 관계가 없습니다. POSIX 는 이것을 어떻게 보나요?",
      en: "Two threads touch the same variable, one with a non-atomic write, and neither access happens before the other. How does POSIX treat this?",
    },
    choices: [
      {
        ko: "늘 나중에 쓴 값이 보이도록 운영체제가 맞춘다",
        en: "The operating system makes sure the later write is always seen",
      },
      {
        ko: "운영체제가 저절로 잠금을 걸어 준다",
        en: "The operating system adds a lock automatically",
      },
      {
        ko: "두 스레드를 CPU 하나로 모아 돌린다",
        en: "Both threads are moved onto one CPU",
      },
      {
        ko: "데이터 경쟁이라 부르고 동작을 정의하지 않는다",
        en: "It calls it a data race, and the behavior is undefined",
      },
    ],
    answer: 3,
    explanation: {
      ko: "POSIX 의 메모리 규칙은 서로 다른 스레드의 충돌하는 두 동작 가운데 적어도 하나가 원자적이지 않고 어느 쪽도 먼저가 아니면 데이터 경쟁이며, 그 결과는 정의되지 않은 동작이라고 적는다. 잠금 같은 동기화가 앞뒤 관계를 만들어 이를 막는다.",
      en: "POSIX's memory rules say that two conflicting actions in different threads, at least one not atomic, with neither happening before the other, form a data race, and the behavior is undefined. Synchronization such as a lock creates the ordering that prevents it.",
    },
  },
];
