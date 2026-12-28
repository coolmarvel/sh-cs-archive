// "깊은 쪽과 넓은 쪽: 무엇을 고르나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001, DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_OR_BFS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "지하철 노선도에서 지나는 역의 수가 가장 적은 길을 찾으려고 합니다. 맞는 말은 무엇일까요?",
      en: "You want the route on a subway map that passes the fewest stations. What is true?",
    },
    choices: [
      { ko: "깊이 우선으로 처음 찾은 길이면 된다", en: "The first path found depth-first will do" },
      { ko: "어느 쪽으로 찾아도 길이가 같다", en: "Both searches find paths of the same length" },
      { ko: "너비 우선으로 찾으면 된다", en: "A breadth-first search finds it" },
      {
        ko: "깊이 우선으로 두 번 찾아 짧은 쪽을 고르면 된다",
        en: "Take the shorter of two depth-first paths",
      },
    ],
    answer: 2,
    explanation: {
      ko: "너비 우선은 가까운 역부터 한 겹씩 넓히니 처음 닿은 길이 가장 적게 지난다. 깊이 우선은 몇 번을 찾아도 보장이 없다.",
      en: "Breadth-first widens ring by ring, so the first path to get there passes the fewest. Depth-first gives no guarantee, however often you try.",
    },
  },
  {
    prompt: {
      ko: "폴더마다 안쪽까지 모두 더한 크기를, 폴더들을 한 번 돌며 구합니다. 깊이 우선이 어울리는 까닭은 무엇일까요?",
      en: "We want the total size of every folder in one round. Why does depth-first suit this?",
    },
    choices: [
      {
        ko: "폴더에서 나올 때 안쪽이 모두 끝나 있어서",
        en: "Everything inside is finished when we leave a folder",
      },
      {
        ko: "바깥 폴더의 크기를 먼저 알 수 있어서",
        en: "The size of the outer folder is known first",
      },
      { ko: "들러야 하는 폴더가 더 적어서", en: "There are fewer folders to visit" },
      { ko: "폴더마다 두 번씩 들어가서", en: "Each folder is entered twice" },
    ],
    answer: 0,
    explanation: {
      ko: "안쪽 폴더의 크기를 다 안 다음에 바깥 폴더에서 나온다. 들르는 폴더의 수는 어느 쪽이든 같다.",
      en: "We leave the outer folder only after all the inner sizes are known. The number of folders visited is the same either way.",
    },
  },
  {
    prompt: {
      ko: "곳 백만 개가 한 줄로 이어져 있고, 한쪽 끝에서 시작합니다. 깊이 우선은 이웃을 어디까지 봤는지 적으며 돕니다. 들렀다는 표시 말고 들고 있어야 하는 것에 대해 맞는 말은 무엇일까요?",
      en: "A million places form a single line, and we start at one end. Depth-first notes how far it has looked. What is true about what must be held, besides the marks?",
    },
    choices: [
      { ko: "깊이 우선은 둘만 들고 있으면 된다", en: "Depth-first only has to hold two" },
      {
        ko: "너비 우선의 줄에는 많아야 하나만 선다",
        en: "The breadth-first queue never holds more than one",
      },
      { ko: "둘 다 백만 개를 들고 있어야 한다", en: "Both have to hold a million" },
      { ko: "둘 다 하나만 들고 있으면 된다", en: "Both only have to hold one" },
    ],
    answer: 1,
    explanation: {
      ko: "앞으로 갈 곳이 늘 하나뿐이라 줄에는 하나만 선다. 깊이 우선은 끝에 닿았을 때 온 길 백만 곳을 들고 있다.",
      en: "There is always just one place ahead, so just one in the queue. Depth-first holds the whole way of a million places at the far end.",
    },
  },
  {
    prompt: {
      ko: "너비 우선과 깊이 우선 모두에 언제나 맞는 말은 무엇일까요?",
      en: "What is always true of both breadth-first and depth-first search?",
    },
    choices: [
      { ko: "가까운 곳부터 들어간다", en: "They enter near places first" },
      { ko: "찾은 길이 가장 짧다", en: "The path they find is a shortest one" },
      { ko: "같은 수의 곳을 들고 있어야 한다", en: "They have to hold the same number of places" },
      {
        ko: "출발점에서 닿는 곳을 모두 찾는다",
        en: "They find everything that can be reached from the start",
      },
    ],
    answer: 3,
    explanation: {
      ko: "차례와 찾은 길, 들고 있는 것은 다르지만 빠짐없이 찾는 것은 같다.",
      en: "The order, the paths and what they hold differ, but neither misses anything.",
    },
  },
];
