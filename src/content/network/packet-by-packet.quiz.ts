// "패킷마다 번갈아 보내면 느려지는 까닭" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PACKET_BY_PACKET_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "받는 쪽은 하나 받을 때마다 답한다. 1, 3, 5, 7 번을 차례로 받았고 2 번은 늦고 있다. 돌려준 답은 무엇인가?",
      en: "The receiver replies to every packet it gets. It got 1, 3, 5 and 7 in that order, and 2 is late. Which replies did it send?",
    },
    choices: [
      { ko: "2, 4, 6, 8 을 달라", en: "Send me 2, then 4, then 6, then 8" },
      {
        ko: "7 이 올 때까지 답하지 않다가 2 를 달라",
        en: "Nothing until 7 arrives, then send me 2",
      },
      { ko: "2, 2, 2, 2 를 달라", en: "Send me 2, four times over" },
      { ko: "8 을 달라, 네 번", en: "Send me 8, four times over" },
    ],
    answer: 2,
    explanation: {
      ko: "빠짐없이 받은 데의 다음 번호가 늘 2 입니다. 첫 답을 빼면 똑같은 답이 세 번 겹쳐, 보낸 쪽은 2 를 잃은 줄 압니다.",
      en: "The number after the last one without a gap is always 2. After the first reply, the same one is repeated three times, and the sender takes 2 for lost.",
    },
  },
  {
    prompt: {
      ko: "잃은 패킷이 하나도 없는데 번갈아 보내기가 길 하나보다 훨씬 느릴 때가 있다. 가장 큰 까닭은 무엇인가?",
      en: "Without a single lost packet, taking turns can be much slower than one path alone. What is the main reason?",
    },
    choices: [
      {
        ko: "보내는 쪽이 잃은 줄 알고 한 번에 보내는 양을 줄인다.",
        en: "The sender believes in a loss and cuts the amount it sends at a time.",
      },
      {
        ko: "라우터가 패킷마다 길을 고르느라 바빠진다.",
        en: "The router is busy picking a path for every packet.",
      },
      {
        ko: "다시 보낸 패킷이 처음 보낸 것보다 많아진다.",
        en: "More packets are sent again than were sent in the first place.",
      },
      {
        ko: "받는 쪽이 차례가 뒤바뀐 패킷을 모두 버린다.",
        en: "The receiver throws away every packet that is out of order.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "느렸던 시험에서 다시 보낸 것은 열에 하나쯤이었지만, 한 번에 보내는 양이 십여 조각에 묶여 있었습니다. 받는 쪽은 먼저 온 것을 버리지 않고 모아 둡니다.",
      en: "In the slow runs only about one packet in ten was sent again, but the amount in flight was stuck at a dozen segments. The receiver keeps early packets and does not throw them away.",
    },
  },
  {
    prompt: {
      ko: "길 A 가 B 보다 훨씬 빠르다. 라우터가 흐름마다 길을 고르면 한 흐름의 차례는 어떻게 되나?",
      en: "Path A is much faster than path B. If the router picks a path per flow, what happens to the order within one flow?",
    },
    choices: [
      {
        ko: "A 로 간 흐름은 지켜지고 B 로 간 흐름은 뒤바뀐다.",
        en: "Flows on A keep their order, flows on B do not.",
      },
      {
        ko: "두 길의 차이가 클수록 많이 뒤바뀐다.",
        en: "The bigger the difference, the more it gets mixed up.",
      },
      {
        ko: "라우터가 B 의 패킷을 기다렸다가 차례를 맞춘다.",
        en: "The router waits for the packets of B and puts them in order.",
      },
      {
        ko: "어느 길로 가든 한 길만 쓰므로 지켜진다.",
        en: "It is kept, because a flow uses one path only, whichever it is.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "한 길 안에서는 앞서 보낸 것이 먼저 닿습니다. 두 길의 차이는 흐름과 흐름 사이에만 나타나고, 한 흐름 안의 차례에는 나타나지 않습니다.",
      en: "Within one path, what left first arrives first. The difference between the paths shows up only between flows, not within one.",
    },
  },
  {
    prompt: {
      ko: "연결 하나로 두 선의 빠르기를 합쳐 쓰려고 패킷을 번갈아 보내려 한다. 이득을 볼 수 있는 조건은 무엇인가?",
      en: "You want one connection to use the speed of two links by sending packets in turns. Under what condition can you gain?",
    },
    choices: [
      {
        ko: "한쪽이 다른 쪽보다 훨씬 빨라야 한다.",
        en: "One link must be much faster than the other.",
      },
      {
        ko: "두 길이 거의 똑같이 걸려야 한다.",
        en: "Both paths must take almost exactly as long.",
      },
      { ko: "보내는 파일이 아주 작아야 한다.", en: "The file must be very small." },
      {
        ko: "받는 쪽이 답을 보내지 않아야 한다.",
        en: "The receiver must not send replies.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "똑같이 걸리면 차례가 거의 그대로라 두 배 가까이 빨라집니다. 조금만 어긋나도 결과가 들쭉날쭉해지고, 크게 어긋나면 길 하나만 쓸 때보다 훨씬 느려집니다.",
      en: "If both take equally long, the order hardly changes and it is nearly twice as fast. A small difference already makes the result erratic, and a big one makes it far slower than one path alone.",
    },
  },
];
