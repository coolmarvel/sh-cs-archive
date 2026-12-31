// "서버가 보는 손님의 주소" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const THE_ADDRESS_A_SERVER_SEES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "연결을 제가 받아 서버로 새로 여는 장비가 있다. 따로 해 둔 것이 없을 때, 서버의 접속 기록은 어떻게 보이나?",
      en: "A balancer takes each connection itself and opens a new one to the server. With nothing else set up, what does the server's log look like?",
    },
    choices: [
      {
        ko: "손님의 주소와 장비의 주소가 번갈아 남는다.",
        en: "The customers' addresses and the balancer's take turns.",
      },
      {
        ko: "손님마다 다른 주소가 남는다.",
        en: "Each customer appears with a different address.",
      },
      {
        ko: "아무것도 남지 않는다.",
        en: "Nothing is logged.",
      },
      {
        ko: "누가 왔든 장비의 주소가 남는다.",
        en: "Whoever came, it shows the balancer's address.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "서버에게 연결을 연 쪽은 장비입니다. 포트가 달라도 장비가 고른 것이라 손님을 가려 주지 못합니다.",
      en: "The side that opened the connection to the server is the balancer. The ports differ, but the balancer picked them, so they do not tell customers apart.",
    },
  },
  {
    prompt: {
      ko: "장비는 연결의 첫 줄에 손님의 주소를 적어 보내는데, 서버는 그 약속을 켜지 않았다. 웹 서버라면 어떻게 되나?",
      en: "The balancer writes the customer's address in the first line of every connection, but the server was not told to expect it. What happens on a web server?",
    },
    choices: [
      {
        ko: "첫 줄을 건너뛰고 평소처럼 답한다.",
        en: "It skips the line and answers as usual.",
      },
      {
        ko: "첫 줄을 손님의 요청으로 알고 잘못된 요청이라고 답한다.",
        en: "It takes the line for the customer's request and answers that the request is bad.",
      },
      {
        ko: "첫 줄을 읽고 손님의 주소를 기록한다.",
        en: "It reads the line and logs the customer's address.",
      },
      {
        ko: "장비에게 약속을 켜 달라고 묻는다.",
        en: "It asks the balancer to turn the feature on.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "`PROXY TCP4 ...` 는 웹의 요청이 아니므로 `400 Bad request` 가 돌아옵니다. 장비와 서버가 함께 켜야 합니다.",
      en: "`PROXY TCP4 ...` is not a web request, so `400 Bad request` comes back. The balancer and the server have to turn it on together.",
    },
  },
  {
    prompt: {
      ko: "첫 줄을 읽기로 한 서버의 문이 인터넷에도 열려 있다. 무엇이 위험한가?",
      en: "A server reads the first line, and its port is open to the internet as well. What is the danger?",
    },
    choices: [
      {
        ko: "아무나 첫 줄에 남의 주소를 적어 그 사람인 척할 수 있다.",
        en: "Anyone can write someone else's address in the first line and pass for them.",
      },
      {
        ko: "장비의 주소가 손님에게 드러난다.",
        en: "Customers learn the balancer's address.",
      },
      {
        ko: "첫 줄이 길어서 서버의 포트가 모자란다.",
        en: "The line is so long that the server runs out of ports.",
      },
      {
        ko: "서버가 첫 줄을 다른 손님에게 보낸다.",
        en: "The server sends the line to other customers.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "서버는 적힌 대로 믿습니다. 그래서 이 문에는 장비의 주소에서 온 연결만 들어오게 막아 둡니다.",
      en: "The server believes what is written. So this port should let in only connections that come from the balancer's address.",
    },
  },
  {
    prompt: {
      ko: "장비가 서버와의 연결 하나에 여러 손님의 웹 요청을 모아 싣는다. 손님의 주소를 알리는 방법으로 알맞은 것은?",
      en: "A balancer carries the web requests of many customers over one connection to the server. What is the right way to pass on the customers' addresses?",
    },
    choices: [
      {
        ko: "연결의 첫 줄에 첫 손님의 주소를 적는다.",
        en: "Write the first customer's address in the first line of the connection.",
      },
      {
        ko: "연결의 첫 줄에 장비의 주소를 적는다.",
        en: "Write the balancer's address in the first line of the connection.",
      },
      {
        ko: "요청마다 머리에 그 손님의 주소를 적는다.",
        en: "Write each customer's address in the header of that customer's request.",
      },
      {
        ko: "손님마다 서버의 포트를 다르게 한다.",
        en: "Give each customer a different port on the server.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "첫 줄은 연결마다 한 번뿐이라 나머지 손님까지 첫 손님으로 남습니다. 요청마다 적어야 섞이지 않습니다.",
      en: "The first line comes once per connection, so everyone after the first customer would be logged as the first. Only a note on each request keeps them apart.",
    },
  },
];
