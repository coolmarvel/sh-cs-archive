// "계층별 프로토콜 이름" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LAYER_PROTOCOLS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "브라우저에 https 주소를 넣었다. HTTP 요청보다 먼저 일어나는 일이 아닌 것은?",
      en: "You enter an https address in a browser. Which of these does not happen before the HTTP request?",
    },
    choices: [
      { ko: "DNS 로 이름을 IP 주소로 바꾸기", en: "Turning the name into an IP address with DNS" },
      { ko: "웹 서버와 TCP 연결 맺기", en: "Setting up a TCP connection to the web server" },
      {
        ko: "응답의 Content-Type 을 읽어 문서 종류 알기",
        en: "Reading the response's Content-Type to learn the kind of document",
      },
      { ko: "TLS 로 암호화 준비하기", en: "Preparing encryption with TLS" },
    ],
    answer: 2,
    explanation: {
      ko: "이름 풀이, TCP 연결, TLS 가 차례로 끝나야 HTTP 요청이 나간다. Content-Type 은 그 요청에 대한 응답에 붙어 온다.",
      en: "The name lookup, the TCP connection and TLS come first, and only then does the HTTP request go out. Content-Type arrives with the response to it.",
    },
  },
  {
    prompt: {
      ko: "TLS 를 OSI 의 한 계층에 딱 맞추기 어려운 까닭은?",
      en: "Why is it hard to place TLS in exactly one OSI layer?",
    },
    choices: [
      {
        ko: "암호화는 표현, 연결 관리는 세션 계층 일에 가까워서",
        en: "Encryption is presentation work, and connection handling is closer to session work",
      },
      { ko: "전기 신호까지 직접 만들어서", en: "It makes the electrical signals itself" },
      { ko: "IP 주소를 새로 정해 주어서", en: "It hands out new IP addresses" },
      { ko: "TCP 를 쓰지 않아서", en: "It does not use TCP" },
    ],
    answer: 0,
    explanation: {
      ko: "한 프로토콜이 두 층의 일을 함께 한다. OSI 는 개념을 나눈 틀이라 실제 프로토콜이 칸에 꼭 맞지는 않는다.",
      en: "One protocol does the work of two layers. OSI is a way to divide ideas, so real protocols do not always fit its boxes.",
    },
  },
  {
    prompt: {
      ko: "잃어버린 데이터를 다시 보내는 일은 누가 맡나?",
      en: "Who takes care of sending lost data again?",
    },
    choices: [
      { ko: "이더넷", en: "Ethernet" },
      { ko: "IP", en: "IP" },
      { ko: "UDP", en: "UDP" },
      { ko: "TCP", en: "TCP" },
    ],
    answer: 3,
    explanation: {
      ko: "IP 는 최선을 다하지만 보장하지 않고, UDP 도 보내면 끝이다. TCP 가 확인 응답을 보고 빠진 조각을 다시 보낸다.",
      en: "IP is best effort with no guarantee, and UDP is done once it has sent. TCP watches the acknowledgments and sends missing pieces again.",
    },
  },
  {
    prompt: {
      ko: "Content-Type: text/html 같은 이름표의 형식을 정한 것은?",
      en: "What defined the format of labels such as Content-Type: text/html?",
    },
    choices: [
      { ko: "SOCKS", en: "SOCKS" },
      { ko: "MIME", en: "MIME" },
      { ko: "XDR", en: "XDR" },
      { ko: "NetBIOS", en: "NetBIOS" },
    ],
    answer: 1,
    explanation: {
      ko: "MIME 은 전자 우편에 여러 종류의 데이터를 담으려고 만든 형식이고 웹도 같은 이름표를 쓴다. 스프링의 MediaType 이 이것이다.",
      en: "MIME was made so that email could carry many kinds of data, and the web uses the same labels. Spring's MediaType is one of them.",
    },
  },
];
