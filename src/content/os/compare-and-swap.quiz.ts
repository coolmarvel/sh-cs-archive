// CAS: 잠그지 않고 바꾸기 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const COMPARE_AND_SWAP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "count 가 5 일 때 CAS(count, 4, 9) 를 하면 어떻게 되나요?",
      en: "count is 5. What happens on CAS(count, 4, 9)?",
    },
    choices: [
      {
        ko: "count 가 9 가 되고 성공한다",
        en: "count becomes 9 and the CAS succeeds",
      },
      {
        ko: "count 가 4 가 되고 실패한다",
        en: "count becomes 4 and the CAS fails",
      },
      {
        ko: "count 는 5 그대로이고 실패한다",
        en: "count stays 5 and the CAS fails",
      },
      {
        ko: "count 가 5 가 될 때까지 기다렸다가 9 로 바꾼다",
        en: "It waits until count becomes 5 and then sets it to 9",
      },
    ],
    answer: 2,
    explanation: {
      ko: "CAS 는 메모리 값이 기대한 값(4)과 같을 때만 새 값(9)을 쓴다. 5 는 4 가 아니니 값을 바꾸지 않고 실패한다. x86 의 cmpxchg 는 이때 지금 값 5 를 rax 에 넣어 주어, 다시 할 때 그 값으로 계산할 수 있다.",
      en: "CAS writes the new value (9) only if memory holds the expected value (4). 5 is not 4, so the value is left unchanged and it fails. x86 cmpxchg then puts the current value 5 into rax, so a retry can compute from it.",
    },
  },
  {
    prompt: {
      ko: "CAS 고리로 더하는 두 스레드 가운데 한쪽의 CAS 가 실패했습니다. 그 스레드가 하는 일은?",
      en: "Two threads add with a CAS loop, and one thread's CAS fails. What does that thread do?",
    },
    choices: [
      {
        ko: "받은 지금 값으로 새 값을 다시 계산해 CAS 를 다시 한다",
        en: "It recomputes the new value from the current value it got back and tries the CAS again",
      },
      {
        ko: "잠금을 잡고 다른 스레드가 끝나기를 기다린다",
        en: "It takes a lock and waits for the other thread to finish",
      },
      {
        ko: "실패한 값을 그대로 메모리에 쓴다",
        en: "It writes its failed value to memory anyway",
      },
      {
        ko: "다른 스레드의 증가를 되돌린 뒤 자기 값을 쓴다",
        en: "It undoes the other thread's increment and writes its own value",
      },
    ],
    answer: 0,
    explanation: {
      ko: "실패는 그사이 남이 먼저 바꿨다는 뜻이다. 계산을 버리고 지금 값에서 다시 계산해 CAS 를 되풀이한다. 잠금을 잡지 않으니 교착 상태는 없지만, 다툼이 많으면 실패와 다시 하기가 는다. 실험에서 CPU 넷, 스레드 넷이면 시도의 23 ~ 34 % 가 실패했다.",
      en: "A failure means someone else changed the value first. The thread throws its computation away, recomputes from the current value and repeats the CAS. No lock is taken, so there is no deadlock, but heavy contention means more failures and retries; with four threads on four CPUs, 23 to 34 % of attempts failed in the experiment.",
    },
  },
  {
    prompt: {
      ko: "count = count + 1 을 CAS 고리 대신 fetch-and-add(lock xadd)로 하면 무엇이 다른가요?",
      en: "What changes if count = count + 1 is done with fetch-and-add (lock xadd) instead of a CAS loop?",
    },
    choices: [
      {
        ko: "다른 CPU 에는 결과가 보이지 않는다",
        en: "The result is not visible to other CPUs",
      },
      {
        ko: "읽고 더하고 쓰기가 한 명령이라 실패도 다시 하기도 없다",
        en: "Read, add and write are one instruction, so there is no failure and no retry",
      },
      {
        ko: "CPU 가 하나일 때만 맞는 값이 나온다",
        en: "The value is right only on a single CPU",
      },
      {
        ko: "실패하면 잠금을 잡고 다시 한다",
        en: "On failure it takes a lock and tries again",
      },
    ],
    answer: 1,
    explanation: {
      ko: "fetch-and-add 는 옛 값을 돌려주고 더한 값을 쓰는 한 원자적 명령이라 견주기도 실패도 없다. 잠금 명령은 하나의 전체 차례로 일어나 동시에 해도 돌려받는 값이 겹치지 않는다. 실험에서도 실패는 늘 0 이었다.",
      en: "Fetch-and-add is a single atomic instruction that returns the old value and writes the sum, so there is no comparison and no failure. Locked instructions happen in one total order, so even simultaneous calls never get the same old value. The experiment always showed zero failures.",
    },
  },
  {
    prompt: {
      ko: "ABA 문제란 무엇인가요?",
      en: "What is the ABA problem?",
    },
    choices: [
      {
        ko: "CAS 두 개가 서로를 기다리며 멈추는 일",
        en: "Two CASes stopping because each waits for the other",
      },
      {
        ko: "같은 값을 두 번 쓰면 CPU 가 둘째 쓰기를 버리는 일",
        en: "The CPU dropping the second of two identical writes",
      },
      {
        ko: "A 와 B 두 스레드가 같은 잠금을 번갈아 잡는 일",
        en: "Threads A and B taking turns holding the same lock",
      },
      {
        ko: "읽은 뒤 값이 A 에서 B 로 갔다가 A 로 돌아오면 CAS 가 바뀐 줄 모르고 성공하는 일",
        en: "A CAS succeeding without noticing a change because, after the read, the value went from A to B and back to A",
      },
    ],
    answer: 3,
    explanation: {
      ko: "CAS 는 값만 견주니 그사이의 변화는 보지 못한다. 값이 주소라면 이미 뺀 칸을 다시 쓰는 사고가 난다. 흔한 해결은 값 옆에 고친 횟수를 붙여 함께 견주는 것으로, 마이클과 스콧은 이것이 ABA 를 극히 드물게 만든다고 적는다.",
      en: "CAS compares only the value, so it cannot see changes in between. If the value is an address, an element already removed can come back into use. The usual fix is a modification counter kept and compared with the value; Michael and Scott say it makes ABA extremely unlikely.",
    },
  },
];
