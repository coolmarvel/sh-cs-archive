// "색인의 비용: 쓸 때마다 함께 고친다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const WHAT_AN_INDEX_COSTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서, 모든 줄을 담는 색인이 셋 있는 표에 새 줄을 하나 넣습니다. 표와 색인을 합해 몇 곳에 적어야 할까요?",
      en: "In PostgreSQL, a table has three indexes, each of which holds every row. You add one new row. In how many places, counting the table and the indexes, does it have to be written?",
    },
    choices: [
      { ko: "한 곳", en: "One" },
      { ko: "세 곳", en: "Three" },
      { ko: "네 곳", en: "Four" },
      { ko: "여섯 곳", en: "Six" },
    ],
    answer: 2,
    explanation: {
      ko: "표에 줄을 적고, 색인마다 항목을 하나씩 제자리에 끼운다. 어느 하나라도 빠뜨리면 그 색인으로 찾을 때 새 줄이 보이지 않는다.",
      en: "The row goes into the table, and one entry goes into its place in each index. If any of them were left out, a search with that index would miss the new row.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 색인이 없는 메모 열만 고쳤습니다. 색인에 새 항목을 넣지 않아도 되는 것은 어느 때일까요?",
      en: "In PostgreSQL, you change only the memo column, which has no index. When are no new index entries needed?",
    },
    choices: [
      { ko: "새 메모가 옛 메모보다 짧을 때", en: "When the new memo is shorter than the old one" },
      {
        ko: "고친 줄이 원래 있던 페이지에 들어갈 때",
        en: "When the changed row fits on the page where it was",
      },
      { ko: "표에 색인이 하나뿐일 때", en: "When the table has only one index" },
      { ko: "한 번에 한 줄만 고칠 때", en: "When only one row is changed at a time" },
    ],
    answer: 1,
    explanation: {
      ko: "같은 페이지 안이면 옛 자리에서 새 자리로 이어 줄 수 있어서 색인은 그대로 둔다. 페이지에 자리가 없어 다른 페이지로 가면 모든 색인에 새 항목이 필요하다.",
      en: "Within the same page, the old place can lead on to the new one, so the indexes stay as they are. If there is no room and the row moves to another page, every index needs a new entry.",
    },
  },
  {
    prompt: {
      ko: "새로 만든 빈 표에 1,000만 줄을 넣고, 색인도 셋 만들려고 합니다. 대개 가장 빨리 끝나는 차례는 무엇일까요?",
      en: "You want to put ten million rows into a new, empty table and give it three indexes. Which order usually finishes first?",
    },
    choices: [
      { ko: "색인 셋을 만들고 줄을 넣는다", en: "Build the three indexes, then add the rows" },
      {
        ko: "줄을 하나 넣을 때마다 색인을 지우고 다시 만든다",
        en: "Drop and rebuild the indexes for every row you add",
      },
      {
        ko: "색인을 하나 만들 때마다 줄을 3분의 1씩 넣는다",
        en: "Build one index at a time and add a third of the rows after each",
      },
      {
        ko: "줄을 모두 넣고 색인 셋을 만든다",
        en: "Add all the rows, then build the three indexes",
      },
    ],
    answer: 3,
    explanation: {
      ko: "나중에 만들면 값을 한 번에 정렬해 잎을 차례로 채운다. 먼저 만들어 두면 줄마다 색인 셋의 제자리를 찾아 내려가야 한다.",
      en: "Built afterwards, the values are sorted once and the leaves filled in order. Built beforehand, every single row means going down to the right place in three indexes.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 찾는 데 쓰인 횟수(idx_scan)가 0인 색인을 넷 찾았습니다. 그 횟수만 보고 지우면 안 되는 것이 분명한 색인은 어느 것일까요?",
      en: "In PostgreSQL, you find four indexes whose number of searches (idx_scan) is 0. For which one is it clear that this count alone is no reason to drop it?",
    },
    choices: [
      {
        ko: "이메일이 겹치지 않게 하는 UNIQUE 색인",
        en: "The UNIQUE index that keeps e-mail addresses from repeating",
      },
      {
        ko: "만들다 그만둔 화면에 쓰려던 색인",
        en: "An index meant for a screen that was never finished",
      },
      {
        ko: "똑같은 열에 이름만 다르게 또 만든 색인",
        en: "A second index on the same column under another name",
      },
      {
        ko: "시험 삼아 만들고 잊어버린 색인",
        en: "An index somebody built as a test and forgot",
      },
    ],
    answer: 0,
    explanation: {
      ko: "UNIQUE 색인은 찾는 질의가 없어도 같은 값이 들어오는 것을 막는다. 그렇게 막은 일은 이 횟수에 들어가지 않는다.",
      en: "A UNIQUE index keeps duplicates out even if no query searches with it. That work does not show up in this count.",
    },
  },
];
