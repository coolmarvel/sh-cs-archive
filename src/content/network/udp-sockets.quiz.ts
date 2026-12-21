// "UDP 소켓" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UDP_SOCKETS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "UDP 서버가 소켓 하나로 손님 열 명의 요청을 받고 있다. 서버는 누구에게 답할지 어떻게 알까?",
      en: "A UDP server receives requests from ten guests on one socket. How does it know whom to answer?",
    },
    choices: [
      {
        ko: "accept() 가 손님마다 소켓을 만들어 준다",
        en: "accept() makes a socket for each guest",
      },
      {
        ko: "받은 데이터그램마다 보낸 주소와 포트가 함께 온다",
        en: "Each datagram comes with the address and port of its sender",
      },
      { ko: "먼저 연결한 차례대로 답한다", en: "It answers in the order of connection" },
      {
        ko: "손님이 데이터 안에 이름을 적어야 한다",
        en: "Guests must put their name into the data",
      },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 에는 연결이 없어 데이터그램마다 주소가 붙는다. recvfrom() 이 데이터와 함께 보낸 쪽 주소를 돌려주고, 답장은 그 주소로 sendto() 한다.",
      en: "UDP has no connections, so each datagram carries an address. recvfrom() returns the sender's address with the data, and the reply goes to that address with sendto().",
    },
  },
  {
    prompt: {
      ko: "UDP 소켓에 connect() 를 불렀다. 이때 상대에게 가는 패킷은?",
      en: "You call connect() on a UDP socket. Which packets go to the other side?",
    },
    choices: [
      { ko: "SYN 하나", en: "One SYN" },
      { ko: "SYN 과 ACK, 모두 둘", en: "Two, a SYN and an ACK" },
      { ko: "빈 데이터그램 하나", en: "One empty datagram" },
      {
        ko: "없다. 커널이 상대 주소를 적어 둘 뿐이다",
        en: "None, the kernel only writes down the address",
      },
    ],
    answer: 3,
    explanation: {
      ko: "UDP 의 connect() 는 기본으로 보낼 주소이자 받을 유일한 주소를 정한다. 상대와 주고받는 것은 없다.",
      en: "connect() on UDP sets the default address to send to, which is also the only address to receive from. Nothing is exchanged.",
    },
  },
  {
    prompt: {
      ko: "A 에게 connect() 한 UDP 소켓으로 B 가 데이터그램을 보냈다. 프로그램에서는?",
      en: "B sends a datagram to a UDP socket that is connected to A. What does the program see?",
    },
    choices: [
      { ko: "아무것도 받지 못한다. 커널이 거른다", en: "Nothing, the kernel filters it out" },
      { ko: "B 의 주소와 함께 받는다", en: "It receives it, with the address of B" },
      { ko: "A 가 보낸 것으로 받는다", en: "It receives it as if it came from A" },
      { ko: "예외가 나고 소켓이 닫힌다", en: "An exception, and the socket is closed" },
    ],
    answer: 0,
    explanation: {
      ko: "connect() 한 뒤에는 그 주소에서 온 것만 받는다. 남의 것은 프로그램까지 올라오지 않는다.",
      en: "After connect(), only datagrams from that address are received. Others never reach the program.",
    },
  },
];
