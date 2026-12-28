// "쓰기 스큐" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const WRITE_SKEW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "계좌 X 와 Y 에 50 씩 있고, 둘의 합은 0 아래로 가면 안 됩니다. PostgreSQL 의 REPEATABLE READ 에서 T1 은 합 100 을 보고 X 에서 90 을 빼고, 겹쳐 도는 T2 도 합 100 을 보고 Y 에서 90 을 뺍니다. 둘 다 COMMIT 을 보내면 어떻게 끝날까요?",
      en: "Accounts X and Y hold 50 each, and their total must not fall below 0. At REPEATABLE READ in PostgreSQL, T1 sees a total of 100 and takes 90 from X. T2 overlaps with it, also sees 100, and takes 90 from Y. How does it end when both send COMMIT?",
    },
    choices: [
      {
        ko: "늦은 쪽이 오류 40001 로 실패해 합은 10 이다",
        en: "The late one fails with error 40001, and the total is 10",
      },
      {
        ko: "둘 다 확정되어 합은 10 이다",
        en: "Both commit, and the total is 10",
      },
      {
        ko: "서로 기다리다 교착 상태로 끝난다",
        en: "They wait for each other and end in a deadlock",
      },
      { ko: "둘 다 확정되어 합은 -80 이다", en: "Both commit, and the total is -80" },
    ],
    answer: 3,
    explanation: {
      ko: "서로 다른 줄을 고치므로 기다리지도 부딪치지도 않는다. X 도 Y 도 -40 이 되어 합은 -80 이다.",
      en: "They change different rows, so they neither wait nor clash. X and Y both become -40, and the total is -80.",
    },
  },
  {
    prompt: {
      ko: "당직 예를 PostgreSQL 의 REPEATABLE READ 로 돌려도 막히지 않는 까닭은 무엇일까요?",
      en: "Why does REPEATABLE READ in PostgreSQL not prevent the on-call example from going wrong?",
    },
    choices: [
      {
        ko: "고치려는 줄이 바뀌었는지만 살피고, 판단에 쓴 줄이 바뀌었는지는 살피지 않기 때문",
        en: "It only checks whether the row to be changed has changed, not the rows read for the decision",
      },
      {
        ko: "확정하지 않은 값까지 읽기 때문",
        en: "It also reads values that are not committed",
      },
      {
        ko: "문장마다 스냅숏을 새로 찍기 때문",
        en: "It takes a new snapshot for every statement",
      },
      {
        ko: "늦은 쪽의 UPDATE 가 앞의 UPDATE 를 덮어쓰기 때문",
        en: "The late UPDATE overwrites the earlier one",
      },
    ],
    answer: 0,
    explanation: {
      ko: "kim 의 줄과 lee 의 줄은 저마다 한 번씩만 고쳐졌다. 덮어쓴 줄이 없으니 걸릴 것도 없다. 스냅숏은 처음 것을 끝까지 쓴다.",
      en: "kim's row and lee's row were each changed only once. Nothing was overwritten, so there is nothing to catch. The first snapshot is used to the end.",
    },
  },
  {
    prompt: {
      ko: "당직은 kim 과 lee 입니다. PostgreSQL 의 READ COMMITTED 에서 T1 과 T2 가 저마다 당직인 줄을 FOR UPDATE 로 읽습니다. T1 이 kim 을 빼고 확정하면, 기다리던 T2 는 무엇을 받을까요?",
      en: "kim and lee are on call. At READ COMMITTED in PostgreSQL, T1 and T2 each read the on-call rows with FOR UPDATE. T1 takes kim off and commits. What does T2 get after waiting?",
    },
    choices: [
      { ko: "kim 과 lee 두 줄", en: "Two rows, kim and lee" },
      { ko: "빈 답", en: "No rows" },
      { ko: "lee 한 줄", en: "One row, lee" },
      { ko: "kim 한 줄", en: "One row, kim" },
    ],
    answer: 2,
    explanation: {
      ko: "기다린 뒤 새로 확정된 줄로 조건을 다시 본다. kim 은 이제 당직이 아니라 빠지고 lee 만 남으니, T2 는 빠지지 않기로 한다.",
      en: "After waiting, the condition is checked again on the newly committed rows. kim is no longer on call and drops out, only lee remains, and T2 decides that lee has to stay.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 같은 방, 같은 시간의 예약이 두 건 들어가지 않게 하려 합니다. 겹쳐 들어와도 늘 막아 주는 것은 무엇일까요?",
      en: "In PostgreSQL, a room must never have two bookings for the same hour. Which of these always prevents it, even when requests overlap?",
    },
    choices: [
      {
        ko: "넣기 전에 SELECT 로 두 번 확인한다",
        en: "Check twice with SELECT before inserting",
      },
      { ko: "방과 시간에 UNIQUE 를 건다", en: "Put UNIQUE on the room and the hour" },
      {
        ko: "그 시간의 예약을 FOR UPDATE 로 읽고, 없으면 넣는다",
        en: "Read the bookings for that hour with FOR UPDATE, and insert if there are none",
      },
      {
        ko: "수준을 REPEATABLE READ 로 올리고, 예약이 없으면 넣는다",
        en: "Move up to REPEATABLE READ, and insert if there is no booking",
      },
    ],
    answer: 1,
    explanation: {
      ko: "아직 없는 줄은 붙들 수 없고, 읽어서 확인한 뒤에도 남이 넣을 수 있다. UNIQUE 는 넣는 때에 데이터베이스가 막는다.",
      en: "A row that does not exist yet cannot be held, and someone can still insert after your check. UNIQUE is enforced by the database at the moment of inserting.",
    },
  },
];
