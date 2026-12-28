// "무손실 분해" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-009)
import type { QuizQuestion } from "@/lib/quiz";

export const LOSSLESS_SPLIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "직원 표에 직원 번호, 부서, 층 열이 있습니다. 직원 번호를 알면 부서를 알고, 부서를 알면 층을 압니다. 다시 이으면 언제나 처음의 줄이 나오고, 두 규칙도 표 하나씩만 보고 지킬 수 있는 나누기는 무엇일까요?",
      en: "A staff table has the columns staff number, department and floor. The staff number determines the department, and the department determines the floor. Which split always joins back to the original rows and also lets each of the two rules be checked within one table?",
    },
    choices: [
      {
        ko: "(직원 번호, 부서) 와 (부서, 층)",
        en: "(staff number, department) and (department, floor)",
      },
      {
        ko: "(직원 번호, 층) 과 (부서, 층)",
        en: "(staff number, floor) and (department, floor)",
      },
      {
        ko: "(직원 번호, 부서) 와 (직원 번호, 층)",
        en: "(staff number, department) and (staff number, floor)",
      },
      {
        ko: "(직원 번호) 와 (부서, 층)",
        en: "(staff number) and (department, floor)",
      },
    ],
    answer: 0,
    explanation: {
      ko: "부서로 이으면 부서가 둘째 표의 키라 짝이 하나뿐이고, 두 규칙이 저마다 한 표에 들어 있다. 층으로 이으면 같은 층의 다른 부서가 섞인다. 직원 번호로 이으면 그대로 돌아오지만, 부서와 층이 다른 표에 있어 부서마다 층이 하나인지 한 표만 보고는 알 수 없다. 직원 번호만 따로 떼면 함께 가진 열이 없어 모든 줄이 서로 이어진다.",
      en: "Joined on the department, which is the key of the second table, each row finds one match, and each rule sits within one table. Joined on the floor, other departments on the same floor get mixed in. Joined on the staff number, the rows do come back, but department and floor are in different tables, so no single table can tell whether a department has just one floor. With the staff number on its own, the two tables share no column, so every row is paired with every other.",
    },
  },
  {
    prompt: {
      ko: "표를 잘못 나눴더니 다시 이을 때 처음보다 줄이 많이 나왔습니다. 줄이 늘었는데도 정보를 잃었다고 하는 까닭은 무엇일까요?",
      en: "A table was split badly, and joining the parts gives more rows than before. Why do we say that information was lost, even though there are more rows?",
    },
    choices: [
      {
        ko: "처음의 줄 가운데 몇 개가 결과에서 빠지기 때문이다",
        en: "Some of the original rows are missing from the result",
      },
      {
        ko: "늘어난 줄만큼 디스크를 더 쓰기 때문이다",
        en: "The extra rows take up more disk space",
      },
      {
        ko: "없던 줄이 섞여, 어느 줄이 처음의 것인지 가릴 수 없기 때문이다",
        en: "Rows that never existed are mixed in, and we cannot tell which ones are original",
      },
      {
        ko: "이은 결과에는 기본 키를 만들 수 없기 때문이다",
        en: "A primary key cannot be created on the joined result",
      },
    ],
    answer: 2,
    explanation: {
      ko: "나눈 두 표를 이으면 처음의 줄은 모두 들어 있다. 다만 거짓 줄도 함께 있고 겉모습이 똑같아서, 처음에는 답할 수 있던 물음에 더는 답할 수 없다.",
      en: "All the original rows are there when the two parts are joined. But false rows are there as well, and they look just the same, so questions that the original table could answer can no longer be answered.",
    },
  },
  {
    prompt: {
      ko: "표를 둘로 나눈 뒤, 지금 든 줄로 다시 이어 보니 처음과 똑같았습니다. 앞으로 어떤 줄이 들어와도 그럴지 알려면 무엇을 확인해야 할까요?",
      en: "A table was split in two, and with the rows it has today, the join gives back exactly the original. What do we have to check to know that this will hold for any rows that come later?",
    },
    choices: [
      {
        ko: "나눈 두 표의 줄 수가 서로 같은지",
        en: "Whether the two parts have the same number of rows",
      },
      {
        ko: "양쪽에 남긴 열이 두 표 가운데 하나에서 줄 하나를 정하는지",
        en: "Whether the columns kept in both parts identify one row in at least one of them",
      },
      {
        ko: "양쪽에 남긴 열에 색인이 있는지",
        en: "Whether there is an index on the columns kept in both parts",
      },
      {
        ko: "이은 결과가 처음의 표를 읽는 것보다 빨리 나오는지",
        en: "Whether the join runs faster than reading the original table",
      },
    ],
    answer: 1,
    explanation: {
      ko: "양쪽에 남긴 열이 한쪽 표의 슈퍼키이면 짝이 언제나 하나뿐이라 없던 줄이 생길 수 없다. 지금 맞은 것은 아직 겹치는 값이 들어오지 않아서일 수 있다.",
      en: "If the columns kept in both parts are a superkey of one of them, every row has exactly one match, and no new rows can appear. That it works today may only mean that no repeated value has come in yet.",
    },
  },
  {
    prompt: {
      ko: "강의 표에 세 줄이 있습니다. 미술은 김 선생이 본관에서, 음악은 이 선생이 본관에서, 체육은 박 선생이 별관에서 가르칩니다. 이 표를 (강의, 건물) 과 (강사, 건물) 로 나눈 뒤 건물이 같은 줄끼리 이으면 몇 줄이 나올까요?",
      en: "A table of classes has three rows. Kim teaches art in the main building, Lee teaches music in the main building, and Park teaches sports in the annex. The table is split into (class, building) and (teacher, building), and rows with the same building are joined. How many rows come out?",
    },
    choices: [
      { ko: "3줄", en: "3 rows" },
      { ko: "4줄", en: "4 rows" },
      { ko: "9줄", en: "9 rows" },
      { ko: "5줄", en: "5 rows" },
    ],
    answer: 3,
    explanation: {
      ko: "본관에는 강의 둘과 강사 둘이 있어 넷이 이어지고, 별관에는 하나씩이라 하나가 이어진다. 김 선생의 음악과 이 선생의 미술은 없던 줄이다.",
      en: "The main building has two classes and two teachers, which makes four pairs, and the annex has one of each, which makes one. Kim teaching music and Lee teaching art are rows that never existed.",
    },
  },
];
