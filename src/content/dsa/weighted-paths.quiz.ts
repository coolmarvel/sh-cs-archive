// "적게 건넌다고 빠른 것은 아니다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const WEIGHTED_PATHS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "S 에서 T 로 가는 경로가 셋입니다. 바로 가면 10, X 를 거치면 3 + 5, X 와 Y 를 거치면 3 + 2 + 2 입니다. 값이 가장 작은 경로는 길을 몇 개 건널까요?",
      en: "There are three paths from S to T: directly for 10, through X for 3 + 5, and through X and Y for 3 + 2 + 2. How many roads does the cheapest one cross?",
    },
    choices: [
      { ko: "세 개", en: "Three" },
      { ko: "두 개", en: "Two" },
      { ko: "한 개", en: "One" },
      { ko: "셋의 값이 같아 고를 수 없다", en: "All three cost the same, so there is no telling" },
    ],
    answer: 0,
    explanation: {
      ko: "값은 10, 8, 7 이다. 길을 가장 많이 건너는 경로가 가장 싸다.",
      en: "The costs are 10, 8 and 7. The path with the most roads is the cheapest.",
    },
  },
  {
    prompt: {
      ko: "너비 우선 탐색이 찾은 경로가 가장 싼 경로이기도 하다고 늘 믿을 수 있는 때는 언제일까요?",
      en: "When can we always trust that the path found by a breadth-first search is also the cheapest?",
    },
    choices: [
      { ko: "길의 값이 모두 1 이상일 때", en: "When every road costs at least 1" },
      { ko: "출발점에서 모든 곳에 닿을 때", en: "When every place can be reached from the start" },
      { ko: "모든 길의 값이 같을 때", en: "When all roads cost the same" },
      { ko: "길의 값이 모두 정수일 때", en: "When all costs are whole numbers" },
    ],
    answer: 2,
    explanation: {
      ko: "값이 모두 같으면 경로의 값은 건넌 수에 비례한다. 그래서 가장 적게 건너는 경로가 가장 싸다.",
      en: "If all costs are equal, the cost of a path grows with its number of roads. So the fewest roads are the cheapest.",
    },
  },
  {
    prompt: {
      ko: "6분, 4분, 1분짜리 길 셋을 1분짜리 칸으로 쪼갭니다. 칸과 칸 사이에 새로 생기는 점은 모두 몇 개일까요?",
      en: "We cut three roads of 6, 4 and 1 minutes into pieces of one minute. How many new points appear between the pieces?",
    },
    choices: [
      { ko: "11개", en: "11" },
      { ko: "8개", en: "8" },
      { ko: "3개", en: "3" },
      { ko: "10개", en: "10" },
    ],
    answer: 1,
    explanation: {
      ko: "길 안쪽에 생기는 점은 칸의 수보다 하나 적다. 5 + 3 + 0 = 8 이다.",
      en: "Inside each road there is one point fewer than pieces. 5 + 3 + 0 = 8.",
    },
  },
  {
    prompt: {
      ko: "모든 길의 값이 두 배로 올랐습니다. 값이 가장 작은 경로는 어떻게 될까요?",
      en: "The cost of every road doubles. What happens to the cheapest path?",
    },
    choices: [
      { ko: "길을 더 적게 건너는 경로로 바뀐다", en: "It changes to one with fewer roads" },
      { ko: "길을 더 많이 건너는 경로로 바뀐다", en: "It changes to one with more roads" },
      { ko: "처음부터 다시 찾아봐야 안다", en: "We have to search all over again to know" },
      { ko: "그대로 가장 싼 경로다", en: "It is still the cheapest" },
    ],
    answer: 3,
    explanation: {
      ko: "모든 경로의 합이 똑같이 두 배가 되니 순서가 바뀌지 않는다.",
      en: "Every sum doubles in the same way, so the order stays as it was.",
    },
  },
];
