// 조건 변수는 왜 if 가 아니라 while 인가 확인 퀴즈 (레슨 mesa-semantics-and-while).
import type { QuizQuestion } from "@/lib/quiz";

export const MESA_SEMANTICS_AND_WHILE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "생산자 하나와 소비자 둘이 쓰는 버퍼에서 소비자가 if (count == 0) wait(cv, m) 으로 기다린다. 왜 빈 버퍼에서 꺼내는 사고가 날 수 있나?",
      en: "In a buffer shared by one producer and two consumers, consumers wait with if (count == 0) wait(cv, m). Why can a consumer still read from an empty buffer?",
    },
    choices: [
      {
        ko: "signal 을 받은 소비자가 m 을 다시 얻기 전에 다른 소비자가 먼저 m 을 얻어 값을 가져갈 수 있는데, if 는 조건을 다시 확인하지 않기 때문이다",
        en: "Another consumer can acquire m and take the item before the woken consumer gets m back, and if does not re-check the condition",
      },
      {
        ko: "wait(cv, m) 가 m 을 놓지 않아 생산자가 값을 넣지 못하기 때문이다",
        en: "Because wait(cv, m) fails to release m so the producer cannot insert an item",
      },
      {
        ko: "signal(cv) 가 버퍼의 값을 자동으로 지우기 때문이다",
        en: "Because signal(cv) clears the buffer slot automatically",
      },
      {
        ko: "broadcast 를 쓰지 않고 signal 을 썼기 때문이며, broadcast 로 바꾸면 if 로도 안전하다",
        en: "Only because signal was used; switching to broadcast makes if safe",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 그림 30.9 의 상황이다. Mesa 의미론에서 signal 은 상태가 바뀌었다는 힌트일 뿐이며, 깨어난 C1 이 m 을 얻기 전에 C2 가 먼저 들어와 값을 가져갈 수 있다. 실험에서도 if 판은 broadcast 와 signal 모두 5번 전부 언더플로가 났다.",
      en: "This is OSTEP Figure 30.9. Under Mesa semantics, a signal is only a hint; C2 can acquire m and steal the item before C1 runs. In the experiment, the if version underflowed 5 out of 5 times with both broadcast and signal.",
    },
  },
  {
    prompt: {
      ko: "Mesa 의미론에 대한 설명으로 맞는 것은?",
      en: "Which statement accurately describes Mesa semantics?",
    },
    choices: [
      {
        ko: "signal 을 부르면 잠금과 CPU 가 깨어난 스레드에게 즉시 넘어가 상태가 변하지 않음을 보장한다",
        en: "Calling signal immediately transfers the lock and CPU to the woken thread so the state cannot change",
      },
      {
        ko: "signal 은 상태가 바뀌었을 수 있다는 힌트일 뿐, 깨어난 스레드가 달릴 때 그 상태가 유지된다는 보장은 없다",
        en: "Calling signal is only a hint that state may have changed, with no guarantee it still holds when the woken thread runs",
      },
      {
        ko: "조건 변수마다 반드시 스레드가 하나만 기다릴 수 있다",
        en: "Only one thread at a time may wait on a condition variable",
      },
      {
        ko: "POSIX 는 Mesa 의미론이 아니라 Hoare 의미론을 따른다",
        en: "POSIX follows Hoare semantics rather than Mesa semantics",
      },
    ],
    answer: 1,
    explanation: {
      ko: "신호와 동시에 제어권을 넘겨 상태를 보장하는 쪽이 Hoare 의미론이고, 신호를 힌트로만 다루어 깨어난 뒤 while 로 다시 확인하게 하는 쪽이 Mesa 의미론이다. POSIX 를 포함한 거의 모든 실제 시스템이 Mesa 의미론을 쓴다.",
      en: "Hoare semantics transfers control immediately to guarantee the state; Mesa semantics treats a signal as a hint and requires re-checking in a while loop. Almost all real systems, including POSIX, use Mesa semantics.",
    },
  },
  {
    prompt: {
      ko: "생산자 하나, 소비자 하나뿐인 프로그램에서도 조건 변수의 대기를 if 가 아니라 while 로 써야 하는 까닭은?",
      en: "Why must you still use while instead of if even when there is only one producer and one consumer?",
    },
    choices: [
      {
        ko: "POSIX 명세상 알림 없이도 wait 가 돌아오는 가짜 깨어남(spurious wakeup)이 일어날 수 있기 때문이다",
        en: "POSIX allows spurious wakeups where wait returns even without any signal or broadcast",
      },
      {
        ko: "생산자가 자기 자신이 넣은 값을 가로채기 때문이다",
        en: "Because the producer might steal the item it just inserted",
      },
      {
        ko: "컴파일러가 if 문 안의 pthread_cond_wait 를 문법 오류로 막기 때문이다",
        en: "Because compilers reject pthread_cond_wait inside an if statement as a syntax error",
      },
      {
        ko: "while 을 쓰면 wait(cv, m) 를 부를 때 뮤텍스 m 을 잠그지 않아도 되기 때문이다",
        en: "Because using while removes the need to hold mutex m around wait(cv, m)",
      },
    ],
    answer: 0,
    explanation: {
      ko: "소비자가 하나뿐이어도 POSIX pthread_cond_wait 는 signal 이나 broadcast 없이 돌아오는 가짜 깨어남을 허용한다. 따라서 wait 에서 돌아왔을 때 조건이 정말 참인지 while 로 다시 확인해야 안전하다.",
      en: "Even with a single consumer, POSIX pthread_cond_wait permits spurious wakeups with no signal. Always re-checking the condition in a while loop protects against them.",
    },
  },
  {
    prompt: {
      ko: "C1 이 while (count == 0) wait(cv, m) 안에서 깨어나 m 을 다시 얻었지만 그사이 C2 가 값을 가져가 count 가 다시 0 이 되었다. C1 의 다음 동작은?",
      en: "C1 wakes inside while (count == 0) wait(cv, m) and re-acquires m, only to find count is 0 again because C2 took the item. What does C1 do next?",
    },
    choices: [
      {
        ko: "빈 버퍼에서 꺼내고 오류 코드를 돌려준다",
        en: "It removes from the empty buffer and returns an error code",
      },
      {
        ko: "while 조건 count == 0 이 여전히 참이므로 다시 wait(cv, m) 으로 들어가 m 을 놓고 잠든다",
        en: "Because count == 0 is still true, the while loop calls wait(cv, m) again, releasing m and sleeping",
      },
      {
        ko: "m 을 쥔 채로 count 가 1 이 될 때까지 바쁜 대기를 한다",
        en: "It busy-waits while holding m until count becomes 1",
      },
      {
        ko: "자동으로 C2 에게서 값을 되돌려 받는다",
        en: "It automatically takes the item back from C2",
      },
    ],
    answer: 1,
    explanation: {
      ko: "while 반복문은 wait 에서 돌아온 직후 조건 count == 0 을 다시 검사한다. 여전히 0 이므로 반복 본문으로 다시 들어가 wait(cv, m) 를 호출하고 m 을 놓으며 안전하게 잠든다.",
      en: "Right after wait returns, the while loop re-evaluates count == 0. Since it is still 0, C1 calls wait(cv, m) again, releasing m and going back to sleep safely.",
    },
  },
];
