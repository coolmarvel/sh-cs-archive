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
      ko: "상대가 소켓을 읽지 않아 자바의 write() 가 멈췄다. setSoTimeout(3000) 을 걸어 두었다면?",
      en: "The peer does not read, so write() in Java is stuck. setSoTimeout(3000) was set. What happens?",
    },
    choices: [
      { ko: "3초 뒤 write() 가 예외를 던진다", en: "After 3 s write() throws an exception" },
      { ko: "3초 뒤 TCP 가 연결을 끊는다", en: "After 3 s TCP closes the connection" },
      { ko: "3초마다 조금씩 써진다", en: "A little is written every 3 s" },
      {
        ko: "아무 일도 없다. 읽기에만 걸리는 시간제한이다",
        en: "Nothing. That limit applies only to reading",
      },
    ],
    answer: 3,
    explanation: {
      ko: "setSoTimeout 은 read() 가 기다리는 시간만 정한다. 쓰기를 끊으려면 다른 스레드에서 소켓을 닫아야 한다.",
      en: "setSoTimeout limits only how long read() waits. To cut off a write you have to close the socket from another thread.",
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
