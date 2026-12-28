// "표시는 줄에 세울 때: 같은 곳이 두 번 서지 않게" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_MARK_ON_ENTRY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A, B, C 가 서로 모두 이어진 삼각형이 있습니다. A 에서 시작해 표시가 없는 이웃만 줄에 세우고, 표시는 꺼낼 때 합니다. 이미 표시된 것이 나오면 버립니다. 출발점까지 세어 줄에 모두 몇 번 설까요?",
      en: "A, B and C form a triangle, each joined to the other two. We start at A, put only unmarked neighbors in the queue, and mark places as they come out. Any that are already marked are thrown away. Counting the start, how many entries are made?",
    },
    choices: [
      { ko: "3번", en: "3" },
      { ko: "6번", en: "6" },
      { ko: "4번", en: "4" },
      { ko: "끝나지 않는다", en: "It never ends" },
    ],
    answer: 2,
    explanation: {
      ko: "A 가 B 와 C 를 세우고, B 를 꺼낼 때 C 에 아직 표시가 없어 C 가 또 선다. 선이 셋이니 하나 많은 넷이다.",
      en: "A brings in B and C. When B comes out, C has no mark yet and joins again. There are three lines, so one more makes four.",
    },
  },
  {
    prompt: {
      ko: "같은 그래프를 같은 곳에서 시작해, 이웃을 같은 차례로 보며 두 번 돌았습니다. 한 번은 줄에 세울 때, 한 번은 꺼낼 때 표시했습니다. 거리는 표시할 때 함께 적고, 이미 표시된 것이 나오면 버렸습니다. 둘이 언제나 같은 것은 무엇일까요?",
      en: "The same graph is searched twice from the same start, looking at neighbors in the same order. One search marks places going in, the other coming out. The distance is noted together with the mark, and entries that are already marked are thrown away. What is always the same?",
    },
    choices: [
      { ko: "곳마다 적힌 거리", en: "The distance noted for each place" },
      { ko: "줄에 선 수", en: "The number of entries" },
      { ko: "줄이 가장 길 때의 길이", en: "The longest the queue gets" },
      { ko: "쓰는 메모리", en: "The memory it uses" },
    ],
    answer: 0,
    explanation: {
      ko: "꺼낼 때 표시해도 처음 꺼내지는 차례와 그때의 거리는 같다. 헛되이 선 것을 버리면 결과는 똑같고, 드는 자리와 시간만 다르다.",
      en: "Even when marking on the way out, places first come out in the same order and at the same distances. Once the wasted entries are thrown away the result is the same; only space and time differ.",
    },
  },
  {
    prompt: {
      ko: "세울 때 표시하는 너비 우선 탐색에서 줄이 가장 길어질 때, 그 길이에 대해 맞는 말은 무엇일까요?",
      en: "In a breadth-first search that marks places going in, what is true of the queue at its longest?",
    },
    choices: [
      { ko: "선의 수와 같다", en: "It is as long as there are lines" },
      { ko: "점의 수를 넘지 않는다", en: "It is never longer than the number of dots" },
      {
        ko: "점의 수의 제곱까지 길어질 수 있다",
        en: "It can reach the square of the number of dots",
      },
      {
        ko: "늘 이웃이 가장 많은 점의 이웃 수와 같다",
        en: "It always equals the largest number of neighbors any dot has",
      },
    ],
    answer: 1,
    explanation: {
      ko: "곳마다 많아야 한 번 서니, 한꺼번에 서 있는 수도 점의 수를 넘을 수 없다. 꺼낼 때 표시하면 이 약속이 깨진다.",
      en: "Every place joins at most once, so there can never be more standing there than there are dots. Marking on the way out breaks this promise.",
    },
  },
  {
    prompt: {
      ko: "A 와 B 두 점이 선 하나로 이어져 있습니다. 표시를 하지 않고 이웃을 모두 줄에 세우며 돌면 어떻게 될까요?",
      en: "Two dots, A and B, are joined by one line. What happens if we never mark anything and put every neighbor in the queue?",
    },
    choices: [
      { ko: "A 와 B 를 한 번씩 꺼내고 끝난다", en: "A and B come out once each, and it ends" },
      { ko: "B 를 찾지 못한다", en: "B is never found" },
      { ko: "줄이 겹마다 두 배씩 길어진다", en: "The queue doubles in length every round" },
      { ko: "A 와 B 를 번갈아 끝없이 꺼낸다", en: "A and B keep coming out in turn forever" },
    ],
    answer: 3,
    explanation: {
      ko: "A 가 B 를 세우고, B 는 온 길을 되돌아 A 를 세운다. 이웃이 하나씩이라 줄은 길어지지 않지만 비지도 않는다.",
      en: "A brings in B, and B goes back and brings in A. With one neighbor each, the queue does not grow, but it never gets empty either.",
    },
  },
];
