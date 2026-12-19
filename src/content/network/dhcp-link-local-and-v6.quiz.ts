import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_LINK_LOCAL_AND_V6_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PC 의 주소가 169.254.23.7 이고 인터넷이 안 됩니다. 가장 먼저 확인할 것은 무엇일까요?",
      en: "A PC shows IP 169.254.23.7 and has no Internet access. What should you check first?",
    },
    choices: [
      { ko: "DNS 서버의 캐시", en: "The DNS server's cache" },
      { ko: "기본 게이트웨이의 NAT 표", en: "The default gateway's NAT table" },
      { ko: "웹 서버의 TLS 인증서", en: "The web server's TLS certificate" },
      {
        ko: "DHCP 서버의 답이 PC 까지 오는지",
        en: "Whether a DHCP server's answer reaches the PC",
      },
    ],
    answer: 3,
    explanation: {
      ko: "169.254.0.0/16 은 DHCP 답이 없을 때 PC 가 스스로 고르는 링크 로컬 주소입니다. 라우터가 넘기지 않으므로 DNS 나 NAT 를 보기 전에 DHCP 응답부터 확인해야 합니다.",
      en: "169.254.0.0/16 is a link-local address chosen when no DHCP reply arrives. Routers never forward it, so verify DHCP connectivity before DNS or NAT.",
    },
  },
  {
    prompt: {
      ko: "RFC 3927 링크 로컬 주소(169.254.0.0/16)에서 호스트가 실제로 선택할 수 있는 범위와 특징은 무엇일까요?",
      en: "What is the selectable range and behavior of RFC 3927 link-local addresses in 169.254.0.0/16?",
    },
    choices: [
      {
        ko: "169.254.1.0 ~ 169.254.254.255 에서 고르며 같은 링크 안에서만 통한다",
        en: "Chosen from 169.254.1.0 to 169.254.254.255 and reachable only on the same link",
      },
      {
        ko: "169.254.0.1 ~ 169.254.255.254 전부를 쓰며 라우터를 거쳐 인터넷에 나간다",
        en: "Uses all of 169.254.0.1 to 169.254.255.254 and routes to the Internet",
      },
      {
        ko: "DHCP 서버 풀이 가득 찼을 때 서버가 임시로 나눠 주는 주소다",
        en: "Handed out temporarily by the DHCP server when its main pool is full",
      },
      {
        ko: "리눅스의 모든 DHCP 클라이언트가 기본으로 즉시 할당한다",
        en: "Assigned immediately by default by every Linux DHCP client",
      },
    ],
    answer: 0,
    explanation: {
      ko: "앞 256개(169.254.0.0/24)와 뒤 256개(169.254.255.0/24)는 예약되어 비워 두며, 라우터가 전달하지 않는 링크 로컬 주소입니다. DHCP 서버나 수동으로 나눠 주지 말아야 합니다.",
      en: "The first 256 and last 256 addresses are reserved, and routers never forward these addresses. Neither DHCP servers nor admins should assign this range.",
    },
  },
  {
    prompt: {
      ko: "IPv6 에서 쓰이는 DHCPv6(RFC 9915)가 IPv4 DHCP 와 다른 점으로 옳은 것은 무엇일까요?",
      en: "Which statement accurately describes how DHCPv6 (RFC 9915) differs from IPv4 DHCP?",
    },
    choices: [
      {
        ko: "TCP 포트 67 과 68 을 사용해 신뢰성 있게 주소를 받는다",
        en: "It uses TCP ports 67 and 68 for reliable delivery",
      },
      {
        ko: "브로드캐스트 대신 멀티캐스트를 쓰고, UDP 포트 546(클라이언트)과 547(서버)을 쓴다",
        en: "It uses multicast instead of broadcast and UDP ports 546 (client) and 547 (server)",
      },
      {
        ko: "메시지 이름은 여전히 DISCOVER, OFFER, REQUEST, ACK 를 그대로 쓴다",
        en: "It keeps the exact message names DISCOVER, OFFER, REQUEST, and ACK",
      },
      {
        ko: "IPv6 에서는 DHCPv6 없이는 호스트가 절대 주소를 만들 수 없다",
        en: "IPv6 hosts can never configure an address without DHCPv6",
      },
    ],
    answer: 1,
    explanation: {
      ko: "DHCPv6(RFC 9915)는 멀티캐스트와 UDP 546(클라이언트), 547(서버)을 쓰며 메시지 이름은 Solicit, Advertise, Request, Reply 입니다. 라우터 광고로 주소를 만드는 SLAAC 도 있습니다.",
      en: "DHCPv6 (RFC 9915) uses multicast, UDP ports 546 and 547, and Solicit, Advertise, Request, and Reply messages. IPv6 hosts can also use SLAAC.",
    },
  },
];
