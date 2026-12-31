// "최선, 최악, 평균: 같은 방법, 다른 입력" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BEST_WORST_AVERAGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서로 다른 카드 100장을 앞에서부터 보며 찾는다. 모든 카드를 똑같이 자주 찾는다면 평균 몇 장을 보나?",
      en: "You search 100 different cards from the front. If every card is wanted equally often, how many cards do you look at on average?",
    },
    choices: [
      { ko: "1장", en: "1" },
      { ko: "100장", en: "100" },
      { ko: "50.5장", en: "50.5" },
      { ko: "7장쯤", en: "About 7" },
    ],
    answer: 2,
    explanation: {
      ko: "1 부터 100 까지 더한 5,050 을 100 으로 나눕니다. (100 + 1) ÷ 2 와 같습니다. 7장쯤으로 끝나는 것은 정렬된 줄의 이진 탐색입니다.",
      en: "The numbers from 1 to 100 add up to 5,050, divided by 100. That is the same as (100 + 1) ÷ 2. About 7 looks are enough only for binary search in a sorted row.",
    },
  },
  {
    prompt: {
      ko: "자동차의 브레이크를 움직이는 프로그램이 제때 답하는지 따진다. 무엇을 봐야 하나?",
      en: "You check whether the program that works the brakes of a car always answers in time. What should you look at?",
    },
    choices: [
      { ko: "최악의 시간", en: "The time in the worst case" },
      { ko: "평균 시간", en: "The average time" },
      { ko: "최선의 시간", en: "The time in the best case" },
      { ko: "가장 자주 나온 시간", en: "The time that came up most often" },
    ],
    answer: 0,
    explanation: {
      ko: "평균이 아무리 좋아도 한 번 늦으면 사고가 납니다. 어떤 입력이 와도 이보다 늦지 않다는 보장이 필요합니다.",
      en: "However good the average is, being late once means an accident. What is needed is a guarantee that no input ever takes longer than this.",
    },
  },
  {
    prompt: {
      ko: "카드 10장을 앞에서부터 찾는다. 찾는 일의 90% 는 맨 앞의 카드, 10% 는 맨 뒤의 카드다. 평균 몇 장을 보나?",
      en: "You search 10 cards from the front. 90% of the searches are for the first card and 10% are for the last one. How many cards do you look at on average?",
    },
    choices: [
      { ko: "5.5장", en: "5.5" },
      { ko: "1장", en: "1" },
      { ko: "10장", en: "10" },
      { ko: "1.9장", en: "1.9" },
    ],
    answer: 3,
    explanation: {
      ko: "열 번이면 아홉 번은 한 장, 한 번은 열 장이라 모두 19장입니다. 10 으로 나누면 1.9 입니다. 5.5 는 모든 카드를 고르게 찾을 때입니다.",
      en: "Out of ten searches, nine take one card and one takes ten, 19 in all. Divided by 10 that is 1.9. It would be 5.5 if every card were wanted equally often.",
    },
  },
  {
    prompt: {
      ko: "어떤 일의 걸음이 '평균 O(1)' 이라고 한다. 옳은 것은?",
      en: "The steps of some piece of work are said to be 'O(1) on average'. Which statement is right?",
    },
    choices: [
      { ko: "한 번 한 번이 모두 O(1) 이다", en: "Every single time takes O(1)" },
      { ko: "어떤 한 번은 오래 걸릴 수도 있다", en: "A single time may still take long" },
      { ko: "최악도 O(1) 이다", en: "The worst case is O(1) as well" },
      { ko: "n 이 작을 때만 맞는 말이다", en: "It is only true while n is small" },
    ],
    answer: 1,
    explanation: {
      ko: "평균은 여러 번을 고르게 편 값입니다. 해시 테이블도 평균은 한두 번이지만, 키가 한 칸에 몰리면 하나씩 모두 견줘야 합니다.",
      en: "An average spreads many times out evenly. A hash table takes one or two comparisons on average too, but when the keys crowd into one slot it has to compare them one by one.",
    },
  },
];
