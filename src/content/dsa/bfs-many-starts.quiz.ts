// "여러 곳에서 한꺼번에: 가장 가까운 약국" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_MANY_STARTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "약국 A, B, C 에서 한꺼번에 번지려고 합니다. 탐색을 시작할 때 줄과 거리는 어떻게 되어 있어야 할까요?",
      en: "We want to spread out from pharmacies A, B and C at once. What should the queue and the distances look like at the beginning?",
    },
    choices: [
      { ko: "A 만 거리 0 으로 서 있다", en: "Only A is in the queue, with distance 0" },
      { ko: "셋이 거리 0, 1, 2 로 서 있다", en: "All three are in it, with distances 0, 1 and 2" },
      { ko: "셋이 모두 거리 0 으로 서 있다", en: "All three are in it, each with distance 0" },
      { ko: "모든 집이 거리 0 으로 서 있다", en: "All houses are in it, each with distance 0" },
    ],
    answer: 2,
    explanation: {
      ko: "약국이 있는 곳에서는 가장 가까운 약국까지 0걸음이다. 셋을 모두 첫 겹으로 두어야 세 물결이 같은 빠르기로 번진다.",
      en: "At a pharmacy, the nearest pharmacy is 0 steps away. With all three in the first ring, the three waves spread at the same speed.",
    },
  },
  {
    prompt: {
      ko: "동네는 그대로인데 약국이 10곳에서 100곳으로 늘었습니다. 한꺼번에 번지는 방법이 줄에서 꺼내는 곳의 수는 어떻게 될까요? 모든 집은 약국과 이어져 있습니다.",
      en: "The town stays the same, but there are now 100 pharmacies instead of 10. With the method that starts everywhere at once, what happens to the number of places taken out of the queue? Every house can be reached.",
    },
    choices: [
      { ko: "그대로다", en: "It stays the same" },
      { ko: "열 배가 된다", en: "It becomes ten times as large" },
      { ko: "백 배가 된다", en: "It becomes a hundred times as large" },
      { ko: "10분의 1 이 된다", en: "It drops to a tenth" },
    ],
    answer: 0,
    explanation: {
      ko: "출발점이 몇 곳이든 곳마다 한 번씩만 줄에 서고 한 번씩만 나온다. 하나씩 따로 도는 방법이라면 열 배가 된다.",
      en: "However many starts there are, every place joins the queue once and comes out once. Searching from each start separately would mean ten times as many.",
    },
  },
  {
    prompt: {
      ko: "모든 약국에서 한꺼번에 번지며 거리와 어느 약국에서 왔는지를 적었습니다. 적힌 것만으로 알 수 없는 것은 무엇일까요?",
      en: "We spread out from all pharmacies at once and noted the distance and the pharmacy each place was reached from. What can we not tell from these notes?",
    },
    choices: [
      { ko: "가장 가까운 약국까지의 거리", en: "The distance to the nearest pharmacy" },
      { ko: "가장 가까운 약국이 어디인지", en: "Which pharmacy is a nearest one" },
      { ko: "약국에서 가장 먼 집이 어디인지", en: "Which house is farthest from any pharmacy" },
      { ko: "두 번째로 가까운 약국까지의 거리", en: "The distance to the second nearest pharmacy" },
    ],
    answer: 3,
    explanation: {
      ko: "먼저 닿은 물결만 적고 나중에 닿은 것은 버린다. 두 번째로 가까운 약국은 어디에도 남지 않는다.",
      en: "Only the first wave to arrive is written down, and later ones are ignored. The second nearest pharmacy leaves no trace.",
    },
  },
  {
    prompt: {
      ko: "일방통행 길이 있는 동네입니다. 집에서 출발해 가장 가까운 약국까지 몇 걸음인지 모든 집에 적으려면 어떻게 해야 할까요?",
      en: "The town has one-way streets. How do we find, for every house, the number of steps from the house to its nearest pharmacy?",
    },
    choices: [
      {
        ko: "모든 약국에서 화살표를 따라 번진다",
        en: "Spread out from all pharmacies, following the arrows",
      },
      {
        ko: "모든 약국에서 화살표를 거꾸로 따라 번진다",
        en: "Spread out from all pharmacies, following the arrows backwards",
      },
      {
        ko: "모든 집에서 한꺼번에 번져 약국에 닿는 거리를 적는다",
        en: "Spread out from all houses at once and note when each pharmacy is reached",
      },
      { ko: "방향을 무시하고 번진다", en: "Spread out and ignore the directions" },
    ],
    answer: 1,
    explanation: {
      ko: "알고 싶은 길은 집에서 약국으로 간다. 그 길을 약국에서부터 되짚으려면 화살표를 거꾸로 따라가야 한다. 모든 집에서 한꺼번에 번지면 약국마다 가장 가까운 집이 나온다.",
      en: "The path we want runs from the house to the pharmacy. To trace it from the pharmacy, we have to go against the arrows. Starting from all houses at once would give each pharmacy its nearest house instead.",
    },
  },
];
