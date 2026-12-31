// "바깥에서 보이는 내 주소 묻기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MY_OUTSIDE_ADDRESS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "공유기 뒤의 A 가 바깥 서버에게 제 바깥 주소를 물었다. 답의 헤더에도 목적지가 적혀 있는데, 왜 본문에 한 번 더 적어 주나?",
      en: "Behind a router, A asks a server for its outside address. The header of the answer has a destination too, so why is the address written once more in the body?",
    },
    choices: [
      {
        ko: "헤더는 암호로 가려져 있어 A 가 읽지 못해서",
        en: "The header is encrypted, so A cannot read it",
      },
      {
        ko: "헤더의 목적지는 공유기가 안쪽 주소로 되돌려 놓아서",
        en: "The router puts the inside address back into the destination",
      },
      {
        ko: "헤더에는 포트를 적을 칸이 없어서",
        en: "There is no room for a port in the headers",
      },
      {
        ko: "본문에 적어야 답이 더 빨리 와서",
        en: "The answer arrives sooner when it is in the body",
      },
    ],
    answer: 1,
    explanation: {
      ko: "A 에게 닿을 때 헤더의 목적지는 이미 192.168.0.10 입니다. 공유기가 보통 건드리지 않는 본문에 적어야 바깥 주소가 그대로 옵니다.",
      en: "By the time it reaches A, the destination in the header is 192.168.0.10 again. A router normally leaves the body alone, so the outside address survives there.",
    },
  },
  {
    prompt: {
      ko: "집 공유기 바깥에 사업자의 NAT 가 하나 더 있다. 인터넷에 있는 서버에게 물으면 어떤 주소를 듣나?",
      en: "Beyond the home router there is another NAT that belongs to the provider. Which address does a server on the Internet tell you?",
    },
    choices: [
      { ko: "컴퓨터의 사설 주소", en: "The private address of the computer" },
      { ko: "집 공유기가 적은 주소", en: "The address written by the home router" },
      { ko: "사업자의 NAT 가 적은 주소", en: "The address written by the provider's NAT" },
      { ko: "두 NAT 가 적은 주소 모두", en: "The addresses written by both NATs" },
    ],
    answer: 2,
    explanation: {
      ko: "서버가 볼 수 있는 것은 마지막에 고친 출발지 하나입니다. 가운데에서 한 번 바뀌었던 주소는 흔적이 남지 않습니다.",
      en: "All the server can see is the source as it was written last. The address it had in between leaves no trace.",
    },
  },
  {
    prompt: {
      ko: "STUN 의 답에는 주소를 그대로 적지 않고 정해진 수와 XOR 해서 적는다. 까닭은?",
      en: "In a STUN answer the address is not written as it is but XORed with a fixed number. Why?",
    },
    choices: [
      {
        ko: "본문에서 제 주소를 찾아 고치는 공유기가 있어서",
        en: "Some routers look for their own address in the body and change it",
      },
      {
        ko: "남이 주소를 알아내지 못하게 하려고",
        en: "To keep others from finding out the address",
      },
      { ko: "답의 길이를 줄이려고", en: "To make the answer shorter" },
      {
        ko: "주소와 포트를 수 하나로 합치려고",
        en: "To merge the address and the port into one number",
      },
    ],
    answer: 0,
    explanation: {
      ko: "XOR 하면 공유기의 눈에 주소처럼 보이지 않습니다. 정해진 수는 누구나 알기 때문에 비밀을 지켜 주지는 않습니다.",
      en: "XORed, it no longer looks like an address to the router. The number is known to everyone, so it keeps no secret.",
    },
  },
  {
    prompt: {
      ko: "포트 5000 의 소켓으로 물어 바깥 주소를 알아냈다. 그런데 통화는 새로 연 포트 6001 의 소켓으로 하려고 한다. 맞는 것은?",
      en: "You learned your outside address with a socket on port 5000, but want to talk through a new socket on port 6001. Which is right?",
    },
    choices: [
      {
        ko: "주소가 같으니 알아낸 포트까지 그대로 쓰면 된다",
        en: "The address is the same, so the port you learned will do as well",
      },
      {
        ko: "공유기가 6001 을 저절로 5000 에 이어 준다",
        en: "The router connects 6001 to 5000 by itself",
      },
      {
        ko: "서버의 답에는 6001 의 바깥 포트도 들어 있다",
        en: "The answer already contains the outside port for 6001",
      },
      {
        ko: "6001 의 바깥 포트는 모르니 그 소켓으로 다시 물어야 한다",
        en: "The outside port for 6001 is unknown, so ask again with that socket",
      },
    ],
    answer: 3,
    explanation: {
      ko: "공유기는 소켓마다 바깥 포트를 따로 정합니다. 그래서 통화에 쓸 바로 그 소켓으로 물어야 합니다.",
      en: "The router picks an outside port for each socket. That is why you ask with the very socket you are going to talk with.",
    },
  },
];
