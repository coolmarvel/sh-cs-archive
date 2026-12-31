// "몇 줄이 나올지 어떻게 어림할까" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HOW_ROWS_ARE_GUESSED_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "200만 줄짜리 표에서 30,000줄을 뽑았더니 'paid' 가 3,000번 나와 흔한 값의 목록에 올랐다. `status = 'paid'` 는 몇 줄로 어림하나?",
      en: "From a table of 2,000,000 rows, 30,000 are drawn. 'paid' turns up 3,000 times and goes on the list of common values. How many rows are guessed for `status = 'paid'`?",
    },
    choices: [
      { ko: "3,000", en: "3,000" },
      { ko: "30,000", en: "30,000" },
      { ko: "20,000", en: "20,000" },
      { ko: "200,000", en: "200,000" },
    ],
    answer: 3,
    explanation: {
      ko: "몫은 3,000 / 30,000 = 0.1 입니다. 표 전체의 200만 줄에 곱해 200,000줄입니다.",
      en: "Its share is 3,000 / 30,000 = 0.1. Times the 2,000,000 rows of the whole table, that is 200,000.",
    },
  },
  {
    prompt: {
      ko: "100만 줄짜리 표에서, 목록에 오른 값들이 60% 를 차지하고 목록에 없는 값이 400가지 남았다. NULL 은 없다. 목록에 없는 값 하나를 '같다' 로 물으면 몇 줄로 어림하나?",
      en: "In a table of 1,000,000 rows, the listed values hold 60%, and 400 other values are not on the list. There are no NULLs. How many rows are guessed when we ask for one value that is not on the list?",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "1,000", en: "1,000" },
      { ko: "2,500", en: "2,500" },
      { ko: "400,000", en: "400,000" },
    ],
    answer: 1,
    explanation: {
      ko: "남은 40% 를 400가지가 똑같이 나눠 가졌다고 보면 하나에 0.1% 이고, 100만 줄의 0.1% 는 1,000줄입니다. 그 값이 정말 있는지는 따지지 않습니다.",
      en: "If 400 values split the remaining 40% equally, each gets 0.1%, and 0.1% of 1,000,000 rows is 1,000. Whether the value really exists is not considered.",
    },
  },
  {
    prompt: {
      ko: "`lower(name) = 'kim'` 의 어림만 크게 빗나가고, 같은 열을 그대로 견준 `name = 'Kim'` 의 어림은 잘 맞는다. 통계는 방금 새로 냈다. 까닭은?",
      en: "The guess for `lower(name) = 'kim'` is far off, while the guess for `name = 'Kim'` on the same column is good. The statistics were gathered just now. Why?",
    },
    choices: [
      {
        ko: "소문자로 바꾼 값의 통계는 없어서 정해 둔 비율을 쓴다",
        en: "There are no statistics on the lowercase form, so a fixed ratio is used",
      },
      { ko: "통계가 낡아서 새 이름이 빠져 있다", en: "The statistics are old and miss new names" },
      { ko: "소문자로 바꾸면 짝이 되는 줄이 없어진다", en: "In lowercase no row matches anymore" },
      {
        ko: "뽑은 줄이 너무 적어 흔한 이름을 놓쳤다",
        en: "Too few rows were drawn, so common names were missed",
      },
    ],
    answer: 0,
    explanation: {
      ko: "통계는 `name` 의 값으로 만든 것이라 셈한 값에는 쓰지 못합니다. 셈한 값의 통계를 따로 만들거나, 열을 그대로 두고 견주게 고칩니다.",
      en: "The statistics were made from the values of `name`, so they do not apply to a calculated value. Create statistics on the calculated value, or rewrite the condition to leave the column alone.",
    },
  },
  {
    prompt: {
      ko: "표는 하나도 바뀌지 않았는데 `ANALYZE` 를 다시 했더니 어림이 49,000 에서 50,000 으로 바뀌었다. 가장 그럴듯한 까닭은?",
      en: "The table has not changed at all, but after running `ANALYZE` again a guess went from 49,000 to 50,000. What is the most likely reason?",
    },
    choices: [
      { ko: "표의 어딘가가 망가졌다", en: "Part of the table is damaged" },
      {
        ko: "앞서 돌린 질의의 실제 줄 수를 배웠다",
        en: "It learned the real row counts of earlier queries",
      },
      { ko: "이번에는 다른 줄들이 뽑혔다", en: "Different rows were drawn this time" },
      { ko: "이번에는 표를 끝까지 세었다", en: "This time it counted the whole table" },
    ],
    answer: 2,
    explanation: {
      ko: "큰 표는 다 세지 않고 줄을 뽑아 통계를 냅니다. 뽑힌 줄이 바뀌면 몫도 조금 바뀌는 것이 정상입니다.",
      en: "For a large table, statistics come from drawn rows, not from a full count. When other rows are drawn, the shares change a little, and that is normal.",
    },
  },
];
