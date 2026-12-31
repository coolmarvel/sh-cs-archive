// "128글자의 표, ASCII" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ASCII_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "글자 `G` 의 번호는 16진수로 `47` 이다. 글자 `g` 의 번호는 무엇인가?",
      en: "The number of `G` is `47` in hexadecimal. What is the number of `g`?",
    },
    choices: [
      { ko: "`27`", en: "`27`" },
      { ko: "`48`", en: "`48`" },
      { ko: "`67`", en: "`67`" },
      { ko: "`79`", en: "`79`" },
    ],
    answer: 2,
    explanation: {
      ko: "대문자와 소문자의 번호는 어느 글자나 16진수로 `20` 만큼 떨어져 있습니다. `47` 에 `20` 을 더하면 `67` 입니다. `79` 는 십진수 32를 16진수에 그대로 더한 값입니다.",
      en: "A capital and its small letter are always `20` apart in hexadecimal, and `47` plus `20` is `67`. `79` is what you get by adding the decimal 32 to the hexadecimal digits as they stand.",
    },
  },
  {
    prompt: {
      ko: "`banana`, `Zebra`, `apple` 을 `LC_ALL=C sort` 로 세우면 어떤 차례가 되나?",
      en: "What order does `LC_ALL=C sort` give for `banana`, `Zebra` and `apple`?",
    },
    choices: [
      { ko: "`Zebra`, `apple`, `banana`", en: "`Zebra`, `apple`, `banana`" },
      { ko: "`apple`, `banana`, `Zebra`", en: "`apple`, `banana`, `Zebra`" },
      { ko: "`banana`, `apple`, `Zebra`", en: "`banana`, `apple`, `Zebra`" },
      { ko: "`apple`, `Zebra`, `banana`", en: "`apple`, `Zebra`, `banana`" },
    ],
    answer: 0,
    explanation: {
      ko: "번호로만 견주면 대문자(`41` ~ `5A`)가 모두 소문자(`61` ~ `7A`)보다 앞에 섭니다. 사전의 차례로 세우려면 언어의 규칙을 쓰는 로케일을 골라야 합니다.",
      en: "Compared by number alone, every capital (`41` to `5A`) comes before every small letter (`61` to `7A`). For dictionary order you have to choose a locale that uses a language's rules.",
    },
  },
  {
    prompt: {
      ko: "빈 줄의 처음에 커서를 둔 터미널에 `abc`, 백스페이스(`08`), `X` 를 차례로 보냈다. 화면에는 무엇이 보이나?",
      en: "With the cursor at the start of an empty line, a terminal receives `abc`, a backspace (`08`) and `X`. What is on the screen?",
    },
    choices: [
      { ko: "`abcX`", en: "`abcX`" },
      { ko: "`abX c`", en: "`abX c`" },
      { ko: "`ab`", en: "`ab`" },
      { ko: "`abX`", en: "`abX`" },
    ],
    answer: 3,
    explanation: {
      ko: "`08` 은 커서만 한 칸 뒤로 옮깁니다. 커서가 `c` 위에 있을 때 온 `X` 가 그 자리에 덮어써집니다.",
      en: "`08` only moves the cursor back one cell. The cursor is then on `c`, and `X` is written over it.",
    },
  },
  {
    prompt: {
      ko: "어떤 파일에 맨 앞 비트가 1 인 바이트가 하나 있다. 이것으로 알 수 있는 것은 무엇인가?",
      en: "A file contains one byte whose first bit is 1. What does that tell you?",
    },
    choices: [
      { ko: "파일에 한글이 들어 있다", en: "The file has Korean in it" },
      {
        ko: "ASCII 글자만 적힌 파일이 아니다",
        en: "The file is not made of ASCII characters alone",
      },
      { ko: "파일이 망가졌다", en: "The file is damaged" },
      { ko: "파일에 제어 문자가 들어 있다", en: "The file has a control character in it" },
    ],
    answer: 1,
    explanation: {
      ko: "ASCII 의 번호는 일곱 비트라 바이트에 적으면 맨 앞이 늘 0 입니다. 1 이라면 다른 표로 적은 글자이거나 글이 아닌 자료이고, 무엇인지는 그 바이트 하나로 알 수 없습니다.",
      en: "An ASCII number takes seven bits, so its byte always starts with 0. A 1 means a letter from some other table, or data that is not text at all, and that one byte cannot say which.",
    },
  },
];
