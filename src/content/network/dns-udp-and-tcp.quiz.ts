// UDP 53, EDNS, TCP 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DNS_UDP_AND_TCP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "EDNS 없이 UDP 로 보낸 질의의 응답에 TC 비트가 켜져 왔다. 받은 쪽이 보통 하는 일은?",
      en: "A query sent over UDP without EDNS comes back with the TC bit set. What does the receiver normally do?",
    },
    choices: [
      { ko: "잘린 응답을 그대로 쓰고 끝낸다", en: "Use the truncated response as it is and stop" },
      { ko: "같은 질의를 TCP 로 다시 보낸다", en: "Send the same query again over TCP" },
      { ko: "다른 서버에 UDP 로 다시 보낸다", en: "Send it again over UDP to another server" },
      { ko: "RD 비트를 끄고 다시 보낸다", en: "Send it again with the RD bit cleared" },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 메시지는 512바이트까지이고, 더 길면 서버가 잘라서 보내며 TC 를 켠다(RFC 1035 4.2.1절). RFC 7766 은 TC 를 받은 쪽이 TCP 로 다시 묻는 것이 보통의 동작이라고 정리하고, 모든 구현이 TCP 를 지원하라고 못 박았다. dig 도 기본으로 TCP 로 다시 묻고 +ignore 를 줄 때만 멈춘다.",
      en: "A UDP message is limited to 512 bytes; a longer one is truncated by the server, which sets TC (RFC 1035 section 4.2.1). RFC 7766 states that a receiver of TC normally retries over TCP and requires every implementation to support TCP. dig retries over TCP by default unless +ignore is passed.",
    },
  },
  {
    prompt: {
      ko: "TCP 로 DNS 메시지를 보낼 때 메시지 맨 앞에 2바이트 길이 칸을 꼭 붙이는 까닭은?",
      en: "Why does DNS over TCP prefix every message with a two-byte length field?",
    },
    choices: [
      {
        ko: "TCP 는 바이트 흐름이라서 메시지 경계가 따로 없기 때문",
        en: "Because TCP is a byte stream and has no built-in message boundaries",
      },
      {
        ko: "TCP 포트 53 은 2바이트를 더해야 포트 번호를 읽을 수 있어서",
        en: "Because TCP port 53 requires two extra bytes to read the port number",
      },
      {
        ko: "UDP 512바이트 한도를 2바이트 늘려 주려고",
        en: "To raise the 512-byte UDP limit by two bytes",
      },
      {
        ko: "EDNS 의 OPT 레코드 번호 41 을 적기 위해",
        en: "To store the EDNS OPT type number 41",
      },
    ],
    answer: 0,
    explanation: {
      ko: "UDP 는 데이터그램 하나가 곧 메시지 하나지만, TCP 는 끝이 이어진 바이트 흐름이어서 받는 쪽이 DNS 메시지 하나가 어디서 끝나는지 알아야 한다. 그래서 RFC 1035 4.2.2절은 TCP 로 보낼 때 메시지 앞에 2바이트 길이를 붙이도록 정했다.",
      en: "Whereas one UDP datagram holds one message, TCP is a continuous byte stream with no message boundaries. RFC 1035 section 4.2.2 therefore prefixes every DNS message over TCP with a two-byte length.",
    },
  },
  {
    prompt: {
      ko: "EDNS(0) 에서 클라이언트가 UDP 로 받을 수 있는 최대 크기를 서버에 알리는 방식으로 맞는 것은?",
      en: "How does EDNS(0) tell a server the maximum UDP payload size a client can accept?",
    },
    choices: [
      {
        ko: "헤더의 Z 칸 3비트에 크기를 킬로바이트 단위로 적는다",
        en: "Writes the size in kilobytes into the 3-bit Z header field",
      },
      {
        ko: "덧붙임(Additional) 구역에 종류 41 인 가짜 레코드 OPT 를 넣고 그 클래스 칸에 크기를 적는다",
        en: "Adds a type-41 pseudo-record OPT to the Additional section with the size in its class field",
      },
      {
        ko: "질문(Question) 구역의 QTYPE 을 512 이상으로 적는다",
        en: "Sets QTYPE in the Question section to a number above 512",
      },
      {
        ko: "먼저 TCP 로 크기만 합의한 뒤 UDP 로 전환한다",
        en: "Negotiates the size over TCP first and then switches to UDP",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 6891 은 질의의 Additional 구역에 TYPE 41 인 OPT 가짜 레코드를 넣어 UDP 수신 크기를 알린다. 크기는 OPT 의 클래스 칸에 적고 512 미만은 512 로 보며, OPT 는 전송 옵션이므로 캐시하지 않는다.",
      en: "RFC 6891 adds a type-41 OPT pseudo-record to the Additional section of the query, placing the UDP payload size in its class field. Values below 512 are treated as 512, and OPT is never cached.",
    },
  },
];
