// "해피 아이볼스: 주소가 둘이면 먼저 열리는 쪽" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HAPPY_EYEBALLS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "IPv6 쪽은 답이 없고 IPv4 의 왕복은 100 ms 다. 둘째를 200 ms 뒤에 보내는 프로그램에서 연결이 열리는 때는?",
      en: "The IPv6 side never answers and the round trip over IPv4 is 100 ms. A program sends its second try after 200 ms. When does the connection open?",
    },
    choices: [
      { ko: "100 ms", en: "100 ms" },
      { ko: "200 ms", en: "200 ms" },
      { ko: "300 ms", en: "300 ms" },
      { ko: "IPv6 가 포기될 때", en: "When IPv6 gives up" },
    ],
    answer: 2,
    explanation: {
      ko: "200 ms 를 기다린 뒤 IPv4 로 청하고, 거기서 왕복 100 ms 가 더 걸립니다. IPv6 가 포기될 때까지 기다리지 않습니다.",
      en: "After waiting 200 ms it asks over IPv4, and the round trip takes another 100 ms. It does not wait for IPv6 to give up.",
    },
  },
  {
    prompt: {
      ko: "IPv6 의 왕복은 250 ms, IPv4 의 왕복은 100 ms 다. 둘째를 200 ms 뒤에 보낸다면 쓰이는 연결은?",
      en: "The round trip is 250 ms over IPv6 and 100 ms over IPv4. If the second try goes out after 200 ms, which connection is used?",
    },
    choices: [
      { ko: "IPv6. 250 ms 에 먼저 열린다", en: "IPv6. It opens first, at 250 ms" },
      { ko: "IPv4. 왕복이 더 짧다", en: "IPv4. Its round trip is shorter" },
      { ko: "IPv4. 나중에 청한 것이 이긴다", en: "IPv4. The later try wins" },
      { ko: "둘 다 쓴다", en: "Both are used" },
    ],
    answer: 0,
    explanation: {
      ko: "IPv4 는 200 ms 에 출발해 300 ms 에 열립니다. IPv6 는 250 ms 에 열리니 먼저입니다. 길이 빠른 쪽이 아니라 먼저 열린 쪽을 씁니다.",
      en: "IPv4 starts at 200 ms and opens at 300 ms, while IPv6 opens at 250 ms. What counts is not the faster path but the connection that opens first.",
    },
  },
  {
    prompt: {
      ko: "처음부터 IPv6 와 IPv4 로 동시에 연결을 청하지 않는 까닭은?",
      en: "Why not ask over IPv6 and IPv4 at the same moment from the start?",
    },
    choices: [
      {
        ko: "운영체제가 연결을 하나만 허락해서",
        en: "The operating system allows only one connection",
      },
      {
        ko: "두 주소의 서버가 늘 달라서",
        en: "The two addresses always belong to different servers",
      },
      {
        ko: "IPv4 의 답이 IPv6 를 끊어 버려서",
        en: "An answer over IPv4 would cut the IPv6 connection",
      },
      {
        ko: "잘 되는 때에도 쓰지 않을 연결이 늘 하나 더 생겨서",
        en: "Even when all is well there would always be one extra connection nobody uses",
      },
    ],
    answer: 3,
    explanation: {
      ko: "대개는 IPv6 가 곧 열립니다. 늘 둘을 청하면 버릴 연결이 방문마다 생겨 서버와 길에 짐이 됩니다. 그래서 조금 기다려 보고 둘째를 보냅니다.",
      en: "Usually IPv6 opens soon. Asking over both every time would create a connection to throw away on each visit, a burden on servers and networks. So the second try waits a little.",
    },
  },
  {
    prompt: {
      ko: "어떤 사이트만 열 때마다 0.3초쯤 일정하게 늦다. IPv6 쪽이 막혔는지 알아보는 방법은?",
      en: "One particular site is always about 0.3 seconds late. How do you find out whether its IPv6 side is broken?",
    },
    choices: [
      { ko: "페이지가 열리니 막히지 않았다고 본다", en: "The page opens, so nothing is broken" },
      {
        ko: "IPv6 로만, IPv4 로만 따로 열어 본다",
        en: "Open it over IPv6 only, then over IPv4 only",
      },
      { ko: "브라우저의 캐시를 비운다", en: "Clear the browser cache" },
      { ko: "인증서의 기한을 본다", en: "Check when the certificate expires" },
    ],
    answer: 1,
    explanation: {
      ko: "한쪽이 막혀도 다른 쪽으로 열리므로 고장이 감춰집니다. `curl -6` 과 `curl -4` 처럼 한쪽씩 열어 보면 막힌 쪽이 드러납니다.",
      en: "If one side is broken, the other opens the page and hides the fault. Trying each side on its own, as with `curl -6` and `curl -4`, shows which one is broken.",
    },
  },
];
