// "공간을 더 써서 시간을 줄이기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SPACE_FOR_TIME_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "같은 숫자가 있는지 찾으려고 카드 n장의 모든 짝을 견준다. 가장 나쁠 때의 걸음과 더 쓰는 자리를 바짝 적으면?",
      en: "To see whether a number is there twice, you compare every pair of n cards. How many steps and how much extra room is that in the worst case, written as tightly as possible?",
    },
    choices: [
      { ko: "O(n) 걸음, O(n) 자리", en: "O(n) steps, O(n) room" },
      { ko: "O(n²) 걸음, O(1) 자리", en: "O(n²) steps, O(1) room" },
      { ko: "O(n²) 걸음, O(n²) 자리", en: "O(n²) steps, O(n²) room" },
      { ko: "O(1) 걸음, O(n) 자리", en: "O(1) steps, O(n) room" },
    ],
    answer: 1,
    explanation: {
      ko: "짝은 n(n - 1) ÷ 2 개라 걸음이 n² 모양입니다. 짝을 어디에 적어 두지 않고 그때그때 견주기만 하니 자리는 변수 몇 개면 됩니다.",
      en: "There are n(n - 1) ÷ 2 pairs, so the steps grow like n². The pairs are never written down, only compared on the spot, so a few variables are enough.",
    },
  },
  {
    prompt: {
      ko: "본 수를 모두 해시 테이블에 적어 두며 같은 수를 찾는다. 모두 다른 수가 두 배로 많아지면?",
      en: "You look for repeated numbers and write every number you see into a hash table. What happens when there are twice as many numbers, all different?",
    },
    choices: [
      { ko: "걸음은 네 배, 자리는 그대로다", en: "Four times the steps, the same room" },
      { ko: "걸음은 그대로, 자리는 두 배다", en: "The same steps, twice the room" },
      { ko: "걸음은 두 배쯤, 자리는 그대로다", en: "About twice the steps, the same room" },
      { ko: "걸음도 자리도 두 배쯤이 된다", en: "About twice the steps and twice the room" },
    ],
    answer: 3,
    explanation: {
      ko: "수마다 평균 한두 번만 견주니 걸음은 O(n) 이고, 본 수를 모두 적어 두니 자리도 O(n) 입니다.",
      en: "Each number takes one or two comparisons on average, so the steps are O(n). Every number seen is written down, so the room is O(n) too.",
    },
  },
  {
    prompt: {
      ko: "000000 부터 999999 까지의 번호가 적힌 표 100장이 있다. 번호마다 칸을 하나씩 두고 표시한다면 칸은 몇 개 필요한가?",
      en: "There are 100 tickets with numbers from 000000 to 999999. If you mark them in one cell per possible number, how many cells do you need?",
    },
    choices: [
      { ko: "1,000,000개", en: "1,000,000" },
      { ko: "100개", en: "100" },
      { ko: "10개", en: "10" },
      { ko: "4,950개", en: "4,950" },
    ],
    answer: 0,
    explanation: {
      ko: "어느 번호가 올지 모르니 나올 수 있는 번호마다 칸이 있어야 합니다. 표는 100장뿐이니 이럴 때는 본 번호만 적는 해시 테이블이 어울립니다.",
      en: "Any number may come up, so every possible number needs a cell. With only 100 tickets, a hash table that holds just the numbers seen is a better fit.",
    },
  },
  {
    prompt: {
      ko: "같은 숫자를 찾아야 하는데 카드가 아주 많고 남은 메모리가 거의 없다. 카드의 처음 차례는 잊어도 된다. 어느 방법이 어울리나?",
      en: "You need to find repeated numbers among a great many cards, with hardly any memory left. The original order of the cards does not matter. Which method fits?",
    },
    choices: [
      {
        ko: "본 숫자를 모두 해시 테이블에 적어 둔다",
        en: "Write every number seen into a hash table",
      },
      { ko: "모든 짝을 견준다", en: "Compare every pair" },
      {
        ko: "제자리에서 정렬한 다음 이웃끼리 견준다",
        en: "Sort in place, then compare neighbors",
      },
      { ko: "카드를 한 벌 더 베껴 놓고 견준다", en: "Make a second copy of the cards and compare" },
    ],
    answer: 2,
    explanation: {
      ko: "제자리 정렬은 자리를 거의 더 쓰지 않으면서 O(n log n) 걸음에 끝낼 수 있습니다. 모든 짝도 자리는 쓰지 않지만 카드가 많으면 너무 오래 걸립니다.",
      en: "Sorting in place uses hardly any extra room and can be done in O(n log n) steps. Comparing every pair uses no room either, but with many cards it takes far too long.",
    },
  },
];
