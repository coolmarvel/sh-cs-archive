// "HOT" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const HOT_UPDATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 상품 표에는 번호와 이름에 색인이 있습니다. 곧 떨어질 상품을 찾으려고 남은 수에도 색인을 만들었습니다. 하나가 팔릴 때마다 남은 수를 1 줄이는 일은 어떻게 달라질까요?",
      en: "A table of products in PostgreSQL has indexes on the id and the name. To find products that are about to sell out, an index on the stock count is added. How does lowering the count by one on every sale change?",
    },
    choices: [
      {
        ko: "달라지지 않는다. 색인은 읽을 때만 쓴다",
        en: "It does not. Indexes are only used for reading",
      },
      {
        ko: "남은 수의 색인에만 새 항목을 적는다",
        en: "Only the index on the stock count gets a new entry",
      },
      {
        ko: "남은 수가 색인에 있으니 새 버전을 쓰지 않아도 된다",
        en: "No new version is needed, because the stock count is in the index",
      },
      {
        ko: "고칠 때마다 세 색인에 모두 새 항목을 적는다",
        en: "Every update writes a new entry into all three indexes",
      },
    ],
    answer: 3,
    explanation: {
      ko: "고친 열이 어느 색인에 있으면 HOT 이 되지 않는다. 새 버전은 새 자리에 있고 옛 자리에서 이어 주지 않으니, 자리를 가리키는 색인마다 새로 적어야 한다.",
      en: "If the changed column is in any index, the update is not HOT. The new version is in a new place and the old place does not lead on to it, so every index that points to places needs a new entry.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 어느 색인에도 없는 열을 고쳤는데 HOT 이 되지 않았습니다. 까닭으로 알맞은 것은 무엇일까요?",
      en: "In PostgreSQL, an update of a column that no index uses was not HOT. What explains it?",
    },
    choices: [
      {
        ko: "표에 색인이 둘 이상 있었다",
        en: "The table had more than one index",
      },
      {
        ko: "같은 페이지에 새 버전이 들어갈 자리가 없었다",
        en: "There was no room for the new version on the same page",
      },
      {
        ko: "새 값이 옛 값과 같았다",
        en: "The new value was the same as the old one",
      },
      {
        ko: "숫자 열이라서 그렇다",
        en: "The column was a number",
      },
    ],
    answer: 1,
    explanation: {
      ko: "색인에서 온 쪽은 다른 페이지로 건너가지 않는다. 새 버전이 다른 페이지에 있으면 색인마다 새 항목이 있어야 찾을 수 있다. 색인의 수는 상관없다.",
      en: "Readers from an index do not hop to another page. If the new version is on another page, it can only be found through new index entries. The number of indexes does not matter.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 HOT 으로 여러 번 고친 글을 번호 색인으로 찾습니다. 지금의 버전에는 어떻게 닿을까요?",
      en: "In PostgreSQL, a post has been updated several times, always with HOT. It is now looked up through the index on the id. How is the current version reached?",
    },
    choices: [
      {
        ko: "색인에 버전마다 항목이 있어 가장 새 것을 고른다",
        en: "The index has an entry for every version, and the newest is picked",
      },
      {
        ko: "색인을 쓰지 못하고 표를 처음부터 읽는다",
        en: "The index is no use, and the table is read from the start",
      },
      {
        ko: "색인이 가리키는 첫 자리로 가서, 같은 페이지 안에서 이어진 자리로 건너간다",
        en: "The reader goes to the first slot, where the index points, and hops on from there within the same page",
      },
      {
        ko: "고칠 때 색인의 항목이 새 자리로 바뀌어 있다",
        en: "The index entry was changed to the new slot by each update",
      },
    ],
    answer: 2,
    explanation: {
      ko: "색인은 첫 자리만 가리킨 채 바뀌지 않는다. 정리된 뒤에도 첫 자리에는 어디로 가라는 안내가 남아, 같은 페이지 안에서 닿는다.",
      en: "The index keeps pointing to the first slot and does not change. Even after the page has been tidied, a pointer stays in the first slot, so the way never leaves the page.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 자주 고치는 표를 처음부터 fillfactor 90 으로 만들었습니다. 100 일 때와 견주면 어떨까요?",
      en: "In PostgreSQL, a table with frequent updates was created with a fillfactor of 90. How does it compare with 100?",
    },
    choices: [
      {
        ko: "표가 처음부터 조금 더 크지만, 새 버전이 같은 페이지에 들어갈 때가 많아진다",
        en: "The table is a little larger from the start, but new versions fit on the same page more often",
      },
      {
        ko: "표가 처음부터 10% 작다",
        en: "The table is 10% smaller from the start",
      },
      {
        ko: "색인이 있는 열을 고쳐도 HOT 이 된다",
        en: "Updates of indexed columns become HOT, too",
      },
      {
        ko: "열에 하나는 줄을 넣지 못한다",
        en: "One in ten inserts fails",
      },
    ],
    answer: 0,
    explanation: {
      ko: "페이지마다 10%쯤을 고칠 때 쓸 자리로 남기니 같은 줄 수에 페이지가 더 든다. 대신 새 버전이 옆자리에 들어가 색인을 건드리지 않는다. 색인에 있는 열을 고칠 때는 도움이 되지 않는다.",
      en: "About 10% of each page is kept for updates, so the same rows take more pages. In return, new versions fit next to the old ones and the indexes are left alone. It does not help when an indexed column changes.",
    },
  },
];
