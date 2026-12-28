// "표를 하나 더 이었더니 합계가 두 배" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-001)
import type { QuizQuestion } from "@/lib/quiz";

export const JOINS_MULTIPLY_ROWS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "어떤 손님에게 주문 3건과 쿠폰 4장이 있습니다. 손님, 주문, 쿠폰을 손님 번호로 조인하면 이 손님의 줄은 몇 줄일까요?",
      en: "A customer has 3 orders and 4 coupons. We join customers, orders and coupons by customer number. How many rows does this customer get?",
    },
    choices: [
      { ko: "3줄", en: "3" },
      { ko: "4줄", en: "4" },
      { ko: "7줄", en: "7" },
      { ko: "12줄", en: "12" },
    ],
    answer: 3,
    explanation: {
      ko: "주문마다 쿠폰 네 장과 짝이 된다. 3 x 4 = 12 이다.",
      en: "Each order pairs up with all four coupons: 3 x 4 = 12.",
    },
  },
  {
    prompt: {
      ko: "어떤 손님에게 값이 10 인 주문 3건과 쿠폰 4장이 있습니다. 손님, 주문, 쿠폰을 이은 결과에서 값을 더하면 얼마일까요?",
      en: "A customer has 3 orders of 10 each and 4 coupons. We join customers, orders and coupons. What do the prices add up to?",
    },
    choices: [
      { ko: "120", en: "120" },
      { ko: "30", en: "30" },
      { ko: "40", en: "40" },
      { ko: "70", en: "70" },
    ],
    answer: 0,
    explanation: {
      ko: "맞는 합계는 30 인데 쿠폰 수만큼 네 번 더해져 120 이 된다.",
      en: "The right total is 30, but it is added once per coupon, four times: 120.",
    },
  },
  {
    prompt: {
      ko: "주문 표에 손님 표를 손님 번호로 JOIN 합니다. 손님 표에는 같은 번호가 둘 없습니다. 결과의 줄 수에 대해 맞는 말은 무엇일까요?",
      en: "We JOIN customers to orders by customer number. No two customers share a number. What is true of the number of rows?",
    },
    choices: [
      {
        ko: "주문보다 많아질 수 있다",
        en: "There can be more rows than orders",
      },
      { ko: "늘 손님의 수와 같다", en: "It always equals the number of customers" },
      { ko: "주문의 수를 넘지 않는다", en: "It is never more than the number of orders" },
      {
        ko: "늘 주문의 수와 손님의 수를 곱한 것이다",
        en: "It is always the number of orders times the number of customers",
      },
    ],
    answer: 2,
    explanation: {
      ko: "주문 한 줄의 짝은 많아야 하나다. 손님 번호가 빈 주문이 있으면 오히려 줄어든다.",
      en: "An order has one partner at most. If some orders have no customer number, there are even fewer rows.",
    },
  },
  {
    prompt: {
      ko: "불어난 합계를 sum(DISTINCT o.price) 로 고쳤습니다. 언제 틀릴까요?",
      en: "Someone fixes the inflated total with sum(DISTINCT o.price). When is it wrong?",
    },
    choices: [
      { ko: "손님에게 쿠폰이 셋 이상일 때", en: "When a customer has three or more coupons" },
      {
        ko: "한 손님에게 값이 같은 주문이 둘 이상일 때",
        en: "When a customer has two or more orders with the same price",
      },
      { ko: "손님에게 주문이 하나뿐일 때", en: "When a customer has only one order" },
      { ko: "주문의 값이 저마다 다를 때", en: "When all the orders have different prices" },
    ],
    answer: 1,
    explanation: {
      ko: "값이 같은 두 주문도 하나로 쳐서 한 번만 더한다. 값이 저마다 다르면 우연히 맞는다.",
      en: "Two orders with the same price count as one, so the price is added once. If all prices differ, it happens to be right.",
    },
  },
];
