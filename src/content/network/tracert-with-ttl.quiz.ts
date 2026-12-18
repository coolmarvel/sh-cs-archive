// "TTL 로 길 찾기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TRACERT_WITH_TTL_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "목적지까지 가는 길의 세 번째 라우터를 알고 싶다. 어떻게 보내나?",
      en: "You want to know the third router on the way to a destination. How do you send the packet?",
    },
    choices: [
      { ko: "TTL 1 로 세 번 보낸다", en: "Send it three times with TTL 1" },
      { ko: "TTL 3 으로 보낸다", en: "Send it with TTL 3" },
      { ko: "TTL 30 으로 보낸다", en: "Send it with TTL 30" },
      { ko: "세 번째 라우터의 주소로 보낸다", en: "Send it to the address of the third router" },
    ],
    answer: 1,
    explanation: {
      ko: "라우터마다 1 씩 줄어드니 TTL 3 은 세 번째 라우터에서 0 이 된다. 그 라우터가 패킷을 버리고 Time Exceeded 를 보내면 출발 주소로 누구인지 알 수 있다.",
      en: "Each router takes off 1, so TTL 3 becomes 0 at the third router. It drops the packet and sends a Time Exceeded, and the source address tells you who it is.",
    },
  },
  {
    prompt: {
      ko: "tracert 가 라우터의 주소를 알아내는 곳은?",
      en: "Where does tracert get a router's address from?",
    },
    choices: [
      { ko: "내 컴퓨터의 라우팅 표", en: "The routing table of my computer" },
      { ko: "목적지가 보낸 목록", en: "A list sent by the destination" },
      { ko: "내가 보낸 패킷의 도착 주소", en: "The destination address of the packet I sent" },
      {
        ko: "Time Exceeded 메시지의 출발 주소",
        en: "The source address of the Time Exceeded message",
      },
    ],
    answer: 3,
    explanation: {
      ko: "패킷을 버린 라우터가 ICMP Time Exceeded 를 새로 만들어 보낸다. 그 데이터그램의 출발 주소가 라우터 자신의 주소라서, 한 줄씩 채워진다.",
      en: "The router that dropped the packet makes a new ICMP Time Exceeded. The source address of that datagram is the router's own address, which fills in one line.",
    },
  },
  {
    prompt: {
      ko: "tracert 의 네 번째 줄은 별표인데 다섯 번째 줄에는 주소가 나왔다. 네 번째 라우터는?",
      en: "Line 4 of tracert is an asterisk, but line 5 shows an address. What about the fourth router?",
    },
    choices: [
      {
        ko: "패킷은 넘기지만 Time Exceeded 를 보내지 않는다",
        en: "It forwards packets but sends no Time Exceeded",
      },
      { ko: "고장 나서 패킷이 모두 멈췄다", en: "It is broken and every packet stops there" },
      { ko: "실제로는 없는 라우터다", en: "It does not really exist" },
      { ko: "TTL 을 줄이지 않는다", en: "It does not lower the TTL" },
    ],
    answer: 0,
    explanation: {
      ko: "다섯 번째 라우터까지 갔다면 네 번째를 지나간 것이다. RFC 1812 는 Time Exceeded 를 인터페이스마다 끌 수 있게 허락하므로, 알리지 않을 뿐 넘기는 일은 하고 있다.",
      en: "If the packet got to the fifth router, it passed the fourth. RFC 1812 lets routers turn Time Exceeded off per interface, so this one keeps quiet but still forwards.",
    },
  },
  {
    prompt: {
      ko: "tracert 는 언제 멈추나? 최대 홉 수에는 이르지 않았다고 하자.",
      en: "When does tracert stop, assuming it has not reached the maximum number of hops?",
    },
    choices: [
      { ko: "별표가 처음 나왔을 때", en: "At the first asterisk" },
      { ko: "Time Exceeded 를 처음 받았을 때", en: "At the first Time Exceeded" },
      {
        ko: "목적지의 Echo Reply 를 받았을 때",
        en: "When it gets an Echo Reply from the destination",
      },
      { ko: "TTL 이 64 가 되었을 때", en: "When the TTL reaches 64" },
    ],
    answer: 2,
    explanation: {
      ko: "목적지에 닿은 패킷은 버려지지 않으니 Time Exceeded 대신 Echo Reply 가 온다. 길을 끝까지 찾았다는 신호다.",
      en: "A packet that reaches the destination is not dropped, so an Echo Reply comes back instead of a Time Exceeded. That is the sign that the path is complete.",
    },
  },
];
