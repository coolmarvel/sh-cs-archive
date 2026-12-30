// "느린 페이지 재기: 어느 칸이 길어졌나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SLOW_PAGE_TIMING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`curl` 이 이름 0.02, 연결 0.12, 열쇠 0.22, 첫 바이트 0.92, 끝 0.95초를 적었다. 먼저 볼 곳은?",
      en: "`curl` noted name 0.02, connect 0.12, keys 0.22, first byte 0.92 and total 0.95 seconds. Where do you look first?",
    },
    choices: [
      {
        ko: "페이지의 크기. 끝이 0.95초로 가장 크다",
        en: "The page size, because the total of 0.95 is the largest",
      },
      {
        ko: "서버까지의 거리. 연결에 0.12초가 걸렸다",
        en: "The distance to the server, because connecting took 0.12 seconds",
      },
      { ko: "앱. 요청 칸이 0.7초다", en: "The app, because the request part is 0.7 seconds" },
      {
        ko: "인증서. 열쇠에 0.22초가 걸렸다",
        en: "The certificate, because the keys took 0.22 seconds",
      },
    ],
    answer: 2,
    explanation: {
      ko: "시각은 모두 처음부터 잰 것이라 빼야 합니다. 0.92 - 0.22 = 0.7초이고, 왕복 0.1초를 빼도 0.6초를 서버가 썼습니다.",
      en: "All of the times count from the start, so they have to be subtracted. 0.92 - 0.22 = 0.7 seconds, and even without the 0.1 second round trip the server used 0.6.",
    },
  },
  {
    prompt: {
      ko: "같은 페이지를 다른 나라에서 재니 이름만 그대로이고 연결, 열쇠, 요청, 나머지가 저마다 150 ms 쯤 길어졌다. 까닭으로 알맞은 것은?",
      en: "Measured from another country, the name part is the same, but connect, keys, request and rest each grew by about 150 ms. What is the likely cause?",
    },
    choices: [
      { ko: "서버까지의 왕복이 길다", en: "The round trip to the server is longer" },
      { ko: "앱이 느려졌다", en: "The app became slower" },
      { ko: "페이지가 커졌다", en: "The page became larger" },
      { ko: "리졸버가 멀다", en: "The resolver is far away" },
    ],
    answer: 0,
    explanation: {
      ko: "네 칸에 모두 들어 있는 것은 서버까지의 왕복입니다. 앱이 느리면 요청만, 페이지가 크면 나머지만 길어집니다.",
      en: "What all four parts contain is the round trip to the server. A slow app makes only the request grow, and a large page only the rest.",
    },
  },
  {
    prompt: {
      ko: "연결 칸이 100 ms, 요청 칸이 180 ms 다. 서버가 일한 시간은 어림으로 얼마인가?",
      en: "The connect part is 100 ms and the request part is 180 ms. Roughly how long did the server work?",
    },
    choices: [
      { ko: "180 ms", en: "180 ms" },
      { ko: "280 ms", en: "280 ms" },
      { ko: "100 ms", en: "100 ms" },
      { ko: "80 ms", en: "80 ms" },
    ],
    answer: 3,
    explanation: {
      ko: "요청 칸에는 왕복 하나가 들어 있습니다. 연결 칸이 왕복 하나이니 180 에서 100 을 뺍니다.",
      en: "The request part holds one round trip. The connect part is one round trip, so take 100 off 180.",
    },
  },
  {
    prompt: {
      ko: "200 kB 페이지를 gzip 으로 줄여 40 kB 로 보내기로 했다. 가장 많이 짧아질 칸은?",
      en: "You start sending a 200 kB page as 40 kB with gzip. Which part gets shorter the most?",
    },
    choices: [
      { ko: "이름", en: "Name" },
      { ko: "나머지", en: "Rest" },
      { ko: "연결", en: "Connect" },
      { ko: "열쇠", en: "Keys" },
    ],
    answer: 1,
    explanation: {
      ko: "줄어든 것은 받을 양입니다. 첫 바이트가 온 뒤로 나눠 받던 왕복이 줄어 나머지 칸이 짧아집니다.",
      en: "What shrank is the amount to receive. Fewer round trips are needed after the first byte, so the rest gets shorter.",
    },
  },
];
