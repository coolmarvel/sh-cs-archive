// "이상 현상" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const UPDATE_ANOMALIES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "강의 표의 줄마다 교수 이름과 그 교수의 연구실이 적혀 있습니다. 강의를 셋 맡은 교수의 연구실이 바뀌었는데, 강의 하나의 줄만 고쳤습니다. 어떤 일이 생길까요?",
      en: "Every row of a course table holds a professor and the office of that professor. A professor with three courses gets a new office, and only the row of one course is updated. What happens?",
    },
    choices: [
      {
        ko: "데이터베이스가 오류를 내고 고치기를 거절한다",
        en: "The database reports an error and refuses the change",
      },
      {
        ko: "같은 교수의 다른 줄도 저절로 바뀐다",
        en: "The other rows of that professor change by themselves",
      },
      {
        ko: "오류 없이 고쳐지고, 그 교수의 연구실이 둘로 적혀 있게 된다",
        en: "The change goes through, and the professor now has two offices on record",
      },
      { ko: "그 교수의 다른 줄이 지워진다", en: "The other rows of that professor are deleted" },
    ],
    answer: 2,
    explanation: {
      ko: "줄 하나를 고치는 평범한 고치기라 데이터베이스는 막지 않는다. 연구실이 하나라는 규칙은 표에 적혀 있지 않다.",
      en: "It is an ordinary update of one row, so nothing stops it. The rule that a professor has one office is not written in the table.",
    },
  },
  {
    prompt: {
      ko: "책 표의 줄마다 출판사 이름과 출판사 전화번호를 함께 적습니다. 어떤 출판사의 책이 한 권뿐이었는데 그 책의 줄을 지웠습니다. 무엇이 사라질까요?",
      en: "Every row of a book table also holds the publisher and the phone number of the publisher. One publisher had a single book, and the row of that book is deleted. What is gone?",
    },
    choices: [
      {
        ko: "책과 함께 그 출판사의 전화번호도 사라진다",
        en: "The book, and the phone number of the publisher with it",
      },
      { ko: "책만 사라지고 전화번호는 남는다", en: "Only the book. The phone number stays" },
      {
        ko: "같은 전화번호를 쓰는 다른 줄도 사라진다",
        en: "The book, and every other row with that phone number",
      },
      { ko: "아무것도 사라지지 않고 지우기가 거절된다", en: "Nothing. The delete is refused" },
    ],
    answer: 0,
    explanation: {
      ko: "전화번호는 그 줄에만 적혀 있었다. 지우려던 것은 책인데 출판사의 사실까지 없어진다. 삭제 이상이다.",
      en: "The phone number was written in that row alone. Only the book was meant to go, but a fact about the publisher goes too. That is a delete anomaly.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 수강 신청 표는 신청 번호가 기본 키이고 번호를 저절로 매기지 않습니다. 줄마다 학생과 학과도 적습니다. 신청한 과목이 없는 학생의 학과만 적어 넣으면 어떻게 될까요?",
      en: "In PostgreSQL, the primary key of an enrollment table is the enrollment number, which is not assigned automatically. Every row also holds the student and the department. What happens if we add just the department of a student who has not enrolled in anything?",
    },
    choices: [
      {
        ko: "신청 번호가 저절로 0 이 되어 들어간다",
        en: "The enrollment number becomes 0 by itself, and the row gets in",
      },
      { ko: "신청 번호를 비운 채 들어간다", en: "The row gets in with a blank enrollment number" },
      { ko: "학과만 다른 표로 옮겨진다", en: "The department is moved to another table" },
      {
        ko: "신청 번호를 비울 수 없어 거절된다",
        en: "The row is refused, because the enrollment number cannot be blank",
      },
    ],
    answer: 3,
    explanation: {
      ko: "기본 키는 비울 수 없다. 신청이 있어야만 학생을 적을 수 있는 표라서 생기는 일이고, 삽입 이상이라고 부른다.",
      en: "A primary key cannot be blank. This table can hold a student only when there is an enrollment. That is an insert anomaly.",
    },
  },
  {
    prompt: {
      ko: "영수증마다 그날 받은 물건 값과 가게의 지금 전화번호를 적었습니다. 나중에 원래 값이 바뀌면 따라서 고쳐야 하는 사본은 무엇일까요?",
      en: "Every receipt holds the price that was paid that day and the current phone number of the shop. Which of these is a copy that has to follow when the original changes?",
    },
    choices: [
      { ko: "그날 받은 물건 값", en: "The price paid that day" },
      { ko: "가게의 지금 전화번호", en: "The current phone number of the shop" },
      { ko: "둘 다 사본이다", en: "Both are copies" },
      { ko: "둘 다 사본이 아니다", en: "Neither is a copy" },
    ],
    answer: 1,
    explanation: {
      ko: "전화번호가 바뀌면 지난 영수증의 칸도 모두 고쳐야 '지금 번호' 라는 뜻에 맞는다. 받은 값은 물건 값이 올라도 바뀌면 안 되는 그날의 기록이다.",
      en: "When the phone number changes, the cell on every old receipt has to change too, or it is no longer the current number. The price paid is a record of that day and must not change.",
    },
  },
];
