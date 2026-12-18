// "3-way 핸드셰이크" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const THREE_WAY_HANDSHAKE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "클라이언트의 시작 번호는 1000, 서버의 시작 번호는 5000 이다. 세 번째 조각에 적히는 ack 는?",
      en: "The client starts at 1000 and the server at 5000. What ack does the third segment carry?",
    },
    choices: [
      { ko: "5000", en: "5000" },
      { ko: "5001", en: "5001" },
      { ko: "1001", en: "1001" },
      { ko: "1000", en: "1000" },
    ],
    answer: 1,
    explanation: {
      ko: "ack 는 다음에 받을 번호다. 서버의 SYN 이 5000 을 썼으니 다음은 5001 이다. 1001 은 같은 조각의 seq, 곧 클라이언트의 다음 번호다.",
      en: "ack is the next number expected. The server's SYN used 5000, so next is 5001. 1001 is the seq of the same segment, the client's own next number.",
    },
  },
  {
    prompt: {
      ko: "할 일은 네 가지인데 조각은 세 개면 되는 까닭은?",
      en: "There are four jobs to do, so why are three segments enough?",
    },
    choices: [
      {
        ko: "클라이언트의 번호는 확인하지 않아도 되어서",
        en: "Because the client's number need not be confirmed",
      },
      {
        ko: "마지막 확인은 데이터로 대신하기 때문에",
        en: "Because the last confirmation is replaced by data",
      },
      {
        ko: "서버의 확인과 서버의 알림이 같은 방향이라 한 조각에 담을 수 있어서",
        en: "Because the server's confirmation and its announcement go the same way and fit in one segment",
      },
      {
        ko: "서버의 시작 번호는 정해져 있어서",
        en: "Because the server's starting number is fixed",
      },
    ],
    answer: 2,
    explanation: {
      ko: "서버가 클라이언트에게 보낼 것이 둘이다. 네 번호를 받았다는 ACK 와 내 번호를 알리는 SYN 이다. 깃발 둘을 함께 켠 SYN+ACK 하나로 보낸다.",
      en: "The server has two things to tell the client: an ACK for the client's number and a SYN announcing its own. It sends one SYN+ACK with both flags set.",
    },
  },
  {
    prompt: {
      ko: "옛 SYN(seq 700)이 늦게 도착해 서버가 ack 701 로 답했다. 지금 SYN 1000 을 보내 둔 클라이언트는 어떻게 하나?",
      en: "An old SYN (seq 700) arrives late and the server answers with ack 701. The client has just sent SYN 1000. What does it do?",
    },
    choices: [
      { ko: "받아들이고 ack 5001 을 보낸다", en: "Accept it and send ack 5001" },
      { ko: "아무것도 하지 않고 기다린다", en: "Do nothing and wait" },
      { ko: "시작 번호를 700 으로 바꾼다", en: "Change its starting number to 700" },
      { ko: "RST 를 보내 거절한다", en: "Refuse it with an RST" },
    ],
    answer: 3,
    explanation: {
      ko: "클라이언트가 기다리던 확인은 1001 이다. 701 은 지금 내 SYN 에 대한 답이 아니므로 seq 701 인 RST 를 보낸다. 서버는 옛 SYN 으로 만든 기록을 지운다. 두 번으로 끝나는 방식이었다면 이것을 걸러 내지 못한다.",
      en: "The confirmation the client expects is 1001. 701 does not answer its current SYN, so it sends an RST with seq 701, and the server erases the record made for the old SYN. A two-step method could not have filtered this out.",
    },
  },
  {
    prompt: {
      ko: "SYN 에 실려 온 mss 1460 은 무슨 뜻인가?",
      en: "A SYN arrives with mss 1460. What does that mean?",
    },
    choices: [
      {
        ko: "한 조각에 데이터를 1460바이트까지 받겠다",
        en: "I accept up to 1460 bytes of data in one segment",
      },
      {
        ko: "연결에서 모두 1460바이트만 주고받겠다",
        en: "We will exchange only 1460 bytes in this connection",
      },
      { ko: "시작 번호가 1460 이다", en: "The starting number is 1460" },
      { ko: "1460초 뒤에 연결을 닫겠다", en: "I will close the connection after 1460 seconds" },
    ],
    answer: 0,
    explanation: {
      ko: "MSS 는 세그먼트 하나에 담을 수 있는 데이터의 최대 크기다. 이더넷의 1500 에서 IP 헤더 20 과 TCP 헤더 20 을 빼면 1460 이다. SYN 에만 싣는다.",
      en: "MSS is the largest amount of data one segment may carry. Ethernet's 1500 minus 20 for the IP header and 20 for the TCP header is 1460. It is sent only with a SYN.",
    },
  },
];
