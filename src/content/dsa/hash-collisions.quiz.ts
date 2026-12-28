// "충돌과 사슬: 한 칸에 여럿이 매달린다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_COLLISIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "칸이 100개인 표에 서로 다른 키 101개를 넣었습니다. 반드시 참인 것은 무엇일까요?",
      en: "101 different keys go into a table of 100 cells. What must be true?",
    },
    choices: [
      { ko: "빈 칸이 하나도 없다", en: "No cell is empty" },
      { ko: "사슬의 길이가 모두 2 이하다", en: "No chain is longer than 2" },
      { ko: "키가 둘 이상 든 칸이 있다", en: "Some cell holds two or more keys" },
      { ko: "칸마다 키가 하나 이상 있다", en: "Every cell holds at least one key" },
    ],
    answer: 2,
    explanation: {
      ko: "칸마다 많아야 하나라면 100개까지만 들어간다. 그러니 어느 칸엔가 둘 이상 있다. 나머지 칸이 비어 있는지는 알 수 없다. 모두 한 칸에 몰렸을 수도 있다.",
      en: "With at most one per cell, only 100 would fit. So some cell holds at least two. Whether other cells are empty, we cannot tell. All keys might even sit in one cell.",
    },
  },
  {
    prompt: {
      ko: "사슬에 키를 넣기 전에 그 사슬을 먼저 훑는 까닭은 무엇일까요?",
      en: "Why is a chain checked before a key is added to it?",
    },
    choices: [
      {
        ko: "같은 키가 이미 있으면 값만 바꿔야 해서",
        en: "If the same key is there already, only its value should change",
      },
      { ko: "사슬을 작은 키부터 정렬해 두려고", en: "To keep the chain sorted" },
      { ko: "사슬이 비어 있는 칸을 찾으려고", en: "To find a cell with an empty chain" },
      { ko: "칸마다 사슬의 길이를 맞추려고", en: "To keep all chains equally long" },
    ],
    answer: 0,
    explanation: {
      ko: "찾아보지 않고 잇기만 하면 같은 키가 두 번 들어가 어느 값이 맞는지 알 수 없다. 칸은 키의 계산으로 정해지니 다른 칸을 고를 수는 없다.",
      en: "Without looking, the same key could go in twice, and nobody could tell which value is right. The cell is fixed by the calculation, so choosing another one is not possible.",
    },
  },
  {
    prompt: {
      ko: "칸 1,000개에 키 2,000개를 고르게 흩어 사슬로 이었습니다. 없는 키 하나를 찾으면 평균 몇 번 견줄까요?",
      en: "2,000 keys are spread evenly over 1,000 cells with chains. How many comparisons does a missing key take on average?",
    },
    choices: [
      { ko: "0번", en: "0" },
      { ko: "2번", en: "2" },
      { ko: "20번", en: "20" },
      { ko: "1,000번", en: "1,000" },
    ],
    answer: 1,
    explanation: {
      ko: "없는 키는 그 칸의 사슬을 끝까지 봐야 한다. 사슬의 길이는 평균 2,000 / 1,000 = 2 다.",
      en: "For a missing key, the chain of its cell is checked to the end. On average a chain is 2,000 / 1,000 = 2 long.",
    },
  },
  {
    prompt: {
      ko: "칸이 백만 개인 표에서 키마다 어느 칸이든 갈 가능성이 같습니다. 키를 백만 개 넣으면 빈 칸은 얼마나 될까요?",
      en: "A table has a million cells, and each one is equally likely for every key. After a million keys go in, how many cells are empty?",
    },
    choices: [
      { ko: "하나도 없다", en: "None" },
      { ko: "꼭 하나 있다", en: "Exactly one" },
      { ko: "열에 아홉쯤이다", en: "About nine in ten" },
      { ko: "셋에 하나가 조금 넘는다", en: "A little over one in three" },
    ],
    answer: 3,
    explanation: {
      ko: "약 37%가 비어 있다. 가능성이 같다고 칸마다 하나씩 놓이지는 않는다. 둘 이상 들어간 칸이 있는 만큼 빈 칸이 생긴다.",
      en: "About 37% are empty. Equal chances do not mean one key per cell. Some cells get two or more, and that leaves others empty.",
    },
  },
];
