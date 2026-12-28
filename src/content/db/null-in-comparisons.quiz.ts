// "NULL 과 견주면 모름이 나온다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-001)
import type { QuizQuestion } from "@/lib/quiz";

export const NULL_IN_COMPARISONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "값이 5, NULL, 7 인 줄 셋에서 값 <> 5 인 줄을 찾으면 몇 줄이 나올까요?",
      en: "Three rows hold 5, NULL and 7. How many of them does value <> 5 return?",
    },
    choices: [
      { ko: "1줄", en: "1" },
      { ko: "2줄", en: "2" },
      { ko: "3줄", en: "3" },
      { ko: "0줄", en: "0" },
    ],
    answer: 0,
    explanation: {
      ko: "5는 거짓, NULL 은 모름, 7은 참이다. 참인 줄만 남아 7 하나가 나온다.",
      en: "It is false for 5, unknown for NULL and true for 7. Only the true row stays: 7.",
    },
  },
  {
    prompt: {
      ko: "전화번호가 빈 손님을 찾으려고 WHERE phone = NULL 이라고 썼습니다. 무엇이 나올까요?",
      en: "Looking for customers without a phone number, someone writes WHERE phone = NULL. What comes out?",
    },
    choices: [
      { ko: "전화번호가 빈 손님 모두", en: "Every customer without a phone number" },
      { ko: "전화번호가 있는 손님 모두", en: "Every customer with a phone number" },
      { ko: "오류가 나서 아무것도 돌지 않는다", en: "It fails with an error" },
      { ko: "오류 없이 0줄", en: "No rows, and no error" },
    ],
    answer: 3,
    explanation: {
      ko: "NULL 과 견주면 누구에게나 모름이다. 참인 줄이 없으니 0줄이다. IS NULL 로 물어야 한다.",
      en: "Comparing with NULL is unknown for everyone. No row is true, so nothing comes out. Ask with IS NULL.",
    },
  },
  {
    prompt: {
      ko: "'거짓 AND 모름' 과 '참 OR 모름' 의 답은 차례로 무엇일까요?",
      en: "What are the answers of 'false AND unknown' and 'true OR unknown', in that order?",
    },
    choices: [
      { ko: "모름, 모름", en: "unknown, unknown" },
      { ko: "거짓, 참", en: "false, true" },
      { ko: "거짓, 모름", en: "false, unknown" },
      { ko: "모름, 참", en: "unknown, true" },
    ],
    answer: 1,
    explanation: {
      ko: "모르는 자리에 참을 넣으나 거짓을 넣으나 앞의 것은 거짓, 뒤의 것은 참이다. 답이 갈리지 않으니 정해진다.",
      en: "Whether we put true or false in the unknown place, the first is false and the second is true. The answer does not depend on it.",
    },
  },
  {
    prompt: {
      ko: "count(*) 는 10, count(phone) 은 7 입니다. 무엇을 알 수 있을까요?",
      en: "count(*) gives 10 and count(phone) gives 7. What does that tell us?",
    },
    choices: [
      { ko: "전화번호가 겹치는 줄이 셋이다", en: "Three rows share a phone number" },
      { ko: "전화번호가 0 인 줄이 셋이다", en: "Three rows have 0 as the phone number" },
      { ko: "전화번호가 NULL 인 줄이 셋이다", en: "Three rows have NULL as the phone number" },
      { ko: "전화번호의 종류가 일곱 가지다", en: "There are seven different phone numbers" },
    ],
    answer: 2,
    explanation: {
      ko: "count(*) 는 모든 줄을, count(phone) 은 phone 이 NULL 이 아닌 줄을 센다. 겹친 번호도 저마다 센다.",
      en: "count(*) counts every row, count(phone) the rows where phone is not NULL. Repeated numbers are each counted.",
    },
  },
];
