// "이진 탐색: 반씩 버리기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-007)
import type { QuizQuestion } from "@/lib/quiz";

export const BINARY_SEARCH_HALVING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "정렬된 64칸에서 이진 탐색을 합니다. 가장 운이 나쁘면 몇 칸을 볼까요?",
      en: "You run a binary search on 64 sorted cells. How many cells are looked at in the unluckiest case?",
    },
    choices: [
      { ko: "32칸", en: "32" },
      { ko: "7칸", en: "7" },
      { ko: "64칸", en: "64" },
      { ko: "3칸", en: "3" },
    ],
    answer: 1,
    explanation: {
      ko: "후보가 64, 32, 16, 8, 4, 2, 1 로 줄어든다. 한 칸 남은 마지막까지 보면 일곱 번이다.",
      en: "The candidates shrink from 64 to 32, 16, 8, 4, 2 and 1. With the look at the last cell, that makes seven.",
    },
  },
  {
    prompt: {
      ko: "정렬된 배열의 칸이 백만 개에서 이백만 개로 늘었습니다. 가장 운이 나쁠 때 보는 칸은 얼마나 늘까요?",
      en: "A sorted array grows from one million cells to two million. How many more cells are looked at in the unluckiest case?",
    },
    choices: [
      { ko: "백만 칸", en: "A million more" },
      { ko: "두 배", en: "Twice as many" },
      { ko: "천 칸", en: "A thousand more" },
      { ko: "한 칸", en: "One more" },
    ],
    answer: 3,
    explanation: {
      ko: "첫 칸을 보고 나면 남은 후보가 다시 백만 개다. 그 뒤는 전과 같다.",
      en: "After the first look, a million candidates are left. From there on it is the same as before.",
    },
  },
  {
    prompt: {
      ko: "정렬하지 않은 배열에 이진 탐색을 하면 어떻게 될까요?",
      en: "What happens if you run a binary search on an array that is not sorted?",
    },
    choices: [
      {
        ko: "있는 값을 없다고 답할 수 있다",
        en: "It may say that a value is missing although it is there",
      },
      { ko: "오류를 내고 멈춘다", en: "It stops with an error" },
      { ko: "느릴 뿐 답은 맞는다", en: "It is slower, but the answer is right" },
      { ko: "배열을 정렬한 뒤 찾는다", en: "It sorts the array first and then searches" },
    ],
    answer: 0,
    explanation: {
      ko: "버린 절반에 답이 있어도 알 길이 없다. 정렬되어 있는지 살피지도 않는다.",
      en: "It has no way of knowing that the answer was in the half it threw away. It does not check the order either.",
    },
  },
  {
    prompt: {
      ko: "값이 차례대로 든 연결 리스트에서는 이진 탐색이 빠르지 않습니다. 까닭은?",
      en: "Binary search is not fast on a linked list, even if its values are in order. Why?",
    },
    choices: [
      { ko: "노드에는 값을 하나만 담을 수 있어서", en: "Because a node can hold only one value" },
      { ko: "연결 리스트는 정렬할 수 없어서", en: "Because a linked list cannot be sorted" },
      { ko: "가운데 노드까지 걸어가야 해서", en: "Because it has to walk to the middle node" },
      { ko: "같은 값이 둘 있을 수 있어서", en: "Because a value may appear twice" },
    ],
    answer: 2,
    explanation: {
      ko: "번호로 자리를 계산할 수 없으니 가운데로 가는 데만 목록의 절반을 걷는다.",
      en: "A place cannot be computed from a number, so just getting to the middle takes a walk through half of the list.",
    },
  },
];
