// "로그: 몇 번 접으면 하나가 되나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LOGARITHM_BY_HALVING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "길이가 256 인 띠를 1 이 될 때까지 반으로 접는다. 몇 번 접나?",
      en: "You fold a strip 256 long in half until 1 is left. How many folds does it take?",
    },
    choices: [
      { ko: "128번", en: "128" },
      { ko: "16번", en: "16" },
      { ko: "8번", en: "8" },
      { ko: "7번", en: "7" },
    ],
    answer: 2,
    explanation: {
      ko: "64 가 여섯 번이고, 128 은 한 번, 256 은 두 번을 더 접어야 합니다. 2 를 여덟 번 곱하면 256 입니다.",
      en: "64 takes six folds, 128 takes one more and 256 two more. Eight 2s multiplied together make 256.",
    },
  },
  {
    prompt: {
      ko: "n 이 1,000 에서 1,000,000 이 되면 log n 은 어떻게 되나?",
      en: "What happens to log n when n goes from 1,000 to 1,000,000?",
    },
    choices: [
      { ko: "10쯤에서 20쯤이 된다", en: "It goes from about 10 to about 20" },
      { ko: "1,000배가 된다", en: "It becomes 1,000 times as large" },
      { ko: "10쯤에서 11쯤이 된다", en: "It goes from about 10 to about 11" },
      { ko: "그대로다", en: "It stays the same" },
    ],
    answer: 0,
    explanation: {
      ko: "1,000배는 거의 2 를 열 번 곱한 것이라 10쯤이 더해집니다. 1 만 느는 것은 n 이 두 배가 될 때입니다.",
      en: "1,000 times is almost ten 2s multiplied together, so about 10 is added. Only 1 is added when n doubles.",
    },
  },
  {
    prompt: {
      ko: "1 에서 시작해 두 배씩 늘린다. 몇 번째에 처음으로 1,000 을 넘나?",
      en: "You start at 1 and keep doubling. Which doubling is the first to go past 1,000?",
    },
    choices: [
      { ko: "9번째", en: "The 9th" },
      { ko: "500번째", en: "The 500th" },
      { ko: "20번째", en: "The 20th" },
      { ko: "10번째", en: "The 10th" },
    ],
    answer: 3,
    explanation: {
      ko: "아홉 번이면 512 로 아직 모자라고, 열 번이면 1,024 입니다. 1,000 의 로그가 9 와 10 사이인 9.97 인 까닭입니다.",
      en: "Nine doublings make 512, which is not enough, and ten make 1,024. That is why the logarithm of 1,000 is 9.97, between 9 and 10.",
    },
  },
  {
    prompt: {
      ko: "어떤 띠를 10분의 1로 열두 번 줄이니 1 이 됐다. 같은 띠를 반으로 줄이면 몇 번쯤인가?",
      en: "Cutting a strip to a tenth twelve times gets it down to 1. About how many times would you have to halve the same strip?",
    },
    choices: [
      { ko: "네 번쯤", en: "About 4" },
      { ko: "마흔 번쯤", en: "About 40" },
      { ko: "예순 번쯤", en: "About 60" },
      { ko: "똑같이 열두 번", en: "12, the same" },
    ],
    answer: 1,
    explanation: {
      ko: "반으로 줄이는 횟수는 언제나 10분의 1로 줄이는 횟수의 3.32배입니다. 12 에 3.32 를 곱하면 39.8 입니다.",
      en: "The number of halvings is always 3.32 times the number of cuts to a tenth. 12 times 3.32 is 39.8.",
    },
  },
];
