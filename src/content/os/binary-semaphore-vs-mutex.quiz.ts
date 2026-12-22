// 이진 세마포어와 뮤텍스의 차이 확인 퀴즈 (레슨 binary-semaphore-vs-mutex).
import type { QuizQuestion } from "@/lib/quiz";

export const BINARY_SEMAPHORE_VS_MUTEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "초깃값이 1 인 POSIX 세마포어 s 를 잠금처럼 쓰던 코드가 실수로 sem_wait 없이 sem_post(s) 를 두 번 더 불렀다. 그 뒤 sem_getvalue(s) 가 돌려주는 값은?",
      en: "Code using a POSIX semaphore s initialized to 1 as a lock accidentally calls sem_post(s) twice more without sem_wait(s). What does sem_getvalue(s) return?",
    },
    choices: [
      {
        ko: "1. 이진 세마포어는 초깃값 1 을 넘지 못한다",
        en: "1, because a binary semaphore cannot exceed its initial value of 1",
      },
      {
        ko: "0. 주인이 아닌 호출이라 무시되고 값이 0 으로 초기화된다",
        en: "0, because non-owner posts are ignored and reset the semaphore",
      },
      {
        ko: "3. sem_post 는 부를 때마다 값을 1 씩 올린다",
        en: "3, because every sem_post increments the value by 1",
      },
      {
        ko: "오류 EPERM 이 나서 sem_post 가 실패한다",
        en: "None: sem_post fails with EPERM",
      },
    ],
    answer: 2,
    explanation: {
      ko: "POSIX 세마포어에는 이진 세마포어 전용 상한이나 주인 검사가 없다. sem_post 는 부를 때마다 값을 1 씩 올려 실험에서도 1 에서 3 이 되었고 반환값은 0(성공)이었다. 이제 스레드 셋이 동시에 임계 구역에 들어갈 수 있다.",
      en: "POSIX semaphores have neither a binary cap of 1 nor an ownership check. Each sem_post increments the count, leaving 3 in the experiment with no error. Up to three threads can now enter the critical section together.",
    },
  },
  {
    prompt: {
      ko: "스레드 T1 이 잠금을 쥔 상태에서 다른 스레드 T2 가 실수로 풀기를 불렀다. 이진 세마포어와 PTHREAD_MUTEX_ERRORCHECK 뮤텍스의 결과로 맞는 것은?",
      en: "While thread T1 holds the lock, another thread T2 mistakenly tries to unlock it. What happens with a binary semaphore versus a PTHREAD_MUTEX_ERRORCHECK mutex?",
    },
    choices: [
      {
        ko: "둘 다 EPERM 으로 거절한다",
        en: "Both reject the call with EPERM",
      },
      {
        ko: "이진 세마포어는 성공해 값이 1 이 되고, ERRORCHECK 뮤텍스는 EPERM 으로 거절한다",
        en: "The binary semaphore succeeds and becomes 1; the ERRORCHECK mutex rejects it with EPERM",
      },
      {
        ko: "이진 세마포어는 T2 를 잠재우고, ERRORCHECK 뮤텍스는 성공한다",
        en: "The binary semaphore puts T2 to sleep; the ERRORCHECK mutex succeeds",
      },
      {
        ko: "둘 다 성공하지만 ERRORCHECK 뮤텍스만 경고를 남긴다",
        en: "Both succeed, with only the ERRORCHECK mutex logging a warning",
      },
    ],
    answer: 1,
    explanation: {
      ko: "세마포어에는 주인이 없어 T2 의 sem_post 가 그대로 성공해 값이 0 에서 1 로 올라간다. 반면 ERRORCHECK 뮤텍스는 주인을 기록하므로 T1 이 아닌 T2 가 pthread_mutex_unlock 을 부르면 EPERM 을 돌려주고 잠금을 유지한다.",
      en: "A semaphore tracks no owner, so T2's sem_post succeeds and raises the value from 0 to 1. An ERRORCHECK mutex records T1 as owner, so T2's pthread_mutex_unlock fails with EPERM and leaves the lock held.",
    },
  },
  {
    prompt: {
      ko: "세마포어에 우선순위 상속(priority inheritance)을 적용할 수 없는 근본적인 까닭은?",
      en: "Why can priority inheritance not be applied to a semaphore?",
    },
    choices: [
      {
        ko: "세마포어에는 주인이 없어 어느 스레드의 우선순위를 올려야 할지 커널이 알 수 없기 때문이다",
        en: "A semaphore has no owner, so the kernel cannot know which thread's priority to boost",
      },
      {
        ko: "세마포어는 늘 스핀락으로 구현되어 잠들지 않기 때문이다",
        en: "Because semaphores are always implemented as spinlocks and never sleep",
      },
      {
        ko: "세마포어는 스레드 하나 안에서만 쓸 수 있기 때문이다",
        en: "Because semaphores can only be used inside a single thread",
      },
      {
        ko: "sem_wait 가 우선순위가 가장 낮은 스레드만 통과시키기 때문이다",
        en: "Because sem_wait only lets the lowest-priority thread pass",
      },
    ],
    answer: 0,
    explanation: {
      ko: "우선순위 상속은 높은 우선순위 스레드가 기다리는 잠금의 주인 스레드에게 높은 우선순위를 잠시 빌려주는 기법이다. 세마포어에는 주인이 없고 앞으로 어느 스레드가 sem_post 를 부를지 커널이 알 수 없으므로 적용할 수 없다.",
      en: "Priority inheritance temporarily lends a waiting high-priority thread's priority to the lock's owner. Because a semaphore has no owner and the kernel cannot know which thread will call sem_post, priority inheritance cannot work.",
    },
  },
  {
    prompt: {
      ko: "상호 배제와 스레드 간 신호(순서 맞추기)에 알맞은 도구 짝으로 맞는 것은?",
      en: "Which pairing of synchronization tools matches mutual exclusion and cross-thread signaling?",
    },
    choices: [
      {
        ko: "상호 배제는 초깃값 0 세마포어, 신호는 ERRORCHECK 뮤텍스",
        en: "Initial-0 semaphore for mutual exclusion, ERRORCHECK mutex for signaling",
      },
      {
        ko: "둘 다 이진 세마포어를 쓰는 것이 뮤텍스보다 안전하다",
        en: "Binary semaphores are safer than mutexes for both",
      },
      {
        ko: "상호 배제는 뮤텍스, 자원 개수 세기와 다른 스레드 깨우기(신호)는 세마포어",
        en: "Mutex for mutual exclusion, semaphore for counting resources and waking another thread",
      },
      {
        ko: "시그널 처리기 안에서는 뮤텍스만 부를 수 있고 sem_post 는 금지된다",
        en: "Only a mutex can be called inside a signal handler, while sem_post is forbidden",
      },
    ],
    answer: 2,
    explanation: {
      ko: "임계 구역 보호에는 주인이 있는 뮤텍스가 맞고, 자원 수 세기와 한 스레드가 다른 스레드를 깨우는 신호에는 주인이 없는 세마포어가 맞다. 또한 POSIX 는 시그널 처리기 안에서 뮤텍스가 아니라 sem_post 를 비동기 시그널 안전 함수로 허용한다.",
      en: "Use an owner-tracked mutex for mutual exclusion, and a semaphore for counting resources or signaling across threads. POSIX also makes sem_post, not mutexes, async-signal-safe inside signal handlers.",
    },
  },
];
