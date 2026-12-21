// HTTP 메시지 한 통: 시작 줄과 헤더 줄 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_MESSAGE_FORMAT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HTTP/1.1 메시지를 받는 쪽이 유니코드 글자열이 아니라 바이트로 줄 끝을 찾아야 하는 까닭은?",
      en: "Why must a recipient parse HTTP/1.1 line endings on raw bytes rather than decoded Unicode text?",
    },
    choices: [
      {
        ko: "UTF-8 은 HTTP 헤더에 쓸 수 없기 때문이다",
        en: "UTF-8 cannot appear anywhere in an HTTP message",
      },
      {
        ko: "잘못된 멀티바이트 열을 라이브러리마다 다르게 다뤄 LF 위치가 어긋나면 보안 구멍이 생기기 때문이다",
        en: "Libraries treat invalid multibyte sequences differently, which can shift LF positions and cause security flaws",
      },
      {
        ko: "운영체제가 소켓에서 읽은 바이트의 CRLF 를 자동으로 지워 주기 때문이다",
        en: "The operating system strips CRLF pairs from socket data automatically",
      },
      {
        ko: "요청 줄의 이유 문구를 번역하기 위해서다",
        en: "So the parser can translate the reason phrase",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9112 2.2절은 US-ASCII 를 포함하는 인코딩의 바이트로 파싱하라고 정한다. 글자열로 먼저 풀면 잘못된 바이트 열의 처리가 구현마다 달라져 줄 끝 LF 자리가 밀릴 수 있고, 메시지 경계 해석 불일치로 이어진다.",
      en: "RFC 9112 section 2.2 requires parsing as bytes in an encoding that is a superset of US-ASCII. Decoding to text first lets implementations handle invalid byte sequences differently, shifting LF positions and breaking framing.",
    },
  },
  {
    prompt: {
      ko: "클라이언트가 헤더 줄을 Host : localhost 처럼 이름과 콜론 사이에 빈칸 하나를 넣어 보냈다. RFC 9112 를 따르는 서버의 응답은?",
      en: "A client sends the header line Host : localhost with a space between the name and the colon. What must a conforming RFC 9112 server answer?",
    },
    choices: [
      { ko: "빈칸을 무시하고 200 OK 로 처리한다", en: "Ignore the space and answer 200 OK" },
      { ko: "400 Bad Request 로 거절해야 한다", en: "Reject the request with 400 Bad Request" },
      { ko: "405 Method Not Allowed 를 보낸다", en: "Answer 405 Method Not Allowed" },
      {
        ko: "빈칸을 콜론 뒤로 옮겨 다음 프록시에 넘긴다",
        en: "Move the space after the colon and forward it",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9112 5.1절은 헤더 이름과 콜론 사이 빈칸을 금지하며, 서버는 그런 요청을 반드시 400 으로 거절해야 한다(MUST). 값 앞뒤의 OWS 는 무시하지만 콜론 앞 빈칸은 구현 차이로 보안 문제가 생겼기 때문이다.",
      en: "RFC 9112 section 5.1 forbids whitespace between a field name and the colon, and a server MUST reject such a request with 400. Optional whitespace around the value is trimmed, but whitespace before the colon led to parser discrepancies.",
    },
  },
  {
    prompt: {
      ko: "같은 이름의 헤더 줄이 여러 번 왔을 때 쉼표로 이어 한 줄로 합치면 안 되고 따로 다뤄야 하는 대표적인 예외 헤더는?",
      en: "Which well-known header field is the exception that must not be combined with commas when it appears on multiple lines?",
    },
    choices: [
      { ko: "Accept", en: "Accept" },
      { ko: "Cache-Control", en: "Cache-Control" },
      { ko: "Set-Cookie", en: "Set-Cookie" },
      { ko: "X-Forwarded-For", en: "X-Forwarded-For" },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 9110 5.3절은 쉼표 목록으로 정의된 헤더의 중복 줄은 순서대로 쉼표로 합쳐도 되지만, Set-Cookie 는 값 안에 날짜 쉼표가 들어 있어 합칠 수 없으므로 예외로 따로 다룬다고 정한다.",
      en: "RFC 9110 section 5.3 allows joining repeated lines of comma-list fields, but singles out Set-Cookie as the exception because its values contain dates with commas and cannot be folded into one list.",
    },
  },
];
