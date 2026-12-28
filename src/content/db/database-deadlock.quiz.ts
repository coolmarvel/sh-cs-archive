// "교착 상태" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const DATABASE_DEADLOCK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T1 은 1번 줄을 붙든 채 2번 줄을 기다리고, T2 는 2번 줄을 붙든 채 1번 줄을 기다립니다. PostgreSQL 이나 MySQL 은 어떻게 할까요?",
      en: "T1 holds row 1 and waits for row 2. T2 holds row 2 and waits for row 1. What does PostgreSQL or MySQL do?",
    },
    choices: [
      {
        ko: "사람이 접속을 끊어 줄 때까지 둘 다 기다리게 둔다",
        en: "It leaves both waiting until someone closes a connection",
      },
      {
        ko: "하나를 오류로 끝내 되돌리고, 다른 하나는 이어서 하게 한다",
        en: "It ends one of them with an error and rolls it back, and lets the other go on",
      },
      { ko: "둘 다 오류로 끝낸다", en: "It ends both of them with an error" },
      {
        ko: "두 줄을 서로 바꾸어 붙들게 하고 둘 다 이어서 하게 한다",
        en: "It swaps the two rows between them and lets both go on",
      },
    ],
    answer: 1,
    explanation: {
      ko: "고리는 하나만 빠지면 끊어진다. 데이터베이스는 고리를 찾아 하나를 되돌리고, 그쪽이 놓은 줄을 다른 쪽이 붙든다. 되돌려진 쪽은 트랜잭션을 처음부터 다시 한다.",
      en: "Taking out one of them is enough to break the cycle. The database finds it and rolls one back, and the other takes the row that was released. The one rolled back starts its transaction again.",
    },
  },
  {
    prompt: {
      ko: "MySQL 에서 이체를 하다가 두 번째 UPDATE 가 오류 1213(교착 상태)으로 끝났습니다. 프로그램이 이 두 번째 UPDATE 만 다시 보내고 COMMIT 하면 어떻게 될까요?",
      en: "During a transfer in MySQL, the second UPDATE ends with error 1213, a deadlock. The program sends just that second UPDATE again and then COMMIT. What happens?",
    },
    choices: [
      { ko: "이체가 제대로 끝난다", en: "The transfer ends up correct" },
      { ko: "같은 오류가 끝없이 되풀이된다", en: "The same error comes back forever" },
      { ko: "두 번째 UPDATE 가 두 번 반영된다", en: "The second UPDATE is applied twice" },
      {
        ko: "첫 번째 UPDATE 는 이미 되돌려졌으니 이체의 절반만 남는다",
        en: "The first UPDATE has been rolled back already, so only half of the transfer remains",
      },
    ],
    answer: 3,
    explanation: {
      ko: "교착 상태로 끝나면 트랜잭션 전체가 되돌려진다. 그 뒤에 보낸 문장은 홀로 반영되어, 레슨의 실험에서는 두 계좌의 합이 200 에서 230 이 되었다. BEGIN 부터 다시 해야 한다.",
      en: "A deadlock rolls back the whole transaction. A statement sent after that stands on its own. In the lesson's experiment the two accounts went from 200 in total to 230. Start again from BEGIN.",
    },
  },
  {
    prompt: {
      ko: "트랜잭션마다 고치는 줄을 붙드는 차례대로 적었습니다. 함께 돌려도 줄 때문에 교착 상태가 날 수 없는 것은 어느 것일까요?",
      en: "Each transaction is written as the rows it changes, in the order it takes them. Which of these can run together with no chance of a deadlock over rows?",
    },
    choices: [
      { ko: "T1: A, B / T2: B, A", en: "T1: A, B / T2: B, A" },
      { ko: "T1: A, B / T2: B, C / T3: C, A", en: "T1: A, B / T2: B, C / T3: C, A" },
      { ko: "T1: A, B, C / T2: A, C / T3: B, C", en: "T1: A, B, C / T2: A, C / T3: B, C" },
      { ko: "T1: C, A / T2: A, B, C", en: "T1: C, A / T2: A, B, C" },
    ],
    answer: 2,
    explanation: {
      ko: "모두 A, B, C 의 차례를 지킨 것은 하나뿐이다. 뒤의 줄을 쥔 채 앞의 줄을 기다리는 쪽이 없으니 고리가 생기지 않는다. T1: A, B / T2: B, C / T3: C, A 는 T3 하나가 차례를 어겨 셋이 고리를 이룰 수 있다.",
      en: "Only one of them keeps to the order A, B, C throughout. Nobody holds a later row while waiting for an earlier one, so no cycle can form. In T1: A, B / T2: B, C / T3: C, A it takes just T3 going against the order for all three to form a circle.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 교착 상태가 났습니다. 오류를 받은 문장은 1초 남짓 멈춰 있다가 오류로 끝났습니다. 왜 바로 끝나지 않았을까요?",
      en: "There was a deadlock in PostgreSQL. The statement that got the error stood still for a little more than a second before it ended. Why did it not end at once?",
    },
    choices: [
      {
        ko: "잠금을 1초 기다린 뒤에야 고리를 찾아보기 때문이다",
        en: "It only looks for a cycle after waiting for the lock for a second",
      },
      { ko: "되돌리는 데 늘 1초가 걸리기 때문이다", en: "Rolling back always takes a second" },
      {
        ko: "상대 트랜잭션이 확정되기를 기다렸기 때문이다",
        en: "It waited for the other transaction to commit",
      },
      {
        ko: "같은 문장을 저절로 여러 번 다시 해 보았기 때문이다",
        en: "It tried the same statement again several times by itself",
      },
    ],
    answer: 0,
    explanation: {
      ko: "고리를 찾는 일은 싸지 않고 기다림은 대개 금방 풀린다. 그래서 PostgreSQL 은 deadlock_timeout(기본 1초)만큼 기다린 뒤에 찾아본다. MySQL 은 고리가 생기자마자 알아챈다.",
      en: "Looking for a cycle is not cheap, and most waits are over soon. So PostgreSQL waits for deadlock_timeout, 1 second by default, before it looks. MySQL notices as soon as a cycle forms.",
    },
  },
];
