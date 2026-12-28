// "자연 키와 대리 키" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const NATURAL_AND_SURROGATE_KEYS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이메일을 기본 키로 쓰는 회원 표가 있고, 글 500개가 한 회원의 이메일을 적어 그 회원을 가리킵니다. 이메일이 바뀌면 몇 줄을 고쳐야 할까요?",
      en: "A member table uses the email address as its primary key, and 500 posts point at one member by holding that address. The address changes. How many rows have to change?",
    },
    choices: [
      { ko: "1줄", en: "1" },
      { ko: "2줄", en: "2" },
      { ko: "500줄", en: "500" },
      { ko: "501줄", en: "501" },
    ],
    answer: 3,
    explanation: {
      ko: "회원 한 줄과 그 이메일을 적어 둔 글 500줄이다. 데이터베이스가 이어서 고쳐 주더라도 고치는 줄의 수는 같다.",
      en: "The row of the member, and the 500 posts that hold the address. Even if the database follows up by itself, the number of rows is the same.",
    },
  },
  {
    prompt: {
      ko: "상품 표에 저절로 매겨지는 번호를 기본 키로 두고 다른 제약은 걸지 않았습니다. 바코드와 이름이 똑같은 상품을 두 번 넣으면 어떻게 될까요?",
      en: "A table of goods has an automatically assigned number as its primary key and no other constraint. The same item, with the same barcode and name, is inserted twice. What happens?",
    },
    choices: [
      { ko: "둘째는 거절된다", en: "The second one is refused" },
      { ko: "번호만 다른 두 줄이 들어간다", en: "Two rows get in, different only in the number" },
      { ko: "둘째가 첫째를 덮어쓴다", en: "The second one overwrites the first" },
      { ko: "두 줄이 같은 번호를 받는다", en: "Both rows get the same number" },
    ],
    answer: 1,
    explanation: {
      ko: "번호는 넣을 때마다 새로 붙으니 기본 키로는 겹치지 않는다. 막으려면 바코드에 유일 제약을 건다.",
      en: "Each insert gets a new number, so to the primary key nothing repeats. To stop it, put a unique constraint on the barcode.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 저절로 매겨지는 번호가 4까지 나갔습니다. 트랜잭션 하나가 손님 둘을 넣어 5번과 6번을 받은 뒤 되돌려졌습니다(ROLLBACK). 다음에 넣는 손님은 몇 번이 될까요?",
      en: "In PostgreSQL, the automatically assigned numbers have reached 4. A transaction inserts two customers, who get 5 and 6, and is then rolled back (ROLLBACK). Which number does the next customer get?",
    },
    choices: [
      { ko: "7번", en: "7" },
      { ko: "6번", en: "6" },
      { ko: "5번", en: "5" },
      { ko: "4번", en: "4" },
    ],
    answer: 0,
    explanation: {
      ko: "트랜잭션이 되돌려져도 한 번 내준 번호는 돌려받지 않는다. 5번과 6번은 비게 되고, 이것은 고장이 아니다.",
      en: "A number once handed out is not taken back, even when the transaction is rolled back. 5 and 6 stay unused, and that is not a fault.",
    },
  },
  {
    prompt: {
      ko: "회원을 저절로 매긴 번호로 가리키기로 했습니다. 이메일은 회원마다 하나이고 겹치면 안 됩니다. 이메일 열을 어떻게 둘까요?",
      en: "We have decided to point at members by an automatically assigned number. Each member has one email address, and addresses must not repeat. What do we do with the email column?",
    },
    choices: [
      { ko: "지운다. 번호가 있으니 필요 없다", en: "Drop it. With the number it is not needed" },
      {
        ko: "그대로 둔다. 기본 키가 겹침을 막는다",
        en: "Leave it as it is. The primary key stops repeats",
      },
      { ko: "NOT NULL 과 UNIQUE 를 건다", en: "Give it NOT NULL and UNIQUE" },
      {
        ko: "가리키는 표마다 함께 복사해 둔다",
        en: "Copy it into every table that points at the member",
      },
    ],
    answer: 2,
    explanation: {
      ko: "대리 키를 두어도 이메일은 여전히 후보 키다. 기본 키는 번호만 지키니 이메일의 약속은 따로 적어야 한다.",
      en: "With a surrogate key in place, the email address is still a candidate key. The primary key looks after the number only, so the promise about the email has to be written separately.",
    },
  },
];
