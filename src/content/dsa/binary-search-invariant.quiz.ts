// "불변식: 있다면 이 안에 있다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-007)
import type { QuizQuestion } from "@/lib/quiz";

export const BINARY_SEARCH_INVARIANT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이진 탐색이 바퀴마다 지키는 약속은?",
      en: "Which promise does binary search keep in every round?",
    },
    choices: [
      { ko: "가운데 칸이 찾는 값이다", en: "The middle cell is the value" },
      { ko: "찾는 값은 반드시 배열에 있다", en: "The value is certain to be in the array" },
      {
        ko: "찾는 값이 있다면 lo 와 hi 사이에 있다",
        en: "If the value exists, it is between lo and hi",
      },
      {
        ko: "lo 와 hi 사이의 칸 수는 언제나 짝수다",
        en: "The number of cells between lo and hi is always even",
      },
    ],
    answer: 2,
    explanation: {
      ko: "'있다면' 이 중요하다. 그래야 구간이 비었을 때 '없다' 고 답할 수 있다.",
      en: "The word 'if' matters. It is what lets us answer 'missing' when the range is empty.",
    },
  },
  {
    prompt: {
      ko: "가운데 칸이 찾는 값보다 작을 때 lo 를 mid + 1 이 아니라 mid 로 옮기면?",
      en: "The middle cell is less than the value, and lo goes to mid instead of mid + 1. What can happen?",
    },
    choices: [
      {
        ko: "두 칸이 남았을 때 구간이 줄지 않아 끝나지 않을 수 있다",
        en: "With two cells left, the range may stop shrinking and it never ends",
      },
      { ko: "찾는 값이 든 칸을 버린다", en: "The cell with the value is thrown away" },
      {
        ko: "답은 언제나 맞고 조금 느릴 뿐이다",
        en: "The answer is always right, only a little slower",
      },
      { ko: "배열 밖의 칸을 읽는다", en: "A cell outside the array is read" },
    ],
    answer: 0,
    explanation: {
      ko: "두 칸의 가운데는 버림 때문에 앞 칸이다. lo 가 그 칸으로 가면 제자리라 다음 바퀴도 똑같다.",
      en: "Rounded down, the middle of two cells is the first one. If lo goes there, it has not moved, and the next round is the same.",
    },
  },
  {
    prompt: {
      ko: "hi 번을 구간에서 빼는 방식으로 짰습니다. 가운데 칸이 찾는 값보다 크면 hi 는?",
      en: "You leave number hi out of the range. The middle cell is greater than the value. Where does hi go?",
    },
    choices: [
      { ko: "mid - 1", en: "mid - 1" },
      { ko: "mid + 1", en: "mid + 1" },
      { ko: "lo", en: "lo" },
      { ko: "mid", en: "mid" },
    ],
    answer: 3,
    explanation: {
      ko: "hi 번은 이미 구간 밖이다. mid - 1 로 옮기면 보지 않은 칸 하나를 함께 버린다.",
      en: "Number hi is outside the range already. With mid - 1, a cell that nobody looked at would go too.",
    },
  },
  {
    prompt: {
      ko: "구간이 비어 반복문이 끝났습니다. 배열을 다 보지 않았는데도 없다고 답해도 되는 까닭은?",
      en: "The loop ended with an empty range. Not every cell was looked at, so why is it safe to answer 'missing'?",
    },
    choices: [
      { ko: "본 칸이 절반을 넘어서", en: "Because more than half of the cells were looked at" },
      {
        ko: "있다면 구간 안에 있어야 하는데 구간이 비어서",
        en: "Because the value would have to be in the range, and the range is empty",
      },
      {
        ko: "마지막에 배열을 한 번 더 훑어서",
        en: "Because the array is gone through once more at the end",
      },
      { ko: "가운데 칸을 두 번씩 보아서", en: "Because every middle cell was looked at twice" },
    ],
    answer: 1,
    explanation: {
      ko: "약속이 끝까지 지켜졌다면 버린 칸에는 그 값이 있을 수 없다. 남은 칸도 없으니 배열에 없다.",
      en: "If the promise held all the way, the value cannot be in a cell that went. No cell is left either, so it is not in the array.",
    },
  },
];
