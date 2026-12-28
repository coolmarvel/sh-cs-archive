// "너비 우선 탐색: 가까운 곳부터 한 겹씩" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_RING_BY_RING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "줄에 앞에서부터 B, C, D 가 있고 거리는 1, 1, 2 입니다. B 를 꺼내 둘러보다 처음 보는 X 를 찾았습니다. X 는 어디에 서고 거리는 얼마일까요?",
      en: "The queue holds B, C and D from the front, at distances 1, 1 and 2. B comes out, and looking around it finds X, not seen before. Where does X go, and what is its distance?",
    },
    choices: [
      { ko: "C 의 앞, 거리 2", en: "In front of C, distance 2" },
      { ko: "D 의 뒤, 거리 3", en: "Behind D, distance 3" },
      { ko: "C 와 D 사이, 거리 1", en: "Between C and D, distance 1" },
      { ko: "D 의 뒤, 거리 2", en: "Behind D, distance 2" },
    ],
    answer: 3,
    explanation: {
      ko: "새로 찾은 곳은 늘 줄의 끝에 선다. 거리는 자기를 찾은 B 의 거리보다 하나 많은 2 이다.",
      en: "A newly found place always goes to the end. Its distance is one more than that of B, which found it: 2.",
    },
  },
  {
    prompt: {
      ko: "너비 우선 탐색을 하는 동안 줄에 선 곳들의 거리로 나올 수 없는 것은 무엇일까요?",
      en: "Which distances can never stand in the queue during a breadth-first search?",
    },
    choices: [
      { ko: "3, 3, 3", en: "3, 3, 3" },
      { ko: "2, 3, 4", en: "2, 3, 4" },
      { ko: "2, 2, 3", en: "2, 2, 3" },
      { ko: "2, 3, 3", en: "2, 3, 3" },
    ],
    answer: 1,
    explanation: {
      ko: "거리가 4 인 곳은 거리가 3 인 곳을 꺼내야 찾는다. 그때는 거리가 2 인 곳이 모두 나간 뒤다. 줄에는 많아야 이웃한 두 겹만 있다.",
      en: "A place at distance 4 is found by taking out one at distance 3. By then, all places at distance 2 have left. The queue holds at most two rings that follow each other.",
    },
  },
  {
    prompt: {
      ko: "줄 대신, 나중에 넣은 것을 먼저 꺼내는 스택을 쓰면 어떻게 될까요?",
      en: "What if we use a stack, where the last one in comes out first, instead of a queue?",
    },
    choices: [
      {
        ko: "가까운 곳부터 찾는다고 할 수 없게 된다",
        en: "We can no longer be sure that nearer places are found first",
      },
      { ko: "이어진 곳을 다 찾지 못한다", en: "It no longer finds every connected place" },
      { ko: "똑같이 한 겹씩 찾는다", en: "It still goes ring by ring" },
      { ko: "같은 곳을 끝없이 다시 찾는다", en: "It keeps finding the same places forever" },
    ],
    answer: 0,
    explanation: {
      ko: "방금 찾은 먼 곳을 먼저 꺼내게 되어 겹의 차례가 무너진다. 표시를 하는 한 이어진 곳은 모두 찾고, 끝나기도 한다.",
      en: "The far place that was found last comes out first, so the rings get mixed up. As long as places are marked, it still finds all connected ones and comes to an end.",
    },
  },
  {
    prompt: {
      ko: "이웃 목록으로 담은 그래프에서 너비 우선 탐색의 시간이 점의 수와 선의 수를 더한 것에 비례하는 까닭은 무엇일까요?",
      en: "With neighbor lists, why does the time of a breadth-first search grow with the number of dots plus the number of lines?",
    },
    choices: [
      { ko: "모든 짝의 점을 한 번씩 견주어서", en: "It compares every pair of dots once" },
      { ko: "겹마다 모든 점을 다시 보아서", en: "It looks at all dots again for every ring" },
      {
        ko: "점은 많아야 한 번 꺼내고, 선은 많아야 양 끝에서 한 번씩 보아서",
        en: "A dot comes out at most once, and a line is seen at most once from each end",
      },
      {
        ko: "가장 먼 곳까지의 걸음 수만큼만 일해서",
        en: "It only works as many steps as the farthest place is away",
      },
    ],
    answer: 2,
    explanation: {
      ko: "꺼내는 일은 점마다 한 번이고, 이웃을 보는 일을 모두 더하면 많아야 선의 두 배다. 출발점에서 닿지 않는 곳은 꺼내지도 않는다.",
      en: "Each dot is taken out once, and looking at neighbors adds up to at most twice the number of lines. Places that cannot be reached never come out at all.",
    },
  },
];
