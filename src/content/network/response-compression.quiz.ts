// "줄여서 보내기: gzip 이 되풀이를 없애는 법" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RESPONSE_COMPRESSION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "브라우저가 gzip 으로 온 CSS 를 풀었다. 서버에 있는 원래 파일과 견주면?",
      en: "The browser undoes a CSS file that came with gzip. How does it compare with the original on the server?",
    },
    choices: [
      { ko: "빈칸과 줄바꿈이 빠져 있다", en: "Spaces and line breaks are missing" },
      { ko: "쓰지 않는 규칙이 빠져 있다", en: "Unused rules are missing" },
      { ko: "한 글자도 다르지 않다", en: "Not one letter is different" },
      { ko: "되풀이된 부분이 한 번만 남는다", en: "Repeated parts are left only once" },
    ],
    answer: 2,
    explanation: {
      ko: "gzip 은 버리지 않고 짧게 적을 뿐입니다. 가리킴을 따라 베끼면 원래 글이 그대로 돌아옵니다.",
      en: "gzip throws nothing away; it only writes things more briefly. Copying what the pointers say gives back the original text.",
    },
  },
  {
    prompt: {
      ko: "`ab` 를 적은 다음 토막에 “2칸 앞에서 6자” 라고 적혀 있다. 풀면?",
      en: "After `ab`, the next piece says “2 back, 6 long”. What does it become?",
    },
    choices: [
      { ko: "`abababab`", en: "`abababab`" },
      { ko: "`abab`", en: "`abab`" },
      { ko: "`ababab`", en: "`ababab`" },
      {
        ko: "풀 수 없다. 앞에 두 글자뿐이다",
        en: "It cannot be undone. There are only two letters before it",
      },
    ],
    answer: 0,
    explanation: {
      ko: "한 글자씩 베끼면 막 베낀 글자도 앞의 글이 됩니다. ab 뒤에 여섯 자가 더 붙어 모두 여덟 자입니다.",
      en: "Copy one letter at a time and each copied letter becomes earlier text. Six more letters follow ab, so there are eight in all.",
    },
  },
  {
    prompt: {
      ko: "서버에 Brotli 와 gzip 으로 줄여 둔 파일이 하나씩 있다. 브라우저가 `Accept-Encoding: gzip` 을 보냈다. 브라우저가 풀 수 있으면서 가장 적게 보내는 것은?",
      en: "The server keeps one copy compressed with Brotli and one with gzip. The browser sent `Accept-Encoding: gzip`. Which answer is the smallest one it can undo?",
    },
    choices: [
      { ko: "Brotli 파일", en: "The Brotli copy" },
      { ko: "줄이지 않은 파일", en: "The file without compression" },
      {
        ko: "Brotli 로 줄인 것을 다시 gzip 으로 줄인 파일",
        en: "The Brotli copy compressed again with gzip",
      },
      { ko: "gzip 파일", en: "The gzip copy" },
    ],
    answer: 3,
    explanation: {
      ko: "브라우저가 풀 줄 안다고 적은 것은 gzip 뿐입니다. 더 작더라도 Brotli 로 보내면 읽지 못합니다.",
      en: "gzip is the only method the browser said it can undo. A Brotli answer would be smaller, but the browser could not read it.",
    },
  },
  {
    prompt: {
      ko: "gzip 을 켰더니 HTML 은 5분의 1이 되었는데 `woff2` 글꼴은 그대로다. 까닭은?",
      en: "With gzip on, the HTML shrank to a fifth but the `woff2` font stayed the same size. Why?",
    },
    choices: [
      { ko: "글꼴은 브라우저가 풀지 못한다", en: "The browser cannot undo it for fonts" },
      {
        ko: "이미 줄여 둔 형식이라 되풀이가 남아 있지 않다",
        en: "The format is already compressed, so no repeats are left",
      },
      { ko: "글꼴은 언제나 한 조각에 들어간다", en: "A font always fits into one segment" },
      { ko: "32 kB 가 넘어서 줄일 수 없다", en: "It is over 32 kB, so it cannot be compressed" },
    ],
    answer: 1,
    explanation: {
      ko: "gzip 이 줄이는 것은 되풀이입니다. woff2 는 안에서 이미 Brotli 로 줄여 두어 더 줄일 것이 없습니다.",
      en: "What gzip removes is repeats. Inside woff2 the data is already compressed with Brotli, so there is nothing left to remove.",
    },
  },
];
