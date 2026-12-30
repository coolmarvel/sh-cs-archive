// "앞에 선 서버: 앱 대신 손님을 맞는 리버스 프록시" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REVERSE_PROXY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "앞의 서버와 앱이 한 컴퓨터에 있다. 앱의 기록에 모든 손님의 주소가 127.0.0.1 로 남는다. 까닭은?",
      en: "The front server and the app run on one computer. The app's log shows 127.0.0.1 as the address of every visitor. Why?",
    },
    choices: [
      { ko: "손님들이 모두 같은 컴퓨터를 쓴다", en: "All visitors use the same computer" },
      { ko: "앱에 연결한 상대가 앞의 서버다", en: "What connected to the app is the front server" },
      { ko: "앱이 암호를 풀지 못했다", en: "The app could not undo the encryption" },
      { ko: "DNS 가 틀린 주소를 알려 주었다", en: "DNS gave out the wrong address" },
    ],
    answer: 1,
    explanation: {
      ko: "앱이 보는 것은 바로 앞에서 연결한 상대의 주소입니다. 손님의 주소는 앞의 서버가 X-Forwarded-For 에 적어 주어야 압니다.",
      en: "The app sees the address of whoever connected to it. It learns the visitor's address only if the front server writes it into X-Forwarded-For.",
    },
  },
  {
    prompt: {
      ko: "페이지를 열면 502 가 뜨는데, 같은 사이트의 /static/logo.svg 는 잘 열린다. 먼저 볼 곳은?",
      en: "Opening the page shows 502, but /static/logo.svg on the same site opens fine. Where do you look first?",
    },
    choices: [
      { ko: "내 컴퓨터의 인터넷 연결", en: "The internet connection of your computer" },
      { ko: "사이트의 인증서", en: "The site's certificate" },
      { ko: "앱이 떠 있는지", en: "Whether the app is running" },
      { ko: "사이트의 DNS", en: "The site's DNS" },
    ],
    answer: 2,
    explanation: {
      ko: "로고가 왔으니 이름, 연결, 인증서, 앞의 서버는 모두 멀쩡합니다. 502 는 앞의 서버가 앱에게서 제대로 된 답을 받지 못했다는 말입니다.",
      en: "The logo arrived, so the name, the connection, the certificate and the front server are all fine. 502 says that the front server got no proper answer from the app.",
    },
  },
  {
    prompt: {
      ko: "앞의 서버가 앱의 답을 먼저 다 받아 두고 천천히 보내 주면 무엇이 좋아지나?",
      en: "The front server takes in the app's whole answer first and then sends it on slowly. What gets better?",
    },
    choices: [
      {
        ko: "앱이 느린 손님에게 붙들려 있지 않는다",
        en: "The app is not tied up by slow visitors",
      },
      { ko: "느린 손님이 받는 시간이 짧아진다", en: "A slow visitor receives it in less time" },
      { ko: "암호로 쌀 필요가 없어진다", en: "Encryption is no longer needed" },
      { ko: "앱이 페이지를 만드는 시간이 짧아진다", en: "The app builds the page in less time" },
    ],
    answer: 0,
    explanation: {
      ko: "손님은 여전히 제 회선의 빠르기로 받습니다. 달라지는 것은 앱입니다. 답을 넘기고 나면 곧바로 다른 손님의 페이지를 만들 수 있습니다.",
      en: "The visitor still receives at the speed of their own line. What changes is the app: once it has handed over the answer, it can build a page for someone else.",
    },
  },
  {
    prompt: {
      ko: "앞의 서버는 하나이고, 받은 X-Forwarded-For 뒤에 제가 본 주소를 덧붙인다. 앱이 `1.2.3.4, 198.51.100.7` 을 받았다면 믿을 수 있는 값은?",
      en: "There is one front server, and it adds the address it saw after the X-Forwarded-For it received. The app gets `1.2.3.4, 198.51.100.7`. Which value can it trust?",
    },
    choices: [
      {
        ko: "1.2.3.4. 맨 앞이 처음 보낸 사람이다",
        en: "1.2.3.4, because the first one is the original sender",
      },
      { ko: "둘 다. 손님이 두 명이다", en: "Both. There are two visitors" },
      { ko: "둘 다 못 믿는다", en: "Neither of them" },
      {
        ko: "198.51.100.7. 앞의 서버가 직접 보고 적었다",
        en: "198.51.100.7, because the front server saw it and wrote it down",
      },
    ],
    answer: 3,
    explanation: {
      ko: "앞의 값은 손님이 지어내 보낸 것일 수 있습니다. 앞의 서버가 덧붙인 맨 끝의 값만 직접 본 주소입니다.",
      en: "The earlier value may have been made up by the visitor. Only the last one, added by the front server, is an address it really saw.",
    },
  },
];
