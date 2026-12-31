// "가운데서 건네받기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const A_RELAY_IN_THE_MIDDLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 가 중계 서버에서 자리를 얻어 B 에게 알려 주었다. B 는 그 자리로 보내고 있다는데 A 에게는 하나도 오지 않는다. 가장 먼저 확인할 것은?",
      en: "A got a place on the relay and told B about it. B says it is sending to that place, but nothing reaches A. What should be checked first?",
    },
    choices: [
      {
        ko: "A 가 B 의 주소를 허락해 달라고 했는지",
        en: "Whether A asked the relay to allow B's address",
      },
      {
        ko: "B 도 중계 서버의 비밀번호를 아는지",
        en: "Whether B knows the password of the relay as well",
      },
      { ko: "A 의 공유기가 B 의 주소를 아는지", en: "Whether A's router knows B's address" },
      { ko: "B 가 받을 번호를 정했는지", en: "Whether B has agreed on a number" },
    ],
    answer: 0,
    explanation: {
      ko: "서버는 허락하지 않은 주소에서 온 것을 조용히 버립니다. 허락은 5분이면 끝나니, 잘 되다가 끊겼을 때에도 살펴볼 곳입니다.",
      en: "The relay silently drops whatever comes from an address that was not allowed. A permission ends after 5 minutes, so look here too when a call that worked suddenly goes quiet.",
    },
  },
  {
    prompt: {
      ko: "A 만 중계 서버에 자리를 얻고 B 의 주소를 허락해 두었다. B 가 A 에게 말하려면 무엇을 해야 하나?",
      en: "Only A has a place on the relay, and it has allowed B's address. What does B have to do to talk to A?",
    },
    choices: [
      { ko: "중계 서버에 이름과 비밀번호를 낸다", en: "Give the relay a name and a password" },
      { ko: "보낼 것을 A 의 주소와 함께 싼다", en: "Wrap what it sends together with A's address" },
      { ko: "A 의 공유기에 구멍을 뚫는다", en: "Punch a hole in A's router" },
      {
        ko: "A 가 알려 준 자리로 평소처럼 보낸다",
        en: "Send to the place A told it about, as usual",
      },
    ],
    answer: 3,
    explanation: {
      ko: "B 에게 중계 서버의 그 포트는 그냥 상대의 주소입니다. 싸고 푸는 일은 A 와 서버 사이에서만 일어납니다.",
      en: "To B, that port of the relay is simply the address of the peer. Wrapping and unwrapping happen only between A and the server.",
    },
  },
  {
    prompt: {
      ko: "상대를 번호 하나로 정해 두면 목소리 조각마다 덧붙는 글이 36바이트에서 4바이트로 준다. 무엇을 덜 적게 되어서인가?",
      en: "Once a number stands for the peer, what is added to each piece of voice drops from 36 bytes to 4. What no longer has to be written?",
    },
    choices: [
      { ko: "목소리를 압축해서 크기가 준다", en: "The voice itself, which is now compressed" },
      {
        ko: "조각마다 적던 긴 머리와 상대의 주소",
        en: "The long header and the peer's address on every piece",
      },
      { ko: "서버에게 내던 이름과 비밀번호", en: "The name and password given to the server" },
      {
        ko: "공유기가 고쳐 적던 출발지와 목적지",
        en: "The source and destination rewritten by the router",
      },
    ],
    answer: 1,
    explanation: {
      ko: "번호와 상대의 짝을 서버가 기억하니, 조각에는 번호와 길이만 적으면 됩니다. 목소리와 바깥의 헤더는 그대로입니다.",
      en: "The server remembers which peer the number stands for, so a piece carries only the number and its length. The voice and the outer headers stay as they were.",
    },
  },
  {
    prompt: {
      ko: "중계 서버를 거치면 거의 언제나 이어진다. 그런데도 곧장 가는 길을 먼저 찾는 까닭은?",
      en: "With a relay you can connect almost always. Why look for a direct path first?",
    },
    choices: [
      {
        ko: "중계 서버는 5분 넘게 쓸 수 없어서",
        en: "A relay cannot be used for more than 5 minutes",
      },
      { ko: "중계 서버는 목소리를 실을 수 없어서", en: "A relay cannot carry voice" },
      {
        ko: "오가는 것을 모두 서버가 받아 내보내야 해서 값이 들고 길도 돌아가서",
        en: "The server has to receive and resend everything, which costs money and makes the path longer",
      },
      {
        ko: "중계 서버를 쓰면 상대의 주소를 알 수 없어서",
        en: "With a relay you cannot find out the address of the peer",
      },
    ],
    answer: 2,
    explanation: {
      ko: "곧장 가면 두 사람의 회선만 쓰지만, 중계하면 서버의 회선도 통화 내내 씁니다. 자리와 허락은 다시 부탁하면 계속 쓸 수 있습니다.",
      en: "A direct path uses only the lines of the two, while a relay keeps its own line busy for the whole call. The place and the permission can be renewed as long as you like.",
    },
  },
];
