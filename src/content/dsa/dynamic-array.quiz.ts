// "늘어나는 배열" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const DYNAMIC_ARRAY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "용량이 8 이고 값이 8개 든 동적 배열에 하나를 더 넣습니다. 두 배씩 늘린다면 몇 개를 옮기고, 용량은 얼마가 될까요?",
      en: "A dynamic array of capacity 8 holds 8 values, and one more goes in. If it doubles, how many values are copied, and what is the new capacity?",
    },
    choices: [
      { ko: "8개를 옮기고 용량은 16", en: "8 copied, capacity 16" },
      { ko: "1개를 옮기고 용량은 9", en: "1 copied, capacity 9" },
      { ko: "0개를 옮기고 용량은 16", en: "0 copied, capacity 16" },
      { ko: "16개를 옮기고 용량은 16", en: "16 copied, capacity 16" },
    ],
    answer: 0,
    explanation: {
      ko: "16칸을 새로 얻어 든 것 8개를 모두 옮긴 다음 새 값을 적는다. 그다음 일곱 번은 옮기지 않는다.",
      en: "It takes 16 new cells, copies the 8 values it holds and then writes the new one. The next seven insertions copy nothing.",
    },
  },
  {
    prompt: {
      ko: "'맨 뒤에 넣기는 평균 O(1)' 이라는 말의 뜻은?",
      en: "What does it mean that inserting at the back is O(1) on average?",
    },
    choices: [
      { ko: "모든 넣기가 같은 시간에 끝난다", en: "Every insertion takes the same time" },
      { ko: "용량이 넉넉할 때만 빠르다", en: "It is fast only with plenty of capacity" },
      {
        ko: "여러 번의 비용을 모두 더해 나누면 개수와 상관없는 작은 수다",
        en: "The total cost divided by the insertions is a small number, however many there are",
      },
      { ko: "운이 좋으면 빠르고 나쁘면 느리다", en: "It is fast with luck and slow without" },
    ],
    answer: 2,
    explanation: {
      ko: "가끔 전부를 옮기지만 그 덕에 한동안은 옮기지 않는다. 운이 아니라 차례대로 세어서 나오는 평균이다.",
      en: "Now and then everything is copied, and after that nothing has to be copied for a while. It is a count, not a matter of luck.",
    },
  },
  {
    prompt: {
      ko: "가득 찰 때마다 1,000칸씩 더하는 배열이 있습니다. 넣는 수가 열 배로 늘면 한 번 넣을 때 옮기는 평균은?",
      en: "An array adds 1,000 cells whenever it is full. If ten times as many values go in, what happens to the average number of copies per insertion?",
    },
    choices: [
      { ko: "그대로다", en: "It stays the same" },
      { ko: "조금 줄어든다", en: "It drops a little" },
      { ko: "두 배가 된다", en: "It doubles" },
      { ko: "약 열 배가 된다", en: "It becomes about ten times as large" },
    ],
    answer: 3,
    explanation: {
      ko: "옮기는 간격은 늘 1,000번인데 한 번에 옮기는 양은 든 개수만큼 커진다. 곱하기로 늘려야 간격도 함께 벌어진다.",
      en: "It moves every 1,000 insertions, but each move copies as many values as it holds. Only multiplying makes the moves rarer too.",
    },
  },
  {
    prompt: {
      ko: "절반이 비자마자 용량을 반으로 줄이면 무엇이 문제일까요?",
      en: "What is wrong with halving the capacity as soon as half of it is free?",
    },
    choices: [
      { ko: "줄인 배열은 번호로 읽을 수 없다", en: "A smaller array cannot be read by number" },
      {
        ko: "그 언저리에서 넣고 빼면 그때마다 전부 옮긴다",
        en: "Inserting and deleting around that point copies everything each time",
      },
      { ko: "빈 칸이 오히려 늘어난다", en: "The number of free cells goes up" },
      { ko: "값의 차례가 뒤바뀐다", en: "The values end up in another order" },
    ],
    answer: 1,
    explanation: {
      ko: "줄이면 꼭 맞게 차서, 하나만 넣어도 다시 늘려야 한다. 4분의 1 만 찼을 때 줄이면 다음에 늘리거나 줄일 때까지 여유가 생긴다.",
      en: "After halving it is exactly full, and one insertion makes it grow again. Halving at a quarter leaves room before the next move either way.",
    },
  },
];
