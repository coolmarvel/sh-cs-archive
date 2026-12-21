// 잠금을 쥔 채 사라지면 확인 퀴즈 (레슨 lock-owner-death).
import type { QuizQuestion } from "@/lib/quiz";

export const LOCK_OWNER_DEATH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "튼튼하지 않은(기본값 STALLED) 뮤텍스 m 을 쥔 T1 이 풀지 않고 끝났다. 그 뒤 T2 가 lock(m) 을 부르면?",
      en: "T1 held a non-robust mutex m (the default, STALLED) and ended without unlocking. What happens when T2 then calls lock(m)?",
    },
    choices: [
      {
        ko: "주인이 없으니 m 이 저절로 풀려 T2 가 바로 얻는다",
        en: "With no owner left, m unlocks by itself and T2 gets it at once",
      },
      {
        ko: "EOWNERDEAD 와 함께 T2 가 m 을 얻는다",
        en: "T2 gets m together with EOWNERDEAD",
      },
      {
        ko: "m 은 잠긴 채 남아 T2 는 끝없이 기다린다",
        en: "m stays locked and T2 waits forever",
      },
      {
        ko: "lock(m) 이 EINTR 로 돌아온다",
        en: "lock(m) returns EINTR",
      },
    ],
    answer: 2,
    explanation: {
      ko: "기본값 PTHREAD_MUTEX_STALLED 에서는 주인이 끝나도 아무 일도 하지 않아, 아무도 풀 수 없으면 교착에 이른다. 실험에서도 주인이 끝난 뒤 잠금 값은 1 그대로였고 trylock 은 EBUSY 였다. EOWNERDEAD 는 튼튼한 뮤텍스에서만 돌아오고, POSIX 는 이 함수들이 EINTR 을 돌려주지 않는다고 정한다.",
      en: "With the default PTHREAD_MUTEX_STALLED nothing happens when the owner ends, so the result is a deadlock if nobody can unlock. In the experiment the lock value stayed 1 after the owner ended and trylock got EBUSY. EOWNERDEAD only comes from robust mutexes, and POSIX says these functions do not return EINTR.",
    },
  },
  {
    prompt: {
      ko: "튼튼한 뮤텍스에서 lock(m) 이 EOWNERDEAD 를 돌려줬다. 이 스레드가 할 일로 맞는 것은?",
      en: "On a robust mutex, lock(m) returned EOWNERDEAD. What should this thread do?",
    },
    choices: [
      {
        ko: "m 을 얻은 상태이니, 자료를 고치고 pthread_mutex_consistent 를 부른 뒤 푼다",
        en: "It holds m, so it repairs the data, calls pthread_mutex_consistent and then unlocks",
      },
      {
        ko: "m 을 얻지 못했으니 잠시 뒤 lock(m) 을 다시 부른다",
        en: "It did not get m, so it calls lock(m) again a little later",
      },
      {
        ko: "곧바로 unlock(m) 을 불러 다음 스레드에게 넘긴다",
        en: "It calls unlock(m) right away to hand m to the next thread",
      },
      {
        ko: "pthread_mutex_destroy 로 m 을 없애고 새로 만든다",
        en: "It destroys m with pthread_mutex_destroy and creates a new one",
      },
    ],
    answer: 0,
    explanation: {
      ko: "EOWNERDEAD 는 잠금을 얻었다는 뜻이고, 지키던 자료를 고칠 차례가 함께 넘어온다. 고친 뒤 consistent 를 부르고 풀면 다시 보통처럼 쓴다. consistent 없이 바로 풀면 실험처럼 그 뒤 잠그기가 모두 ENOTRECOVERABLE 이 되어 뮤텍스를 영원히 못 쓴다.",
      en: "EOWNERDEAD means the lock was acquired, along with the job of repairing the data it protects. After repairing, call consistent and unlock, and the mutex works normally again. Unlocking right away without consistent makes every later lock return ENOTRECOVERABLE, as in the experiment, and the mutex is unusable for good.",
    },
  },
  {
    prompt: {
      ko: "주인이 쥔 채 끝난 m 을 clocklock 으로 기다리며 CLOCK_MONOTONIC 으로 1 초 한도를 줬다. 한도가 차서 ETIMEDOUT 이 돌아오면 m 은 어떻게 되나?",
      en: "A thread waits with clocklock, with a 1 second limit on CLOCK_MONOTONIC, for an m whose owner ended holding it. When the limit runs out and ETIMEDOUT comes back, what happens to m?",
    },
    choices: [
      {
        ko: "운영체제가 주인에게서 m 을 빼앗아 풀어 준다",
        en: "The OS takes m away from its owner and unlocks it",
      },
      {
        ko: "기다리던 스레드가 대신 주인이 된다",
        en: "The waiting thread becomes the owner instead",
      },
      {
        ko: "m 은 튼튼한 뮤텍스로 바뀐다",
        en: "m turns into a robust mutex",
      },
      {
        ko: "m 은 그대로 잠겨 있고, 기다리던 스레드만 기다림을 끝낸다",
        en: "m stays locked; only the waiting thread stops waiting",
      },
    ],
    answer: 3,
    explanation: {
      ko: "한도는 기다림에 끝을 줄 뿐 잠금을 풀지 않는다. 실험에서 주인이 쥔 채 끝난 뮤텍스에 1 초 기다림을 25 번 잇달아 불렀더니 모두 ETIMEDOUT 이었다. 앞의 기다림이 끝난 뒤에도 m 은 잠긴 채였다는 뜻이다. 한도 덕에 알아챘으니 기록을 남기고 그 일을 포기하는 식으로 다룬다.",
      en: "A limit only ends the wait; it does not release the lock. In the experiment, 25 back-to-back 1 second waits on a mutex whose owner had ended holding it all returned ETIMEDOUT, so m was still locked after each one. The limit lets you notice, and you handle it by, for example, logging it and giving up that work.",
    },
  },
  {
    prompt: {
      ko: "POSIX 가 튼튼한 뮤텍스의 EOWNERDEAD 를 반드시(shall) 알리라고 정한 경우는?",
      en: "In which case does POSIX require (shall) a robust mutex to report EOWNERDEAD?",
    },
    choices: [
      {
        ko: "주인 스레드가 함수에서 일찍 돌아오며 풀기를 잊었을 때",
        en: "When the owner thread returns early from a function and forgets to unlock",
      },
      {
        ko: "잠금을 쥔 주인이 든 프로세스가 끝났을 때",
        en: "When the process containing the owner terminates while holding the lock",
      },
      {
        ko: "주인 스레드만 끝나고 프로세스는 계속 돌 때",
        en: "When only the owner thread ends and the process keeps running",
      },
      {
        ko: "기다리던 스레드의 timedlock 한도가 찼을 때",
        en: "When a waiting thread's timedlock limit runs out",
      },
    ],
    answer: 1,
    explanation: {
      ko: "POSIX 는 주인이 든 프로세스가 끝나면 반드시 알리고, 스레드만 끝나면 알려도 된다(may)고 정한다. 해설은 튼튼한 뮤텍스가 프로세스 사이에 함께 쓰는 자료를 위한 것이고, 한 프로세스 안에서는 스레드가 정리 함수로 스스로 정리할 수 있다고 한다. 주인이 살아 있으면 풀기를 잊어도 주인 죽음은 아니다.",
      en: "POSIX requires notification when the process containing the owner terminates, and only allows it (may) when just the thread ends. The rationale says robust mutexes are for data shared between processes, and that inside one process the threads can clean up themselves with cleanup handlers. An owner that is still alive but forgot to unlock has not died.",
    },
  },
];
