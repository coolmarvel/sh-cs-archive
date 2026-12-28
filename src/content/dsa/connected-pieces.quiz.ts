// "이어진 덩어리 세기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const CONNECTED_PIECES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "방향이 없는 그래프에 번호를 1 부터 붙였더니 가장 큰 번호가 7 이었습니다. 언제나 맞는 말은 무엇일까요?",
      en: "Numbers were handed out in a graph without directions, starting with 1, and the largest one is 7. What is always true?",
    },
    choices: [
      { ko: "가장 큰 덩어리에 일곱 곳이 있다", en: "The biggest piece has seven places" },
      { ko: "덩어리가 일곱이다", en: "There are seven pieces" },
      { ko: "선이 일곱 개다", en: "There are seven lines" },
      { ko: "7 번 덩어리가 가장 크다", en: "Piece number 7 is the biggest" },
    ],
    answer: 1,
    explanation: {
      ko: "번호는 새로 시작할 때마다 하나씩 는다. 덩어리의 크기나 선의 수는 번호로 알 수 없다.",
      en: "The number goes up by one with every start. It says nothing about the size of pieces or the number of lines.",
    },
  },
  {
    prompt: {
      ko: "덩어리가 수십만이면 돌기도 수십만 번 새로 시작합니다. 그래도 전체 시간이 그래프를 한 번 도는 만큼에 그치는 까닭은 무엇일까요?",
      en: "With hundreds of thousands of pieces, there are as many starts. Why does it still take no longer than going around the graph once?",
    },
    choices: [
      {
        ko: "덩어리가 많으면 선이 하나도 없어서",
        en: "With many pieces, there are no lines at all",
      },
      { ko: "한 번 돌 때마다 표시를 지워서", en: "The marks are erased after each round" },
      { ko: "가장 큰 덩어리만 돌아서", en: "Only the biggest piece is gone around" },
      {
        ko: "번호가 있는 곳은 지나쳐, 곳마다 한 번만 들어가서",
        en: "Places with a number are passed by, so each is entered just once",
      },
    ],
    answer: 3,
    explanation: {
      ko: "시작이 몇 번이든 곳마다 한 번 들어가고 선마다 양쪽에서 한 번씩 본다. 모두 합쳐 O(V + E) 다.",
      en: "However many starts, each place is entered once and each line is looked at once from each end. That is O(V + E) in total.",
    },
  },
  {
    prompt: {
      ko: "땅 두 칸이 비스듬히만 닿아 있고 나머지는 모두 물입니다. 섬은 몇 개일까요?",
      en: "Two cells of land touch only at a corner, and everything else is water. How many islands are there?",
    },
    choices: [
      { ko: "언제나 하나", en: "Always one" },
      { ko: "언제나 둘", en: "Always two" },
      {
        ko: "비스듬한 칸을 이웃으로 치면 하나, 아니면 둘",
        en: "One if diagonal cells count as neighbors, two if not",
      },
      {
        ko: "어느 칸부터 훑는지에 따라 하나 또는 둘",
        en: "One or two, depending on where the scan begins",
      },
    ],
    answer: 2,
    explanation: {
      ko: "이웃을 어떻게 정했는지가 답을 정한다. 훑는 차례는 번호만 바꿀 뿐 섬의 수는 바꾸지 않는다.",
      en: "The answer depends on what counts as a neighbor. The order of the scan changes the numbers, not how many islands there are.",
    },
  },
  {
    prompt: {
      ko: "곳이 10개이고 선이 하나도 없는 그래프에는 덩어리가 몇 개일까요?",
      en: "How many pieces does a graph of 10 places without any lines have?",
    },
    choices: [
      { ko: "10개", en: "10" },
      { ko: "0개", en: "0" },
      { ko: "1개", en: "1" },
      { ko: "5개", en: "5" },
    ],
    answer: 0,
    explanation: {
      ko: "선이 없는 곳은 혼자서 한 덩어리다. 곳마다 새로 시작하니 열이다.",
      en: "A place without lines is a piece of its own. Every place needs a new start, so there are ten.",
    },
  },
];
