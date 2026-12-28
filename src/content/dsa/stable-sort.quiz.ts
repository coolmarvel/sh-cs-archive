// "안정 정렬: 같은 것끼리는 처음 차례를 지킨다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const STABLE_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "kiwi 3, fig 1, apple 3 이 이 차례로 있습니다. 값이 싼 것부터 안정 정렬하면 어떻게 놓일까요?",
      en: "kiwi 3, fig 1 and apple 3 are lined up in this order. What does a stable sort by price give, cheapest first?",
    },
    choices: [
      { ko: "fig, apple, kiwi", en: "fig, apple, kiwi" },
      { ko: "fig, kiwi, apple", en: "fig, kiwi, apple" },
      { ko: "apple, fig, kiwi", en: "apple, fig, kiwi" },
      { ko: "kiwi, apple, fig", en: "kiwi, apple, fig" },
    ],
    answer: 1,
    explanation: {
      ko: "값이 같은 kiwi 와 apple 은 처음 차례대로 남는다. 이름 차례로 놓는 것이 아니다.",
      en: "kiwi and apple cost the same, so they stay in their original order. A stable sort does not put them in order by name.",
    },
  },
  {
    prompt: {
      ko: "값이 싼 것부터, 값이 같으면 이름 차례로 놓고 싶습니다. 안정 정렬을 두 번 한다면 어떻게 해야 할까요?",
      en: "You want the cheapest first and equal prices in order by name. If you use a stable sort twice, how do you go about it?",
    },
    choices: [
      { ko: "값으로, 이어서 이름으로", en: "By price, then by name" },
      { ko: "값으로 두 번", en: "By price, both times" },
      { ko: "어느 쪽을 먼저 해도 같다", en: "Either order gives the same result" },
      { ko: "이름으로, 이어서 값으로", en: "By name, then by price" },
    ],
    answer: 3,
    explanation: {
      ko: "나중에 정렬한 기준이 전체 차례를 정한다. 먼저 맞춘 이름 차례는 값이 같은 것끼리에만 남는다.",
      en: "The criterion sorted last decides the overall order. The earlier order by name survives only among equal prices.",
    },
  },
  {
    prompt: {
      ko: "정수만 든 배열을 작은 것부터 정렬합니다. 안정 정렬인지 따지지 않아도 되는 까닭은 무엇일까요?",
      en: "An array holds nothing but integers and is sorted from small to large. Why does it not matter whether the sort is stable?",
    },
    choices: [
      { ko: "같은 수끼리는 구별할 수 없어서", en: "Equal numbers cannot be told apart" },
      { ko: "정수는 서로 같을 수 없어서", en: "Two integers are never equal" },
      { ko: "정수의 정렬은 늘 안정 정렬이라서", en: "Sorting integers is always stable" },
      { ko: "정수는 자리를 바꾸지 않아서", en: "Integers never change places" },
    ],
    answer: 0,
    explanation: {
      ko: "5 와 5 가 자리를 바꿔도 결과는 똑같이 보인다. 딸린 정보가 있을 때만 차이가 드러난다.",
      en: "If two 5s trade places, the result looks exactly the same. A difference only shows if other information comes with them.",
    },
  },
  {
    prompt: {
      ko: "쓸 수 있는 정렬이 안정 정렬이 아닙니다. 같은 것끼리 처음 차례를 지키려면 어떻게 할까요?",
      en: "The only sort you have is not stable. How can you keep the original order among equal items?",
    },
    choices: [
      { ko: "같은 기준으로 한 번 더 정렬한다", en: "Sort by the same criterion once more" },
      { ko: "큰 것부터 정렬한 뒤 뒤집는다", en: "Sort from large to small, then reverse it" },
      {
        ko: "처음 번호를 적어 두고 마지막 기준으로 견준다",
        en: "Note the original positions and compare them last",
      },
      { ko: "같은 것을 만나면 정렬을 멈춘다", en: "Stop sorting when two items are equal" },
    ],
    answer: 2,
    explanation: {
      ko: "번호까지 견주면 같은 것이 하나도 없다. 맞는 차례가 하나뿐이니 어떤 정렬이든 그 차례가 된다.",
      en: "With the positions compared too, no two items are equal. There is only one correct order, so any sort arrives at it.",
    },
  },
];
