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
      ko: "UDP 소켓을 만드는 호출은?",
      en: "Which call creates a UDP socket?",
    },
    choices: [
      { ko: "socket(AF_INET, SOCK_STREAM, 0)", en: "socket(AF_INET, SOCK_STREAM, 0)" },
      { ko: "만든 소켓에 listen(s) 을 부른다", en: "Calling listen(s) on a socket already made" },
      {
        ko: "만든 소켓에 connect(s, 주소) 를 부른다",
        en: "Calling connect(s, address) on a socket already made",
      },
      { ko: "socket(AF_INET, SOCK_DGRAM, 0)", en: "socket(AF_INET, SOCK_DGRAM, 0)" },
    ],
    answer: 3,
    explanation: {
      ko: "소켓의 종류는 만들 때 정한다. IPv4 소켓을 SOCK_STREAM 으로 만들면 TCP, SOCK_DGRAM 으로 만들면 UDP 다(ip(7)). listen 과 connect 는 이미 만든 소켓에 부르는 호출이다.",
      en: "A socket's type is chosen when it is created. An IPv4 socket made with SOCK_STREAM is TCP, and one made with SOCK_DGRAM is UDP (ip(7)). listen and connect are calls on a socket that already exists.",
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
