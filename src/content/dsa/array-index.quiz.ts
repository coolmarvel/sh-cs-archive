// "배열" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const ARRAY_INDEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 칸이 8바이트인 배열이 5000번지에서 시작합니다. 10번 칸의 주소는?",
      en: "An array with cells of 8 bytes starts at address 5000. What is the address of cell 10?",
    },
    choices: [
      { ko: "5010", en: "5010" },
      { ko: "5072", en: "5072" },
      { ko: "5080", en: "5080" },
      { ko: "5088", en: "5088" },
    ],
    answer: 2,
    explanation: {
      ko: "5000 + 10 × 8 = 5080 이다. 0번부터 세므로 10번 칸 앞에는 칸이 열 개 있다.",
      en: "5000 + 10 × 8 = 5080. Counting starts at 0, so there are ten cells before cell 10.",
    },
  },
  {
    prompt: {
      ko: "칸이 100만 개인 배열에서 999,999번 칸을 읽습니다. 0번 칸을 읽을 때보다 할 일이 얼마나 많을까요?",
      en: "In an array of a million cells you read cell 999,999. How much more work is that than reading cell 0?",
    },
    choices: [
      { ko: "똑같이 계산 한 번이다", en: "None, it is one calculation as well" },
      { ko: "약 100만 배", en: "About a million times as much" },
      { ko: "약 50만 배", en: "About half a million times as much" },
      { ko: "약 20배", en: "About twenty times as much" },
    ],
    answer: 0,
    explanation: {
      ko: "주소는 시작에 번호와 칸 크기의 곱을 더한 값이다. 번호가 커도 곱하기 한 번, 더하기 한 번이다.",
      en: "The address is the start plus number times cell size. A large number still takes one multiplication and one addition.",
    },
  },
  {
    prompt: {
      ko: "번호를 0부터 셀 때, 길이가 8 인 배열에서 쓸 수 있는 번호는?",
      en: "Counting from 0, which numbers can be used with an array of length 8?",
    },
    choices: [
      { ko: "1부터 8까지", en: "1 to 8" },
      { ko: "0부터 8까지", en: "0 to 8" },
      { ko: "1부터 7까지", en: "1 to 7" },
      { ko: "0부터 7까지", en: "0 to 7" },
    ],
    answer: 3,
    explanation: {
      ko: "마지막 번호는 길이보다 1 작다. 8번의 주소도 계산은 되지만 배열 바로 뒤의 자리다.",
      en: "The last number is one less than the length. Cell 8 does get an address, but it is right behind the array.",
    },
  },
  {
    prompt: {
      ko: "길이가 저마다 다른 낱말 천 개를 배열에 담으려고 합니다. 칸에 낱말의 주소를 적는 까닭은?",
      en: "A thousand words of different lengths are to go into an array. Why do the cells hold the addresses of the words?",
    },
    choices: [
      {
        ko: "낱말을 읽을 때 한 번에 갈 수 있어서",
        en: "Because a word can then be read in one trip",
      },
      {
        ko: "주소는 크기가 모두 같아 자리를 계산할 수 있어서",
        en: "Because addresses all have one size, so places can be computed",
      },
      {
        ko: "낱말이 메모리에서 서로 붙어 있게 되어서",
        en: "Because the words then stand next to each other in memory",
      },
      { ko: "번호가 범위를 벗어나도 안전해서", en: "Because numbers out of range become safe" },
    ],
    answer: 1,
    explanation: {
      ko: "자리 계산은 칸의 크기가 같아야 맞다. 대신 낱말까지는 칸과 주소, 두 번을 가야 하고 낱말끼리는 흩어져 있을 수 있다.",
      en: "The calculation needs cells of one size. In return, reaching a word takes two trips, and the words themselves may be scattered.",
    },
  },
];
