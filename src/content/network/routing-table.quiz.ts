// "라우팅 표 읽기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ROUTING_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "라우팅 표의 한 줄에 적혀 있지 않은 것은?",
      en: "Which of these is not in a row of the routing table?",
    },
    choices: [
      { ko: "목적지 접두사", en: "The destination prefix" },
      { ko: "다음 홉", en: "The next hop" },
      { ko: "내보낼 인터페이스", en: "The interface to send from" },
      { ko: "목적지까지 거칠 라우터 전부", en: "Every router on the way to the destination" },
    ],
    answer: 3,
    explanation: {
      ko: "표는 다음 한 걸음만 알려 준다. 그 뒤의 길은 다음 라우터가 자기 표를 보고 정한다.",
      en: "The table only tells you the next step. The road after that is decided by the next router with its own table.",
    },
  },
  {
    prompt: {
      ko: "0.0.0.0/0 이 모든 목적지와 맞는 까닭은?",
      en: "Why does 0.0.0.0/0 match every destination?",
    },
    choices: [
      { ko: "표의 맨 위에 적혀 있어서", en: "Because it is at the top of the table" },
      {
        ko: "길이 0 의 마스크로 AND 하면 언제나 0.0.0.0 이라서",
        en: "Because ANDing with a length-0 mask always gives 0.0.0.0",
      },
      { ko: "메트릭이 가장 작아서", en: "Because it has the smallest metric" },
      { ko: "라우터의 주소가 적혀 있어서", en: "Because it holds a router's address" },
    ],
    answer: 1,
    explanation: {
      ko: "길이 0 의 마스크는 32비트가 모두 0 이다. 무엇을 AND 해도 0.0.0.0 이 되어 그 줄의 목적지와 같다. 적힌 순서와는 상관없다.",
      en: "A length-0 mask has all 32 bits zero. Whatever you AND with it becomes 0.0.0.0, which equals the row's destination. The order of the rows plays no part.",
    },
  },
  {
    prompt: {
      ko: "192.168.0.10/24 하나만 가진 PC 의 표에 onlink 없이 다음 홉으로 적을 수 없는 주소는?",
      en: "A PC has only the address 192.168.0.10/24. Which address cannot be a next hop in its table without onlink?",
    },
    choices: [
      { ko: "192.168.0.1", en: "192.168.0.1" },
      { ko: "192.168.0.254", en: "192.168.0.254" },
      { ko: "203.0.113.1", en: "203.0.113.1" },
      { ko: "192.168.0.200", en: "192.168.0.200" },
    ],
    answer: 2,
    explanation: {
      ko: "다음 홉은 직접 닿는 이웃이어야 한다. 203.0.113.1 은 다른 서브넷이라 그 주소로 바로 프레임을 보낼 수 없다. 나머지 셋은 같은 /24 안에 있다.",
      en: "A next hop must be a neighbour you reach directly. 203.0.113.1 is in another subnet, so no frame can be sent straight to it. The other three are inside the same /24.",
    },
  },
  {
    prompt: {
      ko: "ip route 의 출력에 192.168.0.0/24 dev eth0 scope link 라는 줄이 있고 via 가 없다. 무슨 뜻인가?",
      en: "The output of ip route has a row 192.168.0.0/24 dev eth0 scope link without via. What does it mean?",
    },
    choices: [
      {
        ko: "이 주소들에게는 라우터 없이 바로 보낸다",
        en: "Packets to these addresses are sent directly, without a router",
      },
      { ko: "이 주소들로 가는 길이 없다", en: "There is no road to these addresses" },
      { ko: "기본 게이트웨이로 보낸다", en: "They are sent to the default gateway" },
      { ko: "eth0 이 꺼져 있다", en: "eth0 is switched off" },
    ],
    answer: 0,
    explanation: {
      ko: "via 뒤에는 다음 홉이 온다. via 가 없고 scope link 면 다음 홉 없이 바로 닿는, 내가 붙은 서브넷이다.",
      en: "via is followed by the next hop. No via and scope link mean a subnet I am attached to, reached directly without a next hop.",
    },
  },
];
