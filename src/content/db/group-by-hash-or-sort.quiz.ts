// "해시와 정렬로 묶기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const GROUP_BY_HASH_OR_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 100만 건을 도시로 묶습니다. 도시는 20곳이고 빈칸은 없습니다. 해시로 묶으면 메모리의 표에는 많아야 몇 줄이 있을까요?",
      en: "We group a million orders by city. There are 20 cities, and the city is never blank. With hashing, at most how many rows does the table in memory have?",
    },
    choices: [
      { ko: "1줄", en: "1" },
      { ko: "20줄", en: "20" },
      { ko: "5만 줄", en: "50,000" },
      { ko: "100만 줄", en: "1,000,000" },
    ],
    answer: 1,
    explanation: {
      ko: "표에는 무리마다 한 줄만 둔다. 같은 도시의 주문이 또 오면 있던 줄을 고친다.",
      en: "The table has one row per group. Another order from the same city updates the row that is already there.",
    },
  },
  {
    prompt: {
      ko: "정렬해서 묶을 때는 합계를 한 번에 하나만 들고 있으면 됩니다. 왜 그럴까요?",
      en: "When grouping by sorting, holding one sum at a time is enough. Why?",
    },
    choices: [
      {
        ko: "무리가 늘 적을 때만 정렬해서 묶으므로",
        en: "Sorting is only used when there are few groups",
      },
      {
        ko: "줄을 세우면서 합계도 미리 내 두므로",
        en: "The sums were already worked out while sorting",
      },
      { ko: "나머지 합계는 디스크에 적어 두므로", en: "The other sums are kept on disk" },
      {
        ko: "값이 바뀌면 앞의 무리에 들어갈 줄이 더 없으므로",
        en: "Once the value changes, no more rows can belong to the group before",
      },
    ],
    answer: 3,
    explanation: {
      ko: "같은 값이 모두 붙어 있다. 다른 값이 나오면 앞의 무리는 끝난 것이라 바로 내보낸다.",
      en: "Equal values all sit together. When a different value appears, the group before it is finished and can go out.",
    },
  },
  {
    prompt: {
      ko: "해시로 묶기가 정렬해서 묶기보다 느려지기 쉬운 것은 언제일까요?",
      en: "When is hashing likely to become slower than sorting?",
    },
    choices: [
      {
        ko: "무리가 아주 많아 표가 메모리를 넘칠 때",
        en: "When there are so many groups that the table outgrows memory",
      },
      { ko: "무리가 열 개뿐일 때", en: "When there are only ten groups" },
      { ko: "묶는 열에 빈칸이 있을 때", en: "When the grouped column has blanks" },
      { ko: "WHERE 로 거르지 않았을 때", en: "When nothing was filtered with WHERE" },
    ],
    answer: 0,
    explanation: {
      ko: "표는 무리의 수만큼 커진다. 메모리를 넘치면 새 무리의 줄을 디스크에 적었다가 다시 읽어 묶는다.",
      en: "The table grows with the number of groups. Beyond memory, rows of new groups are written to disk and read again later.",
    },
  },
  {
    prompt: {
      ko: "ORDER BY 없이 손님 번호로 묶은 결과가 어제까지 번호 차례로 나왔습니다. 오늘도 꼭 그럴까요?",
      en: "A query groups by customer number without ORDER BY. Until yesterday, the result came out in order of number. Will it today, for certain?",
    },
    choices: [
      {
        ko: "그렇다. GROUP BY 는 늘 묶은 열의 차례로 낸다",
        en: "Yes. GROUP BY always gives rows in order of the grouped column",
      },
      {
        ko: "그렇다. 한 번 고른 방법은 바뀌지 않는다",
        en: "Yes. Once chosen, the way does not change",
      },
      {
        ko: "아니다. 다른 방법으로 묶으면 차례도 달라질 수 있다",
        en: "No. Grouped in a different way, the rows may come in a different order",
      },
      {
        ko: "아니다. 결과는 낼 때마다 일부러 뒤섞는다",
        en: "No. The rows are shuffled on purpose every time",
      },
    ],
    answer: 2,
    explanation: {
      ko: "자료나 통계가 바뀌면 해시로 묶을 수 있고, 해시는 번호 차례를 지키지 않는다. 차례가 필요하면 ORDER BY 를 적는다.",
      en: "When the data or the statistics change, the database may switch to hashing, which does not keep the numbers in order. If you need an order, write ORDER BY.",
    },
  },
];
