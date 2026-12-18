// "받는 창과 슬라이딩 윈도우" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RECEIVE_WINDOW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ACK 3001, 창 2000 을 받았다. 지금 보내도 되는 바이트 번호는?",
      en: "An ACK arrives with number 3001 and window 2000. Which bytes may be sent now?",
    },
    choices: [
      { ko: "1 ~ 2000", en: "1 to 2000" },
      { ko: "3001 ~ 5000", en: "3001 to 5000" },
      { ko: "2000 ~ 3001", en: "2000 to 3001" },
      { ko: "3001 부터 끝까지", en: "From 3001 to the very end" },
    ],
    answer: 1,
    explanation: {
      ko: "창은 ACK 번호가 가리키는 바이트부터 센다. 3001 부터 2000 개이니 5000 까지다.",
      en: "The window counts from the byte the ACK number points to. 2000 bytes from 3001 on end at 5000.",
    },
  },
  {
    prompt: {
      ko: "새 조각이 오지 않았는데 받는 창이 커졌다. 무슨 일이 있었을까?",
      en: "No new segment arrived, yet the receive window grew. What happened?",
    },
    choices: [
      { ko: "보내는 쪽이 조각을 다시 보냈다", en: "The sender resent a segment" },
      { ko: "라우터의 줄이 비었다", en: "The queue in a router became empty" },
      { ko: "혼잡 창이 늘었다", en: "The congestion window grew" },
      {
        ko: "받는 앱이 버퍼에서 바이트를 읽었다",
        en: "The receiving app read bytes from the buffer",
      },
    ],
    answer: 3,
    explanation: {
      ko: "창은 받는 버퍼의 빈자리다. 앱이 읽어 자리를 비우면 오른쪽 끝이 움직여 창이 커진다.",
      en: "The window is the free space in the receive buffer. When the app reads, space is freed, the right edge moves, and the window grows.",
    },
  },
  {
    prompt: {
      ko: "받는 앱이 소켓을 읽지 않고 두면, 상대 자바 프로그램의 write() 는 결국 어떻게 될까?",
      en: "The receiving app never reads its socket. What finally happens to write() in the peer's Java program?",
    },
    choices: [
      {
        ko: "버퍼가 다 차면 예외 없이 그 자리에서 멈춘다",
        en: "Once the buffers are full, it stops there without an exception",
      },
      {
        ko: "곧바로 SocketTimeoutException 이 난다",
        en: "It throws a SocketTimeoutException at once",
      },
      { ko: "넘친 바이트를 버리고 계속 쓴다", en: "It drops the extra bytes and goes on" },
      { ko: "연결이 RST 로 끊긴다", en: "The connection is cut with an RST" },
    ],
    answer: 0,
    explanation: {
      ko: "받는 버퍼가 차 창이 0 이 되고, 보내는 버퍼까지 차면 write() 가 멈춰 기다린다. 받는 쪽이 읽기 시작하면 다시 나아간다.",
      en: "The receive buffer fills and the window becomes 0. When the send buffer is full too, write() stops and waits. It continues as soon as the receiver reads.",
    },
  },
];
