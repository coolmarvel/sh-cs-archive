// "TIME-WAIT: 먼저 닫은 쪽" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TIME_WAIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "마지막 ACK 를 보낸 쪽이 바로 사라지지 않고 기다리는 까닭은?",
      en: "Why does the side that sent the last ACK wait instead of vanishing at once?",
    },
    choices: [
      {
        ko: "상대가 남은 데이터를 마저 보낼 수 있게",
        en: "So the peer can send its remaining data",
      },
      {
        ko: "같은 포트를 남이 못 쓰게 맡아 두려고",
        en: "To hold the port so nobody else can use it",
      },
      {
        ko: "상대 앱이 close 를 부르기를 기다리려고",
        en: "To wait for the peer's app to call close",
      },
      {
        ko: "그 ACK 가 사라져 FIN 이 다시 오면 또 답하려고",
        en: "To answer again if that ACK is lost and the FIN comes back",
      },
    ],
    answer: 3,
    explanation: {
      ko: "확인을 못 받은 상대는 FIN 을 다시 보낸다. 기록이 남아 있어야 답할 수 있고, 잊었다면 RST 로 답해 상대는 확인 대신 리셋으로 끝난다. 상대는 이미 FIN 을 보냈으니 더 올 데이터는 없다.",
      en: "A peer that gets no ACK sends its FIN again. Only with the record still there can it be answered; having forgotten, the side would answer RST, and the peer would end with a reset instead of its ACK. The peer has already sent its FIN, so no more data is coming.",
    },
  },
  {
    prompt: {
      ko: "웹 서버에서 TIME-WAIT 이 3천 개 보인다. 맞는 판단은?",
      en: "A web server shows 3,000 TIME-WAIT sockets. What is the right reading?",
    },
    choices: [
      {
        ko: "서버가 먼저 닫는 짧은 연결이 많다. 60초 뒤면 사라진다",
        en: "There are many short connections the server closes first. They go away after 60 seconds",
      },
      {
        ko: "앱이 소켓을 닫지 않는 버그가 있다",
        en: "The app has a bug and does not close its sockets",
      },
      { ko: "손님들이 공격하고 있다", en: "The clients are attacking" },
      { ko: "커널이 고장 났다", en: "The kernel is broken" },
    ],
    answer: 0,
    explanation: {
      ko: "TIME-WAIT 은 정상으로 닫힌 연결의 마지막 단계다. 닫지 않는 버그는 CLOSE-WAIT 로 나타난다. 줄이고 싶으면 연결을 다시 쓴다.",
      en: "TIME-WAIT is the last stage of a connection that closed properly. A missing close shows up as CLOSE-WAIT. To have fewer, reuse connections.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 tcp_fin_timeout 을 30으로 줄였다. TIME-WAIT 의 길이는?",
      en: "On Linux you lower tcp_fin_timeout to 30. How long is TIME-WAIT now?",
    },
    choices: [
      { ko: "30초", en: "30 seconds" },
      { ko: "그대로 60초", en: "Still 60 seconds" },
      { ko: "15초", en: "15 seconds" },
      { ko: "0초", en: "0 seconds" },
    ],
    answer: 1,
    explanation: {
      ko: "tcp_fin_timeout 은 앱이 손을 뗀 연결이 상대의 FIN 을 기다리는 시간, 곧 FIN-WAIT-2 의 한도다. TIME-WAIT 의 60초는 커널 소스의 상수다.",
      en: "tcp_fin_timeout limits how long a connection the app has let go of waits for the peer's FIN, that is FIN-WAIT-2. The 60 seconds of TIME-WAIT are a constant in the kernel source.",
    },
  },
];
