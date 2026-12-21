// "창 0 과 창 탐색" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ZERO_WINDOW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "창이 다시 열렸다고 알리는 ACK 를 길에서 잃었다. 그래도 연결이 멈추지 않는 까닭은?",
      en: "The ACK that announces a reopened window is lost. Why does the connection not freeze?",
    },
    choices: [
      {
        ko: "받는 쪽이 그 ACK 를 시간이 되면 다시 보낸다",
        en: "The receiver resends that ACK after a while",
      },
      { ko: "라우터가 사본을 들고 있다", en: "A router keeps a copy of it" },
      {
        ko: "보내는 쪽이 창 탐색을 보내 물어본다",
        en: "The sender asks with a window probe",
      },
      { ko: "창은 1초가 지나면 저절로 열린다", en: "The window opens by itself after a second" },
    ],
    answer: 2,
    explanation: {
      ko: "자료 없는 ACK 는 다시 보내지 않는다. persist 타이머가 끝나면 보내는 쪽이 탐색을 보내고, 그 답에 지금 창이 적혀 온다.",
      en: "An ACK without data is not resent. When the persist timer runs out, the sender probes, and the answer carries the current window.",
    },
  },
  {
    prompt: {
      ko: "첫 탐색까지 0.25초를 기다렸고 답이 계속 창 0 이다. 넷째 탐색은 셋째 탐색에서 얼마 뒤에 나갈까?",
      en: "The wait before the first probe was 0.25 s, and every answer is window 0. How long after the third probe does the fourth one go?",
    },
    choices: [
      { ko: "2초", en: "2 s" },
      { ko: "0.25초", en: "0.25 s" },
      { ko: "0.75초", en: "0.75 s" },
      { ko: "1초", en: "1 s" },
    ],
    answer: 0,
    explanation: {
      ko: "기다림이 0.25, 0.5, 1, 2초로 두 배씩 늘어난다. 넷째 탐색 앞의 기다림은 2초다.",
      en: "The waits double: 0.25, 0.5, 1 and 2 seconds. The one before the fourth probe is 2 s.",
    },
  },
  {
    prompt: {
      ko: "상대가 읽지 않아 창이 0 이 되었고, 상대는 창 탐색에 계속 답한다. 보내는 앱이 아무 시간제한도 정하지 않았다면 멈춘 write() 는?",
      en: "The peer does not read, so the window is 0, and it keeps answering window probes. The sending app set no time limit at all. What happens to the stuck write()?",
    },
    choices: [
      { ko: "3초쯤 뒤 TCP 가 연결을 끊는다", en: "TCP closes the connection after about 3 s" },
      { ko: "곧바로 EAGAIN 으로 돌아온다", en: "It returns at once with EAGAIN" },
      { ko: "넘친 바이트를 버리고 돌아온다", en: "It drops the extra bytes and returns" },
      {
        ko: "탐색에 답이 오는 한 계속 기다린다",
        en: "It keeps waiting as long as the probes are answered",
      },
    ],
    answer: 3,
    explanation: {
      ko: "상대가 탐색에 답하는 한 TCP 는 연결을 유지한다(RFC 9293 MUST-37). 끊으려면 앱이 SO_SNDTIMEO, poll 의 제한 시간, TCP_USER_TIMEOUT 같은 시간제한을 정해야 한다.",
      en: "As long as the peer answers the probes, TCP keeps the connection open (RFC 9293 MUST-37). To end it, the app has to set a limit such as SO_SNDTIMEO, a poll timeout or TCP_USER_TIMEOUT.",
    },
  },
  {
    prompt: {
      ko: "받는 버퍼가 꽉 찬 뒤 앱이 한 바이트를 읽었다. 받는 쪽은 어떻게 할까?",
      en: "The receive buffer is full and the app reads a single byte. What does the receiver do?",
    },
    choices: [
      { ko: "창 1 을 바로 알린다", en: "It announces window 1 at once" },
      {
        ko: "조각 하나나 버퍼의 절반이 빌 때까지 창 0 을 지킨다",
        en: "It stays at window 0 until one segment or half the buffer is free",
      },
      { ko: "연결을 새로 맺자고 한다", en: "It asks for a new connection" },
      { ko: "한 바이트를 되돌려 보낸다", en: "It sends the byte back" },
    ],
    answer: 1,
    explanation: {
      ko: "조금씩 열면 한 바이트짜리 조각이 오간다. 이 어리석은 창 증후군을 막는 규칙을 받는 쪽도 반드시 지켜야 한다.",
      en: "Opening bit by bit leads to one-byte segments. The receiver must follow a rule that prevents this silly window syndrome.",
    },
  },
];
