// "페이지 나누기: 꽉 찬 잎은 둘이 된다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_SPLIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "새 항목이 들어갈 잎이 꽉 찼습니다. 바로 위의 페이지에는 빈칸이 있습니다. B-트리는 어떻게 할까요?",
      en: "The leaf where a new entry belongs is full. The page right above it has a free slot. What does a B-tree do?",
    },
    choices: [
      {
        ko: "빈칸이 있는 다른 잎을 찾아 거기에 넣는다",
        en: "It looks for another leaf with room and puts the entry there",
      },
      {
        ko: "그 뒤의 모든 항목을 한 칸씩 밀어 옆 잎으로 넘긴다",
        en: "It moves every later entry over by one, from leaf to leaf",
      },
      {
        ko: "잎을 둘로 나누고, 새 잎을 가리키는 칸을 위쪽 페이지에 적는다",
        en: "It splits the leaf in two and adds a slot for the new leaf to the page above",
      },
      {
        ko: "잎 아래에 새 잎을 매달아 층을 하나 늘린다",
        en: "It hangs a new leaf below the full one, which adds a level",
      },
    ],
    answer: 2,
    explanation: {
      ko: "차례를 지켜야 하니 다른 잎에는 넣을 수 없다. 나누면 몇 페이지만 고치면 되고, 나머지 잎의 항목은 그대로 둔다.",
      en: "The order has to be kept, so another leaf is out of the question. With a split, only a few pages have to be changed, and the entries of all the other leaves stay where they are.",
    },
  },
  {
    prompt: {
      ko: "B-트리의 층이 하나 늘어나는 것은 언제일까요?",
      en: "When does a B-tree get one more level?",
    },
    choices: [
      { ko: "잎이 하나라도 나뉠 때마다", en: "Whenever any leaf splits" },
      { ko: "줄의 수가 두 배가 될 때마다", en: "Whenever the number of rows doubles" },
      { ko: "가장 오른쪽 잎이 꽉 찼을 때", en: "When the rightmost leaf is full" },
      {
        ko: "맨 위 페이지까지 꽉 차서 그것이 나뉠 때",
        en: "When even the top page is full and has to split",
      },
    ],
    answer: 3,
    explanation: {
      ko: "맨 위가 둘로 나뉘면 둘을 가리킬 페이지가 그 위에 하나 더 필요하다. 이때 모든 잎이 함께 한 층 깊어지므로, 잎은 늘 같은 층에 있다.",
      en: "When the top page becomes two, one more page is needed above to point to both. All the leaves get one level deeper together, which keeps them on the same level.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에 번호의 색인을 만들어 둔 빈 표가 둘 있습니다. 한쪽에는 1, 2, 3 처럼 늘 커지는 번호를, 다른 쪽에는 같은 번호를 섞은 차례로 넣었습니다. 어느 쪽의 색인이 더 클까요?",
      en: "In PostgreSQL, two empty tables each have an index on a number column. One is then filled with growing numbers, 1, 2, 3 and so on, the other with the same numbers in shuffled order. Which index ends up larger?",
    },
    choices: [
      {
        ko: "늘 커지는 쪽. 맨 오른쪽 잎만 계속 나뉜다",
        en: "The growing one, since only its rightmost leaf keeps splitting",
      },
      {
        ko: "섞은 쪽. 곳곳의 잎이 반으로 나뉘어 빈칸이 많다",
        en: "The shuffled one, since leaves all over split in half and keep empty slots",
      },
      {
        ko: "둘이 같다. 항목의 수가 같다",
        en: "They are equal, since they have the same number of entries",
      },
      {
        ko: "섞은 쪽. 같은 번호가 두 번씩 적힌다",
        en: "The shuffled one, since every number is written twice",
      },
    ],
    answer: 1,
    explanation: {
      ko: "늘 커지면 잎을 90% 쯤 채우고 새 잎으로 넘어간다. 섞으면 반씩 나뉜 잎이 곳곳에 생겨, 잰 값으로는 평균 66% 만 차 있었다.",
      en: "With growing numbers, leaves are filled to about 90% before moving on. With shuffled ones, half-full leaves appear everywhere. In our test they were 66% full on average.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 표에서 줄의 90% 를 골고루 지우고 VACUUM 까지 돌렸습니다. 색인의 크기는 어떻게 될까요?",
      en: "In a PostgreSQL table, 90% of the rows are deleted, evenly, and VACUUM is run. What happens to the size of the index?",
    },
    choices: [
      {
        ko: "거의 그대로다. 잎마다 항목이 조금씩 남아 있다",
        en: "It stays about the same. Every leaf still has a few entries",
      },
      {
        ko: "열에 하나로 준다. 빈 곳이 많은 잎은 옆의 잎과 합쳐진다",
        en: "It shrinks to a tenth. Leaves with much free space are joined with their neighbors",
      },
      {
        ko: "더 커진다. 지운 표시가 새 항목으로 쌓인다",
        en: "It grows. The deletions pile up as new entries",
      },
      {
        ko: "0 이 된다. 많이 지우면 색인이 없어진다",
        en: "It drops to 0. An index disappears after many deletes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "항목이 하나도 없는 잎만 떼어 낸다. 골고루 지우면 그런 잎이 거의 없다. 작게 만들려면 REINDEX 로 다시 짓는다.",
      en: "Only leaves without any entry are taken out, and after deleting evenly there are hardly any. To make the index small again, rebuild it with REINDEX.",
    },
  },
];
