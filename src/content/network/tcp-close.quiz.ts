// "FIN: 연결 끊기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_CLOSE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "클라이언트가 shutdown(fd, SHUT_WR) 로 FIN 을 보냈다. 그 뒤로 할 수 없는 일은?",
      en: "The client has sent a FIN with shutdown(fd, SHUT_WR). What can it no longer do?",
    },
    choices: [
      { ko: "서버의 응답을 마저 받는 것", en: "Receive the rest of the server's response" },
      { ko: "서버의 데이터를 확인하는 것", en: "Acknowledge the server's data" },
      { ko: "새 데이터를 보내는 것", en: "Send new data" },
      { ko: "서버의 FIN 을 받는 것", en: "Receive the server's FIN" },
    ],
    answer: 2,
    explanation: {
      ko: "FIN 은 나는 더 보낼 것이 없다는 뜻이다. 보내는 길만 닫히고 받는 길은 열려 있다. 데이터를 받고, 확인하고, 상대의 FIN 을 받는 일은 계속할 수 있다.",
      en: "A FIN means I have nothing more to send. Only the sending road closes; the receiving one stays open. Receiving data, acknowledging it and getting the peer's FIN can all go on.",
    },
  },
  {
    prompt: {
      ko: "서버의 TCP 가 클라이언트의 FIN 을 받았다. 서버의 FIN 은 언제 나가나?",
      en: "The server's TCP has received the client's FIN. When does the server's own FIN go out?",
    },
    choices: [
      { ko: "서버 앱이 close 를 부를 때", en: "When the server app calls close" },
      { ko: "확인과 함께 늘 바로", en: "Always at once, with the ACK" },
      { ko: "60초 뒤", en: "After 60 seconds" },
      { ko: "클라이언트가 달라고 할 때", en: "When the client asks for it" },
    ],
    answer: 0,
    explanation: {
      ko: "확인은 TCP 가 바로 보내지만, 더 보낼 것이 있는지는 앱만 안다. 앱이 닫지 않으면 서버의 FIN 은 나가지 않고 연결은 CLOSE-WAIT 에 머문다.",
      en: "TCP sends the ACK at once, but only the app knows whether there is more to send. If the app does not close, the server's FIN never goes out and the connection stays in CLOSE-WAIT.",
    },
  },
  {
    prompt: {
      ko: "캡처를 보니 연결이 세 조각으로 끝났다. 왜 그럴까?",
      en: "A capture shows a connection closing in three segments. Why?",
    },
    choices: [
      { ko: "마지막 ACK 가 사라졌다", en: "The last ACK was lost" },
      { ko: "클라이언트가 RST 를 보냈다", en: "The client sent an RST" },
      { ko: "클라이언트만 닫고 서버는 닫지 않았다", en: "Only the client closed, not the server" },
      {
        ko: "서버의 확인과 FIN 이 한 조각에 담겼다",
        en: "The server's ACK and FIN shared one segment",
      },
    ],
    answer: 3,
    explanation: {
      ko: "서버 앱이 FIN 을 받자마자 닫으면 확인과 FIN 이 거의 같은 때에 나가므로 하나로 합쳐진다. 두 길은 여전히 따로 닫혔다.",
      en: "If the server app closes right after getting the FIN, the ACK and the FIN are due at nearly the same time and are merged. The two roads were still closed separately.",
    },
  },
  {
    prompt: {
      ko: "요청을 끝까지 보냈다고 알리면서 응답은 계속 읽고 싶다. 부를 시스템 호출은?",
      en: "You want to signal that the request is complete and keep reading the response. Which system call do you make?",
    },
    choices: [
      { ko: "close(fd)", en: "close(fd)" },
      { ko: "shutdown(fd, SHUT_WR)", en: "shutdown(fd, SHUT_WR)" },
      { ko: "shutdown(fd, SHUT_RD)", en: "shutdown(fd, SHUT_RD)" },
      { ko: "shutdown(fd, SHUT_RDWR)", en: "shutdown(fd, SHUT_RDWR)" },
    ],
    answer: 1,
    explanation: {
      ko: "SHUT_WR 은 보내는 길만 닫아 FIN 을 보내고 받는 길은 남긴다. close 를 부르면 더는 읽을 수 없고, SHUT_RD 는 받는 길을, SHUT_RDWR 는 두 길을 모두 닫는다(shutdown(2)).",
      en: "SHUT_WR closes only the sending road, sending a FIN and leaving the receiving road open. After close you cannot read any more; SHUT_RD closes the receiving road and SHUT_RDWR both (shutdown(2)).",
    },
  },
];
