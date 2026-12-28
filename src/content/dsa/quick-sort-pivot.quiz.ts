// "기준이 나쁘면: 정렬된 줄에서 가장 느리다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const QUICK_SORT_PIVOT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "무리의 맨 끝을 기준으로 삼는 퀵 정렬이 있습니다. 서로 다른 값 만 장이 어떻게 놓였을 때 가장 많이 견줄까요?",
      en: "A quicksort uses the last card of a group as the pivot. Ten thousand cards all have different values. Which line takes the most comparisons?",
    },
    choices: [
      { ko: "고르게 섞였을 때", en: "One that is evenly shuffled" },
      { ko: "이미 작은 것부터 놓였을 때", en: "One that is already sorted from small to large" },
      {
        ko: "앞의 반과 뒤의 반이 저마다 섞였을 때",
        en: "One whose front half and back half are each shuffled",
      },
      {
        ko: "가운데 값이 맨 끝에 있고 나머지는 섞였을 때",
        en: "One that is shuffled except that the middle value is last",
      },
    ],
    answer: 1,
    explanation: {
      ko: "맨 끝이 늘 가장 큰 값이라 가를 때마다 무리가 한 장씩만 줄어든다. 모든 짝을 견줘 약 5천만 번이다.",
      en: "The last card is always the largest, so each split makes the group only one card smaller. Every pair is compared, which makes about 50 million.",
    },
  },
  {
    prompt: {
      ko: "서로 다른 백 장이 작은 것부터 놓여 있습니다. 맨 끝을 기준으로 한 번 가르면 두 무리는 몇 장씩일까요?",
      en: "A hundred different cards are in order, smallest first. They are split once by the last card. How many cards are in the two groups?",
    },
    choices: [
      { ko: "50장과 49장", en: "50 and 49" },
      { ko: "33장과 66장", en: "33 and 66" },
      { ko: "98장과 1장", en: "98 and 1" },
      { ko: "99장과 0장", en: "99 and 0" },
    ],
    answer: 3,
    explanation: {
      ko: "맨 끝이 가장 큰 값이라 나머지 99장이 모두 작은 무리로 간다. 큰 무리는 비고 기준만 앉는다.",
      en: "The last card is the largest, so the other 99 all go to the smaller group. The larger group is empty, and only the pivot is seated.",
    },
  },
  {
    prompt: {
      ko: "가른 뒤에 두 무리 가운데 작은 쪽부터 정렬하면 무엇이 좋을까요?",
      en: "What is gained by sorting the smaller of the two groups first?",
    },
    choices: [
      {
        ko: "적어 두는 무리가 lg n 개를 넘지 않는다",
        en: "There are never more than lg n groups noted down",
      },
      { ko: "견주는 횟수가 반으로 준다", en: "It takes half as many comparisons" },
      { ko: "같은 값의 처음 차례가 지켜진다", en: "Equal values keep their original order" },
      { ko: "기준이 늘 가운데 값이 된다", en: "The pivot is always the middle value" },
    ],
    answer: 0,
    explanation: {
      ko: "하나 적을 때마다 지금 하는 무리가 반 아래로 줄어든다. 견주는 횟수는 그대로다. 정렬된 줄의 O(n²) 도 이것으로는 막지 못한다.",
      en: "With every note, the group at hand shrinks to less than half. The comparisons stay the same, so this does not cure the O(n²) for a sorted line.",
    },
  },
  {
    prompt: {
      ko: "처음 카드가 2, 가운데 카드가 9, 끝 카드가 4 입니다. 셋의 가운데 값을 고르는 방법이면 기준은 무엇일까요?",
      en: "The first card is 2, the middle one is 9, and the last one is 4. Which card is the pivot if we use the median of three?",
    },
    choices: [
      { ko: "2", en: "2" },
      { ko: "9", en: "9" },
      { ko: "4", en: "4" },
      { ko: "평균인 5", en: "5, the average" },
    ],
    answer: 2,
    explanation: {
      ko: "2, 4, 9 로 놓으면 가운데는 4 다. 가운데 칸에 있는 9 도, 셋의 평균도 아니다.",
      en: "Put in order they are 2, 4, 9, and the one in the middle is 4. It is neither the 9 in the middle cell nor the average of the three.",
    },
  },
];
