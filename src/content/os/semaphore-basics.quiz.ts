// 세마포어: 정수와 두 동작 확인 퀴즈 (레슨 semaphore-basics).
import type { QuizQuestion } from "@/lib/quiz";

export const SEMAPHORE_BASICS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "부모 스레드 P 가 자식 스레드 C 가 결과를 다 쓴 뒤에야 이어서 실행되도록 세마포어 s 로 순서를 맞추려 한다. s 의 알맞은 초깃값과 두 스레드의 호출은?",
      en: "Parent thread P must wait until child thread C finishes writing a result before continuing, using semaphore s. What initial value and calls fit?",
    },
    choices: [
      {
        ko: "초깃값 1, P 가 sem_wait(s), C 가 sem_post(s)",
        en: "Initial value 1; P calls sem_wait(s) and C calls sem_post(s)",
      },
      {
        ko: "초깃값 0, P 가 sem_wait(s), C 가 일을 마친 뒤 sem_post(s)",
        en: "Initial value 0; P calls sem_wait(s) and C calls sem_post(s) after finishing",
      },
      {
        ko: "초깃값 0, P 가 sem_post(s), C 가 sem_wait(s)",
        en: "Initial value 0; P calls sem_post(s) and C calls sem_wait(s)",
      },
      {
        ko: "초깃값 2, P 와 C 모두 sem_wait(s)",
        en: "Initial value 2; both P and C call sem_wait(s)",
      },
    ],
    answer: 1,
    explanation: {
      ko: "순서 맞추기에는 처음에 바로 내줄 자원이 없으므로 초깃값을 0 으로 둔다. P 가 먼저 도착하면 s 가 0 이라 잠들고 C 의 sem_post(s) 로 깨어난다. C 가 먼저 끝나 sem_post(s) 를 부르면 s 가 1 이 되어 뒤늦게 온 P 도 잠들지 않고 바로 통과한다. 초깃값이 1 이면 C 가 끝나기 전에도 P 가 바로 통과해 버린다.",
      en: "For ordering there is nothing ready at creation time, so initialize s to 0. If P arrives first it sleeps at 0 until C calls sem_post(s). If C finishes first it raises s to 1, and P later passes immediately without sleeping. With an initial value of 1, P would pass before C finishes.",
    },
  },
  {
    prompt: {
      ko: "100 ms 걸리는 일을 스레드 10개가 초깃값 3 인 세마포어로 감싸 동시에 시작한다. 전체 실행 시간과 50 ms 시점에 리눅스 sem_getvalue 가 돌려주는 값으로 맞는 것은?",
      en: "Ten threads each run a 100 ms task guarded by a POSIX semaphore initialized to 3, all starting together. What total runtime and Linux sem_getvalue reading at 50 ms match?",
    },
    choices: [
      {
        ko: "약 300 ms, sem_getvalue 는 -7",
        en: "About 300 ms, and sem_getvalue returns -7",
      },
      {
        ko: "약 400 ms, sem_getvalue 는 -7",
        en: "About 400 ms, and sem_getvalue returns -7",
      },
      {
        ko: "약 400 ms, sem_getvalue 는 0",
        en: "About 400 ms, and sem_getvalue returns 0",
      },
      {
        ko: "약 1000 ms, sem_getvalue 는 3",
        en: "About 1000 ms, and sem_getvalue returns 3",
      },
    ],
    answer: 2,
    explanation: {
      ko: "10개 작업이 최대 3개씩 3, 3, 3, 1 네 차례로 들어가므로 약 400 ms 가 걸린다(실험 400.5 ~ 400.6 ms). 리눅스의 POSIX 세마포어는 대기 스레드가 7개 있어도 sem_getvalue 가 음수가 아니라 0 을 돌려준다.",
      en: "Ten tasks run at most 3 at a time in four waves of 3, 3, 3 and 1, taking about 400 ms (400.5 to 400.6 ms in the experiment). On Linux, POSIX sem_getvalue returns 0 rather than a negative number even when 7 threads are waiting.",
    },
  },
  {
    prompt: {
      ko: "세마포어 값이 0 일 때 스레드가 잠들지 않고 곧바로 실패를 확인해 다른 일을 하려면 어떤 함수를 부르나?",
      en: "When a semaphore value is 0, which function lets a thread check and fail immediately without sleeping?",
    },
    choices: [
      {
        ko: "sem_trywait: 잠들지 않고 실패하며 errno 를 EAGAIN 으로 둔다",
        en: "sem_trywait: fails without sleeping and sets errno to EAGAIN",
      },
      {
        ko: "sem_wait: 값이 0 이면 곧바로 EAGAIN 을 돌려준다",
        en: "sem_wait: returns EAGAIN immediately whenever the value is 0",
      },
      {
        ko: "sem_post: 값을 0 으로 유지하고 EBUSY 를 돌려준다",
        en: "sem_post: keeps the value at 0 and returns EBUSY",
      },
      {
        ko: "sem_getvalue: 값을 1 줄이고 0 을 돌려준다",
        en: "sem_getvalue: decrements the value by 1 and returns 0",
      },
    ],
    answer: 0,
    explanation: {
      ko: "POSIX sem_trywait 는 세마포어 값이 0 보다 크면 1 줄이고 0 을 돌려주지만, 값이 0 이면 잠들지 않고 -1 을 돌려주며 errno 를 EAGAIN 으로 설정한다. sem_wait 는 0 에서 잠들어 기다린다.",
      en: "POSIX sem_trywait decrements and returns 0 when the value is positive, but at 0 it returns -1 immediately with errno set to EAGAIN instead of sleeping. sem_wait blocks at 0.",
    },
  },
  {
    prompt: {
      ko: "자식 C 가 공유 변수 data 에 42 를 쓴 뒤 sem_post(s) 를 부르고, 부모 P 는 sem_wait(s) 가 돌아온 뒤 data 를 읽는다. P 가 42 를 보도록 보장하는 근거는?",
      en: "Child C writes 42 to shared variable data and calls sem_post(s); parent P reads data after sem_wait(s) returns. What guarantees P sees 42?",
    },
    choices: [
      {
        ko: "두 스레드가 같은 스택을 나누어 쓰기 때문이다",
        en: "Because both threads share the same stack",
      },
      {
        ko: "POSIX XBD 4.15.2 가 성공한 sem_post 와 sem_wait 를 메모리를 맞추는 함수로 정하기 때문이다",
        en: "Because POSIX XBD 4.15.2 lists successful sem_post and sem_wait as functions that synchronize memory",
      },
      {
        ko: "sem_init 이 프로세스의 모든 캐시를 꺼 버리기 때문이다",
        en: "Because sem_init disables all CPU caches for the process",
      },
      {
        ko: "보장되지 않으므로 별도의 뮤텍스로 data 를 다시 잠가야 한다",
        en: "Nothing guarantees it, so a separate mutex is always required to read data",
      },
    ],
    answer: 1,
    explanation: {
      ko: "POSIX.1-2024 XBD 4.15.2 는 성공한 sem_post, sem_wait, sem_trywait 가 다른 스레드에 대해 메모리를 맞춘다고 명시한다. 따라서 C 가 sem_post 전에 쓴 값은 P 가 짝을 이루는 sem_wait 에서 돌아온 뒤 온전히 보인다.",
      en: "POSIX.1-2024 XBD 4.15.2 specifies that successful sem_post, sem_wait and sem_trywait calls synchronize memory with respect to other threads, so writes before sem_post are visible after the matching sem_wait returns.",
    },
  },
];
