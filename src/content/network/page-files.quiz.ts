// "페이지에 딸린 파일: 언제 찾아 언제 받나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PAGE_FILES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`bg.png` 의 이름은 site.css 안에만 적혀 있다. 브라우저가 이 그림을 청할 수 있는 가장 이른 때는?",
      en: "The name `bg.png` is written only inside site.css. When is the earliest the browser can ask for this picture?",
    },
    choices: [
      { ko: "HTML 의 첫 줄을 읽었을 때", en: "When it reads the first line of the HTML" },
      { ko: "site.css 를 청했을 때", en: "When it asks for site.css" },
      { ko: "HTML 이 다 왔을 때", en: "When the whole HTML has arrived" },
      { ko: "site.css 가 왔을 때", en: "When site.css has arrived" },
    ],
    answer: 3,
    explanation: {
      ko: "이름을 모르는 파일은 청할 수 없습니다. site.css 를 받아 열어 보아야 bg.png 라는 이름이 보입니다.",
      en: "A file cannot be asked for before its name is known. The name bg.png shows up only once site.css is here and opened.",
    },
  },
  {
    prompt: {
      ko: "왕복이 100 ms 이고 연결 여섯이 이미 열려 있다. HTTP/1.1 로 작은 그림 18개를 받으면 셈으로 얼마나 걸리나?",
      en: "The round trip is 100 ms and six connections are already open. By calculation, how long do 18 small pictures take with HTTP/1.1?",
    },
    choices: [
      { ko: "100 ms", en: "100 ms" },
      { ko: "300 ms", en: "300 ms" },
      { ko: "600 ms", en: "600 ms" },
      { ko: "1,800 ms", en: "1,800 ms" },
    ],
    answer: 1,
    explanation: {
      ko: "연결마다 한 번에 하나씩이니 왕복 한 번에 여섯입니다. 18개면 세 번, 300 ms 입니다.",
      en: "Each connection takes one at a time, so one round trip brings six. 18 pictures need three, which is 300 ms.",
    },
  },
  {
    prompt: {
      ko: '페이지에 `<img src="a.png">` 와 `<a href="b.html">` 이 있다. 페이지를 열 때 브라우저가 HTML 을 읽자마자 청하는 것은?',
      en: 'A page has `<img src="a.png">` and `<a href="b.html">`. Which does the browser ask for as soon as it reads the HTML?',
    },
    choices: [
      { ko: "`a.png` 만", en: "Only `a.png`" },
      { ko: "`b.html` 만", en: "Only `b.html`" },
      { ko: "둘 다", en: "Both" },
      { ko: "둘 다 청하지 않는다", en: "Neither" },
    ],
    answer: 0,
    explanation: {
      ko: "그림은 이 페이지를 그리는 데 필요합니다. a 는 다른 페이지로 가는 링크라 누를 때 청합니다.",
      en: "The picture is needed to draw this page. The a element is a link to another page, which is asked for when it is pressed.",
    },
  },
  {
    prompt: {
      ko: "CSS 안에 적힌 글꼴이 늦게 와서 HTML 에 `preload` 를 적었다. 빨라지는 까닭은?",
      en: "A font named inside the CSS came late, so you added a `preload` line to the HTML. Why does it get faster?",
    },
    choices: [
      { ko: "글꼴 파일이 작아진다", en: "The font file gets smaller" },
      { ko: "글꼴이 HTML 안에 담겨 온다", en: "The font comes inside the HTML" },
      {
        ko: "CSS 를 기다리지 않고 이름을 알게 된다",
        en: "The name is known without waiting for the CSS",
      },
      { ko: "글꼴을 받지 않아도 된다", en: "The font does not have to be received" },
    ],
    answer: 2,
    explanation: {
      ko: "받는 양은 그대로입니다. HTML 을 읽을 때 이름을 알게 되어 CSS 와 함께 청하므로 왕복이 줄어듭니다.",
      en: "The amount received is the same. The name is known while reading the HTML, so the font is asked for along with the CSS and a round trip is saved.",
    },
  },
];
