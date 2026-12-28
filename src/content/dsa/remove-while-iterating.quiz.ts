// "훑으면서 빼기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const REMOVE_WHILE_ITERATING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "배열 4, 8, 8, 2 를 앞에서부터 훑으며 8 을 뺍니다. 뺀 뒤에도 번호를 하나 올리면 무엇이 남을까요?",
      en: "You go through the array 4, 8, 8, 2 from the front and remove every 8. If the number goes up even after a removal, what is left?",
    },
    choices: [
      { ko: "4, 2", en: "4, 2" },
      { ko: "4, 8, 2", en: "4, 8, 2" },
      { ko: "4, 8, 8, 2", en: "4, 8, 8, 2" },
      { ko: "4", en: "4" },
    ],
    answer: 1,
    explanation: {
      ko: "1번의 8 을 빼면 둘째 8 이 1번으로 온다. 그런데 번호는 2번으로 가서 그 8 을 보지 않는다.",
      en: "After the 8 at number 1 is gone, the second 8 moves there. But we go on to number 2 and never look at it.",
    },
  },
  {
    prompt: {
      ko: "뒤에서부터 훑으면 하나도 건너뛰지 않는 까닭은?",
      en: "Why is nothing skipped when you go from the back?",
    },
    choices: [
      { ko: "빼도 당겨지는 값이 없어서", en: "Because nothing moves up after a removal" },
      {
        ko: "번호가 큰 칸을 먼저 읽는 것이 빨라서",
        en: "Because cells with large numbers are read faster",
      },
      { ko: "배열은 뒤에서부터 저장되어서", en: "Because arrays are stored from the back" },
      {
        ko: "당겨지는 것이 이미 본 값뿐이라서",
        en: "Because only values already looked at move up",
      },
    ],
    answer: 3,
    explanation: {
      ko: "빼면 뒤의 값이 당겨지는 것은 같다. 하지만 그것은 모두 지나온 값이고, 앞으로 볼 값은 제자리에 있다.",
      en: "Values still move up, but all of them have been passed. The ones to come stay where they are.",
    },
  },
  {
    prompt: {
      ko: "값 십만 개 가운데 여기저기 흩어진 절반을 빼야 합니다. 가장 적게 옮기는 방법은?",
      en: "Half of 100,000 values, scattered all over the array, have to go. Which way moves the fewest?",
    },
    choices: [
      {
        ko: "남길 값만 앞에서부터 다시 적는다",
        en: "Write down the values that stay, from the front",
      },
      { ko: "뒤에서부터 하나씩 뺀다", en: "Remove them one by one from the back" },
      {
        ko: "앞에서부터 빼고, 뺀 뒤에는 번호를 그대로 둔다",
        en: "Remove from the front and keep the number after a removal",
      },
      { ko: "세 방법이 모두 같다", en: "All three are the same" },
    ],
    answer: 0,
    explanation: {
      ko: "남길 값을 많아야 한 번씩 옮기니 오만 번을 넘지 않는다. 하나씩 빼면 그때마다 뒤를 모두 당긴다.",
      en: "Every value that stays moves at most once, so no more than 50,000 moves. Removing one by one moves everything behind each time.",
    },
  },
  {
    prompt: {
      ko: "남길 것만 적는 방법으로 끝까지 훑었더니 적는 번호가 3 입니다. 무슨 뜻일까요?",
      en: "You wrote down what stays, and after the sweep the writing number is 3. What does that mean?",
    },
    choices: [
      { ko: "값 세 개를 뺐다", en: "Three values were removed" },
      { ko: "3번 칸까지 남길 값이 들어 있다", en: "Cells up to number 3 hold values that stay" },
      { ko: "남은 값은 셋이고 0번부터 2번에 있다", en: "Three values are left, in cells 0 to 2" },
      { ko: "배열을 세 번 훑었다", en: "The array was swept three times" },
    ],
    answer: 2,
    explanation: {
      ko: "적는 번호는 다음에 적을 칸이다. 0번부터 세니 지금까지 적은 개수와 같다. 길이를 3 으로 줄이면 끝난다.",
      en: "The writing number is the next cell to fill. Counting from 0, it equals the number of values written. Cut the length to 3 and it is done.",
    },
  },
];
