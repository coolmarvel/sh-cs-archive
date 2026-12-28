// "갱신 손실을 막는 세 방법" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const PREVENT_LOST_UPDATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "재고가 1 입니다. 두 주문이 동시에 '재고가 1 이상이면 1 을 빼라' 는 UPDATE 를 한 문장으로 보냅니다. PostgreSQL 의 기본 수준에서 첫째 주문이 확정되면, 기다렸던 둘째 주문은 무엇을 받을까요?",
      en: "There is 1 item in stock. Two orders each send a single UPDATE at the same time: take 1 away if the stock is at least 1. At PostgreSQL's default level, the first order commits. What does the second order get after waiting?",
    },
    choices: [
      { ko: "고친 줄 1, 재고는 -1", en: "1 row changed, and the stock is -1" },
      { ko: "오류 40001", en: "Error 40001" },
      { ko: "고친 줄 0, 재고는 0", en: "0 rows changed, and the stock is 0" },
      { ko: "고친 줄 1, 재고는 0", en: "1 row changed, and the stock is 0" },
    ],
    answer: 2,
    explanation: {
      ko: "기다린 뒤 새로 확정된 줄로 조건을 다시 본다. 재고가 0 이라 조건에 맞지 않으니 아무 줄도 고치지 않는다. 오류가 아니므로 줄 수를 보아야 안다.",
      en: "After waiting, it checks the condition again on the newly committed row. The stock is 0, the condition fails, and no row is changed. This is not an error, so you have to look at the number of rows.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 기본 수준에서, 입금 프로그램은 잔액을 FOR UPDATE 로 읽고 셈해서 씁니다. 그런데도 가끔 입금 하나가 사라집니다. 까닭으로 알맞은 것은 무엇일까요?",
      en: "At PostgreSQL's default level, a deposit program reads the balance with FOR UPDATE, does the sum and writes it. Even so, a deposit is lost now and then. Which of these explains it?",
    },
    choices: [
      {
        ko: "다른 프로그램이 보통 SELECT 로 읽고 셈해서 쓴다",
        en: "Another program reads with a plain SELECT, does the sum and writes",
      },
      {
        ko: "다른 프로그램도 FOR UPDATE 로 읽고 셈해서 쓴다",
        en: "Another program also reads with FOR UPDATE, does the sum and writes",
      },
      {
        ko: "다른 프로그램이 잔액 = 잔액 + 30 을 한 문장으로 보낸다",
        en: "Another program sends balance = balance + 30 in one statement",
      },
      {
        ko: "다른 프로그램이 잔액을 읽기만 한다",
        en: "Another program only reads the balance",
      },
    ],
    answer: 0,
    explanation: {
      ko: "보통 SELECT 는 붙든 줄도 기다리지 않고 옛 값을 읽는다. 그 값으로 셈해 쓰면 남의 입금이 지워진다. 그 줄을 고치는 모두가 붙들며 읽어야 한다.",
      en: "A plain SELECT does not wait for a held row and reads the old value. Writing a sum based on it wipes out the other deposit. Everyone who changes the row has to hold it while reading.",
    },
  },
  {
    prompt: {
      ko: "글을 열어 두고 10분쯤 고친 다음 저장하는 화면을 만듭니다. 그사이 남이 저장한 글을 덮어쓰지 않으려면 어떻게 하는 것이 가장 알맞을까요?",
      en: "You are building a page where someone opens an article, edits it for about ten minutes and saves it. What is the best way not to overwrite what someone else has saved in the meantime?",
    },
    choices: [
      {
        ko: "10분 동안 FOR UPDATE 로 줄을 붙들고 있는다",
        en: "Hold the row with FOR UPDATE for all ten minutes",
      },
      {
        ko: "저장하기 직전에 버전을 SELECT 로 읽어 보고, 같으면 덮어쓴다",
        en: "Read the version with a SELECT just before saving, and overwrite if it is the same",
      },
      {
        ko: "저장할 때 글과 버전을 조건 없이 함께 쓴다",
        en: "Write the text and the version together, without a condition",
      },
      {
        ko: "읽은 버전을 UPDATE 의 조건에 넣고, 고친 줄이 0 이면 알린다",
        en: "Put the version you read into the condition of the UPDATE, and tell the user if 0 rows were changed",
      },
    ],
    answer: 3,
    explanation: {
      ko: "확인과 쓰기가 한 문장이어야 그 사이에 끼어들 틈이 없다. 직전에 따로 읽어 보면 읽고 나서 쓰기 전에 또 바뀔 수 있다.",
      en: "The check and the write have to be one statement, so that nobody can slip in between. If you read the version separately, it can still change before you write.",
    },
  },
  {
    prompt: {
      ko: "버전이 3 이면 고치고 버전을 4 로 올리는 UPDATE 를 보냈더니, 오류 없이 고친 줄이 0 이라고 합니다. 무슨 뜻일까요?",
      en: "You send an UPDATE that changes a row if its version is 3 and raises the version to 4. There is no error, but it reports 0 rows changed. What does that mean?",
    },
    choices: [
      {
        ko: "변경은 저장되었고 버전만 그대로다",
        en: "The change was saved, and only the version stayed the same",
      },
      {
        ko: "읽은 뒤에 누가 그 줄을 고쳤거나 지웠다",
        en: "Someone has changed or deleted the row since you read it",
      },
      {
        ko: "다른 트랜잭션이 줄을 붙들고 있어 아직 기다리는 중이다",
        en: "Another transaction holds the row, and the statement is still waiting",
      },
      {
        ko: "새 값이 옛 값과 같아서 고칠 것이 없었다",
        en: "The new values were the same as the old ones, so there was nothing to change",
      },
    ],
    answer: 1,
    explanation: {
      ko: "버전이 3 인 그 줄이 이제 없다는 뜻이다. 답이 왔으니 기다리는 중이 아니고, 버전을 4 로 올리므로 값이 같을 수도 없다.",
      en: "It means that the row with version 3 no longer exists. The statement has answered, so it is not waiting, and since it sets the version to 4, the values cannot be the same.",
    },
  },
];
