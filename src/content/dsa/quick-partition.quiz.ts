// "나누기: 기준 하나로 둘로 가른다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const QUICK_PARTITION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "8 3 6 1 9 4 를 맨 끝의 4 를 기준으로 한 번 갈랐습니다. 4 는 앞에서 몇 번째에 놓일까요?",
      en: "8 3 6 1 9 4 is split once, with the 4 at the end as the pivot. In which place from the front does the 4 end up?",
    },
    choices: [
      { ko: "첫 번째", en: "First" },
      { ko: "두 번째", en: "Second" },
      { ko: "네 번째", en: "Fourth" },
      { ko: "세 번째", en: "Third" },
    ],
    answer: 3,
    explanation: {
      ko: "4 보다 작은 것은 3 과 1 둘이다. 이 둘이 어떤 차례로 놓이든 4 는 그 바로 뒤다.",
      en: "Two cards are smaller than 4: the 3 and the 1. Whatever order they are in, the 4 comes right after them.",
    },
  },
  {
    prompt: {
      ko: "나누기를 한 번 마쳤습니다. 늘 맞는 말은 어느 것일까요?",
      en: "One split is done. Which statement is always true?",
    },
    choices: [
      { ko: "기준은 다시 움직이지 않아도 된다", en: "The pivot does not have to move again" },
      { ko: "작은 무리는 정렬되어 있다", en: "The smaller group is sorted" },
      { ko: "두 무리의 장수가 같다", en: "Both groups have the same number of cards" },
      { ko: "가장 작은 카드가 맨 앞에 있다", en: "The smallest card is at the very front" },
    ],
    answer: 0,
    explanation: {
      ko: "작은 것은 모두 앞에, 나머지는 모두 뒤에 있으니 기준의 자리는 정해졌다. 무리 안의 차례는 아직 모른다.",
      en: "Everything smaller is in front and the rest is behind, so the pivot's place is settled. The order inside the groups is still unknown.",
    },
  },
  {
    prompt: {
      ko: "값이 모두 같은 천 장을, 맨 앞의 카드를 기준으로 양 끝에서 훑으며 가릅니다. 같은 값을 만나도 멈춥니다. 기준은 어디에 놓일까요?",
      en: "A thousand cards all have the same value. They are split from both ends with the front card as the pivot, and we stop at equal values too. Where does the pivot end up?",
    },
    choices: [
      { ko: "맨 앞", en: "At the very front" },
      { ko: "맨 뒤", en: "At the very back" },
      { ko: "한가운데쯤", en: "About in the middle" },
      { ko: "섞인 차례에 따라 다르다", en: "It depends on how they were shuffled" },
    ],
    answer: 2,
    explanation: {
      ko: "양쪽이 한 칸씩 걸을 때마다 멈춰 맞바꾸니 가운데에서 만난다. 그래서 무리가 반씩 갈린다.",
      en: "Both sides stop and swap after every single step, so they meet in the middle. That splits the cards in half.",
    },
  },
  {
    prompt: {
      ko: "섞인 만 장에서 100번째로 작은 값 하나만 필요합니다. 한 번 가르니 기준이 3,000번째 자리에 왔습니다. 다음에는 무엇을 할까요?",
      en: "From ten thousand shuffled cards, you only need the 100th smallest value. After one split, the pivot is in place number 3,000. What comes next?",
    },
    choices: [
      { ko: "양쪽 무리를 모두 가른다", en: "Split both groups" },
      { ko: "앞 무리만 가른다", en: "Split only the front group" },
      { ko: "뒤 무리만 가른다", en: "Split only the back group" },
      { ko: "앞 무리의 100번째 칸을 답한다", en: "Answer with cell 100 of the front group" },
    ],
    answer: 1,
    explanation: {
      ko: "100번째는 3,000번째보다 앞이니 앞 무리에 있다. 뒤 무리는 더 볼 필요가 없다. 앞 무리는 아직 정렬되지 않아 바로 답할 수는 없다.",
      en: "Number 100 comes before number 3,000, so it is in the front group. The back group is no longer needed. The front group is not sorted yet, so we cannot answer right away.",
    },
  },
];
