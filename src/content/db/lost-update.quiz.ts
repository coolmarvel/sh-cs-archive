// "갱신 손실: 오류 없이 사라진 입금" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const LOST_UPDATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "재고가 10 입니다. 두 주문이 모두 10 을 읽은 뒤, 저마다 1 을 뺀 9 를 셈해 재고를 9 로 고치는 UPDATE 를 보냅니다. 둘 다 성공하면 재고는 얼마일까요?",
      en: "There are 10 items in stock. Two orders both read 10, each works out 9, and each sends an UPDATE that sets the stock to 9. If both succeed, how many are left in stock?",
    },
    choices: [
      { ko: "8", en: "8" },
      { ko: "9", en: "9" },
      { ko: "10", en: "10" },
      { ko: "7", en: "7" },
    ],
    answer: 1,
    explanation: {
      ko: "둘 다 9 를 쓰므로 9 가 남는다. 두 개가 팔렸으니 8 이어야 하는데, 한 번의 빼기가 사라졌다.",
      en: "Both write 9, so 9 remains. Two items were sold and it should be 8, but one of the subtractions is lost.",
    },
  },
  {
    prompt: {
      ko: "READ COMMITTED 에서 T2 의 UPDATE 는 T1 이 확정할 때까지 기다렸습니다. 그런데도 T1 의 입금이 사라진 까닭은 무엇일까요?",
      en: "At READ COMMITTED, T2's UPDATE waited until T1 had committed. Why was T1's deposit lost all the same?",
    },
    choices: [
      {
        ko: "기다리기 전에 셈해 둔 값을 그대로 썼기 때문",
        en: "Because T2 wrote the value it had worked out before waiting",
      },
      { ko: "T1 이 되돌려졌기 때문", en: "Because T1 was rolled back" },
      {
        ko: "T2 가 확정하지 않은 값을 읽었기 때문",
        en: "Because T2 had read an uncommitted value",
      },
      { ko: "T1 이 COMMIT 을 보내지 않았기 때문", en: "Because T1 never sent COMMIT" },
    ],
    answer: 0,
    explanation: {
      ko: "기다림은 쓰기의 차례를 세울 뿐이다. READ COMMITTED 는 T2 가 읽은 뒤에 그 줄이 바뀌었는지 살피지 않고 130 을 그대로 쓴다.",
      en: "Waiting only puts the writes in order. READ COMMITTED does not check whether the row has changed since T2 read it, and simply writes the 130.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 REPEATABLE READ 에서 입금하던 트랜잭션의 UPDATE 가 40001 로 실패했습니다. 이제 무엇을 해야 할까요?",
      en: "At REPEATABLE READ in PostgreSQL, the UPDATE of a deposit fails with 40001. What should the program do now?",
    },
    choices: [
      {
        ko: "같은 트랜잭션에서 UPDATE 를 한 번 더 보낸다",
        en: "Send the UPDATE once more in the same transaction",
      },
      {
        ko: "COMMIT 을 보내 지금까지 한 일을 남긴다",
        en: "Send COMMIT to keep the work done so far",
      },
      {
        ko: "되돌리고, 셈해 둔 값을 새 트랜잭션에서 쓴다",
        en: "Roll back and write the value it had worked out in a new transaction",
      },
      {
        ko: "되돌리고, 새 트랜잭션에서 읽기부터 다시 한다",
        en: "Roll back and start over from the read in a new transaction",
      },
    ],
    answer: 3,
    explanation: {
      ko: "읽은 뒤에 값이 바뀌었다는 뜻이므로 새 값을 읽어 새로 셈해야 한다. 셈해 둔 값만 다시 쓰면 오류 없이 남의 입금을 지운다.",
      en: "The error means that the value has changed since it was read, so it has to be read again and the sum done anew. Writing the old result would wipe out the other deposit without any error.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 READ COMMITTED 에서, 남의 입금과 겹쳐도 30 을 제대로 더하는 것은 무엇일까요?",
      en: "At READ COMMITTED in PostgreSQL, which of these adds 30 correctly even if it overlaps with another deposit?",
    },
    choices: [
      {
        ko: "SELECT 로 100 을 읽고, 잔액을 130 으로 고치는 UPDATE 를 보낸다",
        en: "Read 100 with a SELECT, then send an UPDATE that sets the balance to 130",
      },
      {
        ko: "SELECT 로 두 번 읽어 같으면, 잔액을 130 으로 고치는 UPDATE 를 보낸다",
        en: "Read twice with SELECT, and if both agree, send an UPDATE that sets the balance to 130",
      },
      {
        ko: "잔액을 지금 잔액 + 30 으로 고치는 UPDATE 하나만 보낸다",
        en: "Send a single UPDATE that sets the balance to the current balance + 30",
      },
      {
        ko: "잔액을 130 으로 고치는 UPDATE 를 두 번 보낸다",
        en: "Send the UPDATE that sets the balance to 130 twice",
      },
    ],
    answer: 2,
    explanation: {
      ko: "셈까지 데이터베이스가 하면 기다린 뒤 새로 확정된 값에 더한다. 두 번 읽어 같아도, 그 뒤 쓰기 전에 남이 끼어들 수 있다.",
      en: "If the database does the sum as well, it waits and then adds to the newly committed value. Even if two reads agree, someone can still slip in before the write.",
    },
  },
];
