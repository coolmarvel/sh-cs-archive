// "이름으로 잡는 잠금" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const ADVISORY_LOCKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버 두 대가 밤마다 같은 정리 작업을 돌립니다. 저마다 작업 앞에 pg_try_advisory_lock(7) 을 부르기로 했습니다. B 가 f 를 받았습니다. 무슨 뜻이고 무엇을 하면 될까요?",
      en: "Two servers run the same cleanup job every night. Each calls pg_try_advisory_lock(7) first. B gets f. What does that mean, and what should B do?",
    },
    choices: [
      {
        ko: "7번을 이미 다른 접속이 가지고 있다. 이번에는 하지 않는다",
        en: "Another connection has number 7 already. B leaves the job alone this time",
      },
      { ko: "B 가 7번을 잡았다. 작업을 시작한다", en: "B has taken number 7. It starts the job" },
      {
        ko: "7번 줄이 표에 없다. 줄을 먼저 넣는다",
        en: "There is no row 7 in the table. B adds the row first",
      },
      { ko: "A 가 작업을 끝냈다. 이어서 한다", en: "A has finished the job. B carries on" },
    ],
    answer: 0,
    explanation: {
      ko: "try 가 붙은 함수는 기다리지 않고 t 나 f 로 답한다. f 는 남이 가지고 있다는 뜻이다. 7 은 두 프로그램이 정한 번호일 뿐 표의 줄과는 상관이 없다.",
      en: "The functions with try in the name do not wait. They answer t or f, and f means somebody else has it. The 7 is just a number the two programs agreed on. It has nothing to do with a row.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 접속 하나가 BEGIN, SELECT pg_advisory_lock(7), 표를 고치는 문장, COMMIT 을 차례로 보냈습니다. 접속은 열어 두었습니다. COMMIT 뒤에 7번은 어떻게 되어 있을까요?",
      en: "In PostgreSQL one connection sent BEGIN, SELECT pg_advisory_lock(7), a statement that changes a table, and COMMIT. The connection is still open. What is the state of number 7 after the COMMIT?",
    },
    choices: [
      { ko: "COMMIT 과 함께 풀렸다", en: "It was freed by the COMMIT" },
      {
        ko: "아무나 가져갈 수 있지만 표시는 남아 있다",
        en: "Anyone can take it, but a mark remains",
      },
      { ko: "이 접속이 아직 쥐고 있다", en: "This connection still holds it" },
      {
        ko: "COMMIT 이 오류로 끝나 모두 되돌려졌다",
        en: "The COMMIT failed and everything was rolled back",
      },
    ],
    answer: 2,
    explanation: {
      ko: "pg_advisory_lock 은 접속에 딸린 잠금이라 COMMIT 이나 ROLLBACK 으로 풀리지 않는다. pg_advisory_unlock 을 부르거나 접속을 끊어야 한다. 트랜잭션과 함께 풀리게 하려면 pg_advisory_xact_lock 을 쓴다.",
      en: "pg_advisory_lock belongs to the connection, so neither COMMIT nor ROLLBACK frees it. Call pg_advisory_unlock or close the connection. Use pg_advisory_xact_lock if it should be freed with the transaction.",
    },
  },
  {
    prompt: {
      ko: "이름을 잡고 일하던 서버의 프로그램이 갑자기 꺼졌습니다. 돌려주는 함수는 부르지 못했습니다. 이름은 어떻게 될까요?",
      en: "A server took a name, and its program crashed in the middle of the work. It never called the function that gives the name back. What becomes of the name?",
    },
    choices: [
      {
        ko: "사람이 지워 줄 때까지 영영 잡혀 있다",
        en: "It stays taken until someone clears it by hand",
      },
      {
        ko: "접속이 끊긴 것을 안 데이터베이스가 풀어 준다",
        en: "The database notices that the connection is gone and frees it",
      },
      {
        ko: "다음에 묻는 서버가 거절을 받은 뒤에 풀린다",
        en: "It is freed after the next server that asks has been told no",
      },
      { ko: "프로그램이 다시 켜져야 풀린다", en: "It is only freed when the program starts again" },
    ],
    answer: 1,
    explanation: {
      ko: "이름은 접속의 것이라 접속이 끊기면 풀린다. 표에 '하는 중' 이라고 적어 두는 방법이라면 표시가 남아 누군가 치워야 한다.",
      en: 'The name belongs to the connection, so it is freed when the connection closes. A note saying "in progress" in a table would stay, and somebody would have to clear it away.',
    },
  },
  {
    prompt: {
      ko: "보고서를 보내는 프로그램마다 이름을 먼저 잡고, 거절받으면 그날은 보내지 않기로 했습니다. 그래도 같은 보고서가 두 번 갈 수 있는 것은 어떤 때일까요?",
      en: "Every program that sends the report takes the name first, and does not send anything that night if it is told no. When can the same report still go out twice?",
    },
    choices: [
      {
        ko: "A 가 이름을 쥐고 있는 동안 B 가 이름을 물을 때",
        en: "When B asks for the name while A holds it",
      },
      {
        ko: "A 와 B 가 거의 같은 순간에 이름을 물을 때",
        en: "When A and B ask for the name at almost the same moment",
      },
      { ko: "아무도 보고서를 보내지 않을 때", en: "When nobody sends the report" },
      {
        ko: "A 가 보내고 이름을 돌려준 뒤에, 시계가 늦은 B 가 이름을 물을 때",
        en: "When A has sent it and given the name back, and then B, whose clock is behind, asks for the name",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이름은 둘이 동시에 하는 것만 막는다. A 가 돌려준 뒤라면 B 도 이름을 받아 또 보낸다. 그래서 오늘 보냈는지를 표에 기록하고, 이름을 잡은 다음에 그 기록을 확인한다.",
      en: "The name only keeps two from doing it at the same time. Once A has given it back, B gets it and sends the report again. So record in a table that today's report was sent, and check the record after taking the name.",
    },
  },
];
