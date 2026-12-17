// "사설 주소와 공인 주소" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PRIVATE_ADDRESSES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주소를 바꾸지 않는 공유기를 거쳐, 192.168.0.10 인 PC 의 SYN 이 서버에 닿았다. 왜 접속이 안 될까?",
      en: "Through a router that does not rewrite addresses, the SYN of a PC with 192.168.0.10 has reached the server. Why does the connection still fail?",
    },
    choices: [
      {
        ko: "서버가 사설 주소에서 온 패킷의 본문을 읽지 못한다",
        en: "The server cannot read the body of packets from private addresses",
      },
      {
        ko: "PC 의 포트가 막혀 있다",
        en: "The PC's port is blocked",
      },
      {
        ko: "192.168.0.10 은 방송용 주소라 답장할 수 없다",
        en: "192.168.0.10 is a broadcast address and cannot be answered",
      },
      {
        ko: "서버 쪽에 192.168.0.10 으로 가는 길이 없어 답장이 떠나지 못한다",
        en: "The server's side has no route to 192.168.0.10, so the reply cannot leave",
      },
    ],
    answer: 3,
    explanation: {
      ko: "가는 길은 도착지 주소만 보므로 어쩌다 닿을 수 있다. 문제는 돌아오는 길이다. 사설 주소의 경로는 인터넷에 퍼뜨리지 않기로 했으므로 답장의 도착지가 192.168.0.10 이면 보낼 곳을 찾지 못한다. 레슨의 실험에서도 SYN 은 되풀이해 닿았지만 SYN-ACK 는 나가지 않았다.",
      en: "On the way there only the destination matters, so the packet may happen to arrive. The trouble is the way back. Routes to private addresses are not propagated on the Internet, so a reply addressed to 192.168.0.10 has nowhere to go. In the lesson's experiment the SYN arrived again and again, but no SYN-ACK went out.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 사설 주소가 아닌 것은?",
      en: "Which of these is not a private address?",
    },
    choices: [
      { ko: "10.200.3.4", en: "10.200.3.4" },
      { ko: "172.32.0.1", en: "172.32.0.1" },
      { ko: "172.31.255.1", en: "172.31.255.1" },
      { ko: "192.168.77.5", en: "192.168.77.5" },
    ],
    answer: 1,
    explanation: {
      ko: "둘째 블록 172.16.0.0/12 는 172.16.0.0 부터 172.31.255.255 까지다. 172.32.0.1 은 바로 다음 주소라 공인 주소다. 10 으로 시작하는 주소와 192.168 로 시작하는 주소는 모두 사설 주소다.",
      en: "The second block, 172.16.0.0/12, runs from 172.16.0.0 to 172.31.255.255. 172.32.0.1 lies just past it, so it is public. Every address starting with 10 or with 192.168 is private.",
    },
  },
  {
    prompt: {
      ko: "우리 집과 옆집의 PC 가 둘 다 192.168.0.10 을 쓴다. 두 집 모두 인터넷을 잘 쓰는 까닭은?",
      en: "The PCs in our home and next door both use 192.168.0.10. Why does the Internet work in both homes?",
    },
    choices: [
      {
        ko: "집마다 공유기의 공인 주소가 달라서, 답장이 먼저 맞는 공유기를 찾아온다",
        en: "Each home's router has a different public address, so the reply first finds the right router",
      },
      {
        ko: "서버가 두 PC 의 MAC 주소를 구별한다",
        en: "The server tells the two PCs apart by their MAC addresses",
      },
      {
        ko: "인터넷이 두 집에 답장을 모두 보내고, 아닌 쪽이 버린다",
        en: "The Internet sends the reply to both homes, and the wrong one drops it",
      },
      {
        ko: "둘 가운데 한 집만 한 번에 접속할 수 있다",
        en: "Only one of the two homes can be connected at a time",
      },
    ],
    answer: 0,
    explanation: {
      ko: "사설 주소는 그 집 안에서만 하나뿐이면 된다. 인터넷에서 쓰이는 것은 공유기의 공인 주소이고, 이것은 전체에서 하나뿐이라 길이 하나로 정해진다. MAC 주소는 같은 링크 안에서만 쓰이므로 서버까지 전해지지 않는다.",
      en: "A private address only has to be unique inside its home. What travels on the Internet is the router's public address, which exists only once, so there is a single route. A MAC address is used only on one link and never reaches the server.",
    },
  },
];
