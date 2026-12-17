// "ARP: IP 로 MAC 찾기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ARP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A(192.168.0.10)가 같은 네트워크에 있는 B(192.168.0.20)의 MAC 을 모른다. A 가 보내는 ARP 요청 프레임의 목적지 MAC 은?",
      en: "A (192.168.0.10) does not know the MAC of B (192.168.0.20) on the same network. What is the destination MAC of the ARP request frame A sends?",
    },
    choices: [
      { ko: "B 의 MAC", en: "B's MAC" },
      { ko: "00:00:00:00:00:00", en: "00:00:00:00:00:00" },
      { ko: "ff:ff:ff:ff:ff:ff", en: "ff:ff:ff:ff:ff:ff" },
      { ko: "라우터의 MAC", en: "The router's MAC" },
    ],
    answer: 2,
    explanation: {
      ko: "B 의 MAC 을 모르니 B 에게 바로 보낼 수 없다. 그래서 모두가 받는 브로드캐스트 주소 ff:ff:ff:ff:ff:ff 로 보낸다. 메시지 안의 대상 MAC 칸에 정해진 값이 없는 것과는 다른 이야기다.",
      en: "A does not know B's MAC, so it cannot send to B directly. It uses the broadcast address ff:ff:ff:ff:ff:ff, which everyone receives. That is separate from the target MAC field inside the message, which has no set value.",
    },
  },
  {
    prompt: {
      ko: "B 가 자기를 찾는 A 의 ARP 요청을 받았다. RFC 826 의 규칙에서 B 가 하는 일은?",
      en: "B receives an ARP request from A that asks for B. What does B do under the rules of RFC 826?",
    },
    choices: [
      {
        ko: "캐시는 그대로 두고, 응답을 모두에게 보낸다",
        en: "It leaves its cache alone and sends the reply to everyone",
      },
      {
        ko: "나중에 A 의 MAC 이 필요해지면 따로 묻는다",
        en: "It asks for A's MAC later, when it needs it",
      },
      {
        ko: "요청인지부터 보고, 캐시에는 적지 않는다",
        en: "It checks for a request first and writes nothing into its cache",
      },
      {
        ko: "A 의 IP 와 MAC 을 적고, A 에게만 응답한다",
        en: "It writes down A's IP and MAC and replies to A alone",
      },
    ],
    answer: 3,
    explanation: {
      ko: "통신은 양방향이라고 보기 때문에 보낸 쪽의 주소를 먼저 적는다. 그다음에 요청인지 보고, 요청이면 물은 인터페이스에게 바로 답한다.",
      en: "Communication is assumed to go both ways, so the sender's addresses are written first. Only then does B check whether it is a request, and it replies directly to the interface that asked.",
    },
  },
  {
    prompt: {
      ko: "A(192.168.0.10/24)가 203.0.113.20 에게 보내려 한다. 게이트웨이는 192.168.0.1 이고 캐시는 비어 있다. A 가 ARP 로 묻는 IP 는?",
      en: "A (192.168.0.10/24) wants to send to 203.0.113.20. The gateway is 192.168.0.1 and the cache is empty. Which IP does A ask for with ARP?",
    },
    choices: [
      { ko: "192.168.0.1", en: "192.168.0.1" },
      { ko: "203.0.113.20", en: "203.0.113.20" },
      { ko: "192.168.0.255", en: "192.168.0.255" },
      { ko: "묻지 않고 바로 보낸다", en: "None. It sends right away" },
    ],
    answer: 0,
    explanation: {
      ko: "앞 24비트가 달라 다른 네트워크다. ARP 는 한 구간 안에서만 통하므로 먼 목적지의 MAC 은 물을 수 없고, 물을 필요도 없다. 프레임은 게이트웨이에게 갈 것이므로 게이트웨이의 MAC 을 묻는다.",
      en: "The first 24 bits differ, so it is another network. ARP works only within one link, so A can neither ask for the far MAC nor needs to. The frame will go to the gateway, so A asks for the gateway's MAC.",
    },
  },
  {
    prompt: {
      ko: "C 도 A 의 요청을 받았지만 찾는 IP 는 C 의 것이 아니다. C 의 캐시에는 A 의 줄이 없다. C 는 어떻게 하나?",
      en: "C also receives A's request, but the IP is not C's. C's cache has no line for A. What does C do?",
    },
    choices: [
      { ko: "A 의 주소를 새로 적고 버린다", en: "It adds A's addresses and drops the request" },
      { ko: "아무것도 적지 않고 버린다", en: "It writes nothing and drops the request" },
      { ko: "B 대신 답해 준다", en: "It answers on behalf of B" },
      { ko: "요청을 다시 모두에게 보낸다", en: "It sends the request to everyone again" },
    ],
    answer: 1,
    explanation: {
      ko: "대상이 아닌 장비는 이미 있는 줄만 새 값으로 고치고, 새 줄은 만들지 않는다. C 에는 A 의 줄이 없으므로 할 일이 없다.",
      en: "A device that is not the target only updates a line it already has and never creates a new one. C has no line for A, so there is nothing to do.",
    },
  },
];
