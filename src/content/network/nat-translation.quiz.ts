// "NAT: 주소를 바꿔 적기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAT_TRANSLATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "192.168.0.10 인 PC 가 공유기를 거쳐 웹 서버에 접속했다. 공유기의 공인 주소는 198.51.100.40 이다. 웹 서버가 보는 출발지 주소는?",
      en: "A PC with 192.168.0.10 connects to a web server through a router whose public address is 198.51.100.40. Which source address does the web server see?",
    },
    choices: [
      { ko: "192.168.0.10", en: "192.168.0.10" },
      { ko: "198.51.100.40", en: "198.51.100.40" },
      { ko: "두 주소 모두", en: "Both addresses" },
      { ko: "출발지 칸이 비어 있다", en: "The source field is empty" },
    ],
    answer: 1,
    explanation: {
      ko: "공유기가 나가는 패킷의 출발지를 자기의 공인 주소로 바꿔 적는다. 서버는 공유기가 보낸 것으로 보고 그 주소로 답장한다.",
      en: "The router replaces the source of outgoing packets with its own public address. The server takes the router for the sender and answers to that address.",
    },
  },
  {
    prompt: {
      ko: "답장이 공유기에 돌아왔다. 공유기가 목적지를 되돌리려고 NAT 표를 찾을 때 쓰는 것은?",
      en: "A reply has come back to the router. What does the router use to look up the NAT table and restore the destination?",
    },
    choices: [
      { ko: "답장 본문에 든 PC 의 이름", en: "The PC's name inside the reply" },
      { ko: "PC 의 MAC 주소", en: "The PC's MAC address" },
      {
        ko: "답장에 적힌 주소와 포트",
        en: "The addresses and ports written in the reply",
      },
      { ko: "가장 최근에 켜진 PC", en: "The PC that was turned on last" },
    ],
    answer: 2,
    explanation: {
      ko: "답장의 목적지는 나갈 때 공유기가 바꿔 쓴 바깥 끝점이다. 표에서 그 줄을 찾으면 안쪽 끝점이 나온다. 리눅스의 conntrack 은 답장 방향의 모습을 미리 열쇠로 넣어 두어 한 번에 찾는다.",
      en: "The reply is addressed to the outside endpoint the router chose on the way out. The matching line gives the inside endpoint. Linux's conntrack stores the shape of the reply as a key in advance, so a single lookup is enough.",
    },
  },
  {
    prompt: {
      ko: "공유기를 껐다 켜서 NAT 표가 비었다. 접속해 있던 PC 에게 서버가 데이터를 보내면 어떻게 될까?",
      en: "The router was restarted and its NAT table is now empty. The server sends data to a PC that had been connected. What happens?",
    },
    choices: [
      {
        ko: "안쪽 누구의 것인지 알 수 없어 PC 에게 전해지지 않는다",
        en: "The router cannot tell which inside machine it belongs to, so it does not reach the PC",
      },
      {
        ko: "서버가 PC 의 사설 주소를 기억하므로 그대로 도착한다",
        en: "It arrives anyway, because the server remembers the PC's private address",
      },
      {
        ko: "공유기가 안쪽 모든 PC 에게 복사해 보낸다",
        en: "The router sends a copy to every PC inside",
      },
      {
        ko: "서버가 표를 다시 만들어 공유기에 보낸다",
        en: "The server rebuilds the table and sends it to the router",
      },
    ],
    answer: 0,
    explanation: {
      ko: "서버가 아는 것은 공유기의 공인 주소와 포트뿐이다. 그것을 안쪽 PC 로 잇는 정보는 공유기의 표에만 있었으므로, 줄이 없으면 안으로 보낼 곳을 정할 수 없다.",
      en: "All the server knows is the router's public address and port. The link from there to the inside PC existed only in the router's table, so without the line there is nowhere inside to send the data.",
    },
  },
];
