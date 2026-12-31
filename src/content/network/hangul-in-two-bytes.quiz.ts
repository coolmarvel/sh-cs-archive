// "한글을 두 바이트에: EUC-KR 과 CP949" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HANGUL_IN_TWO_BYTES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "'가' 는 KS X 1001 의 16번 줄 1번 칸에 있다. EUC-KR 로 적으면?",
      en: "The letter 가 is in row 16, cell 1 of KS X 1001. How is it written in EUC-KR?",
    },
    choices: [
      { ko: "`10 01`", en: "`10 01`" },
      { ko: "`30 21`", en: "`30 21`" },
      { ko: "`90 81`", en: "`90 81`" },
      { ko: "`B0 A1`", en: "`B0 A1`" },
    ],
    answer: 3,
    explanation: {
      ko: "줄과 칸에 160(`A0`)씩 더합니다. 16 은 `10`, 1 은 `01` 이니 `B0` 과 `A1` 이 됩니다.",
      en: "Add 160 (`A0`) to the row and to the cell. 16 is `10` and 1 is `01`, which gives `B0` and `A1`.",
    },
  },
  {
    prompt: {
      ko: "'똠' 이 든 글을 EUC-KR 로 저장하려 했더니 그 글자에서 오류가 났다. 까닭은?",
      en: "Saving a text that contains 똠 as EUC-KR failed at that letter. Why?",
    },
    choices: [
      { ko: "한 글자가 세 바이트를 넘어서", en: "The letter needs more than three bytes" },
      {
        ko: "EUC-KR 이 쓰는 표에 그 글자가 없어서",
        en: "The table EUC-KR uses doesn't have that letter",
      },
      { ko: "영문자와 섞여 있어서", en: "It was mixed with Latin letters" },
      { ko: "글꼴에 그 글자의 모양이 없어서", en: "The font has no shape for that letter" },
    ],
    answer: 1,
    explanation: {
      ko: "KS X 1001 의 한글은 2,350자입니다. 나머지 8,822자까지 적으려면 CP949 나 UTF-8 로 저장합니다.",
      en: "KS X 1001 has 2,350 Korean letters. To write the other 8,822 as well, save the text as CP949 or UTF-8.",
    },
  },
  {
    prompt: {
      ko: "2,350자 안의 한글만 쓴 EUC-KR 파일을 CP949 로 읽으면?",
      en: "An EUC-KR file uses only the 2,350 Korean letters in the table. What happens when it is read as CP949?",
    },
    choices: [
      { ko: "그대로 읽힌다", en: "It reads the same" },
      { ko: "한 글자씩 밀린다", en: "Every letter is off by one" },
      { ko: "영어만 읽히고 한글은 깨진다", en: "English is fine but the Korean is broken" },
      { ko: "글자의 차례가 뒤집힌다", en: "The order of the letters is reversed" },
    ],
    answer: 0,
    explanation: {
      ko: "CP949 는 이미 있던 글자의 자리를 그대로 두고 빈 바이트에만 새 글자를 더했습니다. 거꾸로 CP949 로 적은 '똠' 은 2,350자 안에 없어서 EUC-KR 로는 제대로 읽히지 않습니다.",
      en: "CP949 left the existing places alone and added new letters only in unused bytes. The other way around fails: 똠 written in CP949 isn't among the 2,350, so EUC-KR doesn't read it correctly.",
    },
  },
  {
    prompt: {
      ko: "EUC-KR 로 적은 `안녕하세요 반갑습니다` 에서 맨 앞의 한 바이트를 잃었다. 읽지 못하는 바이트는 건너뛰고 끝까지 읽으면 어디가 깨지나?",
      en: "A text in EUC-KR, `안녕하세요 반갑습니다`, lost its very first byte. The reader skips any byte it can't read and goes on to the end. Which part is broken?",
    },
    choices: [
      { ko: "첫 글자 '안' 만", en: "Only the first letter, 안" },
      { ko: "글 전체", en: "The whole text" },
      { ko: "빈칸 앞의 `안녕하세요`", en: "The part before the space, `안녕하세요`" },
      { ko: "빈칸 뒤의 `반갑습니다`", en: "The part after the space, `반갑습니다`" },
    ],
    answer: 2,
    explanation: {
      ko: "짝이 하나씩 밀려 뒤의 글자까지 달라지지만, 빈칸은 한 바이트라 거기서 짝이 다시 맞습니다. 받는 쪽은 앞에서부터 둘씩 세기 때문입니다.",
      en: "The pairs slip by one and the following letters change too, but the space is one byte and the pairs line up again there. The reader counts two at a time from the front.",
    },
  },
];
