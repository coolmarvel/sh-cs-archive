// "지난번 그 서버로" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BACK_TO_THE_SAME_SERVER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버 셋이 로그인한 손님을 저마다 제 메모리에만 적고, 장비는 요청을 차례대로 나눠 준다. 다른 손님이 없을 때 s1 에서 로그인하고 바로 다음 것을 누르면?",
      en: "Three servers each note signed-in customers in their own memory only, and the balancer hands out requests in turn. With no other customers around, you sign in at s1 and click the next thing. What happens?",
    },
    choices: [
      {
        ko: "s1 이 알아보고 로그인된 화면을 준다.",
        en: "s1 knows you and shows the signed-in page.",
      },
      {
        ko: "세 서버가 함께 답해 같은 화면이 셋 온다.",
        en: "All three servers answer, and the same page arrives three times.",
      },
      {
        ko: "장비가 로그인한 기억을 s2 로 옮겨 준다.",
        en: "The balancer moves the memory of the sign-in to s2.",
      },
      {
        ko: "s2 로 가서 다시 로그인하라는 말을 듣는다.",
        en: "The request goes to s2, which asks you to sign in again.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "차례대로면 다음 요청은 s2 의 것입니다. 번호는 함께 갔지만, 그 번호가 누구의 것인지는 s1 만 적어 두었습니다.",
      en: "In turn, the next request belongs to s2. The number went along with it, but only s1 had noted whose number it is.",
    },
  },
  {
    prompt: {
      ko: "장비가 쿠키로 손님을 같은 서버에 붙들려고 한다. 이 장비가 꼭 할 수 있어야 하는 일은?",
      en: "A balancer is to keep customers on the same server with a cookie. What must it be able to do?",
    },
    choices: [
      {
        ko: "서버들의 메모리를 서로 베끼기",
        en: "Copy the memory of the servers to each other",
      },
      {
        ko: "요청의 쿠키를 읽고, 답에 쿠키를 적기",
        en: "Read cookies in requests and write one into answers",
      },
      {
        ko: "손님의 IP 주소를 고쳐 적기",
        en: "Rewrite the customer's IP address",
      },
      {
        ko: "손님마다 포트를 하나씩 정해 두기",
        en: "Reserve one port for every customer",
      },
    ],
    answer: 1,
    explanation: {
      ko: "고른 서버의 이름을 답에 실어 보내고 다음 요청에서 다시 읽습니다. 그래서 주소와 포트만 보는 장비로는 할 수 없습니다.",
      en: "It sends the name of the chosen server with the answer and reads it back in the next request. A balancer that sees only addresses and ports cannot do this.",
    },
  },
  {
    prompt: {
      ko: "쿠키로 s1 에 붙들린 손님이 있다. 로그인한 기억은 s1 의 메모리에만 있는데 s1 이 꺼졌다. 장비가 꺼진 서버로는 보내지 않는다면 다음 요청은 어떻게 되나?",
      en: "A customer is held at s1 by a cookie. The memory of the sign-in is only in s1, and s1 goes down. If the balancer sends nothing to a server that is off, what happens to the next request?",
    },
    choices: [
      {
        ko: "쿠키가 있으니 다른 서버도 손님을 알아본다.",
        en: "Thanks to the cookie, another server knows the customer.",
      },
      {
        ko: "s1 이 켜질 때까지 장비가 기억을 대신 맡는다.",
        en: "The balancer keeps the memory itself until s1 is back.",
      },
      {
        ko: "다른 서버로 가고, 로그인은 다시 해야 한다.",
        en: "It goes to another server, and the customer has to sign in again.",
      },
      {
        ko: "쿠키가 s1 을 가리켜 어디로도 가지 못한다.",
        en: "The cookie names s1, so it cannot go anywhere.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "장비의 쿠키에 적힌 것은 서버의 이름뿐입니다. 기억은 s1 과 함께 사라졌으니, 지키려면 기억을 서버 밖에 두어야 합니다.",
      en: "All the balancer's cookie holds is the name of a server. The memory was lost with s1. To keep it safe, it has to live outside the servers.",
    },
  },
  {
    prompt: {
      ko: "장비가 손님의 주소를 셈해 서버 셋 가운데 하나를 고른다. 한 회사의 직원 500명이 공유기 하나의 바깥 주소로 접속하면 어떻게 나뉘나?",
      en: "A balancer picks one of three servers by a sum over the customer's address. The 500 employees of a company all connect through the outside address of one router. How are they shared out?",
    },
    choices: [
      {
        ko: "500명이 모두 한 서버로 간다.",
        en: "All 500 go to one server.",
      },
      {
        ko: "세 서버에 고르게 나뉜다.",
        en: "They are spread evenly over the three.",
      },
      {
        ko: "컴퓨터마다 안쪽 주소가 달라 저마다 다른 서버로 간다.",
        en: "Each computer has its own inside address, so they go to different servers.",
      },
      {
        ko: "주소가 같은 손님은 거절당한다.",
        en: "Customers with the same address are turned away.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "장비에게 보이는 주소가 하나이니 셈의 답도 하나입니다. 안쪽 주소는 공유기가 바깥 주소로 바꿔 내보내서 장비에게 보이지 않습니다.",
      en: "The balancer sees one address, so the sum has one answer. It never sees the inside addresses, because the router replaces them with the outside one.",
    },
  },
];
