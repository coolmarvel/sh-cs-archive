import type { QuizQuestion } from "@/lib/quiz";

export const LOCK_ORDERING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "모든 스레드가 항상 계좌 ID 가 작은 쪽부터 잠그게 바꿨다. 교착 상태의 네 조건 가운데 깨진 조건은?",
      en: "Every thread is changed to always lock the account with the smaller ID first. Which of the four deadlock conditions is broken?",
    },
    choices: [
      { ko: "상호 배제", en: "Mutual exclusion" },
      { ko: "점유와 대기", en: "Hold and wait" },
      { ko: "비선점", en: "No preemption" },
      { ko: "순환 대기", en: "Circular wait" },
    ],
    answer: 3,
    explanation: {
      ko: "잠금은 여전히 독점(상호 배제)이고, 작은 ID 를 쥔 채 큰 ID 를 기다리며(점유와 대기), 빼앗지도 못한다(비선점). 바뀐 것은 큰 ID 를 쥔 채 작은 ID 를 기다리는 역방향 화살표가 불가능해져 순환 대기가 깨진 점이다.",
      en: "Locks are still exclusive, threads still wait for the higher ID while holding the lower one, and locks are not preempted. What breaks is circular wait: no thread holding the higher ID ever asks for the lower ID.",
    },
  },
  {
    prompt: {
      ko: "계좌 이체 함수가 from.id 와 to.id 를 비교해 작은 쪽부터 잠그지만, from.id == to.id 인 경우를 검사하지 않았다. 비재귀 뮤텍스에서 transfer(a1, a1, 100) 을 부르면?",
      en: "A transfer function sorts locks by comparing from.id and to.id, but omits a check for from.id == to.id. What happens when transfer(a1, a1, 100) runs with a non-recursive mutex?",
    },
    choices: [
      {
        ko: "같은 뮤텍스를 두 번 잠그려다 자기 교착(또는 ERRORCHECK 에서 EDEADLK)에 빠진다",
        en: "It attempts to lock the same mutex twice and self-deadlocks (or gets EDEADLK on ERRORCHECK)",
      },
      {
        ko: "두 번째 lock 이 자동으로 무시된다",
        en: "The second lock call is automatically ignored",
      },
      {
        ko: "다른 스레드가 a1 을 대신 풀어 준다",
        en: "Another thread unlocks a1 automatically",
      },
      {
        ko: "잔액이 두 배로 불어난다",
        en: "The balance doubles",
      },
    ],
    answer: 0,
    explanation: {
      ko: "first 와 second 가 모두 a1 을 가리키므로, 같은 스레드가 a1.mu 를 연달아 두 번 잠그게 된다. 비재귀 뮤텍스에서는 자기 교착이 생기므로 같은 객체인지 먼저 확인해야 한다.",
      en: "Both first and second point to a1, so the thread calls lock(a1.mu) twice in a row and self-deadlocks on a non-recursive mutex. Always check for identical targets first.",
    },
  },
  {
    prompt: {
      ko: "잠금 순서의 기준으로 삼기에 부적합한 값은?",
      en: "Which value is UNSUITABLE as a lock-ordering key?",
    },
    choices: [
      {
        ko: "객체 생성 시 한 번 부여되고 바뀌지 않는 고유 ID",
        en: "An immutable unique ID assigned at creation",
      },
      {
        ko: "주소가 이동하지 않는 환경에서의 뮤텍스 메모리 주소",
        en: "The mutex memory address in an environment where objects do not move",
      },
      {
        ko: "이체할 때마다 바뀌는 계좌 잔액(balance)",
        en: "The account balance, which changes on every transfer",
      },
      {
        ko: "모듈 계층마다 미리 정해 둔 고정 순위 번호",
        en: "A fixed hierarchy rank assigned per subsystem",
      },
    ],
    answer: 2,
    explanation: {
      ko: "순서 기준은 실행 도중 바뀌지 않고 모든 스레드가 똑같이 보는 유일한 값이어야 한다. 잔액은 수시로 바뀌고 두 계좌가 같을 수도 있어, 스레드마다 서로 반대 순서를 고를 수 있다.",
      en: "An ordering key must be unique and immutable while locks are held. Account balances change constantly and can tie, allowing two threads to pick opposite lock orders.",
    },
  },
  {
    prompt: {
      ko: "계층 순서 A -> B -> C 를 문서화해 지키던 시스템에서 교착 상태가 갑자기 나타났다. 가장 흔한 원인은?",
      en: "A system that documented and followed a lock hierarchy A -> B -> C suddenly deadlocks. What is the most common cause?",
    },
    choices: [
      {
        ko: "잠금이 세 개 이상이면 순서 규칙이 수학적으로 통하지 않기 때문이다",
        en: "Lock ordering mathematically fails once there are three or more locks",
      },
      {
        ko: "어느 코드 경로 또는 콜백 한 곳에서 C 를 쥔 채 A 를 잠가 순서를 어겼기 때문이다",
        en: "Some path or callback locked A while holding C, violating the hierarchy in one place",
      },
      {
        ko: "운영체제 스케줄러가 잠금 순위를 무작위로 바꿨기 때문이다",
        en: "The OS scheduler randomly reordered lock ranks",
      },
      {
        ko: "B 를 건너뛰고 A 다음 바로 C 를 잠그면 교착이 생기기 때문이다",
        en: "Skipping B and locking A then C causes deadlock",
      },
    ],
    answer: 1,
    explanation: {
      ko: "A 다음 바로 C 를 잠그는 것은 순위 증가 방향이라 안전하다. 문제는 잠금 순서가 관례일 뿐이어서, 콜백이나 새 코드 한 곳만 C -> A 역순으로 잠가도 고리가 닫혀 교착 상태가 생긴다는 점이다.",
      en: "Locking A then C still increases rank and is completely safe. Deadlock returns when even one path or callback violates the convention by locking C then A.",
    },
  },
];
