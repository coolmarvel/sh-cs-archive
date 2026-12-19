import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_RELAY_AGENT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "릴레이 에이전트를 거친 DISCOVER 를 받은 서버는 어느 서브넷의 주소를 줄지 무엇으로 정할까요?",
      en: "A server receives a DISCOVER through a relay agent. What tells it which subnet's pool to pick from?",
    },
    choices: [
      { ko: "giaddr 에 적힌 릴레이의 주소", en: "The relay's address in giaddr" },
      { ko: "chaddr 에 적힌 MAC 주소", en: "The MAC address in chaddr" },
      { ko: "xid 의 앞 8비트", en: "The first 8 bits of xid" },
      { ko: "옵션 6 의 DNS 서버", en: "The DNS server in option 6" },
    ],
    answer: 0,
    explanation: {
      ko: "릴레이는 요청을 받은 쪽 인터페이스의 주소를 giaddr 에 적습니다. 서버는 그 주소가 속한 서브넷 풀에서 IP 를 고르고, 답도 giaddr 로 보냅니다.",
      en: "The relay writes the IP of the interface that heard the broadcast into giaddr. The server picks an IP from that subnet's pool and sends its reply to giaddr.",
    },
  },
  {
    prompt: {
      ko: "릴레이 에이전트를 동작시킨 라우터에서 리눅스 ip_forward 를 0 으로 꺼도 DHCP 주소 할당이 성공하는 까닭은 무엇일까요?",
      en: "Why can DHCP relay still deliver an IP even when Linux ip_forward is set to 0 on the relay router?",
    },
    choices: [
      {
        ko: "브로드캐스트 패킷은 원래 ip_forward 설정을 무시하고 모든 라우터를 통과해서",
        en: "Because broadcast packets ignore ip_forward and cross every router",
      },
      {
        ko: "릴레이가 패킷을 그대로 포워딩하지 않고 받아서 새 메시지를 만들어 서버로 유니캐스트해서",
        en: "Because the relay receives the packet and builds a new unicast message instead of IP forwarding",
      },
      {
        ko: "UDP 포트 67 패킷은 커널이 하드웨어 스위치로 우회시켜서",
        en: "Because the kernel bypasses routing for UDP port 67",
      },
      {
        ko: "릴레이는 MAC 주소만 바꾸어 이더넷 계층에서 브리지하기 때문에",
        en: "Because a relay bridges frames at layer 2 without touching IP",
      },
    ],
    answer: 1,
    explanation: {
      ko: "릴레이 에이전트는 평범한 IP 라우팅이 아니라 응용 프로그램이 요청을 받아 giaddr 와 hops 를 채운 새 메시지를 서버로 보내는 방식입니다.",
      en: "A relay agent is an application that receives the client broadcast, sets giaddr and hops, and sends a new unicast message rather than relying on kernel IP forwarding.",
    },
  },
  {
    prompt: {
      ko: "릴레이(198.51.100.1)를 통해 중앙 서버(192.0.2.2)에게서 주소를 받은 PC 의 OFFER/ACK 에서 옵션 54(서버 식별자) 값은 무엇일까요?",
      en: "When a PC leases an IP from central server 192.0.2.2 via relay 198.51.100.1, what IP appears in option 54 (Server ID)?",
    },
    choices: [
      { ko: "0.0.0.0", en: "0.0.0.0" },
      { ko: "198.51.100.1 (릴레이 주소)", en: "198.51.100.1 (the relay address)" },
      { ko: "192.0.2.2 (중앙 DHCP 서버 주소)", en: "192.0.2.2 (the central DHCP server address)" },
      { ko: "255.255.255.255", en: "255.255.255.255" },
    ],
    answer: 2,
    explanation: {
      ko: "패킷은 릴레이를 거쳐 도착하지만 임대를 결정한 주체는 중앙 서버이므로 옵션 54 에는 서버 주소 192.0.2.2 가 적힙니다. 이후 T1 갱신도 이 서버로 유니캐스트할 수 있습니다.",
      en: "Although the relay delivers the packet, option 54 always identifies the DHCP server (192.0.2.2) that owns the lease, which the client uses for unicast T1 renewal.",
    },
  },
];
