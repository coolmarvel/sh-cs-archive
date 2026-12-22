// 조건 변수: 잠금을 놓고 잠들기 확인 퀴즈 (레슨 condition-variable-basics).
import type { QuizQuestion } from "@/lib/quiz";

export const CONDITION_VARIABLE_BASICS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "pthread_cond_wait(cv, m) 가 조건 변수 cv 뿐 아니라 뮤텍스 m 을 함께 인자로 받는 가장 중요한 까닭은?",
      en: "What is the main reason pthread_cond_wait(cv, m) takes both the condition variable cv and mutex m?",
    },
    choices: [
      {
        ko: "잠금 m 을 푸는 일과 cv 대기열에서 잠드는 일을 원자적으로 묶어 잃어버린 깨우기를 막기 위해",
        en: "To atomically release m and go to sleep on cv so a signal cannot be lost in between",
      },
      {
        ko: "잠든 동안에도 스레드가 m 을 계속 쥐고 있게 하기 위해",
        en: "To keep m locked by the sleeping thread while it waits",
      },
      {
        ko: "스레드가 쥐고 있는 프로세스 안의 모든 뮤텍스를 한꺼번에 풀어 주기 위해",
        en: "To release every mutex the calling thread currently holds",
      },
      {
        ko: "조건 변수 내부의 정수 값을 1 줄이기 위해",
        en: "To decrement an integer counter stored inside the condition variable",
      },
    ],
    answer: 0,
    explanation: {
      ko: "잠금 해제와 잠들기가 떨어져 있으면 그 짧은 틈에 다른 스레드가 상태를 바꾸고 signal 을 불러 신호가 사라질 수 있다. wait(cv, m) 는 m 해제와 cv 잠듦을 원자적으로 수행하고, 깨어난 뒤에는 m 을 다시 얻고 돌아온다. 넘긴 m 하나만 놓으며 바깥의 다른 잠금은 놓지 않는다.",
      en: "If unlocking m and sleeping on cv were separate steps, another thread could update state and signal in the gap, causing a lost wakeup. wait(cv, m) combines unlock and sleep atomically and re-acquires m before returning; it releases only the mutex m passed to it.",
    },
  },
  {
    prompt: {
      ko: "기다리는 스레드가 아무도 없는 상태에서 pthread_cond_signal(cv) 를 부른 뒤, 이어서 한 스레드가 200 ms 시간 제한으로 pthread_cond_timedwait 를 불렀다. 결과는?",
      en: "With no threads waiting, one thread calls pthread_cond_signal(cv), and afterwards another thread calls pthread_cond_timedwait with a 200 ms timeout. What happens?",
    },
    choices: [
      {
        ko: "앞서 보낸 신호가 저장되어 있으므로 0 ms 만에 바로 돌아온다",
        en: "It returns in 0 ms because the earlier signal was stored",
      },
      {
        ko: "먼저 보낸 신호는 사라졌으므로 200 ms 를 기다린 뒤 ETIMEDOUT 으로 돌아온다",
        en: "The earlier signal vanished, so it waits the full 200 ms and returns ETIMEDOUT",
      },
      {
        ko: "기다리는 스레드가 없었으므로 앞선 signal 호출이 EAGAIN 오류를 돌려준다",
        en: "The earlier signal call fails with EAGAIN because nobody was waiting",
      },
      {
        ko: "세마포어와 똑같이 1 회에 한해 신호를 기억한다",
        en: "Like a semaphore, it remembers up to one pending signal",
      },
    ],
    answer: 1,
    explanation: {
      ko: "조건 변수는 세마포어와 달리 값을 기억하지 않는다. 기다리는 스레드가 없을 때 부른 signal 은 아무 일도 일어나지 않고 사라지며(오류도 아님), 실험에서도 뒤의 timedwait 는 200.1 ms 를 기다린 뒤 ETIMEDOUT 을 돌려주었다.",
      en: "Unlike a semaphore, a condition variable remembers nothing. Calling signal with no waiters succeeds with no effect, and in the experiment the later timed wait waited 200.1 ms and returned ETIMEDOUT.",
    },
  },
  {
    prompt: {
      ko: "생산자 P 가 잠금 m 을 쥔 채 signal(cv) 를 불렀고 아직 unlock(m) 을 실행하지 않았다. 이때 cv 에서 깨어난 소비자 C 의 상태는?",
      en: "Producer P calls signal(cv) while holding mutex m and has not called unlock(m) yet. What is consumer C doing right after waking from cv?",
    },
    choices: [
      {
        ko: "곧바로 wait(cv, m) 에서 돌아와 P 와 동시에 임계 구역을 실행한다",
        en: "It returns from wait(cv, m) at once and runs the critical section alongside P",
      },
      {
        ko: "P 가 m 을 놓을 때까지 m 을 다시 얻으려 기다린다",
        en: "It waits to re-acquire m until P unlocks m",
      },
      {
        ko: "m 을 얻지 못해 EBUSY 오류를 받고 wait 에서 돌아온다",
        en: "It returns from wait with EBUSY because m is still held",
      },
      {
        ko: "P 의 unlock(m) 이 강제로 취소되고 C 가 m 을 빼앗는다",
        en: "P loses m immediately and C preempts the critical section",
      },
    ],
    answer: 1,
    explanation: {
      ko: "wait(cv, m) 은 반드시 m 을 다시 얻은 뒤에야 돌아온다. 따라서 P 가 signal(cv) 를 불러도 P 가 unlock(m) 으로 잠금을 놓기 전까지는 C 가 임계 구역으로 들어가지 못하고 m 을 기다린다.",
      en: "wait(cv, m) must re-acquire m before returning. Even after P calls signal(cv), C waits for m until P calls unlock(m).",
    },
  },
  {
    prompt: {
      ko: "스레드 T1 이 바깥 잠금 m2 를 잠근 뒤 안쪽 잠금 m 을 잠그고 pthread_cond_wait(cv, m) 을 불렀다. 이때 잠드는 동안 m2 와 m 의 상태는?",
      en: "Thread T1 locks outer mutex m2, then inner mutex m, and calls pthread_cond_wait(cv, m). What are the states of m2 and m while T1 sleeps?",
    },
    choices: [
      {
        ko: "m 과 m2 모두 원자적으로 풀린다",
        en: "Both m and m2 are released atomically",
      },
      {
        ko: "m 만 풀리고 m2 는 T1 이 쥔 채 잠들어 교착 위험이 생긴다",
        en: "Only m is released; m2 stays held by T1, risking deadlock",
      },
      {
        ko: "m2 만 풀리고 m 은 T1 이 쥔 채 잠든다",
        en: "Only m2 is released while m stays locked",
      },
      {
        ko: "pthread_cond_wait 가 중첩 잠금을 감지하고 EDEADLK 을 돌려준다",
        en: "pthread_cond_wait detects nested locks and returns EDEADLK",
      },
    ],
    answer: 1,
    explanation: {
      ko: "pthread_cond_wait(cv, m) 는 인자로 넘긴 m 하나만 풀어 준다. 바깥의 m2 는 그대로 잠겨 있으므로, 깨워 줄 스레드가 m2 를 필요로 하면 영원히 멈추는 교착 상태가 된다.",
      en: "pthread_cond_wait(cv, m) releases only the mutex m passed to it. Outer lock m2 remains locked, so if the signaling thread needs m2, the program deadlocks.",
    },
  },
];
