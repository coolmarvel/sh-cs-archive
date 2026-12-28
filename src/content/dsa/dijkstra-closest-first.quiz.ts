// "다익스트라: 가장 가까운 곳부터 확정한다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const DIJKSTRA_CLOSEST_FIRST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "다익스트라 알고리즘으로 A 를 0, C 를 1 로 확정했습니다. 남은 곳에는 D 9, B 3, E 7 이 적혀 있습니다. 다음에 확정할 곳은 어디일까요?",
      en: "With Dijkstra's algorithm, A is settled at 0 and C at 1. The others have these numbers: D 9, B 3, E 7. Which one is settled next?",
    },
    choices: [
      { ko: "D", en: "D" },
      { ko: "B", en: "B" },
      { ko: "E", en: "E" },
      { ko: "셋 가운데 아무 곳이나", en: "Any of the three" },
    ],
    answer: 1,
    explanation: {
      ko: "확정하지 않은 곳 가운데 적힌 값이 가장 작은 곳을 확정한다. 3 이 가장 작다.",
      en: "Of the places not settled, the one with the lowest number comes next. That is the 3.",
    },
  },
  {
    prompt: {
      ko: "길의 값이 모두 0 이상일 때, 적힌 값이 가장 작은 곳을 확정해도 되는 까닭은 무엇일까요?",
      en: "When no road costs less than 0, why may we settle the place with the lowest number?",
    },
    choices: [
      {
        ko: "확정하지 않은 다른 곳을 거쳐 오면 이미 그 값 이상이고, 더 가도 줄지 않는다",
        en: "Coming by way of another unsettled place costs at least that much already, and it never gets less",
      },
      {
        ko: "가장 작은 곳은 출발점에서 길을 가장 적게 건넌다",
        en: "The place with the lowest number has the fewest roads from the start",
      },
      {
        ko: "그곳으로 들어오는 길을 이미 모두 봤다",
        en: "We have already looked at every road that leads to it",
      },
      {
        ko: "나중에 값이 줄면 다시 고칠 수 있다",
        en: "We can still fix it later if its number goes down",
      },
    ],
    answer: 0,
    explanation: {
      ko: "들어오는 길을 다 보지 않았어도 된다. 남은 곳에서 오는 길로는 더 싸질 수 없기 때문이다.",
      en: "We need not have seen every road leading there. Roads from the remaining places cannot make it cheaper.",
    },
  },
  {
    prompt: {
      ko: "값이 나온 차례대로 적었습니다. 길의 값이 모두 0 이상일 때, 다익스트라가 확정한 차례일 수 없는 것은 무엇일까요?",
      en: "Each choice lists numbers in the order they were settled. If no road costs less than 0, which one cannot come from Dijkstra's algorithm?",
    },
    choices: [
      { ko: "0, 2, 2, 5", en: "0, 2, 2, 5" },
      { ko: "0, 3, 3, 3", en: "0, 3, 3, 3" },
      { ko: "0, 0, 1, 7", en: "0, 0, 1, 7" },
      { ko: "0, 4, 3, 6", en: "0, 4, 3, 6" },
    ],
    answer: 3,
    explanation: {
      ko: "확정하는 값은 도로 작아지지 않는다. 같은 값이 이어지는 것은 괜찮다.",
      en: "Settled numbers never go back down. Equal numbers in a row are fine.",
    },
  },
  {
    prompt: {
      ko: "도착 T 하나까지의 가장 싼 값만 알면 됩니다. 언제 멈춰도 될까요?",
      en: "We only need the lowest cost to one destination T. When may we stop?",
    },
    choices: [
      { ko: "T 에 처음으로 값이 적혔을 때", en: "When T first gets a number" },
      { ko: "T 에 적힌 값이 한 번 줄었을 때", en: "When the number at T has gone down once" },
      { ko: "T 를 확정했을 때", en: "When T is settled" },
      { ko: "모든 곳에 값이 적혔을 때", en: "When every place has a number" },
    ],
    answer: 2,
    explanation: {
      ko: "확정하기 전에는 더 싼 경로가 나와 값이 줄 수 있다. 확정하면 다시 바뀌지 않는다.",
      en: "Until then, a cheaper path may still bring the number down. Once settled, it does not change.",
    },
  },
];
