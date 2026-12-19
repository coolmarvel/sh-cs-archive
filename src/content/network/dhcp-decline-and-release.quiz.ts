import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_DECLINE_AND_RELEASE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "ACK 를 받은 PC 가 그 주소로 ARP Probe 를 보냈더니 다른 기기가 답했습니다. PC 는 무엇을 할까요?",
      en: "After receiving ACK, the PC sends an ARP Probe for the address and another device replies. What does the PC do?",
    },
    choices: [
      {
        ko: "주소를 걸고 상대가 물러나기를 기다린다",
        en: "It applies the address and waits for the other host to back off",
      },
      { ko: "서버에 RELEASE 를 보내고 끝낸다", en: "It sends RELEASE to the server and stops" },
      {
        ko: "DECLINE 을 브로드캐스트하고 10초 이상 기다린 뒤 DISCOVER 부터 다시 한다",
        en: "It broadcasts DECLINE, waits at least 10 seconds, and restarts DISCOVER",
      },
      { ko: "NAK 를 브로드캐스트한다", en: "It broadcasts a NAK" },
    ],
    answer: 2,
    explanation: {
      ko: "DECLINE 은 이 주소를 이미 누가 쓴다는 알림입니다. 서버는 그 주소를 사용 불가로 빼 두고, PC 는 10초 이상 기다린 뒤 다시 시작합니다. NAK 는 서버만 보냅니다.",
      en: "DECLINE reports that the address is already in use. The server marks it unavailable and the PC waits at least 10 seconds before restarting. Only servers send NAK.",
    },
  },
  {
    prompt: {
      ko: "프린터처럼 주소가 바뀌면 안 되는 기기에 고정 주소 대신 DHCP 예약을 쓸 때 얻는 장점은 무엇일까요?",
      en: "What is the advantage of using a DHCP reservation instead of a static IP on a device like a printer?",
    },
    choices: [
      {
        ko: "DISCOVER 와 OFFER 단계를 생략하고 부팅할 수 있다",
        en: "The printer skips DISCOVER and OFFER on boot",
      },
      {
        ko: "서브넷 마스크나 DNS 서버가 바뀔 때 서버 한 곳만 고치면 다음 갱신에 기기가 따라온다",
        en: "Changing mask or DNS in one place on the server propagates to the device on renewal",
      },
      {
        ko: "예약된 주소는 임대 시간이 영원히 만료되지 않는다",
        en: "Reserved addresses never have a lease timer",
      },
      {
        ko: "스위치의 DHCP snooping 설정이 필요 없어진다",
        en: "It removes the need for DHCP snooping on switches",
      },
    ],
    answer: 1,
    explanation: {
      ko: "예약은 DORA 네 메시지를 똑같이 주고받으면서 늘 같은 IP 를 배정합니다. 게이트웨이와 DNS 도 서버 한 곳에서 중앙 관리할 수 있습니다.",
      en: "Reservations still run DORA while giving the same IP every time, so gateway, mask, and DNS remain centrally managed on the server.",
    },
  },
  {
    prompt: {
      ko: "스위치의 DHCP snooping 이 가짜 DHCP 서버를 막는 방식은 무엇일까요?",
      en: "How does DHCP snooping on a switch stop a rogue DHCP server?",
    },
    choices: [
      {
        ko: "모든 DHCP 패킷을 TLS 로 암호화해 서명을 검증한다",
        en: "It encrypts every DHCP packet with TLS and checks signatures",
      },
      {
        ko: "진짜 서버가 연결된 포트만 신뢰하고, 비신뢰 포트에서 오는 OFFER, ACK, NAK 를 버린다",
        en: "It trusts only the real server's ports and drops OFFER, ACK, and NAK from untrusted ports",
      },
      {
        ko: "클라이언트가 보내는 DISCOVER 브로드캐스트를 모두 차단한다",
        en: "It blocks all DISCOVER broadcasts sent by clients",
      },
      {
        ko: "모든 호스트의 주소를 169.254 대역으로 고정한다",
        en: "It forces every host into the 169.254 range",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 2131 DHCP 에는 서버 인증이 없습니다. 스위치에서 진짜 서버 포트만 신뢰 포트로 지정해 두면 다른 포트에서 꽂힌 가짜 공유기의 OFFER, ACK, NAK 를 곧바로 버릴 수 있습니다.",
      en: "RFC 2131 DHCP has no built-in server authentication. Marking only legitimate server ports as trusted lets the switch drop rogue OFFER, ACK, and NAK replies immediately.",
    },
  },
];
