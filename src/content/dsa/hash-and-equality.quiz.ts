// "해시와 같음: 수가 같다고 같은 키는 아니다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_AND_EQUALITY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "약속을 지키는 표에서 두 키의 해시가 다릅니다. 알 수 있는 것은 무엇일까요?",
      en: "In a table that keeps the promise, two keys have different hashes. What do we know?",
    },
    choices: [
      { ko: "둘은 서로 다른 칸에 있다", en: "They are in different cells" },
      { ko: "둘은 다른 키다", en: "They are different keys" },
      {
        ko: "같은 키인지는 글자를 견주어야 안다",
        en: "Only the letters can tell if they are the same",
      },
      { ko: "둘의 값도 다르다", en: "Their values are different too" },
    ],
    answer: 1,
    explanation: {
      ko: "같은 키라면 해시도 같아야 하니, 해시가 다르면 다른 키다. 하지만 칸은 같을 수 있다. 장면의 fig 는 22, date 는 30 인데 둘 다 6번 칸이다.",
      en: "The same key must have the same hash, so different hashes mean different keys. The cell may still be the same. In the scene, fig is 22 and date is 30, and both are in cell 6.",
    },
  },
  {
    prompt: {
      ko: "대문자와 소문자를 가리지 않고 같은 이름으로 보기로 했습니다. 해시는 어떻게 구해야 할까요?",
      en: "Names should count as the same whether they are in upper or lower case. How should the hash be calculated?",
    },
    choices: [
      { ko: "모두 소문자로 바꾼 뒤에 구한다", en: "After turning all letters into lower case" },
      { ko: "적힌 글자 그대로 구한다", en: "From the letters as they are written" },
      { ko: "대문자만 골라 구한다", en: "From the capital letters only" },
      {
        ko: "첫 글자가 대문자일 때만 1 을 더한다",
        en: "By adding 1 if the first letter is a capital",
      },
    ],
    answer: 0,
    explanation: {
      ko: "같다고 볼 두 이름은 해시도 같아야 한다. 나머지 셋은 Kiwi 와 kiwi 의 해시가 달라져 넣고도 찾지 못할 수 있다.",
      en: "Names that count as the same need the same hash. With the other three, Kiwi and kiwi get different hashes, and a name that was put in may not be found.",
    },
  },
  {
    prompt: {
      ko: "해시를 적어 두는 표의 6번 칸에 해시가 14, 62, 22, 62 인 키가 있습니다. 없는 키를 찾는데 그 해시가 62 입니다. 글자까지 견주는 키는 몇 개일까요?",
      en: "A table notes the hashes. Cell 6 holds keys with the hashes 14, 62, 22 and 62. We look for a key that is not there and whose hash is 62. For how many keys are the letters compared?",
    },
    choices: [
      { ko: "하나도 없다", en: "None" },
      { ko: "1개", en: "One" },
      { ko: "4개", en: "Four" },
      { ko: "2개", en: "Two" },
    ],
    answer: 3,
    explanation: {
      ko: "14 와 22 는 수만 보고 지나간다. 62 인 두 키는 글자까지 견주고, 둘 다 다르니 없다고 답한다.",
      en: "14 and 22 are passed by their numbers alone. For the two keys with 62 the letters are compared. Both differ, so the answer is: not here.",
    },
  },
  {
    prompt: {
      ko: "표에 든 키를 제자리에서 고치면 왜 찾지 못하게 될까요?",
      en: "Why can a key no longer be found after it is edited in place?",
    },
    choices: [
      { ko: "고친 키의 값이 지워져서", en: "Its value is erased when it is edited" },
      {
        ko: "표가 고친 키를 빈 칸으로 여겨서",
        en: "The table takes the edited key for an empty cell",
      },
      {
        ko: "칸이 고치기 전의 키로 정해져 있어서",
        en: "Its cell was chosen from the key as it was before",
      },
      { ko: "같은 칸의 다른 키와 자리가 바뀌어서", en: "It changes places with another key" },
    ],
    answer: 2,
    explanation: {
      ko: "새 키로 계산하면 대개 다른 칸이 나오고, 옛 키로 계산하면 칸은 맞지만 글자가 다르다. 빼고, 고치고, 다시 넣어야 한다.",
      en: "The new key mostly leads to another cell. The old key leads to the right cell, but the letters differ. Take it out, change it, and put it back in.",
    },
  },
];
