// "힙에 넣기: 맨 끝에 붙이고 위로 올린다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const HEAP_PUSH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "힙 1, 3, 2, 7, 4, 5 에 0 을 넣으면 배열은 어떻게 될까요?",
      en: "A 0 is added to the heap 1, 3, 2, 7, 4, 5. What does the array look like then?",
    },
    choices: [
      { ko: "0, 1, 2, 3, 4, 5, 7", en: "0, 1, 2, 3, 4, 5, 7" },
      { ko: "1, 3, 0, 7, 4, 5, 2", en: "1, 3, 0, 7, 4, 5, 2" },
      { ko: "0, 3, 1, 7, 4, 5, 2", en: "0, 3, 1, 7, 4, 5, 2" },
      { ko: "0, 1, 3, 2, 7, 4, 5", en: "0, 1, 3, 2, 7, 4, 5" },
    ],
    answer: 2,
    explanation: {
      ko: "6번에 붙은 0 이 2번의 2 와, 이어서 0번의 1 과 바뀐다. 둘째 보기는 한 번만 올리고 멈춘 모양이다. 배열을 통째로 정렬하지는 않는다.",
      en: "The 0 starts at number 6 and swaps with the 2 at number 2, then with the 1 at number 0. The second choice stopped one swap too early. The array as a whole is never sorted.",
    },
  },
  {
    prompt: {
      ko: "새 값을 맨 끝에 붙이는 까닭은 무엇일까요?",
      en: "Why does a new value go to the very end?",
    },
    choices: [
      {
        ko: "빈틈이 생기지 않고 다른 값의 번호도 그대로라서",
        en: "No gap appears, and all other values keep their numbers",
      },
      {
        ko: "맨 끝이 늘 가장 큰 값의 자리라서",
        en: "The end is always the place of the largest value",
      },
      { ko: "맨 끝에서는 견주지 않아도 되어서", en: "At the end there is no need to compare" },
      { ko: "맨 끝 칸이 가장 빨리 읽혀서", en: "The last cell is the fastest to read" },
    ],
    answer: 0,
    explanation: {
      ko: "번호로 부모와 자식을 찾으려면 빈틈이 없어야 한다. 맨 끝이면 살펴볼 곳도 새 값과 그 부모 사이 하나로 줄어든다. 가장 큰 값이 꼭 맨 끝에 있는 것은 아니다.",
      en: "Finding parents and children by number needs a tree without gaps. At the end, there is also just one place to check, between the new value and its parent. The largest value is not necessarily last.",
    },
  },
  {
    prompt: {
      ko: "새 값이 부모보다 작지 않아 멈췄습니다. 더 위를 보지 않아도 되는 까닭은 무엇일까요?",
      en: "A new value stops because it is not smaller than its parent. Why is there no need to look higher?",
    },
    choices: [
      { ko: "위쪽은 이미 정렬되어 있어서", en: "Everything above is sorted already" },
      { ko: "맨 위만 따로 견주면 되어서", en: "It is enough to compare with the top as well" },
      { ko: "다음에 넣을 때 고치면 되어서", en: "It can be fixed at the next insertion" },
      {
        ko: "부모의 위에는 부모보다 큰 값이 없어서",
        en: "Nothing above the parent is larger than the parent",
      },
    ],
    answer: 3,
    explanation: {
      ko: "새 값은 부모보다 작지 않고, 부모는 그 위의 어느 값보다도 작지 않다. 그러니 새 값도 위의 어느 값보다 작지 않다.",
      en: "The new value is not smaller than the parent, and the parent is not smaller than anything above it. So the new value is not smaller than any of them either.",
    },
  },
  {
    prompt: {
      ko: "서로 다른 값 백 개를 빈 힙에 하나씩 넣습니다. 어떤 차례로 넣을 때 가장 많이 견줄까요?",
      en: "A hundred different values are added to an empty heap one by one. Which order needs the most comparisons?",
    },
    choices: [
      { ko: "작은 값부터 차례로", en: "Smallest first" },
      { ko: "큰 값부터 차례로", en: "Largest first" },
      { ko: "골고루 섞어서", en: "Well shuffled" },
      { ko: "어떤 차례든 같다", en: "The order makes no difference" },
    ],
    answer: 1,
    explanation: {
      ko: "큰 값부터 넣으면 새 값이 늘 지금까지의 가장 작은 값이라 매번 맨 위까지 올라가 모두 480번 견준다. 작은 값부터 넣으면 한 번씩만 견주어 99번이다.",
      en: "Largest first, each new value is the smallest so far and goes all the way up every time, which makes 480 comparisons. Smallest first, each one stops after a single comparison, which makes 99.",
    },
  },
];
