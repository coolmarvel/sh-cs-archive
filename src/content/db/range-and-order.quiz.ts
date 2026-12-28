// "범위와 정렬: 잎을 따라 옆으로 읽기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const RANGE_AND_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "손님 번호의 색인으로 100번부터 199번까지를 찾습니다. 데이터베이스는 색인을 어떻게 읽을까요?",
      en: "Customers 100 to 199 are looked up with an index on customer numbers. How does the database read the index?",
    },
    choices: [
      {
        ko: "번호마다 맨 위부터 다시 내려간다. 모두 백 번이다",
        en: "It goes down from the top for every number, a hundred times in all",
      },
      {
        ko: "100번을 찾아 한 번 내려간 다음, 199번을 지날 때까지 옆 잎으로 읽어 간다",
        en: "It goes down once to find 100, then reads leaf by leaf until it is past 199",
      },
      {
        ko: "맨 왼쪽 잎부터 199번이 나올 때까지 모두 읽는다",
        en: "It reads all the leaves from the leftmost one until it meets 199",
      },
      {
        ko: "모든 잎을 읽고 범위에 드는 것만 남긴다",
        en: "It reads every leaf and keeps what is in the range",
      },
    ],
    answer: 1,
    explanation: {
      ko: "잎끼리 차례대로 이어져 있으니 시작하는 자리만 찾으면 된다. 200번 이상이 보이면 그 뒤에는 답이 없으므로 멈춘다.",
      en: "The leaves are linked in order, so only the starting point has to be found. Once a number of 200 or more shows up, there are no more answers, and the reading stops.",
    },
  },
  {
    prompt: {
      ko: "주문 날짜(ordered_on)에 색인이 있습니다. ORDER BY ordered_on DESC LIMIT 10 으로 가장 최근 주문 열 건을 물으면, 색인을 어떻게 쓸 수 있을까요?",
      en: "There is an index on the order date (ordered_on). A query asks for the ten latest orders with ORDER BY ordered_on DESC LIMIT 10. How can the index be used?",
    },
    choices: [
      {
        ko: "쓸 수 없다. 색인은 작은 것부터 놓여 있다",
        en: "It cannot, because the index starts with the smallest",
      },
      {
        ko: "모든 잎을 읽어 거꾸로 정렬한 다음 열 건을 고른다",
        en: "All the leaves are read and sorted in reverse, and then ten are picked",
      },
      {
        ko: "맨 오른쪽 잎에서 거꾸로 열 건을 읽고 멈춘다",
        en: "Ten entries are read backward from the rightmost leaf, and that is all",
      },
      {
        ko: "맨 왼쪽 잎에서 열 건을 읽고 멈춘다",
        en: "Ten entries are read from the leftmost leaf, and that is all",
      },
    ],
    answer: 2,
    explanation: {
      ko: "잎은 양쪽으로 이어져 있어 거꾸로도 읽을 수 있다. 읽는 차례가 곧 답의 차례이니 정렬할 것도 없다.",
      en: "The leaves are linked in both directions, so they can be read backward as well. They come out in the order of the answer, so nothing has to be sorted.",
    },
  },
  {
    prompt: {
      ko: "목록을 열 줄씩 ORDER BY id LIMIT 10 OFFSET n 으로 보여 줍니다. id 에 색인이 있는데도 뒤쪽으로 갈수록 느려집니다. 까닭은 무엇일까요?",
      en: "A list shows ten rows at a time with ORDER BY id LIMIT 10 OFFSET n. There is an index on id, and yet it gets slower the further you go. Why?",
    },
    choices: [
      {
        ko: "앞의 n 줄도 차례대로 읽고 버리기 때문이다",
        en: "The first n rows are read in order as well and thrown away",
      },
      {
        ko: "뒤쪽 번호는 나무의 더 깊은 층에 있기 때문이다",
        en: "Later numbers are on deeper levels of the tree",
      },
      {
        ko: "OFFSET 을 쓰면 색인을 쓰지 못하기 때문이다",
        en: "With OFFSET, an index cannot be used",
      },
      {
        ko: "뒤쪽 페이지일수록 줄이 더 많이 들어 있기 때문이다",
        en: "Later pages have more rows on them",
      },
    ],
    answer: 0,
    explanation: {
      ko: "색인은 번호로 찾아가는 길이지 몇 번째 줄인지는 모른다. 앞 쪽의 마지막 번호를 기억해 WHERE id > 그 번호 로 물으면 그 자리로 바로 내려간다.",
      en: "An index leads to a number. It does not know which row is the n-th. If you remember the last number shown and ask with WHERE id > that number, it leads straight there.",
    },
  },
  {
    prompt: {
      ko: "주문 번호와 손님 번호에 색인이 하나씩 있습니다. 이어진 주문 번호 1,000개의 줄은 18페이지로 얻었는데, 손님 100명의 주문 1,012줄은 965페이지가 들었습니다. 까닭은 무엇일까요?",
      en: "Order numbers and customer numbers each have an index. The rows of 1,000 consecutive order numbers took 18 pages, while the 1,012 orders of 100 customers took 965. Why?",
    },
    choices: [
      {
        ko: "손님 번호의 색인은 차례대로 놓여 있지 않기 때문이다",
        en: "The index on customer numbers is not in order",
      },
      { ko: "열두 줄이 더 많기 때문이다", en: "There are twelve more rows" },
      {
        ko: "손님 번호의 색인은 층이 수백 개이기 때문이다",
        en: "The index on customer numbers has hundreds of levels",
      },
      {
        ko: "그 손님들의 주문이 표의 여러 페이지에 흩어져 있기 때문이다",
        en: "The orders of those customers are scattered over many pages of the table",
      },
    ],
    answer: 3,
    explanation: {
      ko: "색인에서 읽는 양은 둘 다 몇 페이지뿐이다. 차이는 표에서 난다. 표는 들어온 차례라, 이어진 주문 번호는 이웃해 있고 한 손님의 주문은 흩어져 있다.",
      en: "Both read only a few pages of the index. The difference is in the table, which is in the order of arrival. Consecutive order numbers are neighbors there, while the orders of a customer are scattered.",
    },
  },
];
