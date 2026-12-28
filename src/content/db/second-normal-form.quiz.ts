// "제2정규형" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const SECOND_NORMAL_FORM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "수강 표의 후보 키는 (학생, 과목) 하나입니다. 규칙은 '학생과 과목을 알면 점수를 안다' 와 '과목을 알면 교실을 안다' 둘뿐입니다. 부분 종속인 열은 무엇일까요?",
      en: "The only candidate key of an enrollment table is (student, course). There are just two rules: student and course determine the grade, and the course determines the room. Which column has a partial dependency?",
    },
    choices: [
      { ko: "점수만", en: "Only the grade" },
      { ko: "점수와 교실 둘 다", en: "Both the grade and the room" },
      { ko: "교실만", en: "Only the room" },
      { ko: "둘 다 아니다", en: "Neither" },
    ],
    answer: 2,
    explanation: {
      ko: "교실은 키의 일부인 과목만 알아도 정해진다. 점수는 학생과 과목을 모두 알아야 정해지니 부분 종속이 아니다.",
      en: "The room is known from the course alone, which is just part of the key. The grade takes both student and course, so it has no partial dependency.",
    },
  },
  {
    prompt: {
      ko: "후보 키가 (공연, 좌석) 하나인 예매 표가 있습니다. '공연을 알면 공연장을 안다' 는 규칙 때문에 공연장이 되풀이됩니다. 어떻게 나누면 될까요?",
      en: "A ticket table has the single candidate key (show, seat). The venue is repeated, because the show determines the venue. How should the table be split?",
    },
    choices: [
      {
        ko: "(공연, 공연장) 표를 만들고, 예매 표에서는 공연장을 빼고 공연은 남긴다",
        en: "Make a table (show, venue). Drop the venue from the ticket table, but keep the show",
      },
      {
        ko: "(공연, 공연장) 표를 만들고, 예매 표에서는 공연과 공연장을 모두 뺀다",
        en: "Make a table (show, venue). Drop both the show and the venue from the ticket table",
      },
      {
        ko: "(좌석, 공연장) 표를 만들고, 예매 표에서는 공연장을 뺀다",
        en: "Make a table (seat, venue). Drop the venue from the ticket table",
      },
      {
        ko: "공연장만 담은 표를 만들고, 예매 표는 그대로 둔다",
        en: "Make a table with the venue alone, and leave the ticket table as it is",
      },
    ],
    answer: 0,
    explanation: {
      ko: "규칙의 양쪽을 새 표로 옮기고, 왼쪽인 공연은 예매 표에도 남긴다. 그래야 예매마다 어느 공연인지 알 수 있고, 공연으로 다시 이을 수 있다.",
      en: "Both sides of the rule move to the new table, and the left side, the show, also stays with the tickets. That way each ticket still says which show it is for, and the show can join the two tables again.",
    },
  },
  {
    prompt: {
      ko: "네 표 모두 제1정규형입니다. 규칙을 더 묻지 않고도 제2정규형이라고 말할 수 있는 것은 무엇일까요?",
      en: "All four tables are in first normal form. Which one can be called second normal form without asking about any more rules?",
    },
    choices: [
      {
        ko: "기본 키가 번호 한 열이고, (지점, 날짜) 도 후보 키인 매출 표",
        en: "A sales table whose primary key is one number column, and where (branch, date) is a candidate key too",
      },
      {
        ko: "후보 키가 (차량, 날짜) 하나이고 다른 열이 셋 더 있는 운행 표",
        en: "A trip table with the single candidate key (car, date) and three more columns",
      },
      {
        ko: "기본 키가 (방, 시각) 이고 예약한 사람의 열이 더 있는 예약 표",
        en: "A booking table with the primary key (room, hour) and one more column, the person who booked",
      },
      {
        ko: "후보 키가 회원 번호와 휴대전화 번호 둘이고, 저마다 한 열인 회원 표",
        en: "A member table with two candidate keys, member number and mobile number, each a single column",
      },
    ],
    answer: 3,
    explanation: {
      ko: "후보 키가 모두 한 열이면 키의 '일부' 가 없으니 부분 종속도 없다. 나머지 셋에는 두 열짜리 후보 키가 있어서, 그 일부가 정하는 열이 있는지 따져 봐야 한다.",
      en: "When every candidate key is a single column, a key has no parts, so there can be no partial dependency. The other three have a candidate key of two columns, and we would have to check whether a part of it determines another column.",
    },
  },
  {
    prompt: {
      ko: "후보 키가 (방, 시각) 하나인 예약 표에서, 방을 알면 층이 정해집니다. 그래서 같은 방의 층이 예약마다 되풀이됩니다. 이 표를 제2정규형으로 만드는 것은 어느 것일까요?",
      en: "In a booking table with the single candidate key (room, hour), the room determines the floor, so the floor is repeated with every booking of a room. Which change brings the table into second normal form?",
    },
    choices: [
      {
        ko: "예약 번호 열을 더해 기본 키로 삼는다",
        en: "Add a booking number and make it the primary key",
      },
      {
        ko: "(방, 층) 표를 만들고 예약 표에서는 층을 뺀다",
        en: "Make a table (room, floor), and drop the floor from the booking table",
      },
      {
        ko: "기본 키를 (방, 시각, 층) 세 열로 바꾼다",
        en: "Change the primary key to the three columns (room, hour, floor)",
      },
      {
        ko: "층 열을 비워 둘 수 없게 한다",
        en: "Do not allow the floor to be left blank",
      },
    ],
    answer: 1,
    explanation: {
      ko: "층은 방이 정하니 방과 함께 새 표로 옮긴다. 번호를 더하거나 기본 키를 늘려도 (방, 시각) 이 예약 하나를 정하는 것은 그대로다. 그 일부인 방이 층을 정하는 것도, 되풀이도 그대로 남는다. 빈칸을 막는 것은 되풀이와 상관이 없다.",
      en: "The room determines the floor, so the two move to a new table together. With a number added, or with a longer primary key, (room, hour) still identifies one booking. The room, a part of it, still determines the floor, and the repeats stay. Forbidding blanks has nothing to do with repeats.",
    },
  },
];
