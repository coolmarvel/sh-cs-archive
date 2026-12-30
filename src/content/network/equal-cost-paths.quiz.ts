// "비용이 같은 길 둘에 나눠 보내기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const EQUAL_COST_PATHS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "라우터가 주소, 프로토콜, 포트를 셈해 길을 고른다. 한 TCP 연결의 패킷이 모두 같은 길로 가는 까닭은 무엇인가?",
      en: "A router works out the path from addresses, protocol and ports. Why do all packets of one TCP connection take the same path?",
    },
    choices: [
      {
        ko: "라우터가 연결마다 고른 길을 표에 적어 두기 때문이다.",
        en: "The router writes down the chosen path for every connection.",
      },
      {
        ko: "보내는 쪽이 패킷마다 지나갈 라우터를 적기 때문이다.",
        en: "The sender writes the routers to pass into every packet.",
      },
      {
        ko: "셈에 넣는 값이 모두 같아 나오는 수도 늘 같기 때문이다.",
        en: "Everything that goes into the sum is the same, so the result is always the same.",
      },
      {
        ko: "두 길 가운데 덜 붐비는 쪽이 늘 같기 때문이다.",
        en: "The less crowded of the two paths is always the same one.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 것을 넣으면 같은 수가 나오니, 라우터는 연결을 하나도 기억하지 않고도 늘 같은 길을 고릅니다. 붐비는 정도는 보지 않습니다.",
      en: "The same input gives the same number, so the router always picks the same path without remembering any connection. It does not look at how crowded a path is.",
    },
  },
  {
    prompt: {
      ko: "`100Mbit/s` 길 둘을 흐름마다 나눠 쓴다. TCP 연결 하나로 큰 파일을 보내면 얼마나 빨라지나?",
      en: "Two paths of `100 Mbit/s` are shared per flow. How fast can one TCP connection send a big file?",
    },
    choices: [
      { ko: "`100Mbit/s` 를 넘지 못한다.", en: "No faster than `100 Mbit/s`." },
      { ko: "`200Mbit/s` 까지 나온다.", en: "Up to `200 Mbit/s`." },
      {
        ko: "두 길이 반씩 맡아 `50Mbit/s` 가 된다.",
        en: "Each path takes half, so `50 Mbit/s`.",
      },
      {
        ko: "파일이 크면 `200Mbit/s`, 작으면 `100Mbit/s` 다.",
        en: "`200 Mbit/s` for a big file, `100 Mbit/s` for a small one.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "연결 하나는 흐름 하나이고, 흐름 하나는 길 하나만 씁니다. 두 길을 다 쓰려면 연결을 여럿 열어야 하고, 그래도 우연히 한 길에 몰릴 수 있습니다.",
      en: "One connection is one flow, and one flow uses one path. To use both you have to open several connections, and even those may land on the same path by chance.",
    },
  },
  {
    prompt: {
      ko: "라우터가 주소 둘만 넣고 셈하도록 되어 있다. 어느 때 한 길로 몰리나?",
      en: "A router is set to use only the two addresses. When does everything crowd onto one path?",
    },
    choices: [
      {
        ko: "주소가 다른 손님 수백 명이 한 서버를 찾을 때",
        en: "When hundreds of customers with different addresses visit one server",
      },
      {
        ko: "한 손님이 주소가 다른 서버 수백 곳을 찾을 때",
        en: "When one customer visits hundreds of servers with different addresses",
      },
      {
        ko: "손님도 서버도 여럿이고 연결이 하나씩일 때",
        en: "When there are many customers and many servers with one connection each",
      },
      {
        ko: "두 서버끼리 연결을 수백 개 열 때",
        en: "When two servers open hundreds of connections to each other",
      },
    ],
    answer: 3,
    explanation: {
      ko: "주소 둘이 늘 같으니 연결이 몇 개든 셈한 값이 하나입니다. 포트까지 넣으면 연결마다 값이 달라져 두 길로 퍼집니다.",
      en: "The two addresses never change, so every connection gives the same value. With the ports in the sum, each connection gets its own value and they spread out.",
    },
  },
  {
    prompt: {
      ko: "값의 범위를 길의 수만큼 이어진 구간으로 나눠 맡기는 라우터에 길을 하나 더 이었다. 이미 열려 있던 연결은 어떻게 되나?",
      en: "A router gives each path one stretch of the values. One more path is added. What happens to connections that are already open?",
    },
    choices: [
      { ko: "하나도 길이 바뀌지 않는다.", en: "None of them changes its path." },
      {
        ko: "일부가 다른 길로 옮겨 가지만 보통 끊기지는 않는다.",
        en: "Some move to another path, but normally they are not cut.",
      },
      { ko: "모두 새 길로 옮겨 간다.", en: "All of them move to the new path." },
      {
        ko: "길이 바뀐 연결은 두 끝이 알아채고 다시 연다.",
        en: "Both ends notice the change and open those connections again.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "구간의 경계가 옮겨지면서 그 사이의 연결만 길이 바뀝니다. 가운데 라우터가 연결을 기억하지 않고 두 끝은 길을 모르니 보통은 이어집니다. 길마다 방화벽이나 서버가 다르면 끊길 수 있습니다.",
      en: "The borders between the stretches move, and only the connections in between change paths. Routers remember no connections and the ends do not know the path, so they normally go on. If each path has its own firewall or server, they can be cut.",
    },
  },
];
