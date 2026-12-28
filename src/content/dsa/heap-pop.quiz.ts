// "힙에서 꺼내기: 맨 끝을 맨 위로 옮기고 내린다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const HEAP_POP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "힙 1, 3, 2, 7, 4, 5, 6 에서 하나를 꺼냈습니다. 남은 배열은 무엇일까요?",
      en: "One value is taken out of the heap 1, 3, 2, 7, 4, 5, 6. Which array is left?",
    },
    choices: [
      { ko: "2, 3, 5, 7, 4, 6", en: "2, 3, 5, 7, 4, 6" },
      { ko: "3, 4, 2, 7, 6, 5", en: "3, 4, 2, 7, 6, 5" },
      { ko: "2, 3, 6, 7, 4, 5", en: "2, 3, 6, 7, 4, 5" },
      { ko: "2, 3, 4, 5, 6, 7", en: "2, 3, 4, 5, 6, 7" },
    ],
    answer: 0,
    explanation: {
      ko: "맨 끝의 6 이 맨 위로 와서 작은 자식 2 와 바뀌고, 이어서 하나뿐인 자식 5 와 바뀐다. 셋째 보기는 한 층만 내려가고 멈춰 6 이 5 의 위에 있다.",
      en: "The 6 from the end goes to the top, swaps with its smaller child, the 2, and then with its only child, the 5. The third choice stopped one level too early, with the 6 above the 5.",
    },
  },
  {
    prompt: {
      ko: "빈자리에 맨 끝의 값을 옮기는 까닭은 무엇일까요?",
      en: "Why is the last value the one that moves into the empty place?",
    },
    choices: [
      { ko: "맨 끝의 값이 둘째로 작아서", en: "The last value is the second smallest" },
      { ko: "맨 끝의 값이 늘 가장 커서", en: "The last value is always the largest" },
      { ko: "맨 끝의 값은 견줄 필요가 없어서", en: "The last value never needs to be compared" },
      {
        ko: "없어져도 빈틈이 생기지 않는 칸이 맨 끝뿐이라서",
        en: "The last cell is the only one that can go without leaving a gap",
      },
    ],
    answer: 3,
    explanation: {
      ko: "다른 칸이 없어지면 배열 가운데에 구멍이 나서 번호로 부모와 자식을 찾을 수 없다. 옮긴 값은 대개 제자리가 아니라서 아래로 내린다.",
      en: "If any other cell went, there would be a hole in the array, and parents and children could not be found by number. The value that moves is usually out of place, so it goes down.",
    },
  },
  {
    prompt: {
      ko: "맨 위의 6 에 자식 3 과 2 가 있습니다. 6 을 3 과 바꾸면 어떻게 될까요?",
      en: "The 6 at the top has the children 3 and 2. What happens if the 6 swaps with the 3?",
    },
    choices: [
      {
        ko: "여전히 힙이고 한 층 더 내려갈 뿐이다",
        en: "It is still a heap and just goes one level deeper",
      },
      { ko: "6 이 다시 맨 위로 올라온다", en: "The 6 comes back to the top" },
      {
        ko: "3 이 자식 2 보다 커서 규칙이 깨진다",
        en: "The 3 is larger than its child 2, which breaks the rule",
      },
      { ko: "2 가 배열에서 사라진다", en: "The 2 disappears from the array" },
    ],
    answer: 2,
    explanation: {
      ko: "셋 가운데 가장 작은 2 가 위로 와야 두 자식 모두보다 크지 않다. 그래서 두 자식을 먼저 견주어 작은 쪽을 고른다.",
      en: "The smallest of the three, the 2, has to go up so that it is not larger than either of the others. That is why the two children are compared first.",
    },
  },
  {
    prompt: {
      ko: "가장 나쁠 때를 견주면, 높이가 같아도 꺼내기가 넣기의 두 배쯤 견줍니다. 까닭은 무엇일까요?",
      en: "At worst, taking out needs about twice as many comparisons as adding, even at the same height. Why?",
    },
    choices: [
      { ko: "꺼낼 때는 배열을 모두 훑기 때문", en: "Taking out looks through the whole array" },
      {
        ko: "내려갈 때는 한 층에 자식 둘을 보기 때문",
        en: "Going down, there are two children to look at per level",
      },
      { ko: "꺼낸 다음에 배열을 정렬하기 때문", en: "The array is sorted afterwards" },
      {
        ko: "내려가는 길이 올라가는 길보다 길기 때문",
        en: "The way down is longer than the way up",
      },
    ],
    answer: 1,
    explanation: {
      ko: "가장 나쁠 때는 둘 다 맨 위와 맨 아래 사이를 끝까지 지난다. 올라갈 때는 한 층에 부모 하나와 견주지만, 내려갈 때는 두 자식을 견주고 작은 쪽과 또 견준다.",
      en: "At worst, both go the whole way between the top and the bottom. Going up, there is one parent per level. Going down, the two children are compared, and then the smaller one with the value.",
    },
  },
];
