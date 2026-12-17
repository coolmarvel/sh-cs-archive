// "NAT 뒤의 NAT" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CGN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "집 공유기의 바깥 주소가 100.64.12.34 로 나온다. 맞는 설명은?",
      en: "The home router's outside address shows up as 100.64.12.34. Which statement is right?",
    },
    choices: [
      {
        ko: "네 번째 사설 블록이라 집 안에서 써도 된다",
        en: "It is the fourth private block, so it is fine to use at home",
      },
      {
        ko: "공유 주소 공간이라, 그 바깥에 사업자의 NAT 가 하나 더 있다",
        en: "It is Shared Address Space, so the provider runs one more NAT beyond it",
      },
      {
        ko: "공인 주소라 포트 포워딩만 하면 바깥에서 들어올 수 있다",
        en: "It is a public address, so port forwarding alone lets outside connections in",
      },
      {
        ko: "문서용 주소라 실제 망에는 나타나지 않는다",
        en: "It is a documentation address that never appears on real networks",
      },
    ],
    answer: 1,
    explanation: {
      ko: "100.64.0.0/10 은 CGN 과 가입자 공유기 사이에 쓰라고 RFC 6598 이 떼어 둔 블록이다. 사설 블록은 셋뿐이고, 문서용 주소는 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 다.",
      en: "100.64.0.0/10 is the block that RFC 6598 set aside for the links between a CGN and subscribers' routers. There are only three private blocks, and the documentation blocks are 192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24.",
    },
  },
  {
    prompt: {
      ko: "CGN 뒤에 있는 집이다. 공유기에 8080번 포트 포워딩을 바르게 걸었는데 바깥에서 들어오지 못한다. 까닭은?",
      en: "A home is behind a CGN. Port forwarding for 8080 is set up correctly on the router, yet nobody gets in from outside. Why?",
    },
    choices: [
      {
        ko: "CGN 의 표에 줄이 없어 패킷이 집 공유기까지 오지 못한다",
        en: "The CGN has no line for it, so the packet never reaches the home router",
      },
      {
        ko: "공유 주소 공간에서는 8080번 포트를 쓸 수 없다",
        en: "Port 8080 cannot be used in the Shared Address Space",
      },
      {
        ko: "CGN 이 공유기의 규칙을 지운다",
        en: "The CGN deletes the router's rule",
      },
      {
        ko: "집 공유기는 나가는 연결만 바꿀 수 있다",
        en: "A home router can only translate outgoing connections",
      },
    ],
    answer: 0,
    explanation: {
      ko: "들어오는 연결은 NAT 마다 길이 있어야 한다. 바깥에서 보이는 공인 주소는 CGN 의 것이므로 패킷은 거기서 먼저 멈춘다. RFC 6888 은 가입자가 CGN 의 매핑을 다룰 프로토콜을 주라고 하고, 되도록 PCP 를 쓰라고 한다.",
      en: "An incoming connection needs a way through every NAT. The public address visible from outside belongs to the CGN, so the packet stops there first. RFC 6888 requires a protocol that lets subscribers control the CGN's mappings, preferably PCP.",
    },
  },
  {
    prompt: {
      ko: "기본 설정의 WSL 2 안에서 스프링 부트 서버를 8080번으로 띄웠다. 바로 접속되는 곳은?",
      en: "A Spring Boot server is started on port 8080 inside WSL 2 with default settings. From where can it be reached right away?",
    },
    choices: [
      {
        ko: "같은 랜의 다른 PC 에서 윈도우의 IP 주소로",
        en: "From another PC on the LAN, through the IP address of Windows",
      },
      {
        ko: "인터넷 어디서나 공유기의 공인 주소로",
        en: "From anywhere on the Internet, through the router's public address",
      },
      {
        ko: "어디에서도 안 된다",
        en: "From nowhere",
      },
      {
        ko: "같은 컴퓨터의 윈도우 브라우저에서 localhost:8080 으로",
        en: "From a browser on the same Windows computer, at localhost:8080",
      },
    ],
    answer: 3,
    explanation: {
      ko: "윈도우에서 WSL 안의 서버에는 localhost 로 접속한다. 랜의 다른 기계는 WSL 의 NAT 때문에 기본으로는 들어오지 못하고, netsh interface portproxy 로 포트를 잇거나 미러 모드를 써야 한다.",
      en: "From Windows, a server inside WSL is reached at localhost. Other machines on the LAN are kept out by WSL's NAT by default. They need a port connected with netsh interface portproxy, or mirrored mode.",
    },
  },
];
