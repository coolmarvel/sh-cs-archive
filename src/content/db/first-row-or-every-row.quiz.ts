// "첫 줄까지, 마지막 줄까지" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const FIRST_ROW_OR_EVERY_ROW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "계획 A 는 `cost=0.40..5000.00`, 계획 B 는 `cost=2000.00..2100.00` 이다. 둘 다 같은 10만 줄을 내보내고, 그 줄이 모두 필요하다. 어느 쪽을 고르나?",
      en: "Plan A says `cost=0.40..5000.00` and plan B says `cost=2000.00..2100.00`. Both return the same 100,000 rows, and we need all of them. Which one is picked?",
    },
    choices: [
      { ko: "첫 줄이 싼 A", en: "A, whose first row is cheap" },
      {
        ko: "앞뒤 두 수의 차이가 작은 쪽이 아니라 큰 A",
        en: "A, because the gap between its numbers is larger",
      },
      { ko: "둘을 번갈아 쓴다", en: "The two take turns" },
      { ko: "마지막 줄까지가 싼 B", en: "B, which is cheaper up to the last row" },
    ],
    answer: 3,
    explanation: {
      ko: "모든 줄이 필요하면 뒤 수로 견줍니다. 2,100 이 5,000 보다 작으니 B 입니다.",
      en: "When every row is needed, the second numbers are compared. 2,100 is less than 5,000, so it is B.",
    },
  },
  {
    prompt: {
      ko: "같은 두 계획에서 이번에는 `LIMIT 100` 으로 10만 줄 가운데 100줄만 달라고 한다. A 의 비용은 얼마쯤으로 셈하나?",
      en: "Take the same two plans, but now ask for only 100 of the 100,000 rows with `LIMIT 100`. About what cost is counted for A?",
    },
    choices: [
      { ko: "5.4", en: "5.4" },
      { ko: "0.4", en: "0.4" },
      { ko: "500", en: "500" },
      { ko: "5,000", en: "5,000" },
    ],
    answer: 0,
    explanation: {
      ko: "앞 수 0.4 에 나머지의 1,000분의 1을 더합니다. (5,000 - 0.4) / 1,000 은 5쯤이니 5.4 입니다. B 는 아무리 적게 달라고 해도 2,000 을 먼저 치러야 해서, 이번에는 A 를 고릅니다.",
      en: "Take the first number, 0.4, and add a thousandth of the rest. (5,000 - 0.4) / 1,000 is about 5, so it is 5.4. B has to pay 2,000 first however few rows are wanted, so this time A is picked.",
    },
  },
  {
    prompt: {
      ko: "`WHERE shop = 9 ORDER BY id LIMIT 1` 이 느리다. 번호의 차례로 읽는 계획이고, 어림한 비용은 아주 작다. 9번 가게의 주문은 만 건이 넘는데 모두 이번 주에 들어왔다. 왜 느린가?",
      en: "`WHERE shop = 9 ORDER BY id LIMIT 1` is slow. The plan reads in number order, and its guessed cost is tiny. Shop 9 has over 10,000 orders, but all of them came in this week. Why is it slow?",
    },
    choices: [
      { ko: "만 건을 모두 정렬하느라 오래 걸린다", en: "Sorting all 10,000 orders takes long" },
      {
        ko: "9번 가게가 나올 때까지 앞의 주문을 모두 읽고 버린다",
        en: "It reads and drops every earlier order until shop 9 turns up",
      },
      { ko: "`LIMIT 1` 이면 색인을 쓸 수 없다", en: "With `LIMIT 1` no index can be used" },
      {
        ko: "만 건을 모두 읽은 뒤에야 하나를 고른다",
        en: "It picks one only after reading all 10,000 orders",
      },
    ],
    answer: 1,
    explanation: {
      ko: "고루 퍼져 있다고 보고 금방 만날 것으로 어림했지만, 이번 주의 주문은 번호의 맨 뒤에 있습니다. 앞의 줄을 거의 다 읽고 버려야 첫 줄을 만납니다.",
      en: "The guess assumed an even spread, so it expected to meet one soon. But this week's orders are at the very end of the numbers. It has to read and drop nearly everything before the first match.",
    },
  },
  {
    prompt: {
      ko: "앞 문제의 질의가 9번 가게의 첫 주문으로 곧장 가게 하려면 어떤 색인이 알맞나?",
      en: "Which index lets the query in the previous question go straight to the first order of shop 9?",
    },
    choices: [
      { ko: "`(id)`", en: "`(id)`" },
      { ko: "`(shop)`", en: "`(shop)`" },
      { ko: "`(shop, id)`", en: "`(shop, id)`" },
      { ko: "`(id, shop)`", en: "`(id, shop)`" },
    ],
    answer: 2,
    explanation: {
      ko: "`(shop, id)` 에는 9번 가게의 항목이 번호의 차례로 모여 있어 첫 항목으로 곧장 갑니다. `(id, shop)` 은 번호가 앞이라 9번 가게가 나올 때까지 훑어야 합니다.",
      en: "In `(shop, id)`, the entries for shop 9 sit together in number order, so it goes straight to the first one. `(id, shop)` starts with the number, so it has to be scanned until shop 9 turns up.",
    },
  },
];
