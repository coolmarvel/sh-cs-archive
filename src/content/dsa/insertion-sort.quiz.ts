// "삽입 정렬: 손에 든 카드처럼 제자리에 끼운다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const INSERTION_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이미 작은 것부터 놓인 1,000장을 삽입 정렬로 정렬합니다. 몇 번 견줄까요?",
      en: "1,000 cards are already in order, smallest first. How many comparisons does insertion sort make?",
    },
    choices: [
      { ko: "0번", en: "0" },
      { ko: "999번", en: "999" },
      { ko: "약 250,000번", en: "About 250,000" },
      { ko: "499,500번", en: "499,500" },
    ],
    answer: 1,
    explanation: {
      ko: "둘째 카드부터 저마다 바로 왼쪽 카드와 한 번씩만 견주고 멈춘다. 정렬되어 있는지 알려면 한 번씩은 견줘야 한다.",
      en: "From the second card on, each one is compared with its left neighbor once and stops. Without that one look, nobody would know the line is sorted.",
    },
  },
  {
    prompt: {
      ko: "삽입 정렬로 정렬된 줄 2 5 7 9 에 6 을 끼웁니다. 오른쪽 끝부터 견주면 몇 번 만에 멈출까요?",
      en: "Insertion sort slots a 6 into the sorted line 2 5 7 9. Starting from the right end, after how many comparisons does it stop?",
    },
    choices: [
      { ko: "한 번", en: "One" },
      { ko: "두 번", en: "Two" },
      { ko: "세 번", en: "Three" },
      { ko: "네 번", en: "Four" },
    ],
    answer: 2,
    explanation: {
      ko: "9 와 7 은 더 크니 한 칸씩 민다. 5 는 더 작으니 여기서 멈춘다. 2 는 보지 않는다.",
      en: "The 9 and the 7 are larger and move over. The 5 is smaller, so it stops there. The 2 is never looked at.",
    },
  },
  {
    prompt: {
      ko: "카드를 한 칸 밀 때마다 꼭 하나씩 줄어드는 것은 무엇일까요?",
      en: "Each time a card moves over by one, what goes down by exactly one?",
    },
    choices: [
      { ko: "뒤집힌 짝의 수", en: "The number of inversions" },
      { ko: "정렬된 줄의 길이", en: "The length of the sorted line" },
      { ko: "아직 끼우지 않은 카드의 수", en: "The number of cards not slotted in yet" },
      { ko: "지금까지 견준 횟수", en: "The number of comparisons so far" },
    ],
    answer: 0,
    explanation: {
      ko: "큰 카드가 든 카드의 뒤로 가면서 그 둘의 차례만 바로잡힌다. 다른 짝의 앞뒤는 그대로다.",
      en: "The larger card gets behind the one in your hand, which puts just those two in the right order. All other pairs stay as they were.",
    },
  },
  {
    prompt: {
      ko: "고르게 섞인 줄을 삽입 정렬합니다. 장수가 열 배로 늘면 견주는 횟수는 어떻게 될까요?",
      en: "Insertion sort gets a shuffled line with ten times as many cards. What happens to the number of comparisons?",
    },
    choices: [
      { ko: "그대로다", en: "It stays the same" },
      { ko: "열 배쯤 된다", en: "It becomes about ten times as large" },
      { ko: "서른 배쯤 된다", en: "It becomes about thirty times as large" },
      { ko: "백 배쯤 된다", en: "It becomes about a hundred times as large" },
    ],
    answer: 3,
    explanation: {
      ko: "짝의 수는 장수의 제곱에 비례하고, 섞인 줄에서는 그 반쯤이 뒤집혀 있다. 천 장이 25만 번이면 만 장은 2천5백만 번쯤이다.",
      en: "The number of pairs grows with the square of the cards, and about half of them are inversions. If a thousand cards take 250,000, ten thousand take about 25 million.",
    },
  },
];
