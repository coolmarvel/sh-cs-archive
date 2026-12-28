// "색인이 알아보는 조건: 열을 그대로 두고 묻기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const CONDITIONS_AN_INDEX_CAN_USE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 가입 시각 열에 보통의 B-트리 색인이 있습니다. 2024년 5월 10일에 가입한 회원을 찾을 때, 이 색인으로 범위를 좁힐 수 있는 조건은 어느 것일까요?",
      en: "In PostgreSQL, there is an ordinary B-tree index on the time of joining. Which condition for the members who joined on May 10, 2024 can use it to narrow the search?",
    },
    choices: [
      {
        ko: "가입 시각에서 날짜만 떼어 5월 10일과 견준다",
        en: "Take the date out of the time and compare it with May 10",
      },
      {
        ko: "가입 시각에서 달과 날을 떼어 5, 10 과 견준다",
        en: "Take out the month and the day and compare them with 5 and 10",
      },
      {
        ko: "가입 시각을 글자로 바꿔 앞 글자를 견준다",
        en: "Turn the time into text and compare its first characters",
      },
      {
        ko: "가입 시각이 10일 0시 이후이고 11일 0시보다 이른지 본다",
        en: "Check that the time is 00:00 on the 10th or later, and before 00:00 on the 11th",
      },
    ],
    answer: 3,
    explanation: {
      ko: "앞의 셋은 모두 열을 다른 값으로 바꾸므로 색인의 차례와 어긋난다. 범위로 물으면 열을 그대로 두니, 10일 0시의 자리로 내려가 옆으로 읽는다.",
      en: "The other three all turn the column into something else, which does not match the order of the index. A range leaves the column as it is, so the search goes down to 00:00 on the 10th and reads on from there.",
    },
  },
  {
    prompt: {
      ko: "이름의 차례로 놓인 색인이 있습니다. 읽을 범위를 가장 많이 좁힐 수 있는 것은 어느 것일까요?",
      en: "An index is in order of names. Which of these lets it narrow the search the most?",
    },
    choices: [
      { ko: "mi 로 시작하는 이름", en: "Names that begin with mi" },
      { ko: "n 으로 끝나는 이름", en: "Names that end with n" },
      { ko: "가운데에 i 가 든 이름", en: "Names with an i in the middle" },
      { ko: "글자 수가 셋인 이름", en: "Names with three letters" },
    ],
    answer: 0,
    explanation: {
      ko: "첫 글자부터의 차례이니 mi 로 시작하는 이름은 한곳에 이어져 있다. 나머지는 색인 곳곳에 흩어져 있어 시작할 자리를 알 수 없다.",
      en: "The order begins with the first letter, so the names that begin with mi sit in one stretch. The others are scattered all over the index, and there is no telling where to start.",
    },
  },
  {
    prompt: {
      ko: "대소문자를 가리지 않으려고 늘 lower(email) 로 찾는데, 색인은 email 열에만 있어 표를 모두 읽습니다. PostgreSQL 에서 알맞은 방법은 무엇일까요?",
      en: "To ignore upper and lower case, you always search by lower(email), but the only index is on the column email, so the whole table is read. What is the right fix in PostgreSQL?",
    },
    choices: [
      { ko: "email 의 색인을 하나 더 만든다", en: "Create a second index on email" },
      { ko: "조건에 lower 를 두 번 적는다", en: "Write lower twice in the condition" },
      {
        ko: "lower(email) 의 값으로 색인을 만든다",
        en: "Create an index on the value of lower(email)",
      },
      { ko: "질의에 LIMIT 1 을 붙인다", en: "Add LIMIT 1 to the query" },
    ],
    answer: 2,
    explanation: {
      ko: "email 의 차례와 소문자로 바꾼 값의 차례는 다르다. 질의에 적는 식과 똑같은 식으로 색인을 만들면 그 값의 차례로 찾는다.",
      en: "The order of email is not the order of its lower-case form. With an index on exactly the expression the query uses, the search follows the order of that value.",
    },
  },
  {
    prompt: {
      ko: "포인트에 색인이 있는데 point - 200 = 100 이라는 조건이 표를 모두 읽었습니다. 어떻게 고쳐야 색인을 쓸 수 있을까요?",
      en: "There is an index on the points, and yet the condition point - 200 = 100 read the whole table. How should it be written so that the index can be used?",
    },
    choices: [
      { ko: "100 = point - 200", en: "100 = point - 200" },
      { ko: "point = 300", en: "point = 300" },
      { ko: "point - 100 = 200", en: "point - 100 = 200" },
      { ko: "point - 200 = 50 + 50", en: "point - 200 = 50 + 50" },
    ],
    answer: 1,
    explanation: {
      ko: "계산을 값 쪽으로 옮겨 열을 혼자 두어야 한다. 나머지는 열 쪽에 뺄셈이 남아 있어 색인의 차례를 쓰지 못한다.",
      en: "Move the computing to the other side and leave the column alone. The others still subtract from the column, so the order of the index is of no use.",
    },
  },
];
