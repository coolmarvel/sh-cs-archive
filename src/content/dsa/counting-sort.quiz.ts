// "세어서 정렬하기: 견주지 않는 정렬" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const COUNTING_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "값이 0 인 카드가 네 장, 1 이 세 장, 2 가 다섯 장입니다. 작은 것부터 놓을 때 2 는 몇 번 칸부터일까요? 칸은 0번부터 셉니다.",
      en: "There are four cards with the value 0, three with 1 and five with 2. They are placed from small to large. At which cell do the 2s start, if the first cell is number 0?",
    },
    choices: [
      { ko: "7번", en: "Cell 7" },
      { ko: "8번", en: "Cell 8" },
      { ko: "5번", en: "Cell 5" },
      { ko: "12번", en: "Cell 12" },
    ],
    answer: 0,
    explanation: {
      ko: "2 보다 작은 카드가 4 + 3 = 7장이다. 이들이 0번부터 6번 칸을 쓰니 2 는 7번부터다.",
      en: "4 + 3 = 7 cards are smaller than 2. They take up cells 0 to 6, so the 2s start at cell 7.",
    },
  },
  {
    prompt: {
      ko: "두 자리 수를 일의 자리로, 이어서 십의 자리로 정렬합니다. 두 번째 정렬이 안정 정렬이 아니면 무엇이 잘못될 수 있을까요?",
      en: "Two-digit numbers are sorted by the ones digit and then by the tens digit. What can go wrong if the second sort is not stable?",
    },
    choices: [
      { ko: "십의 자리가 작은 것부터 놓이지 않는다", en: "The tens digits are no longer in order" },
      { ko: "카드가 사라지거나 두 번 놓인다", en: "Cards get lost or are placed twice" },
      { ko: "세는 칸이 열 개보다 더 필요해진다", en: "It takes more than ten counters" },
      {
        ko: "십의 자리가 같은 수끼리 차례가 틀릴 수 있다",
        en: "Numbers with the same tens digit may be in the wrong order",
      },
    ],
    answer: 3,
    explanation: {
      ko: "십의 자리는 맞게 놓이지만, 42 와 45 처럼 십의 자리가 같은 것끼리 먼저 맞춘 차례가 흐트러질 수 있다.",
      en: "The tens digits come out right. But among numbers with the same tens digit, such as 42 and 45, the order from the first pass can get mixed up.",
    },
  },
  {
    prompt: {
      ko: "값마다 한 칸씩 두고 한 번에 세는 정렬이 가장 잘 맞는 일은 어느 것일까요?",
      en: "For which job is counting in one pass, with one counter per value, the best fit?",
    },
    choices: [
      { ko: "사람 이름 열 개를 차례로 놓기", en: "Putting ten names in order" },
      {
        ko: "나이가 0 부터 120 사이인 백만 명을 나이순으로 놓기",
        en: "Ordering a million people by age, from 0 to 120",
      },
      {
        ko: "0 부터 10억 사이의 수 다섯 개를 정렬하기",
        en: "Sorting five numbers between 0 and a billion",
      },
      {
        ko: "견주는 규칙만 아는 물건 천 개를 정렬하기",
        en: "Sorting a thousand things when all you have is a rule for comparing",
      },
    ],
    answer: 1,
    explanation: {
      ko: "값이 121가지뿐인데 카드는 백만 장이다. 빈칸을 훑는 일이 거의 없다. 10억 칸을 훑어 다섯 개를 정렬하는 것은 그 반대다.",
      en: "There are only 121 values for a million cards, so hardly any time goes to empty counters. Going through a billion counters to sort five numbers is the opposite.",
    },
  },
  {
    prompt: {
      ko: "세어서 놓는 정렬은 왜 견주기의 한계 lg(n!) 번에 매이지 않을까요?",
      en: "Why is sorting by counting not bound by the limit of lg(n!) comparisons?",
    },
    choices: [
      { ko: "컴퓨터가 한 번에 여러 장을 견줘서", en: "The computer compares many cards at once" },
      { ko: "카드의 일부만 보고 끝내서", en: "It only looks at some of the cards" },
      {
        ko: "둘을 견주는 대신 값으로 칸을 바로 정해서",
        en: "Instead of comparing two cards, the value decides the cell",
      },
      {
        ko: "이미 정렬된 줄에만 쓸 수 있어서",
        en: "It only works on lines that are already sorted",
      },
    ],
    answer: 2,
    explanation: {
      ko: "한계는 답이 둘뿐인 견주기만 할 때의 이야기다. 값을 읽는 일은 답이 여럿이라 한 번에 훨씬 많이 가린다.",
      en: "The limit is about comparisons, which have only two answers. Reading a value has many possible answers, so it tells far more cases apart at once.",
    },
  },
];
