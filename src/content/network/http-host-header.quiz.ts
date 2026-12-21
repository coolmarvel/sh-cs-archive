// Host 헤더와 가상 호스트 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_HOST_HEADER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 IP 주소와 80번 포트에 여러 웹 사이트를 함께 올렸을 때, 서버가 어느 사이트로 가는 HTTP/1.1 요청인지 가려내는 기준은?",
      en: "When one IP address and port 80 host multiple websites, how does an HTTP/1.1 server tell which site a request is for?",
    },
    choices: [
      {
        ko: "요청 줄의 origin-form 경로 앞부분",
        en: "The start of the origin-form path in the request line",
      },
      { ko: "Host 헤더의 호스트와 포트 값", en: "The host and port value in the Host header" },
      { ko: "User-Agent 헤더의 브라우저 이름", en: "The browser name in the User-Agent header" },
      { ko: "TCP 출발지 포트 번호", en: "The TCP source port number" },
    ],
    answer: 1,
    explanation: {
      ko: "origin-form 요청 줄에는 경로와 쿼리만 들어 있고 도메인 이름이 없다(RFC 9112 3.2.1절). 그래서 서버는 Host 헤더를 보고 가상 호스트 가운데 알맞은 사이트를 고른다(RFC 9110 7.2절).",
      en: "An origin-form request line contains only the path and query, without the domain name (RFC 9112 section 3.2.1). The server reads the Host header to choose the matching virtual host (RFC 9110 section 7.2).",
    },
  },
  {
    prompt: {
      ko: "HTTP/1.1 요청에 Host 헤더가 빠져 있거나 Host 줄이 두 개 들어 있다. RFC 9112 3.2절을 따르는 서버의 답은?",
      en: "An HTTP/1.1 request arrives with no Host header or with two Host lines. What must an RFC 9112 section 3.2 server respond?",
    },
    choices: [
      { ko: "기본 사이트의 200 OK 로 답한다", en: "Answer 200 OK from the default site" },
      {
        ko: "첫째 Host 줄만 쓰고 나머지는 무시한다",
        en: "Use the first Host line and ignore the rest",
      },
      { ko: "400 Bad Request 로 거절해야 한다", en: "Reject with 400 Bad Request" },
      { ko: "301 Moved Permanently 로 안내한다", en: "Redirect with 301 Moved Permanently" },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 9112 3.2절은 클라이언트가 모든 HTTP/1.1 요청에 Host 를 보내야 하고(MUST), 서버는 Host 가 없거나 둘 이상이거나 값이 잘못되면 400 으로 답해야 한다(MUST)고 정한다.",
      en: "RFC 9112 section 3.2 mandates that clients send Host in every HTTP/1.1 request and that servers MUST reply 400 if Host is absent, duplicated or invalid.",
    },
  },
  {
    prompt: {
      ko: "대상 URI 가 http://localhost:8080/hello.txt 이다. 클라이언트가 이 서버에 직접 보내는 HTTP/1.1 요청의 Host 값은?",
      en: "The target URI is http://localhost:8080/hello.txt. What Host value does a client send in an HTTP/1.1 request made directly to that server?",
    },
    choices: [
      { ko: "127.0.0.1:8080", en: "127.0.0.1:8080" },
      { ko: "localhost", en: "localhost" },
      { ko: "localhost:8080/hello.txt", en: "localhost:8080/hello.txt" },
      { ko: "localhost:8080", en: "localhost:8080" },
    ],
    answer: 3,
    explanation: {
      ko: "RFC 9112 3.2절: 대상 URI 에 authority 가 있으면 Host 는 그 authority 와 똑같아야 한다(사용자 정보만 뺀다). authority 는 호스트와 포트이므로 localhost:8080 이다. 경로 /hello.txt 는 요청 줄로 가고, 이름을 IP 주소로 바꾸어 적지 않는다.",
      en: "RFC 9112 section 3.2: if the target URI has an authority, Host must be identical to it, minus any userinfo. The authority is the host and port, so the value is localhost:8080. The path /hello.txt goes into the request line, and the name is not rewritten as an IP address.",
    },
  },
];
