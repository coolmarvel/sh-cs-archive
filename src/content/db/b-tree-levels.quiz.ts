// "B-트리: 세 페이지면 100만 줄에서 찾는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const B_TREE_LEVELS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "맨 위 페이지의 칸이 3, 12, 25, 34 입니다. 칸의 숫자는 '여기부터' 라는 뜻입니다. 30번을 찾으려면 어느 칸으로 내려갈까요?",
      en: "The top page has the slots 3, 12, 25 and 34, and each number means 'from here on'. Which slot leads down to 30?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "25", en: "25" },
      { ko: "34", en: "34" },
      {
        ko: "30 이 없으니 네 칸을 차례로 모두 내려가 본다",
        en: "There is no 30, so all four are tried in turn",
      },
    ],
    answer: 1,
    explanation: {
      ko: "30보다 크지 않은 칸 가운데 가장 뒤의 것이 25 다. 34 부터는 34 이상만 있으니 30 이 있을 수 없다.",
      en: "25 is the last slot that is not greater than 30. From 34 on there are only numbers of 34 and more, so 30 cannot be there.",
    },
  },
  {
    prompt: {
      ko: "위쪽 페이지에 칸이 284개까지, 잎에 항목이 366개 들어갑니다. 100만 줄에서 세 층이던 색인이 1,000만 줄로 자랐습니다. 번호 하나를 찾을 때 색인에서 읽는 페이지는 몇일까요?",
      en: "An upper page holds up to 284 slots and a leaf 366 entries. An index that had three levels at a million rows grows to ten million rows. How many index pages does it take to find one number?",
    },
    choices: [
      { ko: "30페이지. 줄이 열 배가 되었다", en: "30, since there are ten times as many rows" },
      { ko: "13페이지. 세 페이지에 열이 더해진다", en: "13, since ten are added to the three" },
      {
        ko: "2만 7천 페이지쯤. 잎을 모두 읽는다",
        en: "About 27,000, since all the leaves are read",
      },
      {
        ko: "그대로 세 페이지. 세 층으로 약 2,950만 개까지 담는다",
        en: "Still 3. Three levels can hold about 29.5 million",
      },
    ],
    answer: 3,
    explanation: {
      ko: "층마다 한 페이지를 읽으니 층의 수가 곧 읽는 페이지다. 한 층이 늘 때마다 담을 수 있는 수가 수백 배가 되어, 열 배쯤 늘어서는 층이 그대로일 때가 많다.",
      en: "One page is read per level, so the number of levels is the number of pages read. Each extra level multiplies the capacity by hundreds, so ten times the rows often needs no new level.",
    },
  },
  {
    prompt: {
      ko: "세 층인 색인에서 없는 번호를 찾습니다. 색인에서 몇 페이지를 읽어야 없다는 것을 알까요?",
      en: "You look for a number that does not exist in an index with three levels. How many index pages does it take to know that?",
    },
    choices: [
      {
        ko: "세 페이지. 있어야 할 잎 하나까지 내려가 본다",
        en: "3, going down to the one leaf where it would have to be",
      },
      { ko: "한 페이지. 맨 위 페이지만 보면 안다", en: "1, since the top page is enough" },
      {
        ko: "모든 잎. 없다는 것은 다 봐야 안다",
        en: "All the leaves, since only seeing everything proves it",
      },
      {
        ko: "0페이지. 없는 번호는 색인을 쓰지 않는다",
        en: "0, since an index is not used for a missing number",
      },
    ],
    answer: 0,
    explanation: {
      ko: "차례대로 놓여 있으니 그 번호가 있을 수 있는 잎은 정해져 있다. 거기에 없으면 다른 곳을 볼 필요가 없다. 위쪽 칸은 길만 알려 줄 뿐, 그 번호가 있는지는 말해 주지 않는다.",
      en: "Because of the order, there is one place where the number could be. If it is not there, nothing else has to be checked. The upper slots only show the way and do not say whether the number exists.",
    },
  },
  {
    prompt: {
      ko: "데이터베이스의 색인은 둘로 갈라지는 나무 대신, 한 페이지에서 수백 갈래로 갈라지는 나무를 씁니다. 가장 큰 까닭은 무엇일까요?",
      en: "Instead of a tree that splits in two, a database index uses one that branches hundreds of ways at each page. What is the main reason?",
    },
    choices: [
      {
        ko: "둘로 갈라지는 나무로는 차례대로 놓을 수 없기 때문이다",
        en: "A tree that splits in two cannot keep things in order",
      },
      {
        ko: "갈래가 많으면 줄을 넣을 때 아무 페이지에나 넣어도 되기 때문이다",
        en: "With many branches, a new row can go into any page",
      },
      {
        ko: "층마다 페이지를 읽어야 하니, 층이 적을수록 읽을 페이지가 적기 때문이다",
        en: "Every level means reading a page, so fewer levels mean fewer pages to read",
      },
      {
        ko: "갈래가 많으면 색인을 메모리에 둘 필요가 없기 때문이다",
        en: "With many branches, the index never has to be in memory",
      },
    ],
    answer: 2,
    explanation: {
      ko: "페이지를 가져오는 일이 가장 오래 걸린다. 한 페이지를 읽은 김에 수백 갈래로 좁히면 100만 개도 세 번이면 되지만, 둘로 나누면 스무 번이 든다.",
      en: "Fetching a page is the slow part. If each page narrows things down hundreds of ways, three are enough for a million values. Splitting in two would take twenty.",
    },
  },
];
