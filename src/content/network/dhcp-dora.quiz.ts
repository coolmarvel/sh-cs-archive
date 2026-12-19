// 네 메시지: 주소 받기 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_DORA_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "막 켠 PC 가 보내는 DISCOVER 의 보낸 IP 와 받는 IP 는 무엇일까요?",
      en: "What are the source and destination IP of the DISCOVER from a PC that just started?",
    },
    choices: [
      { ko: "169.254.1.1, 서버의 주소", en: "169.254.1.1, the server's address" },
      { ko: "127.0.0.1, 255.255.255.255", en: "127.0.0.1, 255.255.255.255" },
      { ko: "0.0.0.0, 255.255.255.255", en: "0.0.0.0, 255.255.255.255" },
      { ko: "0.0.0.0, 기본 게이트웨이의 주소", en: "0.0.0.0, the default gateway's address" },
    ],
    answer: 2,
    explanation: {
      ko: "자기 주소도 서버 주소도 모릅니다. 그래서 보낸 곳은 0.0.0.0 으로 비우고, 같은 망의 모두가 받는 255.255.255.255 로 보냅니다(RFC 1122 3.2.1.3절).",
      en: "The PC knows neither its own address nor the server's. It leaves the source as 0.0.0.0 and sends to 255.255.255.255, which everyone on the network receives (RFC 1122 section 3.2.1.3).",
    },
  },
  {
    prompt: {
      ko: "PC 는 OFFER 를 받아 서버 주소를 알게 됐는데도 REQUEST 를 브로드캐스트합니다. 까닭은 무엇일까요?",
      en: "After the OFFER the PC knows the server's address, yet it broadcasts the REQUEST. Why?",
    },
    choices: [
      {
        ko: "뽑히지 않은 서버도 듣고 제안을 거두게 하려고",
        en: "So that the servers that were not chosen also hear it and withdraw their offers",
      },
      { ko: "UDP 는 유니캐스트로 보낼 수 없어서", en: "Because UDP cannot send unicast" },
      {
        ko: "다른 PC 들의 ARP 캐시에 새 주소를 알리려고",
        en: "To announce the new address to the ARP caches of other PCs",
      },
      {
        ko: "유니캐스트 메시지에는 xid 를 적을 수 없어서",
        en: "Because a unicast message cannot carry an xid",
      },
    ],
    answer: 0,
    explanation: {
      ko: "REQUEST 의 옵션 54 에 고른 서버의 IP 주소가 적혀 있습니다. 뽑히지 않은 다른 서버들은 브로드캐스트된 REQUEST 를 보고 자기 제안이 선택되지 않았음을 알아 그 주소를 다른 손님에게 내줄 수 있습니다.",
      en: "Option 54 of the REQUEST names the chosen server. Unselected servers see the broadcast REQUEST, learn their offers were declined, and can offer those addresses to other clients.",
    },
  },
  {
    prompt: {
      ko: "보통 UDP 클라이언트는 임시 포트를 쓰는데 DHCP 클라이언트가 포트 68 로 고정되어 있는 까닭은?",
      en: "Why does a DHCP client use fixed UDP port 68 instead of a random ephemeral port?",
    },
    choices: [
      {
        ko: "서버의 답이 브로드캐스트일 수 있어, 아무 포트로나 보내면 다른 프로그램이 헷갈리기 때문",
        en: "Because the server's reply may be broadcast, and sending to a random port could confuse other programs listening there",
      },
      {
        ko: "포트 68 은 TCP 와 UDP 가 동시에 쓸 수 있는 유일한 포트라서",
        en: "Because port 68 is the only port shared by TCP and UDP",
      },
      {
        ko: "포트 번호가 67 이하이면 이더넷 브로드캐스트를 못 보내서",
        en: "Because ports below 68 cannot send Ethernet broadcasts",
      },
      {
        ko: "리눅스 커널의 rp_filter 가 68번 포트만 통과시켜서",
        en: "Because Linux rp_filter only allows port 68",
      },
    ],
    answer: 0,
    explanation: {
      ko: "DHCP 는 앞선 규약인 BOOTP(RFC 951) 에서 서버 67, 클라이언트 68 두 포트를 물려받았습니다. 서버 응답이 브로드캐스트로 망 전체에 퍼질 수 있으므로 클라이언트 포트를 68 로 고정해 다른 프로그램과 섞이지 않게 하고, 서버끼리도 서로의 브로드캐스트 응답에 깨어나지 않게 합니다.",
      en: "DHCP inherited two fixed ports from BOOTP (RFC 951): 67 for servers and 68 for clients. Because server replies may be broadcast across the network, fixing port 68 avoids colliding with other listening apps and prevents servers from waking each other up.",
    },
  },
];
