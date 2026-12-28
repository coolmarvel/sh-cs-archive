// "값이 음수인 길이 있으면 왜 틀리나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const NEGATIVE_EDGES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한쪽으로만 가는 길이 A 에서 B 로 3, A 에서 C 로 5, C 에서 B 로 -4 입니다. 확정한 곳은 고치지 않는 다익스트라로 A 에서 떠나면, B 에 나오는 값과 맞는 값은 각각 얼마일까요?",
      en: "One-way roads go from A to B for 3, from A to C for 5, and from C to B for -4. Starting at A with a version of Dijkstra's algorithm that never changes a settled place, what does it answer for B, and what is right?",
    },
    choices: [
      { ko: "1 이 나오고, 1 이 맞다", en: "It answers 1, and 1 is right" },
      { ko: "3 이 나오고, 1 이 맞다", en: "It answers 3, and 1 is right" },
      { ko: "3 이 나오고, 3 이 맞다", en: "It answers 3, and 3 is right" },
      { ko: "1 이 나오고, 3 이 맞다", en: "It answers 1, and 3 is right" },
    ],
    answer: 1,
    explanation: {
      ko: "3 인 B 를 5 인 C 보다 먼저 확정한다. C 를 거치면 5 - 4 = 1 이지만 그때는 이미 늦다.",
      en: "B with its 3 is settled before C with its 5. Through C it would be 5 - 4 = 1, but by then it is too late.",
    },
  },
  {
    prompt: {
      ko: "음수를 없애려고 모든 길의 값에 같은 수를 더한 뒤 가장 싼 경로를 찾았습니다. 무엇이 문제일까요?",
      en: "To get rid of negative numbers, we add the same number to every road and then look for the cheapest path. What is the problem?",
    },
    choices: [
      {
        ko: "값이 0 인 길이 생겨 확정할 수 없다",
        en: "Roads of cost 0 appear, so nothing can be settled",
      },
      { ko: "길마다 더해지는 수가 달라진다", en: "Each road gets a different number added" },
      {
        ko: "값이 커져서 찾는 시간이 오래 걸린다",
        en: "The numbers get larger, so the search takes long",
      },
      {
        ko: "길을 많이 건너는 경로일수록 더 많이 붙어 순서가 바뀔 수 있다",
        en: "Paths with more roads get more added, so the order may change",
      },
    ],
    answer: 3,
    explanation: {
      ko: "길을 하나 건너면 한 번, 셋 건너면 세 번 붙는다. 그래서 길을 적게 건너는 경로가 유리해진다.",
      en: "One road gets it once, three roads three times. So paths with few roads gain an advantage.",
    },
  },
  {
    prompt: {
      ko: "모두 한쪽으로만 가는 길이고 A 에서 떠납니다. 확정한 곳은 고치지 않는 다익스트라로도 B 의 값이 맞게 나오는 지도는 무엇일까요?",
      en: "All roads are one-way, and we start at A. On which map does Dijkstra's algorithm get B right, even though it never changes a settled place?",
    },
    choices: [
      { ko: "A 에서 B 2, A 에서 C 3, C 에서 B -2", en: "A to B 2, A to C 3, C to B -2" },
      { ko: "A 에서 B 1, A 에서 C 2, C 에서 B -5", en: "A to B 1, A to C 2, C to B -5" },
      { ko: "A 에서 B 4, A 에서 C 1, C 에서 B -3", en: "A to B 4, A to C 1, C to B -3" },
      { ko: "A 에서 B 5, A 에서 C 6, C 에서 B -2", en: "A to B 5, A to C 6, C to B -2" },
    ],
    answer: 2,
    explanation: {
      ko: "C 를 1 로 먼저 확정하니, 아직 확정하지 않은 B 를 1 - 3 = -2 로 고칠 수 있다. 나머지 셋은 B 를 먼저 확정해 버린다.",
      en: "C is settled first, at 1, so B can still be changed to 1 - 3 = -2. On the other three maps, B is settled first.",
    },
  },
  {
    prompt: {
      ko: "양쪽으로 다닐 수 있는 길의 값이 -2 입니다. 같은 길을 여러 번 지나도 된다면 어떻게 될까요?",
      en: "A road that can be used both ways costs -2. What happens if we may use the same road many times?",
    },
    choices: [
      {
        ko: "오갈 때마다 싸져서 가장 싼 경로가 없다",
        en: "It gets cheaper with every trip, so there is no cheapest path",
      },
      { ko: "한 번만 지나는 경로가 가장 싸다", en: "Using it exactly once is the cheapest" },
      {
        ko: "오갈 때마다 0 이 되어 아무 영향이 없다",
        en: "Back and forth cancels out, so it does not matter",
      },
      {
        ko: "다익스트라로 맞는 답을 찾을 수 있다",
        en: "Dijkstra's algorithm finds the right answer",
      },
    ],
    answer: 0,
    explanation: {
      ko: "한 번 갔다 오면 -4 다. 되풀이할수록 끝없이 줄어드니 가장 작은 값이 없다.",
      en: "There and back makes -4. It goes down without end, so there is no lowest number.",
    },
  },
];
