// "미로와 격자: 칸이 점이고 옆 칸이 이웃이다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_ON_A_GRID_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "벽이 없는 넓은 판에서 위, 아래, 왼쪽, 오른쪽으로만 갑니다. 오른쪽으로 3칸, 아래로 2칸 떨어진 칸까지 가장 적으면 몇 걸음일까요?",
      en: "On a large board without walls, you can only move up, down, left and right. What is the smallest number of steps to a cell that is 3 columns to the right and 2 rows down?",
    },
    choices: [
      { ko: "5걸음", en: "5" },
      { ko: "3걸음", en: "3" },
      { ko: "6걸음", en: "6" },
      { ko: "2걸음", en: "2" },
    ],
    answer: 0,
    explanation: {
      ko: "한 걸음에 가로나 세로 하나만 줄어드니 3 + 2 이다. 대각선으로도 갈 수 있다면 큰 쪽인 3걸음이다.",
      en: "Each step only reduces one of the two differences, so 3 + 2. If diagonal steps were allowed, it would be the larger one, 3.",
    },
  },
  {
    prompt: {
      ko: "네 방향으로만 가는 미로에서 번지기를 마쳤습니다. 7 이 적힌 칸의 바로 옆 칸에 적혀 있을 수 없는 수는 무엇일까요?",
      en: "In a maze with four directions, the spreading is finished. Which number cannot be on a cell right next to a cell with a 7?",
    },
    choices: [
      { ko: "6", en: "6" },
      { ko: "8", en: "8" },
      { ko: "9", en: "9" },
      { ko: "셋 다 있을 수 있다", en: "All three are possible" },
    ],
    answer: 2,
    explanation: {
      ko: "7 인 칸에서 한 걸음이면 옆 칸이니, 옆 칸은 많아야 8 이다. 반대로 6 보다 작을 수도 없다. 그랬다면 이 칸이 7 보다 작았을 것이다.",
      en: "The cell next door is one step from the 7, so it is at most 8. It cannot be less than 6 either, or this cell would have a smaller number than 7.",
    },
  },
  {
    prompt: {
      ko: "가로 10칸인 판의 칸에 왼쪽 위부터 0, 1, 2 로 번호를 붙였습니다. 19번 칸의 오른쪽 이웃을 19 + 1 = 20번으로 했습니다. 무엇이 잘못일까요?",
      en: "The cells of a board that is 10 wide are numbered 0, 1, 2 and so on from the top left. We took cell 19 + 1 = 20 as the right neighbor of cell 19. What is wrong?",
    },
    choices: [
      { ko: "20번은 19번의 바로 아래 칸이다", en: "Cell 20 is right below cell 19" },
      {
        ko: "19번은 줄의 오른쪽 끝이라 20번은 다음 줄의 맨 왼쪽 칸이다",
        en: "Cell 19 is the right end of its row, and cell 20 is the leftmost cell of the next one",
      },
      { ko: "오른쪽 이웃은 19 + 10 이다", en: "The right neighbor is 19 + 10" },
      { ko: "잘못이 없다", en: "Nothing is wrong" },
    ],
    answer: 1,
    explanation: {
      ko: "한 줄은 10 ~ 19 이고 20 부터 다음 줄이다. 판의 끝을 살피거나 둘레를 벽으로 둘러야 줄을 건너뛰지 않는다.",
      en: "One row is 10 to 19, and 20 starts the next. Check for the edge, or put walls around the board, so that the search does not jump to another row.",
    },
  },
  {
    prompt: {
      ko: "3x3 밀기 퍼즐을 가장 적은 횟수로 맞추려고 너비 우선 탐색을 합니다. 무엇을 점으로 삼아야 할까요?",
      en: "We want to solve a 3x3 sliding puzzle in the fewest moves with a breadth-first search. What should the dots be?",
    },
    choices: [
      { ko: "판의 아홉 칸", en: "The nine cells of the board" },
      { ko: "여덟 조각", en: "The eight pieces" },
      { ko: "위, 아래, 왼쪽, 오른쪽의 네 방향", en: "The four directions" },
      { ko: "조각들이 놓인 모양 하나하나", en: "Every arrangement of the pieces" },
    ],
    answer: 3,
    explanation: {
      ko: "한 번 밀면 지금 모양에서 다른 모양으로 간다. 모양을 점, 미는 일을 선으로 보면 맞춘 모양까지의 가장 짧은 경로가 답이다.",
      en: "One move leads from one arrangement to another. With arrangements as dots and moves as lines, the answer is a shortest path to the solved one.",
    },
  },
];
