// "IP 가 하는 일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHAT_IP_DOES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: { ko: "IP 가 해 주는 일은?", en: "Which of these does IP do?" },
    choices: [
      { ko: "도착했는지 확인한다", en: "Confirm that a packet arrived" },
      { ko: "잃어버린 패킷을 다시 보낸다", en: "Send a lost packet again" },
      {
        ko: "주소를 보고 패킷을 목적지 쪽으로 넘긴다",
        en: "Pass a packet toward its destination by its address",
      },
      { ko: "보낸 순서대로 맞춰 준다", en: "Put packets back in the order they were sent" },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 791 은 IP 의 기본 일로 주소 지정과 조각 나누기를 꼽는다. 확인 응답, 재전송, 순서 맞추기는 IP 에 없고, 필요하면 TCP 같은 윗계층이 한다.",
      en: "RFC 791 names addressing and fragmentation as the basic functions of IP. Acknowledgments, retransmission and ordering are not part of IP; a higher layer such as TCP does them when needed.",
    },
  },
  {
    prompt: {
      ko: "A 가 1번, 2번 순서로 패킷을 보냈는데 B 에는 2번이 먼저 왔다. 무엇이 잘못됐나?",
      en: "A sent packet 1 and then packet 2, but packet 2 reached B first. What went wrong?",
    },
    choices: [
      {
        ko: "잘못된 것이 없다. 패킷마다 다른 길로 갈 수 있다",
        en: "Nothing. Packets may take different paths",
      },
      { ko: "라우터가 고장 났다", en: "A router is broken" },
      { ko: "1번의 헤더가 망가졌다", en: "The header of packet 1 is damaged" },
      { ko: "B 가 2번을 먼저 달라고 했다", en: "B asked for packet 2 first" },
    ],
    answer: 0,
    explanation: {
      ko: "IP 는 패킷 하나하나를 독립으로 다룬다. 라우터가 길 둘에 나눠 실으면 나중에 떠난 패킷이 먼저 올 수 있다. RFC 1812 도 데이터그램의 순서가 바뀌어 도착할 수 있다고 적는다.",
      en: "IP treats every packet as independent. If a router divides packets over two paths, one that left later can arrive first. RFC 1812 also says datagrams may arrive out of order.",
    },
  },
  {
    prompt: {
      ko: "라우터의 내보낼 줄이 꽉 차서 패킷이 버려졌다. IP 는 무엇을 하나?",
      en: "A router drops a packet because its outgoing queue is full. What does IP do about it?",
    },
    choices: [
      { ko: "출발지에서 자동으로 다시 보낸다", en: "It sends the packet again from the source" },
      { ko: "앞 라우터에게 다시 달라고 한다", en: "It asks the previous router for it again" },
      { ko: "연결을 끊는다", en: "It closes the connection" },
      {
        ko: "다시 보내지 않는다. 필요하면 윗계층이 한다",
        en: "It does not send it again. A higher layer does, if needed",
      },
    ],
    answer: 3,
    explanation: {
      ko: "IP 에는 재전송도 연결도 없다. 빠진 것을 알아채고 다시 보내는 일은 TCP 같은 윗계층이 맡는다. 다시 보낸 패킷도 IP 에게는 새 패킷일 뿐이다.",
      en: "IP has neither retransmission nor connections. Noticing the gap and sending again is up to a higher layer such as TCP. Even the packet sent again is just a new packet to IP.",
    },
  },
  {
    prompt: {
      ko: "길을 가는 데 필요한 정보를 패킷마다 헤더에 모두 적는 까닭은?",
      en: "Why does every packet carry everything it needs for the journey in its own header?",
    },
    choices: [
      {
        ko: "라우터가 데이터를 읽기 좋게 하려고",
        en: "To make the data easier for routers to read",
      },
      {
        ko: "패킷 하나하나가 독립이라 앞서간 패킷에게 기댈 수 없어서",
        en: "Because every packet is independent and cannot lean on an earlier one",
      },
      { ko: "받는 쪽이 헤더만 보관하기 때문에", en: "Because the receiver keeps only the headers" },
      { ko: "TCP 가 그렇게 요구해서", en: "Because TCP requires it" },
    ],
    answer: 1,
    explanation: {
      ko: "IP 에는 연결이라는 개념이 없다. 라우터는 앞서간 패킷과 상관없이 지금 온 패킷의 헤더만 보고 다음 길을 고른다.",
      en: "IP has no idea of a connection. A router picks the next hop from the header of the packet at hand, regardless of any packet before it.",
    },
  },
];
