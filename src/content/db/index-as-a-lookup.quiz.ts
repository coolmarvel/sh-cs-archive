// "색인: 값의 차례로 적어 둔 찾아보기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const INDEX_AS_A_LOOKUP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "손님 번호의 색인에서 26번을 찾는데, 25번 항목 바로 다음이 30번입니다. 데이터베이스는 이제 무엇을 할까요?",
      en: "Looking for customer 26 in an index on customer numbers, the entry right after 25 turns out to be 30. What does the database do now?",
    },
    choices: [
      {
        ko: "표를 처음부터 읽어 26번이 정말 없는지 확인한다",
        en: "It reads the table from the start to make sure there is no 26",
      },
      {
        ko: "색인을 끝까지 읽어 뒤에 26번이 있는지 본다",
        en: "It reads the index to the end to see whether 26 comes later",
      },
      {
        ko: "30번 항목의 자리로 가서 그 줄을 읽어 본다",
        en: "It goes to the place given for 30 and reads that row",
      },
      {
        ko: "더 읽지 않고 없다고 답한다",
        en: "It answers that there is none, without reading any further",
      },
    ],
    answer: 3,
    explanation: {
      ko: "항목은 번호의 차례대로 놓인다. 26번이 있다면 25번과 30번 사이여야 하는데 그 사이에 아무것도 없으니, 표를 볼 필요도 없다.",
      en: "The entries are in the order of the numbers. A 26 would have to be between 25 and 30, and nothing is there, so there is no need to look at the table.",
    },
  },
  {
    prompt: {
      ko: "주문 표에는 손님 번호의 색인 하나만 있습니다. 금액이 정확히 500 인 주문을 찾으면 어떻게 될까요?",
      en: "An orders table has just one index, on customer numbers. What happens when you look for orders with an amount of exactly 500?",
    },
    choices: [
      {
        ko: "표를 모두 읽는다. 이 색인은 금액의 차례가 아니다",
        en: "The whole table is read. This index is not in the order of amounts",
      },
      { ko: "색인에서 500번 손님을 찾는다", en: "Customer 500 is looked up in the index" },
      {
        ko: "색인이 있으니 몇 페이지만 읽는다",
        en: "Only a few pages are read, since there is an index",
      },
      {
        ko: "금액의 색인이 없다는 오류가 난다",
        en: "There is an error, because there is no index on the amount",
      },
    ],
    answer: 0,
    explanation: {
      ko: "색인은 만들 때 정한 열로 찾을 때 쓸모가 있다. 색인이 없어도 답은 나오고, 다만 표를 다 읽어야 한다.",
      en: "An index helps when you search by the column it was made for. Without a suitable one you still get the answer, but the whole table has to be read.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 표를 만들며 id 에 PRIMARY KEY, 이메일에 UNIQUE, 등급 번호에 외래 키를 걸었습니다. 따로 만들지 않아도 색인이 생기는 열은 어느 것일까요?",
      en: "A table in PostgreSQL is created with PRIMARY KEY on id, UNIQUE on email, and a foreign key on the tier number. Which columns get an index without creating one?",
    },
    choices: [
      { ko: "id 만", en: "Only id" },
      { ko: "id 와 이메일", en: "id and email" },
      { ko: "셋 모두", en: "All three" },
      { ko: "하나도 없다", en: "None of them" },
    ],
    answer: 1,
    explanation: {
      ko: "PRIMARY KEY 와 UNIQUE 는 같은 값이 있는지 색인으로 살피므로 색인이 저절로 생긴다. PostgreSQL 은 외래 키를 건 열에는 만들지 않는다. MySQL 은 만든다.",
      en: "PRIMARY KEY and UNIQUE use an index to look for equal values, so it is created automatically. PostgreSQL does not create one for a foreign key column. MySQL does.",
    },
  },
  {
    prompt: {
      ko: "손님 번호의 색인이 있는 표에 새 주문을 한 줄 넣습니다. 옳은 설명은 어느 것일까요?",
      en: "A new order is inserted into a table that has an index on customer numbers. Which description is right?",
    },
    choices: [
      {
        ko: "표에만 적고, 색인은 다음에 찾을 때 새로 만든다",
        en: "Only the table is written. The index is built again at the next search",
      },
      {
        ko: "색인에만 적는다. 줄의 내용은 색인에 들어 있다",
        en: "Only the index is written, since it holds the contents of the row",
      },
      {
        ko: "표에 줄을 적고, 색인에는 번호의 차례에 맞는 곳에 항목을 넣는다",
        en: "The row goes into the table, and an entry goes into the index where its number belongs",
      },
      {
        ko: "표에 줄을 적고, 색인에는 맨 끝에 항목을 붙인다",
        en: "The row goes into the table, and an entry is added at the very end of the index",
      },
    ],
    answer: 2,
    explanation: {
      ko: "차례가 어긋나면 색인을 믿을 수 없으니 제자리에 넣어야 한다. 그래서 색인이 많을수록 줄을 넣을 때 할 일이 늘어난다.",
      en: "If the order were broken, the index could not be trusted, so the entry has to go in its proper place. That is why every additional index makes inserting more work.",
    },
  },
];
