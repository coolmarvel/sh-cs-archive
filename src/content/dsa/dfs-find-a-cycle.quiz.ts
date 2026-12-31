// "사이클 찾기: 아직 나오지 않은 곳을 다시 만나면" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_FIND_A_CYCLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "방향 그래프를 깊이 우선으로 돌다가, 이미 다 보고 나온 곳으로 가는 화살표를 만났습니다. 어떻게 할까요?",
      en: "In a depth-first search of a directed graph, we see an arrow to a place we have already finished and left. What do we do?",
    },
    choices: [
      { ko: "사이클이 아니니 지나친다", en: "It is no cycle, so we pass it by" },
      { ko: "사이클이라고 답하고 끝낸다", en: "We report a cycle and stop" },
      { ko: "그곳에 한 번 더 들어가 본다", en: "We go into that place once more" },
      { ko: "그곳의 표시를 지운다", en: "We erase the mark of that place" },
    ],
    answer: 0,
    explanation: {
      ko: "나온 곳에서 갈 수 있는 곳은 이미 모두 봤다. 사이클은 아직 나오지 않은 곳을 다시 만날 때다.",
      en: "Everything that can be reached from there has been seen. A cycle is when we meet a place we have not left yet.",
    },
  },
  {
    prompt: {
      ko: "화살표가 A 에서 B, A 에서 C, B 에서 D, C 에서 D 로 갑니다. 화살표 하나를 더해 사이클이 생기는 것은 무엇일까요?",
      en: "Arrows go from A to B, A to C, B to D and C to D. Which one more arrow creates a cycle?",
    },
    choices: [
      { ko: "A 에서 D 로", en: "From A to D" },
      { ko: "B 에서 C 로", en: "From B to C" },
      { ko: "D 에서 A 로", en: "From D to A" },
      { ko: "C 에서 B 로", en: "From C to B" },
    ],
    answer: 2,
    explanation: {
      ko: "D 에서 A 로 돌아가면 A, B, D 를 돌아 제자리다. 나머지 셋은 하나를 더해 봐도 제자리로 돌아오는 길이 없다.",
      en: "From D back to A, we can go around A, B and D. With any one of the other three, there is still no way back.",
    },
  },
  {
    prompt: {
      ko: "들어갔다는 표시 하나만 두고 '표시된 곳으로 가는 화살표를 만나면 사이클' 이라고 답합니다. A 에서 시작할 때 틀린 답이 나오는 그래프는 무엇일까요?",
      en: "Someone uses only one mark, for 'entered', and reports a cycle on any arrow to a marked place. Starting at A, for which graph is the answer wrong?",
    },
    choices: [
      { ko: "A 에서 B, B 에서 C", en: "A to B, B to C" },
      { ko: "A 에서 B, A 에서 C, B 에서 D, C 에서 D", en: "A to B, A to C, B to D, C to D" },
      { ko: "A 에서 B, B 에서 C, C 에서 A", en: "A to B, B to C, C to A" },
      { ko: "A 에서 B, B 에서 A", en: "A to B, B to A" },
    ],
    answer: 1,
    explanation: {
      ko: "D 로 가는 길이 둘이라 두 번째에는 표시가 있다. 하지만 D 는 이미 나온 곳이고 돌아오는 길은 없다.",
      en: "There are two ways to D, so the second time it has a mark. But we have left D already, and there is no way back.",
    },
  },
  {
    prompt: {
      ko: "방향이 없는 그래프에 곳이 10개, 선이 10개 있습니다. 언제나 맞는 말은 무엇일까요?",
      en: "A graph without directions has 10 places and 10 lines. What is always true?",
    },
    choices: [
      { ko: "모든 곳이 서로 이어져 있다", en: "All places are connected" },
      { ko: "모든 곳이 사이클 위에 있다", en: "All places are on a cycle" },
      { ko: "선 하나를 지우면 사이클이 없어진다", en: "Removing one line leaves no cycle" },
      { ko: "사이클이 적어도 하나 있다", en: "There is at least one cycle" },
    ],
    answer: 3,
    explanation: {
      ko: "사이클 없이 그을 수 있는 선은 많아야 아홉이다. 이어져 있지 않은 곳이 있거나 사이클이 둘 이상일 수는 있다.",
      en: "Without a cycle, there can be nine lines at most. Some places may not be connected, and there may be more than one cycle.",
    },
  },
];
