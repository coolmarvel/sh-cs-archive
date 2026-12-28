// "전체 스캔: 두 줄을 찾으려고 표를 다 읽는 까닭" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const PAGES_AND_FULL_SCAN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 표는 40페이지이고 색인이 없습니다. 7번 손님의 주문은 3페이지와 17페이지에 하나씩 있습니다. 이 손님의 주문을 모두 찾으려면 몇 페이지를 읽을까요?",
      en: "An orders table has 40 pages and no index. Customer 7 has one order on page 3 and one on page 17. How many pages are read to find all orders of this customer?",
    },
    choices: [
      {
        ko: "2페이지. 주문이 있는 두 페이지만 읽는다",
        en: "2, only the two pages that hold the orders",
      },
      { ko: "17페이지. 마지막 주문을 찾으면 멈춘다", en: "17, stopping at the last order" },
      {
        ko: "40페이지. 뒤에 더 있을지 모르니 끝까지 읽는다",
        en: "40, reading to the end because there may be more",
      },
      { ko: "20페이지. 평균하면 절반쯤 읽는다", en: "20, about half of them on average" },
    ],
    answer: 2,
    explanation: {
      ko: "어디에 있는지 적어 둔 곳이 없으니 17페이지의 것이 마지막인지 알 수 없다. 모두 찾았다고 말하려면 끝까지 읽어야 한다.",
      en: "Nothing says where the orders are, so there is no way to know that the one on page 17 is the last. Only reading to the end can tell that all of them were found.",
    },
  },
  {
    prompt: {
      ko: "한 페이지에 80줄이 담긴 표가 디스크에 있습니다. 메모리에는 아직 아무것도 없습니다. 자리를 아는 줄 하나가 필요할 때 디스크에서 무엇을 읽을까요?",
      en: "A table on disk has 80 rows on each page, and nothing is in memory yet. One row is needed, and its place is known. What is read from the disk?",
    },
    choices: [
      { ko: "그 줄이 든 페이지 전체", en: "The whole page that holds the row" },
      { ko: "그 줄 하나", en: "Just that row" },
      { ko: "표 전체", en: "The whole table" },
      { ko: "그 줄부터 페이지 끝까지", en: "From that row to the end of its page" },
    ],
    answer: 0,
    explanation: {
      ko: "읽고 쓰는 단위가 페이지다. 그래서 같은 페이지의 다른 79줄은 덤으로 메모리에 올라오고, 다음에 그 가운데 하나가 필요하면 디스크에 가지 않는다.",
      en: "A page is the unit of reading and writing. The other 79 rows on it come into memory as well, and if one of them is needed next, there is no trip to the disk.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 표에서 10만 줄 가운데 9만 줄을 골고루 지우고 VACUUM 을 돌렸습니다. 전체 스캔이 읽는 페이지는 어떻게 될까요?",
      en: "In a PostgreSQL table of 100,000 rows, 90,000 are deleted, evenly, and VACUUM is run. What happens to the number of pages a full scan reads?",
    },
    choices: [
      {
        ko: "열에 하나로 준다. 줄이 열에 하나만 남았다",
        en: "It drops to a tenth, because a tenth of the rows are left",
      },
      {
        ko: "0 이 된다. 지운 표는 비어 있다",
        en: "It drops to 0, because the table has been emptied",
      },
      {
        ko: "늘어난다. 지운 표시를 적을 페이지가 더 생긴다",
        en: "It grows, because pages are added for marking the deleted rows",
      },
      {
        ko: "그대로다. 페이지마다 빈자리가 생길 뿐이다",
        en: "It stays the same. The pages only have more free spots",
      },
    ],
    answer: 3,
    explanation: {
      ko: "페이지마다 몇 줄씩 남아 있어 버릴 페이지가 없다. 빈자리는 새 줄이 쓴다. 페이지를 줄이려면 VACUUM FULL 처럼 표를 새로 써야 한다.",
      en: "Every page still has a few rows, so none can be dropped. New rows will use the free spots. To get fewer pages, the table has to be rewritten, for example with VACUUM FULL.",
    },
  },
  {
    prompt: {
      ko: "색인이 없는 표에 조건 하나와 LIMIT 1 만 붙여 물었습니다. 그런데도 모든 페이지를 읽고, 줄은 하나도 나오지 않았습니다. 까닭은 무엇일까요?",
      en: "A query on a table without an index has one condition and LIMIT 1, nothing else. It still read every page and returned no row. Why?",
    },
    choices: [
      {
        ko: "LIMIT 1 은 모두 찾은 다음 하나만 남기는 말이기 때문이다",
        en: "LIMIT 1 finds all matches first and then keeps one",
      },
      {
        ko: "맞는 줄이 없었고, 없다는 것은 끝까지 읽어야 알기 때문이다",
        en: "No row matched, and knowing that there is none takes reading to the end",
      },
      {
        ko: "표가 메모리에 없어서 다 가져와야 했기 때문이다",
        en: "The table was not in memory, so all of it had to be fetched",
      },
      {
        ko: "LIMIT 1 은 색인이 있을 때만 쓸 수 있기 때문이다",
        en: "LIMIT 1 only works when there is an index",
      },
    ],
    answer: 1,
    explanation: {
      ko: "LIMIT 1 은 한 줄을 찾는 순간 멈추게 한다. 찾은 것이 없으면 멈출 때가 오지 않아 끝까지 간다.",
      en: "LIMIT 1 stops as soon as one row is found. If nothing is found, that moment never comes, and the reading goes on to the end.",
    },
  },
];
