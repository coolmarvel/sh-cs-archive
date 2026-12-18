// "전송 계층이 하는 일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TRANSPORT_LAYER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "패킷이 컴퓨터에 도착했다. 안의 프로그램 중 누구에게 줄지는 무엇을 보고 정하나?",
      en: "A packet has reached the computer. What decides which program on it gets the data?",
    },
    choices: [
      { ko: "도착 IP 주소", en: "The destination IP address" },
      { ko: "도착 포트", en: "The destination port" },
      { ko: "MAC 주소", en: "The MAC address" },
      { ko: "먼저 켠 프로그램의 차례", en: "The order in which the programs started" },
    ],
    answer: 1,
    explanation: {
      ko: "IP 주소는 컴퓨터까지 데려다줄 뿐이다. 그 안의 프로그램은 TCP 나 UDP 헤더 맨 앞에 있는 도착 포트로 찾는다.",
      en: "The IP address only leads to the computer. The program on it is found by the destination port at the front of the TCP or UDP header.",
    },
  },
  {
    prompt: {
      ko: "자바에서 UDP 로 보내는 코드는?",
      en: "Which Java code sends over UDP?",
    },
    choices: [
      {
        ko: "new Socket(...) 의 OutputStream 에 쓴다",
        en: "Writing to the OutputStream of new Socket(...)",
      },
      { ko: "new ServerSocket(9000) 을 연다", en: "Opening new ServerSocket(9000)" },
      { ko: "Socket 의 InputStream 에서 읽는다", en: "Reading from the InputStream of a Socket" },
      {
        ko: "DatagramSocket 으로 DatagramPacket 을 보낸다",
        en: "Sending a DatagramPacket through a DatagramSocket",
      },
    ],
    answer: 3,
    explanation: {
      ko: "Socket 과 ServerSocket 은 TCP, DatagramSocket 은 UDP 다. 이름의 Datagram 이 UDP 의 묶음 하나를 뜻한다.",
      en: "Socket and ServerSocket are TCP; DatagramSocket is UDP. The word datagram in its name is one unit of UDP.",
    },
  },
  {
    prompt: {
      ko: "TCP 세그먼트와 IP 데이터그램의 관계로 맞는 것은?",
      en: "How do a TCP segment and an IP datagram relate?",
    },
    choices: [
      {
        ko: "세그먼트가 IP 데이터그램 안에 실려 간다",
        en: "The segment travels inside the IP datagram",
      },
      {
        ko: "IP 데이터그램이 세그먼트 안에 실려 간다",
        en: "The IP datagram travels inside the segment",
      },
      { ko: "둘은 같은 것의 다른 이름이다", en: "They are two names for the same thing" },
      { ko: "둘은 서로 다른 길로 따로 간다", en: "They travel separately on different routes" },
    ],
    answer: 0,
    explanation: {
      ko: "TCP 헤더와 앱의 데이터가 세그먼트이고, 거기에 IP 헤더를 하나 더 쓴 것이 IP 데이터그램이다. UDP 데이터그램도 똑같이 그 안에 실린다.",
      en: "A segment is a TCP header plus the app's data. Put one more header, the IP header, in front, and it is an IP datagram. A UDP datagram is carried the same way.",
    },
  },
];
