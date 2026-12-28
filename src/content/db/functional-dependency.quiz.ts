// "함수적 종속" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const FUNCTIONAL_DEPENDENCY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "도서관 대출 표에서 회원 번호 -> 회원 이름 이 지켜진다고 합니다. 무슨 뜻일까요?",
      en: "In a library loan table, member number -> member name holds. What does that mean?",
    },
    choices: [
      {
        ko: "이름이 같은 줄은 회원 번호도 같다",
        en: "Rows with the same name have the same member number",
      },
      {
        ko: "회원 번호가 같은 줄은 이름도 같다",
        en: "Rows with the same member number have the same name",
      },
      { ko: "회원 번호마다 줄이 하나뿐이다", en: "Each member number has only one row" },
      { ko: "이름이 겹치는 회원은 없다", en: "No two members share a name" },
    ],
    answer: 1,
    explanation: {
      ko: "왼쪽이 같으면 오른쪽도 같다는 뜻이고 거꾸로는 아니다. 책을 여러 번 빌린 회원의 번호는 여러 줄에 나올 수 있다.",
      en: "Equal on the left means equal on the right, and not the reverse. A member who has borrowed several books can appear in many rows.",
    },
  },
  {
    prompt: {
      ko: "직원 표를 부서로 묶어 HAVING count(DISTINCT phone) > 1 로 걸렀더니 두 줄이 나왔습니다. phone 은 부서의 전화번호를 적는 열입니다. 무엇을 알 수 있을까요?",
      en: "We group a staff table by department and filter with HAVING count(DISTINCT phone) > 1. Two rows come back. The phone column is meant to hold the number of the department. What does this tell us?",
    },
    choices: [
      { ko: "전화번호가 비어 있는 부서가 둘이다", en: "Two departments have no phone number" },
      { ko: "전화번호를 함께 쓰는 부서가 둘이다", en: "Two departments share a phone number" },
      { ko: "직원이 꼭 두 명인 부서가 둘이다", en: "Two departments have exactly two employees" },
      {
        ko: "전화번호가 서로 다르게 적힌 부서가 둘이다",
        en: "Two departments have phone numbers on record that disagree",
      },
    ],
    answer: 3,
    explanation: {
      ko: "부서마다 다른 전화번호가 몇 가지인지 센 것이다. 둘 이상이면 부서 -> 전화번호 가 그 부서에서 깨졌다.",
      en: "The query counts the different phone numbers within each department. Two or more means that department -> phone is broken there.",
    },
  },
  {
    prompt: {
      ko: "직원 50명의 표에서 생일이 같은 사람이 우연히 없습니다. 그래서 생일 -> 이름 에 어긋난 줄이 없습니다. 이 규칙을 믿고 표를 나눠도 될까요?",
      en: "In a table of 50 employees, it happens that no two share a birthday. So no row disagrees with birthday -> name. Can we rely on this rule and split the table by it?",
    },
    choices: [
      {
        ko: "안 된다. 생일은 같고 이름은 다른 사람이 들어오면 깨진다",
        en: "No. It breaks when somebody with the same birthday and another name joins",
      },
      { ko: "된다. 어긋난 줄이 없으면 규칙이다", en: "Yes. If no row disagrees, it is a rule" },
      { ko: "된다. 줄이 30개를 넘으면 충분하다", en: "Yes. More than 30 rows are enough" },
      {
        ko: "안 된다. 날짜는 화살표의 왼쪽에 둘 수 없다",
        en: "No. A date cannot be on the left of an arrow",
      },
    ],
    answer: 0,
    explanation: {
      ko: "지금 있는 줄은 규칙이 틀렸다는 것만 보여 줄 수 있다. 생일이 같은 직원이 있을 수 있으니 규칙이 아니다.",
      en: "The rows we have can only show that a rule is wrong. Two employees may well share a birthday, so this is not a rule.",
    },
  },
  {
    prompt: {
      ko: "대여 표에 대여 번호 -> 손님, 손님 -> 전화번호 두 규칙이 있습니다. 여기서 따라 나오는 규칙은 무엇일까요?",
      en: "A rental table has two rules: rental number -> customer and customer -> phone. Which rule follows from them?",
    },
    choices: [
      { ko: "전화번호 -> 손님", en: "phone -> customer" },
      { ko: "손님 -> 대여 번호", en: "customer -> rental number" },
      { ko: "대여 번호 -> 전화번호", en: "rental number -> phone" },
      { ko: "전화번호 -> 대여 번호", en: "phone -> rental number" },
    ],
    answer: 2,
    explanation: {
      ko: "대여 번호를 알면 손님을 알고, 손님을 알면 전화번호를 안다. 화살표를 거꾸로 가는 것은 따라 나오지 않는다.",
      en: "Know the rental and you know the customer; know the customer and you know the phone. Going against the arrows does not follow.",
    },
  },
];
