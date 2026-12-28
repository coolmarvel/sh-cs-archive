// "A*: 남은 거리를 어림해서 더한다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const A_STAR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "네 곳에 지나온 값과 남은 값의 어림이 적혀 있습니다. A* 알고리즘이 가장 먼저 확정할 곳은 어디일까요?",
      en: "Four places have a cost so far and a guess of what is left. Which one does the A* algorithm settle first?",
    },
    choices: [
      { ko: "지나온 값 1, 어림 8", en: "1 so far, guess 8" },
      { ko: "지나온 값 5, 어림 2", en: "5 so far, guess 2" },
      { ko: "지나온 값 4, 어림 4", en: "4 so far, guess 4" },
      { ko: "지나온 값 2, 어림 6", en: "2 so far, guess 6" },
    ],
    answer: 1,
    explanation: {
      ko: "합은 차례로 9, 7, 8, 8 이다. 지나온 값도 어림도 아니고 둘을 더한 값이 가장 작은 곳이다.",
      en: "The sums are 9, 7, 8 and 8. What counts is neither the cost so far nor the guess alone, but both together.",
    },
  },
  {
    prompt: {
      ko: "네 방향으로만 한 칸씩 움직이는 판입니다. 가로 2, 세로 1 인 칸에서 가로 7, 세로 4 인 칸까지 남은 걸음을 벽이 없다고 치고 어림하면 얼마일까요?",
      en: "On this board we move one cell at a time in four directions. With no walls, how many steps are left from column 2, row 1 to column 7, row 4?",
    },
    choices: [
      { ko: "5", en: "5" },
      { ko: "11", en: "11" },
      { ko: "3", en: "3" },
      { ko: "8", en: "8" },
    ],
    answer: 3,
    explanation: {
      ko: "가로로 5칸, 세로로 3칸을 가야 한다. 대각선으로는 갈 수 없으니 5 + 3 = 8 이다.",
      en: "We have to go 5 columns and 3 rows. There are no diagonal moves, so it is 5 + 3 = 8.",
    },
  },
  {
    prompt: {
      ko: "남은 값의 어림을 어느 곳에서나 0 으로 잡으면 어떻게 될까요?",
      en: "What happens if the guess of what is left is 0 everywhere?",
    },
    choices: [
      { ko: "다익스트라 알고리즘과 똑같아진다", en: "It becomes exactly Dijkstra's algorithm" },
      { ko: "가장 싼 경로를 놓칠 수 있다", en: "It may miss the cheapest path" },
      { ko: "도착 쪽으로만 곧장 나아간다", en: "It heads straight for the goal" },
      { ko: "모든 곳의 합이 같아진다", en: "All places get the same sum" },
    ],
    answer: 0,
    explanation: {
      ko: "합이 지나온 값 그대로가 된다. 0 은 실제보다 큰 어림이 아니니 답은 맞지만, 도착 쪽을 먼저 보지는 않는다.",
      en: "The sum is then just the cost so far. 0 is never too high, so the answer is right, but it does not favor the side of the goal.",
    },
  },
  {
    prompt: {
      ko: "어떤 곳의 어림을 실제로 남은 값보다 크게 잡았습니다. 무슨 일이 생길 수 있을까요?",
      en: "At some place, the guess is higher than what is really left. What may happen?",
    },
    choices: [
      { ko: "도착에 영영 닿지 못한다", en: "We never reach the goal" },
      { ko: "벽을 지나가는 경로가 나온다", en: "The path goes through a wall" },
      { ko: "그곳을 거치는 더 싼 경로를 놓친다", en: "We miss a cheaper path through that place" },
      {
        ko: "다익스트라보다 반드시 많은 곳을 본다",
        en: "We always look at more places than Dijkstra's algorithm",
      },
    ],
    answer: 2,
    explanation: {
      ko: "합이 커져 순서가 뒤로 밀린다. 그 사이에 더 비싼 경로로 도착을 확정할 수 있다.",
      en: "Its sum is too high, so it has to wait. Meanwhile, the goal may be settled by way of a more expensive path.",
    },
  },
];
