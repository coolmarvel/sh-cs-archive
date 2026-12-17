// "스위치의 MAC 표" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SWITCH_MAC_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "포트가 넷인 스위치의 표가 0a = 1번, 0b = 2번이다. 3번 포트로 출발지 0c, 목적지 0d 인 프레임이 들어왔다. 스위치는 어떻게 하나?",
      en: "A four-port switch has the table 0a = port 1, 0b = port 2. A frame with source 0c and destination 0d arrives on port 3. What does the switch do?",
    },
    choices: [
      { ko: "0d 를 몰라서 프레임을 버린다", en: "It drops the frame because it does not know 0d" },
      {
        ko: "ARP 로 0d 의 포트를 물어본 뒤 보낸다",
        en: "It asks for 0d's port with ARP, then forwards",
      },
      {
        ko: "0c = 3번을 적고 1, 2, 4번 포트로 보낸다",
        en: "It notes 0c = port 3 and sends out of ports 1, 2 and 4",
      },
      {
        ko: "0d = 3번을 적고 3번 포트로 돌려보낸다",
        en: "It notes 0d = port 3 and sends back out of port 3",
      },
    ],
    answer: 2,
    explanation: {
      ko: "출발지로 배우므로 0c 가 3번 쪽에 있다고 적는다. 목적지 0d 는 표에 없어서 들어온 3번만 빼고 모두 내보낸다. 스위치는 IP 를 보지 않으므로 ARP 로 묻는 일도 없다.",
      en: "It learns from the source, so it notes that 0c is on the side of port 3. 0d is not in the table, so the frame goes out of every port except port 3. A switch does not look at IP, so it never asks with ARP.",
    },
  },
  {
    prompt: {
      ko: "스위치가 프레임의 출발지 MAC 으로만 배우는 까닭은?",
      en: "Why does a switch learn only from the source MAC of a frame?",
    },
    choices: [
      {
        ko: "들어온 포트는 보낸 쪽이 어디 있는지만 알려 주기 때문",
        en: "The arrival port only tells where the sender is",
      },
      { ko: "목적지 MAC 은 암호로 되어 있기 때문", en: "The destination MAC is encrypted" },
      {
        ko: "목적지 MAC 은 늘 브로드캐스트이기 때문",
        en: "The destination MAC is always broadcast",
      },
      { ko: "출발지 MAC 이 더 짧기 때문", en: "The source MAC is shorter" },
    ],
    answer: 0,
    explanation: {
      ko: "3번 포트로 들어왔다면 보낸 장비가 3번 쪽에 있는 것이 확실하다. 목적지가 어디 있는지는 그 장비가 무언가를 보내야 알 수 있다.",
      en: "If a frame came in on port 3, the device that sent it is certainly on that side. Where the destination is becomes clear only when that device sends something itself.",
    },
  },
  {
    prompt: {
      ko: "IP 192.168.0.20 이 어느 MAC 인지 적은 표와, 그 MAC 이 어느 포트에 있는지 적은 표는 각각 누가 갖나?",
      en: "Who keeps the table that says which MAC belongs to IP 192.168.0.20, and who keeps the table that says which port that MAC is on?",
    },
    choices: [
      { ko: "둘 다 스위치", en: "The switch keeps both" },
      { ko: "앞은 스위치, 뒤는 컴퓨터", en: "The first the switch, the second the computer" },
      { ko: "둘 다 컴퓨터", en: "The computer keeps both" },
      { ko: "앞은 컴퓨터, 뒤는 스위치", en: "The first the computer, the second the switch" },
    ],
    answer: 3,
    explanation: {
      ko: "IP -> MAC 은 ARP 캐시이고 컴퓨터와 라우터가 갖는다. MAC -> 포트는 MAC 표이고 스위치가 갖는다. 스위치는 IP 를 보지 않으므로 앞의 표를 만들 수 없다.",
      en: "IP -> MAC is the ARP cache, kept by computers and routers. MAC -> port is the MAC table, kept by the switch. A switch does not look at IP, so it could not build the first one.",
    },
  },
];
