// "BCNF" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const BOYCE_CODD_NORMAL_FORM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "연습실 예약 표의 열은 방, 시간, 모임입니다. 한 방의 한 시간에는 한 모임만 들어가고, 모임마다 쓰는 방이 하나로 정해져 있습니다. 다른 규칙은 없습니다. 이 표는 어디까지 지킬까요?",
      en: "A booking table for practice rooms has the columns room, hour and club. In one room at one hour there is only one club, and each club always uses the same room. There are no other rules. How far does this table get?",
    },
    choices: [
      { ko: "BCNF 를 지킨다", en: "It is in BCNF" },
      {
        ko: "제3정규형은 지키지만 BCNF 는 아니다",
        en: "It is in third normal form, but not in BCNF",
      },
      {
        ko: "제2정규형은 지키지만 제3정규형은 아니다",
        en: "It is in second normal form, but not in third",
      },
      {
        ko: "제1정규형은 지키지만 제2정규형은 아니다",
        en: "It is in first normal form, but not in second",
      },
    ],
    answer: 1,
    explanation: {
      ko: "후보 키는 (방, 시간)과 (모임, 시간) 둘이다. 세 열이 모두 어느 후보 키에 드니 제2정규형과 제3정규형은 걸 것이 없다. 하지만 '모임이 방을 정한다' 에서 모임은 슈퍼키가 아니므로 BCNF 는 아니다.",
      en: "The candidate keys are (room, hour) and (club, hour). Every column is part of some candidate key, so second and third normal form have nothing to object to. But in 'the club determines the room', the club is not a superkey, so this is not BCNF.",
    },
  },
  {
    prompt: {
      ko: "같은 예약 표를 (모임, 방)과 (모임, 시간)의 두 표로 나눴습니다. 앞 표의 기본 키는 모임, 뒤 표의 기본 키는 두 열 모두입니다. 이제 두 기본 키가 막지 못하는 것은 무엇일까요?",
      en: "The same booking table is split in two: (club, room) with the club as the primary key, and (club, hour) with both columns as the primary key. What do these two primary keys fail to stop?",
    },
    choices: [
      {
        ko: "한 모임에 방이 둘 적히는 것",
        en: "One club being written with two rooms",
      },
      {
        ko: "한 모임이 같은 시간을 두 번 적는 것",
        en: "One club writing the same hour twice",
      },
      {
        ko: "모임을 비워 둔 줄이 들어가는 것",
        en: "A row in which the club is left blank",
      },
      {
        ko: "같은 방을 쓰는 두 모임이 같은 시간을 적는 것",
        en: "Two clubs with the same room writing the same hour",
      },
    ],
    answer: 3,
    explanation: {
      ko: "한 방의 한 시간에 한 모임이라는 규칙은 방과 시간을 함께 봐야 지킬 수 있는데, 두 열이 서로 다른 표에 있다. 나머지 셋은 저마다 한 표 안의 일이라 기본 키가 막는다.",
      en: "One club per room and hour can only be checked by looking at room and hour together, and they are now in different tables. The other three each concern a single table, so the primary keys stop them.",
    },
  },
  {
    prompt: {
      ko: "제3정규형인 표 넷이 있습니다. 규칙을 더 살펴보지 않아도 BCNF 라고 말할 수 있는 것은 어느 것일까요?",
      en: "Here are four tables in third normal form. Which one is sure to be in BCNF without looking at its rules any further?",
    },
    choices: [
      {
        ko: "후보 키가 회원 번호 하나뿐인 표",
        en: "A table whose only candidate key is the member number",
      },
      {
        ko: "모든 열이 어느 후보 키에든 드는 표",
        en: "A table in which every column is part of some candidate key",
      },
      {
        ko: "후보 키 (가, 나)와 (나, 다)가 있는 표",
        en: "A table with the candidate keys (a, b) and (b, c)",
      },
      {
        ko: "후보 키가 둘 이상인 표",
        en: "A table with two or more candidate keys",
      },
    ],
    answer: 0,
    explanation: {
      ko: "제3정규형이면서 BCNF 가 아니려면 두 열 이상인 후보 키 둘이 서로 겹쳐야 한다. 후보 키가 한 열짜리 하나뿐이면 그럴 수 없다. 나머지 셋은 그런 키가 있거나 있을 수 있어서 규칙을 살펴야 한다.",
      en: "To be in third normal form but not in BCNF, a table needs two overlapping candidate keys of two or more columns. With a single candidate key of one column, that cannot happen. The other three have such keys, or may have them, so their rules need a look.",
    },
  },
  {
    prompt: {
      ko: "어떤 사람의 취미가 3가지이고 자격증이 4가지입니다. 둘은 서로 상관이 없습니다. (사람, 취미, 자격증) 한 표에 모든 짝을 적을 때와, 취미 표와 자격증 표로 나눌 때 이 사람의 줄은 모두 몇 줄일까요?",
      en: "Someone has 3 hobbies and 4 certificates, and the two have nothing to do with each other. How many rows does this person take in one table (person, hobby, certificate) that holds every pair, and how many in a hobby table and a certificate table together?",
    },
    choices: [
      { ko: "7줄과 12줄", en: "7 and 12" },
      { ko: "12줄과 12줄", en: "12 and 12" },
      { ko: "12줄과 7줄", en: "12 and 7" },
      { ko: "7줄과 7줄", en: "7 and 7" },
    ],
    answer: 2,
    explanation: {
      ko: "한 표에 모든 짝을 적으면 3 x 4 로 12줄이고, 나누면 3 + 4 로 7줄이다. 취미가 하나 늘면 한 표에서는 네 줄을, 나눈 표에서는 한 줄을 넣는다. 여럿씩 딸린, 서로 상관없는 것들을 한 표에 담지 말라는 것이 제4정규형이다.",
      en: "Every pair in one table makes 3 x 4 = 12 rows, and two tables make 3 + 4 = 7. One more hobby means four new rows in the single table and one in the split. Not putting unrelated lists about the same person in one table is fourth normal form.",
    },
  },
];
