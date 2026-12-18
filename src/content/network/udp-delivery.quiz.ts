// "UDP: 보내면 그것으로 끝" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UDP_DELIVERY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "UDP 로 보낸 DNS 질의가 네트워크에서 사라졌다. 누가 다시 보내야 하나?",
      en: "A DNS query sent over UDP was lost in the network. Who has to send it again?",
    },
    choices: [
      { ko: "UDP 가 알아서 다시 보낸다", en: "UDP resends it automatically" },
      {
        ko: "응용 프로그램인 DNS 클라이언트가 다시 보낸다",
        en: "The application (the DNS client) resends it",
      },
      { ko: "IP 가 다시 보낸다", en: "IP resends it" },
      { ko: "받는 서버가 다시 요청한다", en: "The receiving server asks for it again" },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 에는 순서 번호도 확인 응답도 없어 손실을 모른다. 그래서 RFC 1035 는 UDP 로 보낸 질의에 재전송 전략이 필요하다고 적는다. 그 일은 응용 프로그램의 몫이다.",
      en: "UDP has no sequence numbers or acknowledgments, so it does not know about the loss. That is why RFC 1035 says a retransmission strategy is required. The job belongs to the application.",
    },
  },
  {
    prompt: {
      ko: "HELLO 를 한 글자씩 UDP 로 보냈더니 받는 앱이 HEOL 을 읽었다. 무슨 일이 있었나?",
      en: "HELLO was sent over UDP one letter at a time, and the receiving app read HEOL. What happened?",
    },
    choices: [
      { ko: "받는 앱이 잘못된 순서로 읽었다", en: "The app read the datagrams in the wrong order" },
      { ko: "UDP 가 글자를 정렬했다", en: "UDP sorted the letters" },
      { ko: "체크섬이 글자를 바꾸었다", en: "The checksum changed the letters" },
      {
        ko: "L 하나가 사라지고, O 가 다른 L 을 앞질렀다",
        en: "One L was lost, and the O overtook the other L",
      },
    ],
    answer: 3,
    explanation: {
      ko: "데이터그램은 하나하나 따로 길을 간다. 사라질 수도 있고 앞지를 수도 있다. 앱은 도착한 순서대로 읽었을 뿐이다.",
      en: "Each datagram travels on its own. One may be lost and another may overtake. The app simply read them in arrival order.",
    },
  },
  {
    prompt: {
      ko: "9000번에서 기다리는 프로그램이 없다. nc 로 TCP 와 UDP 로 각각 보내면?",
      en: "No program is waiting on port 9000. What happens when nc sends there over TCP and over UDP?",
    },
    choices: [
      {
        ko: "TCP 는 바로 실패하고, UDP 는 오류 없이 끝난다",
        en: "TCP fails at once, UDP ends without an error",
      },
      {
        ko: "TCP 는 오류 없이 끝나고, UDP 는 바로 실패한다",
        en: "TCP ends without an error, UDP fails at once",
      },
      { ko: "둘 다 바로 실패한다", en: "Both fail at once" },
      { ko: "둘 다 받을 때까지 기다린다", en: "Both wait until someone receives" },
    ],
    answer: 0,
    explanation: {
      ko: "TCP 는 데이터를 보내기 전에 연결부터 맺으므로 Connection refused 를 바로 안다. UDP 에는 그 단계가 없어서 그냥 보내고 끝난다.",
      en: "TCP sets up a connection before sending data, so it learns Connection refused right away. UDP has no such step: it sends and is done.",
    },
  },
];
