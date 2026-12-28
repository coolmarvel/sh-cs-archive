// "퀵 정렬: 기준은 제자리에 앉는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const QUICK_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "퀵 정렬에는 왜 합치는 걸음이 없을까요?",
      en: "Why does quicksort have no merging step?",
    },
    choices: [
      { ko: "합쳐 적을 자리가 없어서", en: "There is no space to merge into" },
      { ko: "기준이 늘 가운데 값이라서", en: "The pivot is always the middle value" },
      {
        ko: "가를 때 이미 작은 것이 앞에, 큰 것이 뒤에 놓여서",
        en: "The split already put the smaller cards in front and the larger ones behind",
      },
      { ko: "두 무리의 장수가 늘 같아서", en: "Both groups always have the same number of cards" },
    ],
    answer: 2,
    explanation: {
      ko: "앞 무리의 카드는 어느 것도 뒤 무리보다 크지 않다. 저마다 정렬되면 이어진 그대로 전체가 정렬된 줄이다.",
      en: "No card in the front group is larger than any in the back group. Once each group is sorted, the whole line is sorted as it stands.",
    },
  },
  {
    prompt: {
      ko: "3 8 1 9 6 을 무리의 맨 끝을 기준으로 삼는 퀵 정렬로 정렬합니다. 가장 먼저 제자리에 앉는 카드는 무엇일까요?",
      en: "3 8 1 9 6 is sorted by a quicksort that uses the last card of a group as the pivot. Which card is the first to sit in its final place?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "6", en: "6" },
      { ko: "1", en: "1" },
      { ko: "8", en: "8" },
    ],
    answer: 1,
    explanation: {
      ko: "처음 기준은 맨 끝의 6 이다. 작은 3 과 1 이 앞에, 8 과 9 가 뒤에 놓여 6 은 세 번째에 앉는다.",
      en: "The first pivot is the 6 at the end. The 3 and the 1 are smaller and go in front, the 8 and the 9 go behind, and the 6 sits down in third place.",
    },
  },
  {
    prompt: {
      ko: "배열을 정렬할 때 병합 정렬과 퀵 정렬의 차이로 맞는 것은 어느 것일까요?",
      en: "Which statement about merge sort and quicksort on an array is correct?",
    },
    choices: [
      {
        ko: "가장 나쁠 때는 퀵 정렬이 덜 견준다",
        en: "In the worst case, quicksort compares less",
      },
      {
        ko: "퀵 정렬만 같은 값의 차례를 지킨다",
        en: "Only quicksort keeps the order of equal values",
      },
      { ko: "병합 정렬만 자리가 더 들지 않는다", en: "Only merge sort needs no extra space" },
      {
        ko: "퀵 정렬은 나눌 때, 병합 정렬은 합칠 때 견준다",
        en: "Quicksort compares while splitting, merge sort while merging",
      },
    ],
    answer: 3,
    explanation: {
      ko: "병합 정렬은 그냥 반으로 자르고 합치면서 견준다. 퀵 정렬은 견주며 가르고, 합칠 때는 할 일이 없다.",
      en: "Merge sort simply cuts in half and compares while merging. Quicksort compares while splitting, and then has nothing left to merge.",
    },
  },
  {
    prompt: {
      ko: "섞인 백만 장에서 퀵 정렬이 병합 정렬보다 더 많이 견주고도 빨랐습니다. 레슨이 든 까닭은 무엇일까요?",
      en: "With a million shuffled cards, quicksort made more comparisons than merge sort and was still faster. What reason does the lesson give?",
    },
    choices: [
      {
        ko: "배열 하나를 차례로 읽을 뿐 옮겨 적지 않아서",
        en: "It reads one array step by step and copies nothing",
      },
      { ko: "층이 하나뿐이라서", en: "It has only one layer" },
      { ko: "보지 않고 넘어가는 카드가 있어서", en: "It skips some of the cards" },
      { ko: "카드를 미리 정렬해 두어서", en: "The cards were sorted beforehand" },
    ],
    answer: 0,
    explanation: {
      ko: "시간은 견주는 횟수만으로 정해지지 않는다. 병합 정렬은 층마다 다른 배열에 옮겨 적는 일이 더 든다.",
      en: "Comparisons alone do not decide the time. Merge sort also has to copy cards to another array on every level.",
    },
  },
];
