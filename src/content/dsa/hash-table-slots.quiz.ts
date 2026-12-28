// "해시 테이블: 키를 계산하면 칸이 나온다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_TABLE_SLOTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "칸이 여덟인 표에서 해시가 43 인 키는 몇 번 칸으로 갈까요?",
      en: "A table has eight cells. To which cell does a key with the hash 43 go?",
    },
    choices: [
      { ko: "5번", en: "Cell 5" },
      { ko: "3번", en: "Cell 3" },
      { ko: "4번", en: "Cell 4" },
      { ko: "7번", en: "Cell 7" },
    ],
    answer: 1,
    explanation: {
      ko: "43 은 8 x 5 + 3 이라 나머지가 3 이다. 5 는 몫이다.",
      en: "43 is 8 x 5 + 3, so the remainder is 3. The 5 is the quotient.",
    },
  },
  {
    prompt: {
      ko: "찾을 때 칸 번호를 다시 계산해도 되는 까닭은 무엇일까요?",
      en: "Why does it work to calculate the cell number again when looking a key up?",
    },
    choices: [
      {
        ko: "같은 키로 같은 계산을 하면 늘 같은 칸이 나와서",
        en: "The same calculation on the same key always gives the same cell",
      },
      {
        ko: "키가 작은 것부터 차례로 놓여 있어서",
        en: "The keys are laid out from small to large",
      },
      {
        ko: "칸마다 다음에 볼 칸이 적혀 있어서",
        en: "Each cell says which cell to look at next",
      },
      {
        ko: "키마다 혼자만 쓰는 칸이 미리 마련되어 있어서",
        en: "Every key has a cell of its own, set aside in advance",
      },
    ],
    answer: 0,
    explanation: {
      ko: "넣을 때 쓴 계산을 그대로 되풀이하면 넣은 칸이 나온다. 그 칸이 한 키만의 것은 아니다. 다른 키도 같은 칸을 받을 수 있다.",
      en: "Repeating the calculation used for putting in gives the cell it was put into. That cell does not belong to one key alone. Other keys can get the same one.",
    },
  },
  {
    prompt: {
      ko: "칸에 값만 적지 않고 키도 함께 적는 까닭은 무엇일까요?",
      en: "Why does a cell hold the key and not just the value?",
    },
    choices: [
      { ko: "키로 값을 다시 계산해 내려고", en: "To calculate the value again from the key" },
      { ko: "빈 칸이 몇 개인지 세려고", en: "To count how many cells are free" },
      {
        ko: "다른 키도 같은 칸을 받을 수 있어서",
        en: "Another key may be given the same cell",
      },
      { ko: "키의 차례를 지키려고", en: "To keep the keys in order" },
    ],
    answer: 2,
    explanation: {
      ko: "papaya 와 kiwi 는 둘 다 4번 칸이다. 키를 견주지 않으면 papaya 를 물었을 때 kiwi 의 값을 답하게 된다.",
      en: "papaya and kiwi both lead to cell 4. Without comparing the keys, asking for papaya would return the value of kiwi.",
    },
  },
  {
    prompt: {
      ko: "이 가운데 해시 테이블에 맞지 않는 일은 무엇일까요?",
      en: "Which of these is a poor fit for a hash table?",
    },
    choices: [
      { ko: "회원 번호로 이름 찾기", en: "Finding a name by membership number" },
      { ko: "낱말마다 나온 횟수 세기", en: "Counting how often each word occurs" },
      { ko: "이미 처리한 주문인지 확인하기", en: "Checking whether an order was already handled" },
      {
        ko: "값이 만 원에서 이만 원 사이인 물건 모두 찾기",
        en: "Finding all items that cost between 10 and 20",
      },
    ],
    answer: 3,
    explanation: {
      ko: "구간을 찾으려면 값이 이웃한 것끼리 모여 있어야 한다. 해시 테이블은 흩어 놓으니 모든 칸을 뒤져야 한다. 나머지는 키 하나를 콕 집어 찾는 일이다.",
      en: "A range needs neighbors to be stored together. A hash table scatters them, so every cell would have to be checked. The other tasks look up one exact key.",
    },
  },
];
