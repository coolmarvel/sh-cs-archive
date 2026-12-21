// "포트 포워딩" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PORT_FORWARDING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "공유기에 --dport 8080 -j DNAT --to-destination 192.168.0.20:80 규칙이 있다. 바깥의 192.0.2.77:40000 이 198.51.100.40:8080 으로 접속하면 192.168.0.20 의 서버는 상대를 무엇으로 볼까?",
      en: "The router has a rule --dport 8080 -j DNAT --to-destination 192.168.0.20:80. When 192.0.2.77:40000 outside connects to 198.51.100.40:8080, what does the server on 192.168.0.20 see as its peer?",
    },
    choices: [
      { ko: "198.51.100.40:8080", en: "198.51.100.40:8080" },
      { ko: "192.0.2.77:40000", en: "192.0.2.77:40000" },
      { ko: "192.168.0.1:40000", en: "192.168.0.1:40000" },
      { ko: "198.51.100.40:40000", en: "198.51.100.40:40000" },
    ],
    answer: 1,
    explanation: {
      ko: "DNAT 은 도착지만 바꾸고 출발지는 건드리지 않는다. 공유기의 주소가 보이려면 출발지까지 바꾸는 SNAT 이 더 있어야 한다. 헤어핀에서 그렇게 했더니 서버는 상대를 198.51.100.40:36976 으로 보았다.",
      en: "DNAT changes only the destination and leaves the source alone. Seeing the router's address would take an extra SNAT that rewrites the source as well. In the hairpin case, where that was done, the server saw its peer as 198.51.100.40:36976.",
    },
  },
  {
    prompt: {
      ko: "포트 포워딩 규칙이 없는 공유기에 바깥에서 SYN 이 왔다. 안쪽 PC 에게 전하지 못하는 까닭은?",
      en: "A SYN arrives from outside at a router without a port forwarding rule. Why can it not be passed to a PC inside?",
    },
    choices: [
      {
        ko: "공인 주소로는 SYN 을 받을 수 없다",
        en: "A public address cannot receive a SYN",
      },
      {
        ko: "안쪽 PC 들이 모두 꺼져 있다고 본다",
        en: "It assumes that all the PCs inside are off",
      },
      {
        ko: "SYN 에는 출발지 주소가 없다",
        en: "A SYN carries no source address",
      },
      {
        ko: "도착지는 공유기의 주소와 포트뿐이라 안쪽 누구의 것인지 알 수 없다",
        en: "Its destination is only the router's address and port, which does not say who inside it is for",
      },
    ],
    answer: 3,
    explanation: {
      ko: "안에서 먼저 나간 연결이라면 표에 줄이 있어 주인을 찾는다. 바깥에서 먼저 온 SYN 은 줄이 없고, 패킷에 적힌 것은 공유기의 주소와 포트뿐이다. 그래서 포트마다 주인을 미리 정해 두는 규칙이 필요하다.",
      en: "A connection that went out first has a line in the table that names its owner. A SYN that comes from outside has none, and all it carries is the router's address and port. That is why a rule has to name an owner for the port in advance.",
    },
  },
  {
    prompt: {
      ko: "개발용 데이터베이스를 docker run -p 5432:5432 로 띄웠다. 같은 랜의 다른 컴퓨터에서 접속할 수 있을까?",
      en: "A development database is started with docker run -p 5432:5432. Can another computer on the same LAN connect to it?",
    },
    choices: [
      {
        ko: "있다. 게시한 포트는 기본으로 호스트의 모든 주소에 열린다",
        en: "Yes. By default a published port is open on every address of the host",
      },
      {
        ko: "없다. 게시한 포트는 호스트 안에서만 열린다",
        en: "No. A published port is open only inside the host",
      },
      {
        ko: "없다. 컨테이너의 주소가 사설 주소라 들어올 수 없다",
        en: "No. The container has a private address, so nothing can come in",
      },
      {
        ko: "있다. 다만 컨테이너의 주소로 직접 접속해야 한다",
        en: "Yes, but only by connecting to the container's own address",
      },
    ],
    answer: 0,
    explanation: {
      ko: "주소를 적지 않은 -p 는 호스트의 모든 주소에서 받는다. 호스트에서만 쓰려면 -p 127.0.0.1:5432:5432 처럼 주소를 붙인다.",
      en: "-p without an address listens on every address of the host. To keep it on the host, add one, as in -p 127.0.0.1:5432:5432.",
    },
  },
  {
    prompt: {
      ko: "바깥에서는 http://198.51.100.40:8080 이 열리는데, 같은 집 안의 A 에서 열면 거절된다. 포워딩 규칙에 -i wan 이 들어 있다. 까닭은?",
      en: "http://198.51.100.40:8080 opens from outside, but from A in the same house it is refused. The forwarding rule contains -i wan. Why?",
    },
    choices: [
      {
        ko: "A 의 주소가 사설 주소라 공유기와 통신할 수 없다",
        en: "A has a private address and cannot talk to the router",
      },
      {
        ko: "A 와 B 의 포트가 겹쳤다",
        en: "The ports of A and B clash",
      },
      {
        ko: "규칙이 바깥 인터페이스로 들어온 패킷만 본다",
        en: "The rule looks only at packets that came in on the outside interface",
      },
      {
        ko: "8080번은 한 번에 한 연결만 받는다",
        en: "Port 8080 accepts only one connection at a time",
      },
    ],
    answer: 2,
    explanation: {
      ko: "A 의 패킷은 안쪽 인터페이스로 들어오므로 -i wan 규칙에 맞지 않고, 공유기 자신에게 온 패킷이 되어 거절된다. 헤어핀을 살리려면 도착지 주소로 고르는 DNAT 과, B 로 되돌아가는 패킷의 출발지를 바꾸는 SNAT 을 함께 둔다.",
      en: "A's packet comes in on the inside interface, so the -i wan rule does not match. It becomes a packet for the router itself and is refused. To make the hairpin work, use a DNAT that matches on the destination address, together with a SNAT for the packets going back to B.",
    },
  },
];
