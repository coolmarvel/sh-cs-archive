// "트랜잭션 다시 하기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const RETRY_TRANSACTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "SERIALIZABLE 로 돌던 트랜잭션이 COMMIT 에서 40001 을 받았습니다. 프로그램은 당직 수를 세고 2명 이상이면 한 명을 빼는 일을 하고 있었습니다. 어떻게 다시 해야 할까요?",
      en: "A transaction at SERIALIZABLE gets 40001 at its COMMIT. The program was counting who is on call and taking one off if there were two or more. How should it try again?",
    },
    choices: [
      {
        ko: "COMMIT 만 다시 보낸다",
        en: "Send only the COMMIT again",
      },
      {
        ko: "새 트랜잭션에서 한 명을 빼는 UPDATE 만 다시 보낸다",
        en: "Send only the UPDATE that takes one off again, in a new transaction",
      },
      {
        ko: "새 트랜잭션에서 세는 것부터 다시 하고, 뺄지 말지도 새로 정한다",
        en: "Start from the count in a new transaction, and decide anew whether to take one off",
      },
      {
        ko: "수준을 READ COMMITTED 로 낮춰 같은 문장을 보낸다",
        en: "Go down to READ COMMITTED and send the same statements",
      },
    ],
    answer: 2,
    explanation: {
      ko: "앞서 센 수는 되돌려진 트랜잭션의 옛 답이다. 고치는 문장만 다시 보내면 오류 없이 확정되어 막았던 잘못이 일어난다.",
      en: "The earlier count is an old answer from a transaction that was undone. If only the change is sent again, it commits without an error, and the mistake that was prevented happens after all.",
    },
  },
  {
    prompt: {
      ko: "몇 번을 다시 해도 소용이 없는 오류는 무엇일까요?",
      en: "After which error is it pointless to try again, however many times?",
    },
    choices: [
      {
        ko: "수량은 1 이상이라는 CHECK 가 있는데, 손님이 적은 0 을 그대로 넣으려 했다",
        en: "A CHECK rule says a quantity must be at least 1, and the program tried to insert the 0 that the customer typed",
      },
      {
        ko: "교착 상태에서 이쪽이 되돌려졌다",
        en: "There was a deadlock, and this side was undone",
      },
      {
        ko: "직렬화 실패로 끝났다",
        en: "It ended in a serialization failure",
      },
      {
        ko: "줄이 풀리기를 너무 오래 기다려 문장이 실패했다",
        en: "The statement failed because it had waited too long for a row",
      },
    ],
    answer: 0,
    explanation: {
      ko: "손님이 적은 0 은 몇 번을 보내도 0 이라 늘 규칙에 걸린다. 나머지 셋은 겹친 상대가 끝나면 될 수 있다.",
      en: "The 0 that the customer typed stays 0 however often it is sent. The other three may work once the transaction it overlapped with is finished.",
    },
  },
  {
    prompt: {
      ko: "여러 프로그램이 한꺼번에 40001 을 받았습니다. 쉬는 길이를 저마다 무작위로 정하는 까닭은 무엇일까요?",
      en: "Several programs get 40001 at the same moment. Why should each of them pick a random length for its rest?",
    },
    choices: [
      {
        ko: "데이터베이스가 같은 길이로 쉰 접속을 거절하기 때문",
        en: "The database refuses connections that have rested for the same time",
      },
      {
        ko: "쉬는 시간의 합이 언제나 줄어들기 때문",
        en: "It always makes the total resting time shorter",
      },
      {
        ko: "무작위로 쉬면 트랜잭션의 수준이 올라가기 때문",
        en: "Random rests raise the isolation level",
      },
      {
        ko: "똑같이 쉬면 다시 한꺼번에 몰려와 또 부딪치기 때문",
        en: "If all rest equally long, they come back together and clash again",
      },
    ],
    answer: 3,
    explanation: {
      ko: "같은 때에 실패했으니 쉬는 길이가 같으면 다시 오는 때도 같다. 저마다 다르게 쉬면 흩어진다.",
      en: "They failed at the same time, so equal rests bring them back at the same time. Different rests spread them out.",
    },
  },
  {
    prompt: {
      ko: "주문을 저장하는 트랜잭션이 실패하면 처음부터 다시 하도록 만들었습니다. 확인 메일은 언제 보내는 것이 알맞을까요?",
      en: "A transaction that saves an order starts over from the top whenever it fails. When is the right time to send the confirmation email?",
    },
    choices: [
      { ko: "BEGIN 을 보내기 직전", en: "Just before sending BEGIN" },
      { ko: "COMMIT 이 성공한 뒤", en: "After COMMIT has succeeded" },
      {
        ko: "주문을 넣는 INSERT 가 성공한 직후",
        en: "Right after the INSERT for the order has succeeded",
      },
      { ko: "COMMIT 을 보내기 직전", en: "Just before sending COMMIT" },
    ],
    answer: 1,
    explanation: {
      ko: "확정하기 전에 보내면 다시 할 때마다 메일이 또 나가고, 끝내 실패하면 없는 주문의 메일이 남는다. 보낸 메일은 되돌릴 수 없다.",
      en: "If it is sent before the commit, another email goes out with every attempt, and if all attempts fail, there is an email for an order that does not exist. A sent email cannot be undone.",
    },
  },
];
