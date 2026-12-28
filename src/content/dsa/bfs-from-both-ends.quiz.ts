// "양쪽에서 찾기: 가운데에서 만난다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_FROM_BOTH_ENDS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "저마다 새로운 사람을 100명씩 안다고 합시다. 네 다리 떨어진 사람을 양쪽에서 두 다리씩 번져 찾으면, 찾은 사람은 모두 몇 명쯤일까요?",
      en: "Say everyone knows 100 new people. Someone is four links away, and we search two links from each side. About how many people are found in all?",
    },
    choices: [
      { ko: "약 400명", en: "About 400" },
      { ko: "약 2만 명", en: "About 20,000" },
      { ko: "약 5천만 명", en: "About 50 million" },
      { ko: "약 1억 명", en: "About 100 million" },
    ],
    answer: 1,
    explanation: {
      ko: "한쪽이 두 다리 안에서 찾는 사람은 1 + 100 + 10,000명이고, 양쪽이니 두 배다. 한쪽에서 네 다리를 다 번지면 1억 명이 넘는다.",
      en: "Within two links, one side finds 1 + 100 + 10,000 people, and there are two sides. Going all four links from one side would find more than 100 million.",
    },
  },
  {
    prompt: {
      ko: "도착점 하나를 미리 알 수 없어서 양쪽에서 찾기를 그대로 쓸 수 없는 일은 무엇일까요?",
      en: "For which task can we not simply search from both ends, because the goal is not known in advance?",
    },
    choices: [
      {
        ko: "두 사람이 몇 다리 건너 아는 사이인지 찾기",
        en: "How many links apart two given people are",
      },
      {
        ko: "미로의 입구에서 출구까지 가는 길 찾기",
        en: "A way from the entrance of a maze to its exit",
      },
      {
        ko: "서울역에서 부산역까지 가장 적게 갈아타기",
        en: "The fewest changes between two given stations",
      },
      {
        ko: "지금 있는 곳에서 가장 가까운 충전소 찾기",
        en: "The charging station closest to where you are",
      },
    ],
    answer: 3,
    explanation: {
      ko: "어느 충전소가 가장 가까운지는 찾아 봐야 안다. 거꾸로 번지기 시작할 곳을 하나로 정할 수 없다. 나머지 셋은 양 끝이 모두 정해져 있다.",
      en: "Which charging station is closest only turns out during the search, so there is no single place to start from at the other end. In the other three, both ends are given.",
    },
  },
  {
    prompt: {
      ko: "S 에서 두 걸음, T 에서 두 걸음까지 다 찾았는데 두 쪽이 찾은 곳에 겹치는 것이 없습니다. S 와 T 사이의 거리에 대해 알 수 있는 것은 무엇일까요?",
      en: "Everything within two steps of S and within two steps of T has been found, and no place was found by both. What does that say about the distance between S and T?",
    },
    choices: [
      { ko: "꼭 네 걸음이다", en: "It is exactly four steps" },
      { ko: "네 걸음보다 가깝다", en: "It is less than four steps" },
      { ko: "네 걸음보다 멀다", en: "It is more than four steps" },
      { ko: "이어져 있지 않다", en: "They are not connected" },
    ],
    answer: 2,
    explanation: {
      ko: "네 걸음 안의 길이 있었다면, 그 길에는 S 에서 두 걸음 안이면서 T 에서도 두 걸음 안인 곳이 있어 겹쳤을 것이다. 다섯 걸음일 수도 있고 이어져 있지 않을 수도 있다.",
      en: "On a path of at most four steps, some place would be within two steps of both, and it would have been found twice. They may be five steps apart, or not connected at all.",
    },
  },
  {
    prompt: {
      ko: "방향이 있는 그래프에서 S 에서 T 로 가는 길을 양쪽에서 찾습니다. T 쪽에서는 어떻게 번져야 할까요?",
      en: "In a graph with directions, we search for a path from S to T from both ends. How does the search from T have to spread?",
    },
    choices: [
      { ko: "화살표를 거꾸로 따라간다", en: "It follows the arrows backwards" },
      { ko: "화살표가 가리키는 쪽으로 따라간다", en: "It follows the arrows the way they point" },
      {
        ko: "방향을 무시하고 모두 따라간다",
        en: "It ignores the directions and follows every line",
      },
      { ko: "번질 수 없다", en: "It cannot spread at all" },
    ],
    answer: 0,
    explanation: {
      ko: "T 로 들어오는 곳을 찾아야 S 에서 온 길과 이어진다. 방향을 무시하면 실제로는 갈 수 없는 길이 섞인다.",
      en: "Only places that lead to T can connect with the path from S. Ignoring the directions would let in paths that cannot be taken.",
    },
  },
];
