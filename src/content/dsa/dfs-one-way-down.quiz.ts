// "깊이 우선 탐색: 막힐 때까지 가고 되돌아온다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_ONE_WAY_DOWN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "깊이 우선 탐색을 하다가 X 에 섰습니다. X 의 이웃에는 모두 표시가 있고, X 는 출발점이 아닙니다. 다음에 할 일은 무엇일까요?",
      en: "A depth-first search has reached X. All neighbors of X carry a mark, and X is not the start. What happens next?",
    },
    choices: [
      { ko: "출발점으로 곧장 돌아간다", en: "Go straight back to the start" },
      {
        ko: "X 로 들어온 쪽으로 한 걸음 되돌아간다",
        en: "Take one step back the way we came into X",
      },
      {
        ko: "이웃의 표시를 지우고 다시 들어간다",
        en: "Erase the mark of a neighbor and go in again",
      },
      { ko: "탐색을 끝낸다", en: "End the search" },
    ],
    answer: 1,
    explanation: {
      ko: "한 걸음만 되돌아가 거기서 아직 안 가 본 이웃을 찾는다. 출발점에서 되돌아갈 차례가 되어야 끝난다.",
      en: "Go back just one step and look for an unvisited neighbor there. It only ends when we would have to step back from the start.",
    },
  },
  {
    prompt: {
      ko: "네 곳이 A-B, B-C, C-D, D-A 로 이어져 네모를 이룹니다. A 에서 시작해 이름이 앞선 이웃부터 깊이 우선으로 돌면, D 까지 찾은 길은 몇 걸음일까요?",
      en: "Four places form a square: A-B, B-C, C-D, D-A. Starting at A and taking neighbors in order of name, how many steps does the depth-first path to D have?",
    },
    choices: [
      { ko: "1걸음", en: "1" },
      { ko: "2걸음", en: "2" },
      { ko: "3걸음", en: "3" },
      { ko: "4걸음", en: "4" },
    ],
    answer: 2,
    explanation: {
      ko: "A 에서 B 로 먼저 들어가고, 거기서 C, D 로 이어진다. D 는 A 의 바로 옆이지만 돌아서 세 걸음 만에 닿는다.",
      en: "From A we go into B first, and on to C and D from there. D is right next to A, but we get to it the long way around, in three steps.",
    },
  },
  {
    prompt: {
      ko: "같은 그래프를 같은 곳에서 시작해, 이웃을 보는 차례만 바꿔 깊이 우선으로 두 번 돌았습니다. 언제나 같은 것은 무엇일까요?",
      en: "The same graph is searched depth-first twice from the same start. Only the order of looking at neighbors differs. What is always the same?",
    },
    choices: [
      { ko: "찾은 곳을 모두 모은 것", en: "The set of places found" },
      { ko: "들어간 차례", en: "The order in which places are entered" },
      { ko: "어느 곳까지 찾은 길의 길이", en: "The length of the path found to a place" },
      { ko: "가장 멀리 들어갔을 때의 걸음 수", en: "The number of steps at the deepest point" },
    ],
    answer: 0,
    explanation: {
      ko: "어떤 차례로 보든 출발점에서 닿는 곳은 모두 찾는다. 들어가는 차례와 찾은 길은 보는 차례에 따라 달라질 수 있다.",
      en: "Everything that can be reached from the start is found in any order. The order of entering and the paths may change.",
    },
  },
  {
    prompt: {
      ko: "점이 100개, 선이 300개이고 모두 이어진 그래프를 깊이 우선으로 끝까지 돕니다. 방향이 없고, 저 자신과 잇는 선도 없습니다. 어느 곳에서 이웃 하나를 보는 일은 모두 몇 번일까요?",
      en: "A connected graph has 100 dots and 300 lines, without directions and without lines from a dot to itself. In a full depth-first search, how many times do we look at a neighbor of some place?",
    },
    choices: [
      { ko: "100번", en: "100" },
      { ko: "300번", en: "300" },
      { ko: "400번", en: "400" },
      { ko: "600번", en: "600" },
    ],
    answer: 3,
    explanation: {
      ko: "곳마다 제 이웃을 한 번씩 모두 본다. 선 하나는 양 끝에서 한 번씩 보이니 300의 두 배다.",
      en: "Every place looks at each of its neighbors once. A line is seen from both of its ends, so it is twice 300.",
    },
  },
];
