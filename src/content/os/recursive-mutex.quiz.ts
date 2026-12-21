// 같은 스레드가 두 번 잠그면: 뮤텍스의 종류 확인 퀴즈 (레슨 recursive-mutex).
import type { QuizQuestion } from "@/lib/quiz";

export const RECURSIVE_MUTEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T1 이 보통(NORMAL) 뮤텍스 m 을 쥔 채로 lock(m) 을 한 번 더 부른다. 무슨 일이 생기나?",
      en: "T1 holds a normal (NORMAL) mutex m and calls lock(m) once more. What happens?",
    },
    choices: [
      {
        ko: "EDEADLK 가 바로 돌아오고 T1 은 계속 주인이다",
        en: "EDEADLK comes back at once and T1 stays the owner",
      },
      {
        ko: "T1 이 자기 자신이 풀기를 기다리며 영원히 멈춘다",
        en: "T1 waits for itself to unlock and hangs forever",
      },
      {
        ko: "잠근 횟수가 2 가 되고 바로 돌아온다",
        en: "The lock count becomes 2 and the call returns at once",
      },
      {
        ko: "운영체제가 교착을 알아채고 m 을 풀어 준다",
        en: "The OS notices the deadlock and unlocks m",
      },
    ],
    answer: 1,
    explanation: {
      ko: "POSIX 표에서 보통 뮤텍스의 다시 잠그기는 교착이다. 보통 뮤텍스는 주인을 따지지 않고 잠겼는지만 보므로, 다른 스레드가 쥔 것처럼 풀리기를 기다린다. 풀어 줄 스레드가 자기 자신이라 끝나지 않는다. 실험에서도 1 초 뒤에 그대로였다. EDEADLK 는 오류 검사 종류, 횟수는 재귀 종류의 동작이다.",
      en: "In the POSIX table a relock of a normal mutex is a deadlock. A normal mutex only checks whether it is locked, not who owns it, so it waits as if another thread held it. The thread that would unlock it is itself, so the wait never ends. In the experiment it had not returned after 1 second. EDEADLK is the error-checking type, and counting is the recursive type.",
    },
  },
  {
    prompt: {
      ko: "재귀(RECURSIVE) 뮤텍스를 T1 이 세 번 잠갔다. T2 는 언제 이 뮤텍스를 얻을 수 있나?",
      en: "T1 has locked a recursive (RECURSIVE) mutex three times. When can T2 get it?",
    },
    choices: [
      {
        ko: "T1 이 한 번만 풀면 바로 얻는다",
        en: "As soon as T1 unlocks once",
      },
      {
        ko: "T1 이 끝나면 저절로 얻는다",
        en: "Automatically, when T1 ends",
      },
      {
        ko: "T2 가 unlock 을 세 번 불러 주면 얻는다",
        en: "When T2 calls unlock three times for T1",
      },
      {
        ko: "T1 이 세 번 풀어 잠근 횟수가 0 이 되어야 얻는다",
        en: "Only after T1 unlocks three times and the lock count reaches 0",
      },
    ],
    answer: 3,
    explanation: {
      ko: "재귀 뮤텍스는 잠근 횟수를 세고, 0 이 되어야 다른 스레드가 얻는다. 실험에서 T2 의 trylock 은 세 번째로 풀 때까지 EBUSY 였다. 주인이 아닌 T2 가 unlock 을 부르면 EPERM 이 돌아올 뿐 횟수는 줄지 않는다.",
      en: "A recursive mutex counts its locks, and only at 0 can another thread get it. In the experiment T2's trylock got EBUSY until the third unlock. If T2, not the owner, calls unlock, it just gets EPERM and the count does not drop.",
    },
  },
  {
    prompt: {
      ko: "오류 검사(ERRORCHECK) 뮤텍스를 주인이 아닌 T2 가 unlock 하면?",
      en: "What happens when T2, not the owner, unlocks an error-checking (ERRORCHECK) mutex?",
    },
    choices: [
      {
        ko: "EPERM 이 돌아오고 뮤텍스는 그대로 잠겨 있다",
        en: "EPERM comes back and the mutex stays locked",
      },
      {
        ko: "뮤텍스가 풀리고 T2 가 새 주인이 된다",
        en: "The mutex is unlocked and T2 becomes the new owner",
      },
      {
        ko: "T2 가 주인이 풀 때까지 멈춘다",
        en: "T2 blocks until the owner unlocks",
      },
      {
        ko: "무슨 일이 생길지 정해져 있지 않다",
        en: "What happens is undefined",
      },
    ],
    answer: 0,
    explanation: {
      ko: "오류 검사 뮤텍스는 주인을 기억하므로 주인이 아닌 풀기를 EPERM 으로 거절한다. 실험에서도 그 뒤 주인의 풀기가 0 으로 성공해, m 이 그대로 잠겨 있었음을 보여 줬다. 정해지지 않은 것은 튼튼하지 않은 보통 뮤텍스와 기본 종류에서 주인이 아닌 스레드가 풀 때다.",
      en: "An error-checking mutex remembers its owner, so it rejects an unlock by a non-owner with EPERM. In the experiment the owner's unlock afterwards still returned 0, showing that m had stayed locked. The undefined case is a non-owner unlocking a non-robust normal or default-type mutex.",
    },
  },
  {
    prompt: {
      ko: "재귀 뮤텍스를 두 번 잠근 채 조건 변수에서 기다리면 왜 문제가 되나?",
      en: "Why is it a problem to wait on a condition variable while holding a recursive mutex locked twice?",
    },
    choices: [
      {
        ko: "조건 변수는 재귀 뮤텍스를 받으면 바로 EINVAL 을 돌려주기 때문이다",
        en: "Because a condition variable returns EINVAL at once when given a recursive mutex",
      },
      {
        ko: "기다리는 동안 잠근 횟수가 3 으로 늘기 때문이다",
        en: "Because the lock count grows to 3 while waiting",
      },
      {
        ko: "기다림이 뮤텍스를 한 번만 풀어 횟수가 0 이 되지 않으니, 조건을 바꿀 스레드가 뮤텍스를 얻지 못하기 때문이다",
        en: "Because the wait releases the mutex only once, the count does not reach 0, and the thread that should change the condition cannot get the mutex",
      },
      {
        ko: "조건 변수의 기다림은 뮤텍스를 전혀 풀지 않기 때문이다",
        en: "Because a condition variable wait never releases the mutex at all",
      },
    ],
    answer: 2,
    explanation: {
      ko: "조건 변수의 기다림은 뮤텍스를 풀고 잠드는 일을 한 번에 한다. 재귀 뮤텍스를 두 번 잠갔다면 한 번 풀어도 횟수가 1 이라 다른 스레드가 얻지 못한다. 실험에서 두 번 잠근 경우 다른 스레드의 trylock 은 EBUSY 였다. POSIX 는 그래서 둘을 함께 쓰지 말라고 권한다.",
      en: "A condition variable wait releases the mutex and sleeps in one step. If the recursive mutex was locked twice, one release leaves the count at 1, so no other thread can get it. In the experiment, with two locks, the other thread's trylock got EBUSY. That is why POSIX advises against combining them.",
    },
  },
];
