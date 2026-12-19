import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_TWO_SERVERS_AND_NAK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "REQUEST 를 잡아 보니 ciaddr 는 0.0.0.0 이고, 옵션 50 은 있는데 옵션 54 는 없습니다. 어떤 상황일까요?",
      en: "A captured REQUEST has ciaddr 0.0.0.0, option 50 is present, and option 54 is missing. What is going on?",
    },
    choices: [
      { ko: "T1 이 되어 임대를 갱신한다", en: "It is renewing the lease at T1" },
      {
        ko: "다시 켠 뒤 옛 주소를 계속 써도 되는지 묻는다",
        en: "It restarted and asks whether it may keep its old address",
      },
      { ko: "두 OFFER 가운데 하나를 고른다", en: "It is picking one of two OFFERs" },
      { ko: "주소를 반납한다", en: "It is releasing the address" },
    ],
    answer: 1,
    explanation: {
      ko: "제안을 고를 때는 옵션 54 에 서버를 적고, 갱신할 때는 ciaddr 에 현재 주소를 적고 옵션 50 과 54 를 모두 비웁니다. 옵션 50 만 있으면 INIT-REBOOT 로 옛 주소를 확인하는 것입니다.",
      en: "When picking an offer, option 54 names the server. When renewing, ciaddr holds the IP and options 50 and 54 are omitted. Only option 50 means INIT-REBOOT verifying a saved address.",
    },
  },
  {
    prompt: {
      ko: "INIT-REBOOT REQUEST 를 받은 DHCP 서버가 이 망은 맞는데 그 PC 의 임대 기록이 없을 때 침묵하는 까닭은 무엇일까요?",
      en: "Why does a DHCP server stay silent when an INIT-REBOOT REQUEST is for its subnet but it has no record of that PC?",
    },
    choices: [
      {
        ko: "같은 망의 다른 DHCP 서버가 빌려준 멀쩡한 임대를 깨뜨리지 않으려고",
        en: "To avoid breaking a valid lease handed out by another DHCP server on the same LAN",
      },
      {
        ko: "서버는 INIT-REBOOT 요청에 원래 NAK 를 보낼 수 없어서",
        en: "Because DHCP servers are forbidden from replying with NAK to INIT-REBOOT",
      },
      {
        ko: "옵션 54 가 빠진 패킷은 형식이 틀린 패킷이라서",
        en: "Because any packet missing option 54 is malformed",
      },
      {
        ko: "PC 가 자동으로 169.254 주소를 쓰게 유도하려고",
        en: "To force the PC into using a 169.254 address",
      },
    ],
    answer: 0,
    explanation: {
      ko: "한 망에 DHCP 서버가 여럿 있을 수 있습니다. 기록이 없는 서버가 섣불리 NAK 를 보내면 다른 서버가 정상으로 빌려준 임대가 깨지므로, 확실히 틀리지 않으면 침묵합니다.",
      en: "Multiple DHCP servers can share a LAN. Sending NAK without authority would break a valid lease from another server, so a server stays silent unless it knows the address is invalid.",
    },
  },
  {
    prompt: {
      ko: "giaddr 가 0 일 때 DHCP 서버가 NAK 를 언제나 브로드캐스트로 보내는 까닭은 무엇일까요?",
      en: "Why does a DHCP server always broadcast a NAK when giaddr is 0?",
    },
    choices: [
      {
        ko: "NAK 메시지에는 옵션 53 을 넣을 수 없어서",
        en: "Because a NAK message cannot include option 53",
      },
      {
        ko: "PC 의 주소나 서브넷 마스크가 틀렸을 수 있고 ARP 에 답하지 못할 수도 있어서",
        en: "Because the PC may have a wrong address or mask and may not answer ARP",
      },
      {
        ko: "유니캐스트로는 옵션 56 오류 문자열을 실을 수 없어서",
        en: "Because option 56 error text cannot travel by unicast",
      },
      {
        ko: "다른 서버들의 임대 파일을 지우려고",
        en: "To clear lease files on other DHCP servers",
      },
    ],
    answer: 1,
    explanation: {
      ko: "NAK 를 받는 PC 는 아예 다른 서브넷 주소를 기억하고 있거나 아직 주소를 걸지 않아 유니캐스트나 ARP 로 닿지 않을 수 있습니다. 그래서 giaddr 가 0 이면 브로드캐스트로 보냅니다.",
      en: "A PC getting a NAK may hold an address from another subnet or none at all and may not reply to ARP. Broadcasting ensures the rejection reaches the PC.",
    },
  },
];
