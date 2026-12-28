// "무엇을 칸으로 삼을까" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const COIN_CHANGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "1원, 3원, 4원짜리로 6원을 냅니다. 큰 것부터 집으면 몇 개이고, 가장 적게는 몇 개일까요?",
      en: "We pay 6 with coins of 1, 3 and 4. How many coins does largest first take, and what is the fewest possible?",
    },
    choices: [
      { ko: "2개와 2개", en: "2 and 2" },
      { ko: "3개와 3개", en: "3 and 3" },
      { ko: "3개와 2개", en: "3 and 2" },
      { ko: "4개와 2개", en: "4 and 2" },
    ],
    answer: 2,
    explanation: {
      ko: "큰 것부터 집으면 4 + 1 + 1 로 셋이다. 3 + 3 이면 둘로 된다.",
      en: "Largest first gives 4 + 1 + 1, three coins. 3 + 3 does it with two.",
    },
  },
  {
    prompt: {
      ko: "1원, 4원, 5원짜리의 표에서 4원 칸은 1, 5원 칸은 1, 8원 칸은 2 입니다. 9원 칸에는 무엇이 적힐까요?",
      en: "In the table for coins of 1, 4 and 5, amount 4 holds a 1, amount 5 a 1, and amount 8 a 2. What goes into the cell for 9?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
    ],
    answer: 1,
    explanation: {
      ko: "마지막 동전이 1, 4, 5원이면 그 앞은 8, 5, 4원이다. 답 2, 1, 1 가운데 가장 적은 1 에 하나를 더해 2 다. 4 + 5 이다.",
      en: "If the last coin is a 1, 4 or 5, before it was 8, 5 or 4. The least of 2, 1 and 1 is 1, plus one makes 2: that is 4 + 5.",
    },
  },
  {
    prompt: {
      ko: "3원과 5원짜리만 있습니다. X 가 적히는 금액은 어느 것일까요?",
      en: "There are only coins of 3 and 5. Which amount gets an X?",
    },
    choices: [
      { ko: "6원", en: "6" },
      { ko: "8원", en: "8" },
      { ko: "9원", en: "9" },
      { ko: "7원", en: "7" },
    ],
    answer: 3,
    explanation: {
      ko: "7원은 4원이나 2원에서 와야 하는데 둘 다 만들 수 없다. 6 은 3 + 3, 8 은 3 + 5, 9 는 3 + 3 + 3 이다.",
      en: "7 would have to come from 4 or 2, and neither can be made. 6 is 3 + 3, 8 is 3 + 5, and 9 is 3 + 3 + 3.",
    },
  },
  {
    prompt: {
      ko: "동전이 종류마다 하나씩뿐이라면, 마지막 동전을 하나씩 바꿔 넣어 보는 이 방법은 틀린 답을 낼 수 있습니다. 왜 그럴까요?",
      en: "If there is only one coin of each kind, trying each coin as the last one can give a wrong answer. Why?",
    },
    choices: [
      {
        ko: "어떤 동전을 이미 썼는지 칸이 알려 주지 않아서",
        en: "A cell does not tell us which coins are already used",
      },
      {
        ko: "0원의 답이 이제는 0 이 아니라서",
        en: "The answer for 0 is no longer 0",
      },
      {
        ko: "금액이 커질수록 볼 칸이 계속 늘어나서",
        en: "Larger amounts have more and more cells to look at",
      },
      {
        ko: "동전이 적어지면 표가 더 커져서",
        en: "With fewer coins, the table gets larger",
      },
    ],
    answer: 0,
    explanation: {
      ko: "4원의 답에 4원짜리를 더하려면 그 답이 4원짜리를 쓰지 않았어야 한다. 그것이 칸에 없으니, 칸에 적을 것을 더해야 한다.",
      en: "To add a 4 to the answer for amount 4, that answer must not have used the 4 yet. The cell does not say, so it has to hold more.",
    },
  },
];
