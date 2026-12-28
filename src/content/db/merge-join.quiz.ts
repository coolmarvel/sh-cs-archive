// "병합 조인" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-010)
import type { QuizQuestion } from "@/lib/quiz";

export const MERGE_JOIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "두 표가 손님 번호 차례로 놓여 있습니다. 지금 견주는 주문은 7번, 손님은 4번입니다. 다음에 할 일은 무엇일까요?",
      en: "Both tables are in order of customer number. The order in front has 7, the customer in front 4. What comes next?",
    },
    choices: [
      { ko: "주문 쪽을 한 칸 옮긴다", en: "Move the order side one step" },
      { ko: "두 쪽을 함께 한 칸씩 옮긴다", en: "Move both sides one step" },
      { ko: "손님 표의 처음으로 돌아간다", en: "Go back to the start of the customers" },
      { ko: "손님 쪽을 한 칸 옮긴다", en: "Move the customer side one step" },
    ],
    answer: 3,
    explanation: {
      ko: "남은 주문은 모두 7 이상이라 4번 손님과 맞을 수 없다. 작은 쪽을 옮긴다.",
      en: "All the orders left have 7 or more, so none can match customer 4. The smaller side moves.",
    },
  },
  {
    prompt: {
      ko: "주문에 5번 손님이 3줄, 쿠폰에 5번 손님이 4줄 있습니다. 손님 번호로 병합 조인하면 5번의 결과는 몇 줄일까요?",
      en: "Customer 5 has 3 rows in the orders and 4 rows in the coupons. After a merge join by customer number, how many rows does customer 5 have?",
    },
    choices: [
      { ko: "3줄", en: "3" },
      { ko: "12줄", en: "12" },
      { ko: "4줄", en: "4" },
      { ko: "7줄", en: "7" },
    ],
    answer: 1,
    explanation: {
      ko: "3 x 4 = 12짝이다. 나란히 훑어도 결과는 다른 방법과 같아야 하니, 주문이 바뀔 때마다 쿠폰의 5번이 시작된 자리로 돌아간다.",
      en: "3 x 4 = 12 pairs. The result has to be the same as with any other method, so for each new order we go back to where the 5s began among the coupons.",
    },
  },
  {
    prompt: {
      ko: "손님 표에서는 번호가 겹치지 않습니다. 주문과 손님을 병합 조인할 때 손님 쪽을 되돌릴 일은 언제 생길까요?",
      en: "Numbers never repeat among the customers. When orders and customers are merge-joined, when does the customer side have to go back?",
    },
    choices: [
      { ko: "생기지 않는다", en: "Never" },
      { ko: "한 손님의 주문이 여럿일 때마다", en: "Whenever a customer has several orders" },
      { ko: "주문이 없는 손님을 만날 때마다", en: "Whenever a customer has no orders" },
      { ko: "주문의 손님 번호가 비어 있을 때", en: "When an order has no customer number" },
    ],
    answer: 0,
    explanation: {
      ko: "주문이 여럿이어도 맞는 손님은 한 줄이라 그 자리에 서서 주문만 옮기면 된다. 양쪽 모두 겹칠 때만 되돌아간다.",
      en: "Even with several orders, there is a single customer row to match, so we stay on it and move the orders. Going back is only needed when both sides repeat.",
    },
  },
  {
    prompt: {
      ko: "병합 조인이 가장 유리해 보이는 경우는 어느 것일까요?",
      en: "In which case does a merge join look best?",
    },
    choices: [
      {
        ko: "주문 세 건에 손님 이름을 붙일 때. 손님 번호에 색인이 있다",
        en: "Putting names on three orders, with an index on the customer number",
      },
      {
        ko: "뒤섞여 있고 색인도 없는 큰 표 둘을 이을 때",
        en: "Joining two large tables that are in mixed order and have no index",
      },
      {
        ko: "두 큰 표가 모두 주문 번호 차례로 읽히고, 결과도 그 차례로 달라고 할 때",
        en: "Two large tables can both be read by order number, and the result is wanted in that order",
      },
      {
        ko: "'값이 기준 이상' 이라는 조건 하나로 이을 때",
        en: "Joining on a single condition such as 'at least the minimum'",
      },
    ],
    answer: 2,
    explanation: {
      ko: "정렬하는 값을 앞에서도 뒤에서도 치르지 않는다. 몇 건이면 중첩 루프, 뒤섞인 큰 표면 해시 조인이 흔히 낫다.",
      en: "Nothing has to be sorted, neither before nor after. For a few rows a nested loop is usually better, and for large mixed tables a hash join.",
    },
  },
];
