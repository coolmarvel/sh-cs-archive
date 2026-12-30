// "첫 방문: 페이지가 오기까지 왕복 네 번" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const FIRST_VISIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이름 묻기 40 ms, 웹 서버까지 왕복 200 ms, 앱 100 ms 다. 30 kB 페이지를 HTTP/2 와 TLS 1.3 으로 처음 열면 몇 ms 쯤 걸리나?",
      en: "Asking for the name takes 40 ms, a round trip to the web server 200 ms, the app 100 ms. About how long does a first visit to a 30 kB page take over HTTP/2 with TLS 1.3?",
    },
    choices: [
      { ko: "340 ms", en: "340 ms" },
      { ko: "540 ms", en: "540 ms" },
      { ko: "740 ms", en: "740 ms" },
      { ko: "940 ms", en: "940 ms" },
    ],
    answer: 3,
    explanation: {
      ko: "40 + 4 x 200 + 100 = 940 입니다. 연결, 열쇠, 요청, 나머지에 왕복이 한 번씩 듭니다.",
      en: "40 + 4 x 200 + 100 = 940. Connecting, agreeing on keys, the request and the rest take one round trip each.",
    },
  },
  {
    prompt: {
      ko: "페이지를 달라는 요청이 떠나기 전에, 브라우저는 웹 서버와 몇 번 오갔나? (HTTP/2, TLS 1.3)",
      en: "Before the request for the page leaves, how many round trips has the browser made to the web server? (HTTP/2, TLS 1.3)",
    },
    choices: [
      { ko: "한 번도 없다", en: "None" },
      { ko: "두 번. 연결과 열쇠 맞추기", en: "Two: connecting and agreeing on keys" },
      { ko: "세 번. 이름 묻기까지", en: "Three, counting the name" },
      { ko: "네 번", en: "Four" },
    ],
    answer: 1,
    explanation: {
      ko: "이름은 DNS 에 묻는 것이라 웹 서버와는 상관없습니다. 웹 서버와는 연결 한 번, 열쇠 한 번을 오간 다음에야 요청이 떠납니다.",
      en: "The name is asked of DNS, not of the web server. With the web server there is one round trip to connect and one for the keys, and only then does the request leave.",
    },
  },
  {
    prompt: {
      ko: "왕복이 300 ms 인 먼 나라 사용자가 느리다고 한다. 앱은 60 ms 걸린다. 가장 크게 줄이는 방법은?",
      en: "Users in a faraway country, 300 ms per round trip, say the site is slow. The app takes 60 ms. What helps most?",
    },
    choices: [
      { ko: "그 나라 가까이에 서버나 사본을 둔다", en: "Put a server or a copy near that country" },
      { ko: "앱을 두 배 빠르게 고친다", en: "Make the app twice as fast" },
      { ko: "페이지의 글을 조금 줄인다", en: "Shorten the text on the page a little" },
      { ko: "서버의 메모리를 늘린다", en: "Give the server more memory" },
    ],
    answer: 0,
    explanation: {
      ko: "왕복 네 번이 1200 ms 입니다. 왕복이 20 ms 로 짧아지면 80 ms 가 됩니다. 앱을 두 배 빠르게 해도 30 ms 만 줄어듭니다.",
      en: "Four round trips take 1200 ms. With a 20 ms round trip they take 80 ms. Making the app twice as fast saves only 30 ms.",
    },
  },
  {
    prompt: {
      ko: "첫 글자는 440 ms 에 왔는데 다 받은 것은 540 ms 였다. 그 100 ms 는 무엇인가?",
      en: "The first byte came at 440 ms, but the page was complete at 540 ms. What were those 100 ms?",
    },
    choices: [
      { ko: "앱이 나머지 글을 만드는 시간", en: "The app writing the rest of the text" },
      { ko: "인증서를 다시 확인하는 시간", en: "Checking the certificate again" },
      {
        ko: "받았다는 말이 가고 나머지가 오는 왕복 한 번",
        en: "One round trip: word that it arrived goes out, the rest comes back",
      },
      { ko: "이름을 다시 묻는 시간", en: "Asking for the name again" },
    ],
    answer: 2,
    explanation: {
      ko: "서버는 처음에 조각 열 개쯤만 보내고 기다립니다. 받았다는 말이 닿아야 나머지를 보내므로 왕복이 한 번 더 듭니다.",
      en: "At first the server sends only about ten segments and waits. It sends the rest once it hears they arrived, which costs one more round trip.",
    },
  },
];
