// "봉투만 볼까, 편지까지 읽을까" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ENVELOPE_OR_LETTER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "하는 일이 같은 서버가 셋인데, 손님이 연결 하나로 보낸 요청 열둘이 모두 한 서버로 갔다. 요청의 경로와 쿠키는 저마다 달랐다. 이 장비가 서버를 고를 때 보는 것은?",
      en: "Three servers do the same work, yet twelve requests sent over one connection all went to one of them. The paths and cookies of the requests were all different. What does this balancer look at when it picks a server?",
    },
    choices: [
      {
        ko: "요청의 경로",
        en: "The path of each request",
      },
      {
        ko: "답의 길이",
        en: "The length of the answers",
      },
      {
        ko: "연결의 주소와 포트",
        en: "The addresses and ports of the connection",
      },
      {
        ko: "요청에 든 쿠키",
        en: "The cookies in the requests",
      },
    ],
    answer: 2,
    explanation: {
      ko: "주소와 포트는 연결이 끝날 때까지 바뀌지 않습니다. 그래서 연결마다 한 번 고르고, 그 뒤의 요청은 모두 같은 서버로 갑니다.",
      en: "Addresses and ports do not change for as long as the connection lives. So the balancer picks once per connection, and every request after that goes to the same server.",
    },
  },
  {
    prompt: {
      ko: "요청을 읽어 요청마다 서버를 고르는 장비가 있다. 손님이 연 TCP 연결은 어디까지 이어져 있나?",
      en: "A balancer reads requests and picks a server for each one. How far does the TCP connection opened by the customer reach?",
    },
    choices: [
      {
        ko: "장비까지. 서버와는 장비가 따로 연결한다.",
        en: "To the balancer. The balancer has connections of its own to the servers.",
      },
      {
        ko: "처음 고른 서버까지",
        en: "To the server that was picked first",
      },
      {
        ko: "서버 셋 모두까지",
        en: "To all three servers",
      },
      {
        ko: "장비 앞의 라우터까지",
        en: "To the router in front of the balancer",
      },
    ],
    answer: 0,
    explanation: {
      ko: "내용을 읽으려면 연결을 제가 받아야 합니다. 그래서 답도 반드시 장비를 지나고, 서버가 보는 상대는 손님이 아니라 장비입니다.",
      en: "To read the contents, it has to take the connection itself. So answers must pass the balancer too, and the servers see the balancer, not the customer.",
    },
  },
  {
    prompt: {
      ko: "HTTPS 사이트에서 `/img/` 로 시작하는 요청만 그림 서버로 보내려 한다. 장비에 꼭 있어야 하는 것은?",
      en: "On an HTTPS site, only requests that start with `/img/` should go to the image server. What must the balancer have?",
    },
    choices: [
      {
        ko: "서버들과 같은 IP 주소",
        en: "The same IP address as the servers",
      },
      {
        ko: "손님마다 하나씩의 포트",
        en: "One port for each customer",
      },
      {
        ko: "그림 파일의 사본",
        en: "A copy of the image files",
      },
      {
        ko: "사이트의 인증서와 그 열쇠",
        en: "The site's certificate and its key",
      },
    ],
    answer: 3,
    explanation: {
      ko: "경로는 암호 안에 있습니다. 장비가 손님과 암호를 맺어야 읽을 수 있고, 그러려면 사이트의 인증서와 열쇠가 있어야 합니다.",
      en: "The path is inside the encryption. The balancer can read it only if it sets up the encryption with the customer itself, and for that it needs the site's certificate and key.",
    },
  },
  {
    prompt: {
      ko: "봉투만 보는 장비 뒤에 서버가 셋 있다. 한 프로그램이 연결 하나를 오래 열어 두고 요청을 쏟아 내니 서버 한 대만 바쁘다. 알맞은 방법은?",
      en: "Three servers sit behind a balancer that sees only envelopes. One program keeps a single connection open and pours requests into it, so one server does all the work. What helps?",
    },
    choices: [
      {
        ko: "같은 장비 뒤에 서버를 더 늘린다.",
        en: "Add more servers behind the same balancer.",
      },
      {
        ko: "요청마다 고르는 장비를 쓰거나, 프로그램이 연결을 여럿 열게 한다.",
        en: "Use a balancer that picks per request, or have the program open several connections.",
      },
      {
        ko: "장비가 표의 줄을 더 오래 두게 한다.",
        en: "Have the balancer keep the rows of its table longer.",
      },
      {
        ko: "서버가 손님에게 곧장 답하게 한다.",
        en: "Have the servers answer the customer directly.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "이 장비가 나누는 것은 연결입니다. 연결이 하나면 서버가 몇이든 하나만 쓰므로, 나누는 단위를 요청으로 바꾸거나 연결의 수를 늘려야 합니다.",
      en: "This balancer shares out connections. With one connection, one server is used no matter how many there are, so either the unit must become the request, or there must be more connections.",
    },
  },
];
