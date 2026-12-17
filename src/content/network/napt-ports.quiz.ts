// "NAPT: 포트까지 바꾸기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAPT_PORTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 가 포트 50000 으로 서버에 접속해 바깥 끝점 198.51.100.40:50000 을 받았다. 이 연결이 살아 있는 동안 B 도 포트 50000 으로 같은 서버에 접속한다. 규칙을 지키는 NAT 는 어떻게 할까?",
      en: "A connected to a server from port 50000 and got the outside endpoint 198.51.100.40:50000. While that connection is alive, B connects to the same server, also from port 50000. What does a NAT that follows the rules do?",
    },
    choices: [
      {
        ko: "B 에게도 198.51.100.40:50000 을 준다",
        en: "Gives B 198.51.100.40:50000 as well",
      },
      {
        ko: "A 의 줄을 지우고 50000 을 B 에게 넘긴다",
        en: "Removes A's line and hands 50000 to B",
      },
      {
        ko: "B 에게 50000 이 아닌 다른 바깥 포트를 준다",
        en: "Gives B an outside port other than 50000",
      },
      {
        ko: "같은 서버로 가는 연결은 하나뿐이라 B 의 패킷을 버린다",
        en: "Drops B's packet, since only one connection to a server is allowed",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 바깥 끝점을 두 안쪽 끝점에 함께 주는 것이 port overloading 이고, RFC 4787 과 RFC 5382 가 금지한다. 50000 으로 온 답장이 A 의 것인지 B 의 것인지 가릴 수 없기 때문이다. 기존 연결을 지우거나 B 를 막으면, 같은 포트를 쓴 두 응용이 같은 목적지와 통신할 수 있어야 한다는 요구에 어긋난다.",
      en: "Giving one outside endpoint to two inside endpoints is port overloading, and both RFC 4787 and RFC 5382 forbid it: a reply to 50000 could belong to A or to B. Removing the existing connection or blocking B would break the requirement that two applications using the same port can both talk to the same destination.",
    },
  },
  {
    prompt: {
      ko: "공인 주소가 하나뿐인 집에서 PC 열 대가 한꺼번에 인터넷을 쓸 수 있는 까닭은?",
      en: "A home has a single public address. Why can ten PCs use the Internet at the same time?",
    },
    choices: [
      {
        ko: "NAPT 가 연결마다 바깥 포트를 달리해 답장의 주인을 가린다",
        en: "NAPT tells whose reply is whose by the outside port of each connection",
      },
      {
        ko: "Basic NAT 가 PC 마다 공인 주소를 하나씩 빌려 온다",
        en: "Basic NAT borrows one public address for each PC",
      },
      {
        ko: "공유기가 PC 열 대의 패킷을 하나로 합쳐 보낸다",
        en: "The router merges the packets of all ten PCs into one",
      },
      {
        ko: "서버가 PC 의 사설 주소를 함께 기억한다",
        en: "The server also remembers each PC's private address",
      },
    ],
    answer: 0,
    explanation: {
      ko: "NAPT 는 주소 하나를 여러 PC 가 나눠 쓰게 하고 포트로 연결을 가린다. Basic NAT 는 주소만 바꾸므로 동시에 나가는 PC 수만큼 바깥 주소가 있어야 한다. 서버는 공유기의 공인 주소와 포트만 본다.",
      en: "NAPT lets many PCs share one address and tells connections apart by port. Basic NAT changes only addresses, so it needs an outside address for every PC going out at once. The server sees only the router's public address and port.",
    },
  },
  {
    prompt: {
      ko: "ping 에는 포트가 없다. 두 PC 가 같은 서버에 동시에 ping 을 보낼 때 NAPT 는 응답을 무엇으로 가릴까?",
      en: "ping has no port. When two PCs ping the same server at the same time, how does NAPT tell the replies apart?",
    },
    choices: [
      { ko: "응답의 TTL", en: "By the TTL of the reply" },
      {
        ko: "ICMP 의 질의 ID",
        en: "By the ICMP query ID",
      },
      { ko: "응답이 돌아온 차례", en: "By the order in which the replies come back" },
      {
        ko: "가릴 수 없어 둘 다에게 보낸다",
        en: "It cannot, so it sends them to both",
      },
    ],
    answer: 1,
    explanation: {
      ko: "에코 요청과 응답은 같은 질의 ID 를 들고 다닌다. NAPT 는 이 ID 를 포트처럼 바꿔 적고 표에 남겨, 돌아온 응답을 원래 PC 에게 전한다.",
      en: "An echo request and its reply carry the same query ID. NAPT rewrites this ID just as it rewrites a port, notes it in the table, and passes the reply to the right PC.",
    },
  },
  {
    prompt: {
      ko: "A 가 같은 포트 50000 으로 서버 둘에 접속했더니, 두 서버가 본 바깥 끝점이 똑같았다. 어떤 매핑 방식일까?",
      en: "A connects from the same port 50000 to two servers, and both see the same outside endpoint. Which mapping behavior fits?",
    },
    choices: [
      { ko: "Address-Dependent Mapping", en: "Address-Dependent Mapping" },
      { ko: "Address and Port-Dependent Mapping", en: "Address and Port-Dependent Mapping" },
      { ko: "매핑을 하지 않는 NAT", en: "A NAT that does no mapping" },
      { ko: "Endpoint-Independent Mapping", en: "Endpoint-Independent Mapping" },
    ],
    answer: 3,
    explanation: {
      ko: "목적지가 어디든 같은 안쪽 끝점에 같은 바깥 끝점을 주는 것이 Endpoint-Independent Mapping 이고, RFC 4787 과 RFC 5382 가 요구하는 방식이다. 바깥 끝점이 늘 같아야 STUN 으로 알아낸 주소를 다른 상대에게 알려 줄 수 있다.",
      en: "Giving the same inside endpoint the same outside endpoint whatever the destination is Endpoint-Independent Mapping, the behavior RFC 4787 and RFC 5382 require. Only then can an address learned through STUN be handed to another peer.",
    },
  },
];
