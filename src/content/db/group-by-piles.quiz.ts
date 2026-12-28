// "GROUP BY" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const GROUP_BY_PILES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 다섯의 손님 번호가 1, 2, 1, NULL, NULL 입니다. GROUP BY customer_id 의 결과는 몇 줄일까요?",
      en: "Five orders have the customer numbers 1, 2, 1, NULL and NULL. How many rows does GROUP BY customer_id give?",
    },
    choices: [
      { ko: "2줄", en: "2" },
      { ko: "3줄", en: "3" },
      { ko: "4줄", en: "4" },
      { ko: "5줄", en: "5" },
    ],
    answer: 1,
    explanation: {
      ko: "1, 2, NULL 세 무리다. 빈칸은 버려지지 않고, 둘이 한 무리로 모인다.",
      en: "There are three groups: 1, 2 and NULL. The blanks are not dropped, and both go into one group.",
    },
  },
  {
    prompt: {
      ko: "서연은 손님 표에 있지만 주문이 없습니다. 주문 표를 손님 번호로 묶어 세면 서연은 어떻게 나올까요?",
      en: "Sue is in the customer table but has no orders. If we group the order table by customer number and count, how does Sue show up?",
    },
    choices: [
      { ko: "0건으로 나온다", en: "With 0 orders" },
      { ko: "1건으로 나온다", en: "With 1 order" },
      { ko: "NULL 로 나온다", en: "As NULL" },
      { ko: "나오지 않는다", en: "Not at all" },
    ],
    answer: 3,
    explanation: {
      ko: "무리는 있는 줄에서 만들어진다. 주문 표에 서연의 줄이 없으니 서연의 무리도 없다.",
      en: "Groups are made from rows that exist. The order table has no row for Sue, so there is no group for Sue.",
    },
  },
  {
    prompt: {
      ko: "NULL = NULL 은 참이 아닌데, GROUP BY 는 왜 NULL 인 줄들을 한 무리로 모을까요?",
      en: "NULL = NULL is not true, so why does GROUP BY put rows with NULL into one group?",
    },
    choices: [
      {
        ko: "묶을 때는 빈칸끼리 같은 것으로 보기로 정해져 있어서",
        en: "Because grouping, by rule, treats blanks as the same",
      },
      { ko: "NULL 을 0 으로 바꿔 묶어서", en: "Because NULL is turned into 0 first" },
      {
        ko: "NULL 인 줄은 모두 같은 손님의 것이라서",
        en: "Because all rows with NULL belong to the same customer",
      },
      {
        ko: "NULL 인 줄 가운데 하나만 남기고 지워서",
        en: "Because all but one of the rows with NULL are deleted",
      },
    ],
    answer: 0,
    explanation: {
      ko: "견주는 규칙과 묶는 규칙이 다르다. 한 무리라고 해서 같은 손님이라는 뜻은 아니다.",
      en: "Comparing and grouping follow different rules. Being in one group does not mean it was the same customer.",
    },
  },
  {
    prompt: {
      ko: "주문 100건을 도시와 달로 함께 묶습니다. 도시는 3곳, 달은 12가지이고 빈칸은 없습니다. 결과는 많아야 몇 줄일까요?",
      en: "We group 100 orders by city and month together. There are 3 cities and 12 months, and neither is ever blank. At most how many rows come out?",
    },
    choices: [
      { ko: "12줄", en: "12" },
      { ko: "15줄", en: "15" },
      { ko: "36줄", en: "36" },
      { ko: "100줄", en: "100" },
    ],
    answer: 2,
    explanation: {
      ko: "두 값의 짝은 많아야 3 x 12 = 36가지다. 주문이 없는 짝은 나오지 않으니 더 적을 수도 있다.",
      en: "There are at most 3 x 12 = 36 pairs of values. Pairs without orders do not appear, so it may be fewer.",
    },
  },
];
