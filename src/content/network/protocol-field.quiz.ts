// "Protocol: 다음에 넘길 곳" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PROTOCOL_FIELD_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "IPv4 헤더의 Protocol 칸이 17 이다. 데이터 칸에 든 것은?",
      en: "The Protocol field of an IPv4 header is 17. What is in the data part?",
    },
    choices: [
      { ko: "ICMP 메시지", en: "An ICMP message" },
      { ko: "TCP 세그먼트", en: "A TCP segment" },
      { ko: "UDP 데이터그램", en: "A UDP datagram" },
      { ko: "IPv6 패킷", en: "An IPv6 packet" },
    ],
    answer: 2,
    explanation: {
      ko: "IANA 프로토콜 번호에서 1 은 ICMP, 6 은 TCP, 17 은 UDP 다. 받는 쪽 IP 는 이 번호를 보고 헤더를 뗀 데이터를 UDP 에게 넘긴다.",
      en: "In the IANA protocol numbers, 1 is ICMP, 6 is TCP and 17 is UDP. The receiving IP looks at this number and hands the data, header removed, to UDP.",
    },
  },
  {
    prompt: {
      ko: "받는 쪽 IP 는 안에 든 것이 TCP 인지 어떻게 아나?",
      en: "How does the receiving IP know that the contents belong to TCP?",
    },
    choices: [
      { ko: "IP 헤더의 Protocol 칸이 6 이라서", en: "The Protocol field in the IP header is 6" },
      {
        ko: "데이터를 열어 포트 번호를 보고",
        en: "It opens the data and looks at the port numbers",
      },
      { ko: "데이터의 길이를 보고", en: "It looks at the length of the data" },
      { ko: "보낸 쪽에 물어봐서", en: "It asks the sender" },
    ],
    answer: 0,
    explanation: {
      ko: "IP 는 속을 읽지 않고 자기 헤더의 번호만 본다. 포트 번호는 TCP 나 UDP 가 넘겨받은 다음에 읽는다.",
      en: "IP does not read the contents, only the number in its own header. Port numbers are read by TCP or UDP once they have been handed the data.",
    },
  },
  {
    prompt: {
      ko: "라우터가 TTL 이 다한 패킷을 버리고 알림을 보낸다. 알림을 실은 데이터그램의 Protocol 은?",
      en: "A router drops a packet whose TTL ran out and sends a report. What is the Protocol of the datagram that carries the report?",
    },
    choices: [
      { ko: "0, 번호가 없다", en: "0, it has no number" },
      { ko: "6, 버려진 패킷이 TCP 였으므로", en: "6, because the dropped packet was TCP" },
      { ko: "11, Time Exceeded 의 번호", en: "11, the number of Time Exceeded" },
      { ko: "1, ICMP 의 번호", en: "1, the number of ICMP" },
    ],
    answer: 3,
    explanation: {
      ko: "ICMP 메시지도 새 IP 데이터그램의 데이터 칸에 실리고, 그때 Protocol 은 1 이다. 11 은 ICMP 메시지 안에 적는 유형 번호라 IP 헤더의 칸과는 다르다.",
      en: "An ICMP message also travels in the data part of a new IP datagram, with Protocol 1. The 11 is the type written inside the ICMP message, not a field of the IP header.",
    },
  },
  {
    prompt: {
      ko: "이더넷의 EtherType, IP 의 Protocol, TCP 의 도착 포트는 무엇이 닮았나?",
      en: "What do Ethernet's EtherType, IP's Protocol and TCP's destination port have in common?",
    },
    choices: [
      { ko: "셋 다 길이를 적는다", en: "All three hold a length" },
      {
        ko: "셋 다 다음에 누구에게 넘길지를 적는다",
        en: "All three say who gets the contents next",
      },
      { ko: "셋 다 라우터가 바꾼다", en: "All three are changed by routers" },
      { ko: "셋 다 오류를 검사한다", en: "All three check for errors" },
    ],
    answer: 1,
    explanation: {
      ko: "층마다 봉투를 하나 벗기고 나면 다음에 넘길 곳을 알아야 한다. 이더넷은 EtherType, IP 는 Protocol, TCP 는 도착 포트로 그것을 정한다.",
      en: "At each layer, once an envelope is off, someone has to be named to receive what is left. Ethernet does it with the EtherType, IP with Protocol and TCP with the destination port.",
    },
  },
];
