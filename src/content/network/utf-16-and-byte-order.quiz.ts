// "UTF-16 과 바이트의 차례" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UTF_16_AND_BYTE_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "'한' 의 번호는 `U+D55C` 다. 작은 쪽부터 적는 UTF-16LE 로는 어떤 바이트가 되나?",
      en: "한 is number `U+D55C`. Which bytes does UTF-16LE, which writes the little end first, give?",
    },
    choices: [
      { ko: "`D5 5C`", en: "`D5 5C`" },
      { ko: "`ED 95 9C`", en: "`ED 95 9C`" },
      { ko: "`5C D5`", en: "`5C D5`" },
      { ko: "`C5 5D`", en: "`C5 5D`" },
    ],
    answer: 2,
    explanation: {
      ko: "바이트의 차례만 바뀌고 바이트 안의 16진수 두 자리는 그대로입니다. `D5 5C` 는 큰 쪽부터 적은 UTF-16BE, `ED 95 9C` 는 UTF-8 입니다.",
      en: "Only the order of the bytes changes, not the two hexadecimal digits inside each byte. `D5 5C` is UTF-16BE, with the big end first, and `ED 95 9C` is UTF-8.",
    },
  },
  {
    prompt: {
      ko: "`maxlength` 가 10인 웹 입력칸에 그림 문자 `U+1F600` 만 넣는다. 몇 개까지 한도 안에 드나?",
      en: "A web input box has `maxlength` set to 10. If you enter only the emoji `U+1F600`, how many fit within the limit?",
    },
    choices: [
      { ko: "5개", en: "5" },
      { ko: "10개", en: "10" },
      { ko: "2개", en: "2" },
      { ko: "하나도 들지 않는다", en: "None" },
    ],
    answer: 0,
    explanation: {
      ko: "`maxlength` 는 UTF-16 의 칸을 셉니다. `U+1F600` 은 두 칸이라 다섯 개면 열 칸입니다. 2개는 UTF-8 의 바이트로 세었을 때의 답입니다.",
      en: "`maxlength` counts UTF-16 units. `U+1F600` takes two, so five of them make ten. The answer 2 would be right if UTF-8 bytes were counted.",
    },
  },
  {
    prompt: {
      ko: "UTF-16 으로 된 글을 칸 단위로 둘로 잘랐더니 뒤 조각이 `DE00` 으로 시작한다. 무슨 일이 일어났나?",
      en: "A UTF-16 text was cut in two by units, and the second piece starts with `DE00`. What happened?",
    },
    choices: [
      {
        ko: "한글 한 글자의 가운데를 잘랐다",
        en: "The cut went through a Korean letter",
      },
      { ko: "뒤 조각이 빈칸으로 시작한다", en: "The second piece starts with a space" },
      { ko: "앞 조각에 BOM 이 들어갔다", en: "A BOM ended up in the first piece" },
      {
        ko: "두 칸짜리 글자의 가운데를 잘랐다",
        en: "The cut went through a two-unit character",
      },
    ],
    answer: 3,
    explanation: {
      ko: "`DC00` ~ `DFFF` 는 짝의 뒤 칸에만 쓰는 값입니다. 한글은 한 칸이라 칸 단위로는 갈라지지 않습니다. 앞 칸이 앞 조각에 남았으니, 자르는 자리를 한 칸 앞으로 옮겨야 합니다.",
      en: "Values from `DC00` to `DFFF` are used only for the second unit of a pair. A Korean letter is one unit, so cutting by units never splits it. The first unit of the pair was left in the other piece, so the cut has to move back by one unit.",
    },
  },
  {
    prompt: {
      ko: "UTF-16 으로 적은 영어 글을 열었더니 글자 수는 그대로인데 모두 한자로 보인다. 가장 먼저 의심할 것은?",
      en: "You open an English text written in UTF-16. The number of characters is right, but they are all Chinese characters. What do you suspect first?",
    },
    choices: [
      { ko: "글꼴에 영문자의 모양이 없다", en: "The font has no shapes for Latin letters" },
      {
        ko: "바이트의 차례를 거꾸로 읽었다",
        en: "The bytes were read in the wrong order",
      },
      { ko: "파일의 뒷부분이 잘렸다", en: "The end of the file was cut off" },
      { ko: "UTF-8 로 읽었다", en: "It was read as UTF-8" },
    ],
    answer: 1,
    explanation: {
      ko: "영문자의 번호 `0041` ~ `007A` 를 뒤집으면 한자가 모인 `4100` ~ `7A00` 이 됩니다. UTF-8 로 읽었다면 영문자는 그대로 보이고 사이에 `00` 이 끼었을 것입니다.",
      en: "Swapping the bytes of `0041` to `007A`, the Latin letters, gives `4100` to `7A00`, which is full of Chinese characters. Read as UTF-8, the letters would look right, with a `00` between them.",
    },
  },
];
