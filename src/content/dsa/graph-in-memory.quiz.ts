// "그래프 담기: 이웃 목록과 표" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const GRAPH_IN_MEMORY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "점 1,000개, 선 3,000개인 방향 없는 그래프를 이웃 목록으로 담습니다. 이웃을 적은 칸은 모두 몇 칸일까요?",
      en: "A graph without directions has 1,000 dots and 3,000 lines. Stored as neighbor lists, how many cells hold a neighbor?",
    },
    choices: [
      { ko: "3,000칸", en: "3,000" },
      { ko: "4,000칸", en: "4,000" },
      { ko: "6,000칸", en: "6,000" },
      { ko: "1,000,000칸", en: "1,000,000" },
    ],
    answer: 2,
    explanation: {
      ko: "선 하나를 양 끝의 줄에 한 번씩 적으니 3,000 x 2 이다. 표로 담으면 1,000 x 1,000칸이 된다.",
      en: "Each line is written once in the row of either end, so 3,000 x 2. A table would have 1,000 x 1,000 cells.",
    },
  },
  {
    prompt: {
      ko: "점의 수는 그대로인데 선이 두 배로 늘었습니다. 드는 칸의 수가 그대로인 것은 어느 쪽일까요?",
      en: "The number of dots stays the same, but there are twice as many lines. Which one still needs the same number of cells?",
    },
    choices: [
      { ko: "이웃 목록만", en: "Only the neighbor lists" },
      { ko: "둘 다", en: "Both" },
      { ko: "둘 다 아니다", en: "Neither" },
      { ko: "표만", en: "Only the table" },
    ],
    answer: 3,
    explanation: {
      ko: "표에는 이어지지 않은 짝의 칸도 처음부터 있다. 선이 늘면 0 이 1 로 바뀔 뿐이다. 이웃 목록은 선마다 칸이 는다.",
      en: "The table has a cell for every pair from the start, joined or not. More lines only turn some zeros into ones. The lists get new cells for every line.",
    },
  },
  {
    prompt: {
      ko: "성긴 그래프의 모든 점을 들러 이웃을 볼 때 표가 느린 까닭은 무엇일까요?",
      en: "Why is a table slow when you visit every dot of a sparse graph and look at its neighbors?",
    },
    choices: [
      {
        ko: "이어지지 않은 짝의 칸까지 읽어야 해서",
        en: "It has to read the cells of pairs that are not joined, too",
      },
      { ko: "이웃이 차례대로 적혀 있지 않아서", en: "The neighbors are not in order" },
      { ko: "칸 하나를 찾아가는 데 오래 걸려서", en: "Getting to a single cell takes long" },
      { ko: "선마다 두 번 적혀 있어서", en: "Every line is written twice" },
    ],
    answer: 0,
    explanation: {
      ko: "표의 한 줄에는 점의 수만큼 칸이 있고, 그 가운데 1 이 어디인지는 다 읽어야 안다. 두 번 적는 것은 이웃 목록도 마찬가지다.",
      en: "A row of the table has as many cells as there are dots, and only reading all of them shows where the ones are. Writing each line twice is true of the lists as well.",
    },
  },
  {
    prompt: {
      ko: "방향이 있는 그래프를 표로 담았습니다. A 줄의 B 칸이 1 입니다. 알 수 있는 것은 무엇일까요?",
      en: "A graph with directions is stored as a table. In the row of A, the cell under B is 1. What does that tell you?",
    },
    choices: [
      { ko: "B 줄의 A 칸도 1 이다", en: "In the row of B, the cell under A is 1 too" },
      {
        ko: "A 에서 B 로 가는 화살표가 있고, 돌아오는 화살표는 따로 봐야 안다",
        en: "There is an arrow from A to B; whether one goes back has to be looked up",
      },
      { ko: "A 와 B 사이에 화살표가 둘이다", en: "There are two arrows between A and B" },
      { ko: "B 줄의 A 칸은 0 이다", en: "In the row of B, the cell under A is 0" },
    ],
    answer: 1,
    explanation: {
      ko: "줄은 나가는 쪽, 칸은 들어가는 쪽으로 읽는다. 방향이 있으면 두 칸은 서로 다른 화살표라 하나를 보고 다른 하나를 알 수 없다.",
      en: "The row is where the arrow leaves, the column where it arrives. With directions, the two cells stand for two different arrows, so one says nothing about the other.",
    },
  },
];
