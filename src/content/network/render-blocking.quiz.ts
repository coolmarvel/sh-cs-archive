// "화면이 뜨는 때: CSS 와 스크립트가 붙잡는 까닭" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RENDER_BLOCKING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HTML 은 100 ms, CSS 는 400 ms, 사진은 900 ms 에 다 왔다. 스크립트는 없다. 글이 화면에 뜨는 것은 언제쯤인가?",
      en: "The HTML has fully arrived at 100 ms, the CSS at 400 ms and a photo at 900 ms. There is no script. About when does the text appear on the screen?",
    },
    choices: [
      { ko: "100 ms", en: "100 ms" },
      { ko: "400 ms", en: "400 ms" },
      { ko: "900 ms", en: "900 ms" },
      { ko: "1,400 ms", en: "1,400 ms" },
    ],
    answer: 1,
    explanation: {
      ko: "브라우저는 CSS 가 올 때까지 그리지 않습니다. 사진은 기다리지 않고, 온 다음에 자리를 채웁니다.",
      en: "The browser draws nothing until the CSS is here. It does not wait for the photo, which is filled in when it arrives.",
    },
  },
  {
    prompt: {
      ko: "`b.js` 는 `a.js` 가 준비해 둔 것을 쓴다. 둘을 `<head>` 에 적으면서 화면을 막지 않고 차례도 지키려면?",
      en: "`b.js` uses something that `a.js` prepares, and both are written in the `<head>`. How do you write them so that neither holds back the page and the order is kept?",
    },
    choices: [
      { ko: "둘 다 `async` 를 붙이고 a 를 먼저 적는다", en: "Give both `async`, with a first" },
      { ko: "둘 다 그냥 적고 a 를 먼저 적는다", en: "Write both plainly, with a first" },
      { ko: "a 에만 `async` 를 붙인다", en: "Give only a `async`" },
      { ko: "둘 다 `defer` 를 붙이고 a 를 먼저 적는다", en: "Give both `defer`, with a first" },
    ],
    answer: 3,
    explanation: {
      ko: "defer 는 적힌 차례를 지킵니다. async 는 먼저 온 것부터 돌아 b 가 앞설 수 있고, 그냥 적으면 화면을 막습니다.",
      en: "defer keeps the order written. async runs whichever arrives first, so b may come before a, and plain scripts hold back the page.",
    },
  },
  {
    prompt: {
      ko: "크로미움이 스크립트 줄에서 멈춰 서 있다. 그동안 하는 일은?",
      en: "Chromium has stopped at a script. What does it do in the meantime?",
    },
    choices: [
      {
        ko: "아래 줄을 훑어 파일을 미리 청한다",
        en: "It looks ahead and asks for files named below",
      },
      { ko: "아래 줄까지 화면에 그린다", en: "It draws the lines below on the screen" },
      { ko: "모든 연결을 닫고 기다린다", en: "It closes every connection and waits" },
      { ko: "스크립트를 건너뛰고 나중에 돌린다", en: "It skips the script and runs it later" },
    ],
    answer: 0,
    explanation: {
      ko: "읽기는 멈추지만 이름만 미리 뽑아 청해 둡니다. 그래서 스크립트가 돈 다음에는 아래의 파일이 이미 와 있기도 합니다.",
      en: "Reading stops, but it picks out names ahead of time and asks for them. So files named below may already be there when the script has run.",
    },
  },
  {
    prompt: {
      ko: "늦게 오는 스크립트에 `defer` 를 붙였더니 화면이 0.5초 일찍 떴다. 그대로인 것은?",
      en: "You gave a late script `defer` and the page appeared half a second sooner. What stayed the same?",
    },
    choices: [
      { ko: "화면이 비어 있던 시간", en: "How long the screen was blank" },
      { ko: "아래 줄을 읽기 시작한 때", en: "When the lines below began to be read" },
      { ko: "스크립트가 도착한 때", en: "When the script arrived" },
      { ko: "글이 처음 보인 때", en: "When the text was first seen" },
    ],
    answer: 2,
    explanation: {
      ko: "defer 는 파일을 빨리 받게 하지 않습니다. 기다리는 동안 멈추지 않고 읽고 그리게 할 뿐입니다.",
      en: "defer does not make the file arrive sooner. It only lets the browser keep reading and drawing while it waits.",
    },
  },
];
