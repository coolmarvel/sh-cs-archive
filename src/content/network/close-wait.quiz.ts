// "CLOSE-WAIT 가 쌓일 때" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CLOSE_WAIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버의 CLOSE-WAIT 가 몇 시간째 계속 늘어난다. 가장 그럴듯한 까닭은?",
      en: "CLOSE-WAIT on a server has been growing for hours. What is the most likely reason?",
    },
    choices: [
      {
        ko: "클라이언트가 마지막 ACK 를 보내지 않는다",
        en: "The clients do not send the last ACK",
      },
      { ko: "리눅스가 기다리는 시간이 너무 길다", en: "Linux waits too long" },
      {
        ko: "서버 앱이 상대가 닫은 소켓을 닫지 않는다",
        en: "The server app does not close sockets whose peer has closed",
      },
      { ko: "네트워크가 서버의 FIN 을 잃어버린다", en: "The network loses the server's FIN" },
    ],
    answer: 2,
    explanation: {
      ko: "CLOSE-WAIT 는 상대의 FIN 을 받고 내 앱의 close 를 기다리는 상태다. 타이머가 없어 저절로 풀리지 않는다. 서버의 FIN 은 아직 나가지도 않았다.",
      en: "CLOSE-WAIT means the peer's FIN has arrived and my app's close is awaited. It has no timer, so it never clears by itself. The server's FIN has not even been sent yet.",
    },
  },
  {
    prompt: {
      ko: "운영체제가 CLOSE-WAIT 소켓을 알아서 치우지 않는 까닭은?",
      en: "Why does the operating system not clear CLOSE-WAIT sockets by itself?",
    },
    choices: [
      {
        ko: "앱이 아직 쓰는 중인지 알 수 없어서",
        en: "It cannot tell whether the app is still using them",
      },
      { ko: "치우는 데 시간이 오래 걸려서", en: "Clearing them takes too long" },
      { ko: "상대의 허락이 필요해서", en: "It needs the peer's permission" },
      { ko: "CLOSE-WAIT 소켓은 자원을 쓰지 않아서", en: "CLOSE-WAIT sockets use no resources" },
    ],
    answer: 0,
    explanation: {
      ko: "상대가 다 보냈어도 이쪽은 아직 보낼 응답이 남았을 수 있다. 그것은 앱만 안다. 자원은 쓴다. 소켓마다 파일 서술자 하나를 붙잡는다.",
      en: "The peer may be done sending while this side still has a response to send. Only the app knows. They do use resources: each socket holds a file descriptor.",
    },
  },
  {
    prompt: {
      ko: "CLOSE-WAIT 를 계속 쌓아 두면 결국 어떻게 되나?",
      en: "What happens in the end if CLOSE-WAIT keeps piling up?",
    },
    choices: [
      { ko: "60초 뒤에 한꺼번에 사라진다", en: "They all disappear after 60 seconds" },
      { ko: "상대가 대신 닫아 준다", en: "The peer closes them for you" },
      { ko: "연결이 ESTABLISHED 로 돌아간다", en: "The connections go back to ESTABLISHED" },
      {
        ko: "파일 서술자 한도에 닿아 새 연결을 받지 못한다",
        en: "The file descriptor limit is reached and no new connection gets in",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이 레슨의 시험에서는 한도 64 에서 CLOSE-WAIT 50개가 쌓였을 때 Too many open files 가 났다. 소켓을 닫자 다시 받을 수 있었다. 60초에 사라지는 것은 TIME-WAIT 이다.",
      en: "In this lesson's test with a limit of 64, Too many open files appeared with 50 in CLOSE-WAIT. Closing the sockets made it work again. What disappears after 60 seconds is TIME-WAIT.",
    },
  },
];
