// "이어진 반복은 더하고 겹친 반복은 곱한다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ADDING_AND_MULTIPLYING_LOOPS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "n개를 처음부터 끝까지 훑는 일을 세 번 이어서 한다. 빅오로 적으면?",
      en: "You go through n items from start to end, three times in a row. What is that in big O?",
    },
    choices: [
      { ko: "O(n³)", en: "O(n³)" },
      { ko: "O(n)", en: "O(n)" },
      { ko: "O(log n)", en: "O(log n)" },
      { ko: "O(n²)", en: "O(n²)" },
    ],
    answer: 1,
    explanation: {
      ko: "나란히 이어진 반복이니 n + n + n = 3n 걸음입니다. 앞에 곱한 3 을 떼면 O(n) 입니다. O(n³) 은 셋이 겹쳐 있을 때입니다.",
      en: "The loops follow each other, so it is n + n + n = 3n steps. Drop the 3 in front and it is O(n). O(n³) is what three loops inside each other would take.",
    },
  },
  {
    prompt: {
      ko: "n개를 하나씩 볼 때마다 n개 전체를 한 번씩 보고, 다 끝나면 한 번 더 훑는다. 걸음은 n² + n 이다. 빅오로 적으면?",
      en: "For each of n items you go through all n, and when that is over you go through them once more. That is n² + n steps. What is it in big O?",
    },
    choices: [
      { ko: "O(n³)", en: "O(n³)" },
      { ko: "O(n)", en: "O(n)" },
      { ko: "O(n² + n) 에서 더 줄일 수 없다", en: "O(n² + n), which cannot be shortened" },
      { ko: "O(n²)", en: "O(n²)" },
    ],
    answer: 3,
    explanation: {
      ko: "더한 것 가운데서는 가장 빨리 느는 것만 남습니다. n 이 1,000 이면 n² 은 백만, n 은 천이라 뒤의 몫은 거의 보이지 않습니다.",
      en: "Of things that are added, only the fastest growing one is left. With n at 1,000, n² is a million and n a thousand, so the second part can hardly be seen.",
    },
  },
  {
    prompt: {
      ko: "주문이 n건 있고, 한 건마다 열두 달의 칸을 모두 본다. 주문이 두 배가 되면 걸음은?",
      en: "There are n orders, and for each one all twelve months are looked at. What happens to the steps when the orders double?",
    },
    choices: [
      { ko: "두 배가 된다", en: "They double" },
      { ko: "네 배가 된다", en: "They become four times as many" },
      { ko: "그대로다", en: "They stay the same" },
      { ko: "열두 배가 된다", en: "They become twelve times as many" },
    ],
    answer: 0,
    explanation: {
      ko: "12n 걸음입니다. 안쪽의 열둘은 주문이 늘어도 그대로라 앞에 곱한 수일 뿐입니다. 겹친 반복이지만 O(n) 입니다.",
      en: "It takes 12n steps. The twelve inside stays twelve when the orders increase, so it is just a number in front. It is a loop inside a loop, but O(n).",
    },
  },
  {
    prompt: {
      ko: "20명이 서로 한 번씩 악수한다. 악수는 모두 몇 번인가?",
      en: "Twenty people all shake hands with each other once. How many handshakes is that?",
    },
    choices: [
      { ko: "400번", en: "400" },
      { ko: "40번", en: "40" },
      { ko: "190번", en: "190" },
      { ko: "380번", en: "380" },
    ],
    answer: 2,
    explanation: {
      ko: "20명이 저마다 19명을 만나니 380 인데, 악수 하나를 두 사람이 한 번씩 세었습니다. 반으로 나누면 190번입니다.",
      en: "Each of the 20 meets 19 others, which makes 380, but every handshake has been counted by both people. Halve it and it is 190.",
    },
  },
];
