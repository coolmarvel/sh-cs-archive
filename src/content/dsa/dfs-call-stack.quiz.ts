// "돌아갈 곳은 쌓인 부름이 기억한다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_CALL_STACK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 에서 시작해 한 번도 되돌아오지 않고 B, E, C 로 차례로 들어갔습니다. 지금 C 를 도는 부름이 맨 위에 있습니다. 쌓인 부름을 아래부터 읽으면 무엇일까요?",
      en: "Starting at A, we went into B, E and C one after the other without ever stepping back. The call for C is on top now. What do the stacked calls say, read from the bottom?",
    },
    choices: [
      { ko: "C", en: "C" },
      { ko: "A, C", en: "A, C" },
      { ko: "C, E, B, A", en: "C, E, B, A" },
      { ko: "A, B, E, C", en: "A, B, E, C" },
    ],
    answer: 3,
    explanation: {
      ko: "A, B, E 의 부름은 끝나지 않은 채 아래에서 기다린다. 아래부터 읽으면 온 길과 같다.",
      en: "The calls for A, B and E have not ended and wait below. Read from the bottom, they are the way we came.",
    },
  },
  {
    prompt: {
      ko: "D 의 부름이 끝나 빠졌습니다. 바로 아래에서 기다리던 부름은 이제 무엇을 할까요?",
      en: "The call for D has ended and is gone. What does the call that was waiting right below do now?",
    },
    choices: [
      {
        ko: "적어 둔 자리에서 이어 나머지 이웃을 본다",
        en: "It carries on from its note and looks at the remaining neighbors",
      },
      {
        ko: "첫 이웃부터 모두 다시 본다",
        en: "It looks at all its neighbors again from the first",
      },
      { ko: "D 와 함께 끝난다", en: "It ends together with D" },
      { ko: "D 를 한 번 더 부른다", en: "It calls D once more" },
    ],
    answer: 0,
    explanation: {
      ko: "부름마다 이웃을 몇째까지 봤는지가 따로 남아 있다. 남은 이웃이 없으면 그때 끝난다.",
      en: "Every call keeps how many of its neighbors it has looked at. It ends once there are none left.",
    },
  },
  {
    prompt: {
      ko: "십만 곳짜리 그래프 넷을 깊이 우선으로 돕니다. 부름이 가장 높이 쌓이는 것은 무엇일까요?",
      en: "Four graphs of a hundred thousand places are searched depth-first. In which one do the calls pile up highest?",
    },
    choices: [
      {
        ko: "한곳에 모두 붙은 별, 가운데에서 시작",
        en: "A star with everything joined to one place, from the center",
      },
      {
        ko: "두 갈래로 고르게 갈라지는 나무, 뿌리에서 시작",
        en: "A tree that splits evenly in two, from the root",
      },
      { ko: "한 줄로 이어진 길, 끝에서 시작", en: "A road in a single line, from one end" },
      {
        ko: "선이 하나도 없는 그래프, 아무 데서나 시작",
        en: "A graph without any lines, from anywhere",
      },
    ],
    answer: 2,
    explanation: {
      ko: "한 줄이면 끝에 닿을 때까지 아무 부름도 끝나지 않아 십만이 쌓인다. 별은 둘, 나무는 열일곱쯤, 선이 없으면 하나다.",
      en: "In a line, no call ends before the far end, so all hundred thousand pile up. It is two for the star, about seventeen for the tree, and one without lines.",
    },
  },
  {
    prompt: {
      ko: "부름을 쌓을 자리를 1MB 에서 8MB 로 늘렸습니다. 맞는 말은 무엇일까요?",
      en: "The room for calls is raised from 1 MB to 8 MB. What is true?",
    },
    choices: [
      { ko: "어떤 그래프를 돌아도 넘치지 않는다", en: "It no longer overflows with any graph" },
      {
        ko: "더 깊이 들어갈 수 있지만 한계는 여전히 있다",
        en: "We can go deeper, but there still is a limit",
      },
      {
        ko: "부름 하나가 쓰는 자리가 여덟 배가 된다",
        en: "Each call takes up eight times as much",
      },
      {
        ko: "같은 그래프를 돌아도 부름이 여덟 배로 쌓인다",
        en: "Even with the same graph, eight times as many calls pile up",
      },
    ],
    answer: 1,
    explanation: {
      ko: "같은 그래프면 쌓이는 수도, 부름 하나가 쓰는 자리도 그대로다. 넘치기까지 여유가 늘었을 뿐이다.",
      en: "For the same graph, neither the number of calls nor the size of one changes. There is just more room before it overflows.",
    },
  },
];
