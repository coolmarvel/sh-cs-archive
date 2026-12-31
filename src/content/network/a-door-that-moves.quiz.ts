// "상대마다 문이 바뀌는 공유기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const A_DOOR_THAT_MOVES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "같은 소켓으로 한 서버의 두 포트에 바깥 주소를 물었더니 6213 과 4411 이라는 다른 포트를 들었다. 무엇을 알 수 있나?",
      en: "With the same socket you asked two ports of one server for your outside address, and were told two different ports, 6213 and 4411. What does that tell you?",
    },
    choices: [
      {
        ko: "서버 하나가 고장 나 틀린 답을 했다",
        en: "One of the answers was wrong, so the server is broken",
      },
      { ko: "내 컴퓨터가 소켓을 하나 더 열었다", en: "My computer opened a second socket" },
      {
        ko: "공유기가 상대마다 다른 바깥 포트를 쓴다",
        en: "The router uses a different outside port for each destination",
      },
      { ko: "공유기가 아무나 들여보낸다", en: "The router lets anyone in" },
    ],
    answer: 2,
    explanation: {
      ko: "소켓이 하나인데 바깥 포트가 둘입니다. 이런 공유기 뒤에서는 서버에게 들은 포트가 다른 상대에게는 맞지 않습니다.",
      en: "One socket, two outside ports. Behind such a router, the port a server tells you does not fit anyone else.",
    },
  },
  {
    prompt: {
      ko: "A 의 공유기는 상대마다 문을 바꾸고, B 의 공유기는 문이 그대로인 데다 말을 건 주소라면 어느 포트에서 와도 들여보낸다. 양쪽에서 두드리면?",
      en: "A's router moves its door for each destination. B's router keeps the same door and lets in any port of an address that was talked to. What happens if both knock?",
    },
    choices: [
      {
        ko: "B 가 A 의 것이 실제로 온 포트로 답하면 이어진다",
        en: "They connect, if B replies to the port A's packet really came from",
      },
      {
        ko: "한쪽 문이라도 바뀌면 절대 이어지지 않는다",
        en: "They never connect if either door moves",
      },
      {
        ko: "A 가 B 에게 보내는 것만 되고 B 는 답하지 못한다",
        en: "A can send to B, but B can never answer",
      },
      {
        ko: "B 의 공유기가 A 의 문을 하나로 고정해 준다",
        en: "B's router makes A's door stay the same",
      },
    ],
    answer: 0,
    explanation: {
      ko: "들은 포트와 다른 곳에서 와도 주소가 맞으니 들어갑니다. 그 포트는 A 의 공유기가 B 에게 열어 준 문이라, 거기로 답하면 A 에게 닿습니다.",
      en: "It comes from a port B was not told, but the address matches, so it gets in. That port is the door A's router opened for B, so an answer sent there reaches A.",
    },
  },
  {
    prompt: {
      ko: "두 공유기가 모두 상대마다 문을 바꾸고, 말을 건 주소와 포트까지 같은 상대만 들여보낸다. 두 사람이 통화하려면?",
      en: "Both routers move their door for each destination and let in only the same address and the same port. How can the two talk?",
    },
    choices: [
      {
        ko: "더 자주 두드리면 언젠가 이어진다",
        en: "Knock more often, and it will work in the end",
      },
      {
        ko: "바깥 주소를 한 서버에게 두 번 물어본다",
        en: "Ask one server for the outside address twice",
      },
      { ko: "두 사람 모두 같은 포트 번호를 쓴다", en: "Both use the same port number" },
      {
        ko: "가운데 서버가 받아서 서로에게 건네준다",
        en: "A server in the middle receives and hands things over",
      },
    ],
    answer: 3,
    explanation: {
      ko: "서로 들은 포트와 실제 포트가 다르고, 공유기는 그 차이를 받아 주지 않습니다. 둘 다 말을 걸 수 있는 서버를 거치는 수밖에 없습니다.",
      en: "The ports they were told differ from the real ones, and the routers do not forgive the difference. What is left is a server both of them can talk to.",
    },
  },
  {
    prompt: {
      ko: "RFC 4787 은 NAT 에게 상대가 누구든 같은 바깥 포트를 쓰라고 한다. 까닭은?",
      en: "RFC 4787 tells NATs to use the same outside port whoever the destination is. Why?",
    },
    choices: [
      {
        ko: "공유기의 표에 줄이 하나만 남게 하려고",
        en: "So that only one row stays in the router's table",
      },
      {
        ko: "서버에게 물어 알아낸 주소가 다른 상대에게도 맞게 하려고",
        en: "So that the address learned from a server fits other destinations too",
      },
      { ko: "모르는 상대가 들어오지 못하게 막으려고", en: "To keep strangers from coming in" },
      { ko: "바깥에서 보이는 주소를 숨기려고", en: "To hide the address seen from outside" },
    ],
    answer: 1,
    explanation: {
      ko: "그래야 바깥 주소를 물어 남에게 알려 주는 방법이 통합니다. 모르는 상대를 막는 일은 문이 아니라 누구를 들여보내느냐가 정합니다.",
      en: "Only then does it work to ask for your outside address and pass it on. Keeping strangers out is decided by whom the router lets in, not by the door.",
    },
  },
];
