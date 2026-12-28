// "후보 키" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const CANDIDATE_KEYS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A, B, C, D 네 열이 있는 표의 규칙은 A -> B 와 B -> C 둘뿐입니다. A 의 값을 알면 어디까지 알 수 있을까요?",
      en: "A table has the columns A, B, C and D, and only two rules: A -> B and B -> C. If we know the value of A, how far do we get?",
    },
    choices: [
      {
        ko: "B 와 C 까지. D 를 모르니 A 는 키가 아니다",
        en: "As far as B and C. D stays unknown, so A is not a key",
      },
      {
        ko: "B 까지. C 는 B 를 따로 알려 줘야 한다",
        en: "As far as B. C needs B to be given separately",
      },
      { ko: "네 열 모두. A 는 키다", en: "All four columns. A is a key" },
      { ko: "아무것도 모른다. 규칙이 둘뿐이다", en: "Nowhere. There are only two rules" },
    ],
    answer: 0,
    explanation: {
      ko: "A 에서 B 를 알고, 알게 된 B 에서 C 를 안다. D 가 오른쪽에 있는 규칙이 없으니 D 는 끝내 모른다.",
      en: "A gives B, and the B we now know gives C. No rule has D on its right side, so D stays unknown.",
    },
  },
  {
    prompt: {
      ko: "자동차 표에서는 차량 번호 하나로 줄이 정해집니다. 그러면 (차량 번호, 색) 은 무엇일까요?",
      en: "In a table of cars, the plate number alone identifies one row. What is (plate number, color)?",
    },
    choices: [
      { ko: "후보 키다. 줄 하나가 정해진다", en: "A candidate key, because it identifies one row" },
      { ko: "키가 아니다. 색이 같은 차가 많다", en: "Not a key, because many cars share a color" },
      { ko: "슈퍼키지만 후보 키는 아니다", en: "A superkey, but not a candidate key" },
      {
        ko: "기본 키다. 열이 많을수록 안전하다",
        en: "The primary key, because more columns are safer",
      },
    ],
    answer: 2,
    explanation: {
      ko: "줄 하나를 정하니 슈퍼키다. 색을 빼도 여전히 정해지므로 군더더기가 있고, 후보 키는 아니다.",
      en: "It identifies one row, so it is a superkey. Without the color it still does, so there is something to spare, and it is not a candidate key.",
    },
  },
  {
    prompt: {
      ko: "강의실 예약 표에는 강의실, 날짜, 교시, 교수 열이 있고, 규칙은 (강의실, 날짜, 교시) -> 교수 하나뿐입니다. 후보 키는 무엇일까요?",
      en: "A table of room bookings has the columns room, date, period and professor, and just one rule: (room, date, period) -> professor. What is the candidate key?",
    },
    choices: [
      { ko: "(강의실, 날짜)", en: "(room, date)" },
      { ko: "(강의실, 날짜, 교시, 교수)", en: "(room, date, period, professor)" },
      { ko: "(교수)", en: "(professor)" },
      { ko: "(강의실, 날짜, 교시)", en: "(room, date, period)" },
    ],
    answer: 3,
    explanation: {
      ko: "세 열을 알면 교수까지 네 열을 모두 안다. 하나라도 빼면 규칙을 쓸 수 없어 모자란다. 교수까지 넣으면 남는다.",
      en: "The three columns give the professor, and that is all four. Drop one and the rule cannot be used. Add the professor and there is one too many.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 학생 표의 사물함 번호를 locker int UNIQUE 로 만들고 다른 조건은 적지 않았습니다. 사물함이 없는 학생 다섯을 NULL 로 넣은 다음, 12번을 쓴다는 학생 둘을 한 명씩 넣습니다. 거절되는 줄은 몇일까요?",
      en: "In PostgreSQL, the locker number of a student table was created as locker int UNIQUE, with no other condition. We insert five students without a locker as NULL, and then, one at a time, two students who both say they have locker 12. How many rows are refused?",
    },
    choices: [
      { ko: "0줄", en: "0" },
      { ko: "1줄", en: "1" },
      { ko: "4줄", en: "4" },
      { ko: "5줄", en: "5" },
    ],
    answer: 1,
    explanation: {
      ko: "12번을 쓴다는 둘째 학생만 거절된다. 유일 제약은 따로 정하지 않으면 NULL 끼리 같다고 보지 않아서, 빈칸은 여럿이어도 겹친 것이 아니다.",
      en: "Only the second student with locker 12 is refused. Unless told otherwise, a unique constraint does not consider NULLs equal, so several blanks are not a repeat.",
    },
  },
];
