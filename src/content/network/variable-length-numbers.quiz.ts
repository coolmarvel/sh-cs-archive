// "작은 수는 짧게 적기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const VARIABLE_LENGTH_NUMBERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "바이트마다 일곱 비트를 수에 쓰고 맨 앞 비트로 이어짐을 알리는 방법으로 200 을 적으면 몇 바이트인가?",
      en: "Each byte gives seven bits to the number, and its first bit says whether more follows. How many bytes does 200 take?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
    ],
    answer: 1,
    explanation: {
      ko: "200 은 여덟 비트라 일곱 비트에 들어가지 않습니다. 한 바이트에는 127 까지만 담기므로 `C8 01` 의 두 바이트가 됩니다. 여덟 비트를 다 쓰는 바이트라면 하나로 될 수입니다.",
      en: "200 needs eight bits, which don't fit into seven. One byte only goes up to 127, so it takes the two bytes `C8 01`. In a byte that uses all eight bits for the number, one would be enough.",
    },
  },
  {
    prompt: {
      ko: "같은 방법으로 수를 이어 적은 바이트가 `96 01 05` 다. 어떤 수들인가?",
      en: "Numbers written this way, one after another, give the bytes `96 01 05`. Which numbers are they?",
    },
    choices: [
      { ko: "150, 1, 5", en: "150, 1, 5" },
      { ko: "22, 1, 5", en: "22, 1, 5" },
      { ko: "하나뿐이고 5 로 끝난다", en: "Just one, ending in 5" },
      { ko: "150, 5", en: "150, 5" },
    ],
    answer: 3,
    explanation: {
      ko: "`96` 의 맨 앞 비트는 1 이라 `01` 까지가 한 수이고, 22 + 1 x 128 = 150 입니다. `01` 은 맨 앞 비트가 0 이라 거기서 끝나고, `05` 는 새 수입니다.",
      en: "The first bit of `96` is 1, so the number runs through `01`: 22 + 1 x 128 = 150. The first bit of `01` is 0, so it ends there, and `05` is a new number.",
    },
  },
  {
    prompt: {
      ko: "늘 4바이트로 적던 수를 이 방법으로 바꾸었더니 파일이 오히려 커졌다. 어떤 수였을까?",
      en: "Numbers that were always written in 4 bytes were switched to this method, and the file got bigger. What kind of numbers were they?",
    },
    choices: [
      { ko: "32비트를 고르게 쓰는 해시 값", en: "Hash values spread evenly over 32 bits" },
      { ko: "사람의 나이", en: "People's ages" },
      { ko: "장바구니에 담은 개수", en: "The number of items in a cart" },
      { ko: "대부분 0 인 값", en: "Values that are mostly 0" },
    ],
    answer: 0,
    explanation: {
      ko: "268,435,455 보다 큰 수는 다섯 바이트가 됩니다. 32비트를 고르게 쓰면 열여섯 가운데 열다섯이 그렇습니다. 나머지 셋은 거의 한 바이트로 끝나는 수입니다.",
      en: "Numbers above 268,435,455 take five bytes, and when 32 bits are used evenly, that is fifteen out of sixteen. The other three are numbers that nearly always fit in one byte.",
    },
  },
  {
    prompt: {
      ko: "지그재그로 적었다고 약속한 자리에 `03` 이 있다. 원래의 수는?",
      en: "A place agreed to hold ZigZag numbers contains `03`. What was the original number?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "-3", en: "-3" },
      { ko: "-2", en: "-2" },
      { ko: "1", en: "1" },
    ],
    answer: 2,
    explanation: {
      ko: "번호는 0, -1, 1, -2, 2 의 차례로 0 부터 매깁니다. 번호 3 은 -2 입니다. 홀수 번호는 모두 음수입니다.",
      en: "The numbering starts at 0 and goes 0, -1, 1, -2, 2. Number 3 is -2. All the odd ones are negative.",
    },
  },
];
