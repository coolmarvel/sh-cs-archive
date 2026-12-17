// "TCP/IP 4계층과 OSI" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_IP_LAYERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP/IP 의 응용 계층에 모이는 OSI 계층은?",
      en: "Which OSI layers gather into the TCP/IP application layer?",
    },
    choices: [
      { ko: "7계층 하나", en: "Layer 7 only" },
      { ko: "7, 6, 5계층", en: "Layers 7, 6 and 5" },
      { ko: "5, 4계층", en: "Layers 5 and 4" },
      { ko: "2, 1계층", en: "Layers 2 and 1" },
    ],
    answer: 1,
    explanation: {
      ko: "인코딩, 암호화, 연결 관리를 프로그램과 라이브러리가 함께 맡으므로 셋이 한 층이 된다. 2, 1계층은 링크 계층으로 모인다.",
      en: "Programs and libraries handle encoding, encryption and connections together, so the three become one layer. Layers 2 and 1 gather into the link layer.",
    },
  },
  {
    prompt: {
      ko: '동료가 "L4 부하 분산 장비"라고 말했다. 이 장비가 보는 것은?',
      en: 'A colleague says "L4 load balancer". What does this device look at?',
    },
    choices: [
      { ko: "응용 계층의 HTTP 경로", en: "The HTTP path at the application layer" },
      { ko: "이더넷 헤더의 MAC 주소까지만", en: "Only as far as the MAC address" },
      { ko: "전기 신호의 세기", en: "The strength of the signal" },
      { ko: "IP 주소와 TCP, UDP 포트", en: "IP addresses and TCP or UDP ports" },
    ],
    answer: 3,
    explanation: {
      ko: "L4 의 4 는 OSI 번호로 전송 계층이다. 포트가 전송 계층 헤더에 있다. HTTP 경로까지 보면 L7 이라 부른다.",
      en: "The 4 is the OSI number of the transport layer, and ports are in the transport header. A device that looks at the HTTP path is called L7.",
    },
  },
  {
    prompt: {
      ko: "TCP/IP 로 보낸 프레임을 열어 보니 5, 6계층 헤더가 없다. 왜일까?",
      en: "You open a frame sent over TCP/IP and find no layer 5 or 6 header. Why?",
    },
    choices: [
      {
        ko: "그 일을 프로그램이 직접 해서 따로 헤더를 붙이지 않는다",
        en: "The program does that work itself and adds no separate header",
      },
      { ko: "라우터가 떼어 냈다", en: "A router removed them" },
      { ko: "전송 중에 잃어버렸다", en: "They were lost on the way" },
      { ko: "암호화되어 보이지 않는다", en: "They are encrypted and cannot be seen" },
    ],
    answer: 0,
    explanation: {
      ko: "글자를 바이트로 바꾸고 연결을 여닫는 일은 프로그램과 TCP 가 한다. 헤더는 TCP, IP, 이더넷 것만 붙는다.",
      en: "Turning text into bytes and opening and closing connections are done by the program and TCP. Only the TCP, IP and Ethernet headers are added.",
    },
  },
];
