// "ss 로 병목 찾기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SS_TCP_INFO_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "보내는 쪽 ss 에 notsent:3000000 과 rwnd_limited:9500ms(96.0%) 가 보인다. 어디부터 볼까?",
      en: "ss on the sender shows notsent:3000000 and rwnd_limited:9500ms(96.0%). Where do you look first?",
    },
    choices: [
      { ko: "보내는 앱이 왜 늦게 쓰는지", en: "Why the writing app is late" },
      { ko: "길에서 왜 잃는지", en: "Why the road loses segments" },
      { ko: "받는 앱이 왜 늦게 읽는지", en: "Why the reading app is late" },
      { ko: "혼잡 제어를 BBR 로 바꿀지", en: "Whether to switch to BBR" },
    ],
    answer: 2,
    explanation: {
      ko: "보낼 것은 밀려 있고 시간의 96% 를 받는 창에 막혔다. 상대 기계에서 Recv-Q 가 쌓여 있는지, 앱이 무엇을 하느라 안 읽는지 본다.",
      en: "Data is waiting, and 96% of the time the receive window was in the way. Check Recv-Q on the peer and what keeps that app from reading.",
    },
  },
  {
    prompt: {
      ko: "느린 연결인데 notsent 가 없고 cwnd:40 에 unacked:2 다. 가장 그럴듯한 것은?",
      en: "A connection is slow, there is no notsent, and it shows cwnd:40 and unacked:2. What is most likely?",
    },
    choices: [
      { ko: "보내는 앱이 자료를 적게 준다", en: "The writing app supplies too little data" },
      { ko: "받는 버퍼가 꽉 찼다", en: "The receive buffer is full" },
      { ko: "길이 붐빈다", en: "The road is crowded" },
      { ko: "창 탐색이 돌고 있다", en: "Window probes are running" },
    ],
    answer: 0,
    explanation: {
      ko: "마흔을 보낼 수 있는데 둘만 나가 있고 밀린 것도 없다. TCP 는 더 달라는 상태다. 데이터베이스 조회처럼 앱이 기다리는 일을 찾아본다.",
      en: "Forty could be out, only two are, and nothing is waiting. TCP would take more. Look for what the app is waiting for, such as a database query.",
    },
  },
  {
    prompt: {
      ko: "retrans:3/120 은 무슨 뜻일까?",
      en: "What does retrans:3/120 mean?",
    },
    choices: [
      { ko: "조각 120 개 가운데 3 개를 잃었다", en: "3 of 120 segments were lost" },
      {
        ko: "지금 다시 보내 놓은 것이 3 개, 지금까지 모두 120 번 다시 보냈다",
        en: "3 resent segments are under way now, and 120 were resent in all",
      },
      { ko: "3초 동안 120번 다시 보냈다", en: "120 resends within 3 seconds" },
      { ko: "앞으로 3번 더, 많아야 120번 다시 보낸다", en: "3 more resends, 120 at most" },
    ],
    answer: 1,
    explanation: {
      ko: "뒤의 수는 연결이 생긴 뒤로 쌓인 합이다. 손실률이 아니라서, 몇 초 간격으로 두 번 보고 얼마나 늘었는지 견준다.",
      en: "The second number has been adding up since the connection began. It is not a loss rate, so look twice, a few seconds apart, and compare.",
    },
  },
];
