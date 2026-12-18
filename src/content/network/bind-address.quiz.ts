// "0.0.0.0 과 127.0.0.1" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BIND_ADDRESS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버를 127.0.0.1:8080 에 열었다. 옆 컴퓨터가 이 서버의 카드 주소 192.168.0.20:8080 으로 연결하면?",
      en: "A server is opened on 127.0.0.1:8080. A computer nearby connects to its card address, 192.168.0.20:8080. What happens?",
    },
    choices: [
      {
        ko: "연결된다. 같은 컴퓨터의 주소이니 상관없다",
        en: "It connects, since both addresses belong to the same computer",
      },
      {
        ko: "거절된다. 그 주소에서 듣는 소켓이 없다",
        en: "It is refused, as no socket listens on that address",
      },
      { ko: "연결되지만 읽기만 할 수 있다", en: "It connects, but only for reading" },
      { ko: "127.0.0.1 로 자동으로 넘겨진다", en: "It is passed on to 127.0.0.1 automatically" },
    ],
    answer: 1,
    explanation: {
      ko: "127.0.0.1 에 묶은 소켓은 그 주소로 부른 연결만 받는다. 카드 주소로도 받으려면 0.0.0.0 이나 그 카드 주소에 묶는다.",
      en: "A socket bound to 127.0.0.1 only takes connections to that address. To accept on the card address, bind to 0.0.0.0 or to that address.",
    },
  },
  {
    prompt: {
      ko: "0.0.0.0:8080 에서 듣는 서버에 손님이 192.168.0.20:8080 으로 연결했다. 이 연결 소켓의 로컬 주소는?",
      en: "A server listens on 0.0.0.0:8080 and a guest connects to 192.168.0.20:8080. What is the local address of the connected socket?",
    },
    choices: [
      { ko: "192.168.0.20", en: "192.168.0.20" },
      { ko: "0.0.0.0", en: "0.0.0.0" },
      { ko: "127.0.0.1", en: "127.0.0.1" },
      { ko: "손님의 주소", en: "The address of the guest" },
    ],
    answer: 0,
    explanation: {
      ko: "0.0.0.0 은 묶을 때 모든 주소를 뜻하는 자리표다. 연결이 맺어지면 손님이 실제로 부른 주소가 적힌다.",
      en: "0.0.0.0 is a placeholder for every address when binding. Once connected, the socket has the address the guest really used.",
    },
  },
  {
    prompt: {
      ko: "같은 컴퓨터에서만 쓰는 데이터베이스를 열 때 가장 알맞은 주소는?",
      en: "A database is used only from the same computer. Which address is the best choice to bind it to?",
    },
    choices: [
      { ko: "0.0.0.0", en: "0.0.0.0" },
      { ko: "카드의 주소", en: "The address of the network card" },
      { ko: "255.255.255.255", en: "255.255.255.255" },
      { ko: "127.0.0.1", en: "127.0.0.1" },
    ],
    answer: 3,
    explanation: {
      ko: "127.0.0.1 은 컴퓨터 밖으로 나오지 않는 주소라 바깥에서 아예 닿지 않는다. 필요한 만큼만 여는 것이 안전하다.",
      en: "127.0.0.1 never leaves the computer, so nobody outside can reach it. Opening no more than needed is the safe choice.",
    },
  },
];
