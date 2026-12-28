// "길 되짚기: 온 곳을 적어 두고 거꾸로 읽는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-001)
import type { QuizQuestion } from "@/lib/quiz";

export const BFS_SHORTEST_PATH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 에서 너비 우선 탐색을 마치니 B 에는 A, C 에는 A, D 에는 C, E 에는 B 에서 왔다고 적혀 있습니다. A 에서 D 까지의 길은 무엇일까요?",
      en: "After a breadth-first search from A, the notes say: B from A, C from A, D from C, E from B. What is the path from A to D?",
    },
    choices: [
      { ko: "A, B, D", en: "A, B, D" },
      { ko: "A, C, D", en: "A, C, D" },
      { ko: "A, B, E, D", en: "A, B, E, D" },
      { ko: "A, D", en: "A, D" },
    ],
    answer: 1,
    explanation: {
      ko: "D 에서 시작해 C, A 로 따라가면 출발점이다. 거꾸로 읽으면 A, C, D 이고 두 걸음이다.",
      en: "Start at D and follow the notes to C and then A, the start. In reverse, that is A, C, D: two steps.",
    },
  },
  {
    prompt: {
      ko: "열 곳이 모두 이어진 그래프에서 한 곳을 골라 너비 우선 탐색을 마쳤습니다. 온 곳을 적은 것은 모두 몇 개일까요?",
      en: "Ten places are all connected, and we have finished a breadth-first search from one of them. How many notes are there?",
    },
    choices: [
      { ko: "9개", en: "9" },
      { ko: "10개", en: "10" },
      { ko: "선의 수만큼", en: "As many as there are lines" },
      { ko: "길마다 하나씩", en: "One for each path" },
    ],
    answer: 0,
    explanation: {
      ko: "출발점은 적을 것이 없고, 나머지 아홉 곳은 처음 찾을 때 한 번만 적는다. 선이 더 있어도 적는 수는 늘지 않는다.",
      en: "The start needs no note, and each of the other nine gets one when it is first found. More lines do not mean more notes.",
    },
  },
  {
    prompt: {
      ko: "A 에서 G 까지 세 걸음인 길이 셋이고 더 짧은 길은 없습니다. 곳마다 온 곳을 하나씩만 적었다면, 되짚어 나오는 길은 무엇일까요?",
      en: "There are three paths of three steps from A to G and none that is shorter. With one note per place, which path do you get when you follow the notes back?",
    },
    choices: [
      { ko: "셋이 모두 나온다", en: "All three" },
      { ko: "셋보다 긴 길이 나올 수도 있다", en: "Possibly a path longer than three steps" },
      { ko: "길이 여럿이면 되짚을 수 없다", en: "None, since there are several" },
      {
        ko: "셋 가운데 하나. 어느 것인지는 이웃을 보는 차례에 달렸다",
        en: "One of the three; which one depends on the order neighbors are looked at",
      },
    ],
    answer: 3,
    explanation: {
      ko: "먼저 찾은 쪽만 적으니 하나만 남는다. 이웃을 보는 차례를 바꾸면 다른 길이 나올 수 있지만 길이는 늘 셋이다.",
      en: "Only whoever found it first is noted, so one path remains. Looking at the neighbors in another order may give another path, but it always has three steps.",
    },
  },
  {
    prompt: {
      ko: "A 에서 X 까지의 길 하나만 알면 됩니다. 너비 우선 탐색을 하다가 X 를 처음 찾았습니다. 일을 가장 적게 하면서 가장 짧은 길을 얻으려면 어떻게 해야 할까요?",
      en: "All you need is one path from A to X, and a breadth-first search has just found X for the first time. What is the least you have to do to get a shortest path?",
    },
    choices: [
      { ko: "줄이 빌 때까지 마저 돈다", en: "Keep going until the queue is empty" },
      { ko: "X 를 다시 찾을 때까지 기다린다", en: "Wait until X is found a second time" },
      { ko: "바로 멈추고 되짚는다", en: "Stop right there and follow the notes back" },
      { ko: "X 에서 한 번 더 탐색한다", en: "Search once more from X" },
    ],
    answer: 2,
    explanation: {
      ko: "선이 모두 한 걸음이면 처음 찾은 거리가 가장 짧은 거리다. 더 돌아도 X 에 적힌 것은 바뀌지 않는다.",
      en: "If every line is one step, the first distance found is the smallest. Going on would not change the note at X.",
    },
  },
];
