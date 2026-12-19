// 본문의 끝: Content-Length 와 chunked 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_BODY_LENGTH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "같은 HTTP/1.1 연결로 HEAD /hello.txt 를 보내고 이어서 GET /hello.txt 를 보냈다. 첫 응답은 HTTP/1.1 200 OK 이고 헤더에 Content-Length: 12 가 있다. 첫 응답의 빈 줄 바로 뒤에 오는 바이트는?",
      en: "On one HTTP/1.1 connection a client sends HEAD /hello.txt and then GET /hello.txt. The first response is HTTP/1.1 200 OK with Content-Length: 12 among its headers. What are the bytes right after the first response's empty line?",
    },
    choices: [
      { ko: "첫 응답의 본문 12바이트", en: "The first response's 12-byte body" },
      { ko: "둘째 응답의 상태 줄", en: "The second response's status line" },
      {
        ko: "알 수 없다. 서버가 연결을 닫아야 첫 응답이 끝난다",
        en: "Unknown. The first response ends only when the server closes the connection",
      },
      { ko: "chunked 의 첫 크기 줄", en: "The first chunked size line" },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9112 6.3절의 규칙 1 에 따라 HEAD 에 대한 응답은 헤더에 무엇이 있든 빈 줄에서 끝나고 본문이 없다. Content-Length: 12 는 GET 이었다면 보냈을 크기일 뿐이다(RFC 9110 9.3.2절). 이 숫자를 믿고 12바이트를 읽으면 둘째 응답의 앞 12바이트를 본문으로 삼킨다. 그래서 클라이언트는 각 응답이 어느 요청에 대한 것인지 기억해야 한다. 304, 204, 1xx 응답도 같은 규칙이다.",
      en: "By rule 1 of RFC 9112 section 6.3, a response to HEAD ends at the empty line whatever its headers say and has no body. Content-Length: 12 is only the size a GET would have had (RFC 9110 section 9.3.2). A parser that trusted it and read 12 bytes would swallow the start of the second response as a body. So a client must remember which request each response answers. 304, 204 and 1xx responses follow the same rule.",
    },
  },
  {
    prompt: {
      ko: "Transfer-Encoding: chunked 로 온 응답 본문에서 한 덩어리의 크기 줄이 1a 이다. 그 줄의 CRLF 뒤에 이어지는 덩어리 데이터는 몇 바이트인가?",
      en: "In a response body sent with Transfer-Encoding: chunked, a chunk's size line reads 1a. How many bytes of chunk data follow that line's CRLF?",
    },
    choices: [
      { ko: "1바이트", en: "1 byte" },
      { ko: "10바이트", en: "10 bytes" },
      { ko: "16바이트", en: "16 bytes" },
      { ko: "26바이트", en: "26 bytes" },
    ],
    answer: 3,
    explanation: {
      ko: "chunked 의 크기 줄은 16진수다(RFC 9112 7.1절). 1a 는 16 + 10 = 26 이므로 데이터 26바이트가 오고, 그 뒤에 CRLF 가 붙는다. Content-Length 가 십진수인 것과 다르다. 크기 0 인 덩어리가 오면 끝이고, 트레일러와 빈 줄이 뒤따른다.",
      en: "A chunked size line is hexadecimal (RFC 9112 section 7.1). 1a is 16 + 10 = 26, so 26 bytes of data follow, then a CRLF. This differs from Content-Length, which is decimal. A chunk of size 0 marks the end, followed by trailers and an empty line.",
    },
  },
  {
    prompt: {
      ko: "한 HTTP/1.1 요청에 Transfer-Encoding: chunked 와 Content-Length 헤더가 동시에 들어 있다. RFC 9112 6.3절 규칙 3 과 11.2절이 이를 강하게 경계하는 까닭은?",
      en: "An HTTP/1.1 request carries both Transfer-Encoding: chunked and Content-Length. Why do RFC 9112 section 6.3 rule 3 and section 11.2 treat this so strictly?",
    },
    choices: [
      {
        ko: "앞단 프록시와 뒷단 서버가 요청 끝을 서로 다르게 읽어 숨긴 둘째 요청이 실행되는 요청 밀반입 공격으로 이어질 수 있기 때문이다",
        en: "A front proxy and back-end server can disagree on where the request ends, enabling HTTP request smuggling of a hidden second request",
      },
      {
        ko: "Content-Length 가 있으면 gzip 압축을 풀 수 없기 때문이다",
        en: "Because gzip cannot be decompressed whenever Content-Length is present",
      },
      {
        ko: "HTTP/1.1 에서는 요청 본문에 chunked 를 아예 쓸 수 없기 때문이다",
        en: "Because chunked transfer coding is illegal in HTTP/1.1 requests",
      },
      {
        ko: "두 헤더가 모두 있으면 항상 본문 길이가 0바이트가 되기 때문이다",
        en: "Because having both headers always forces the body length to 0 bytes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "보내는 쪽은 Transfer-Encoding 이 있는 메시지에 Content-Length 를 넣으면 안 된다(MUST NOT, RFC 9112 6.2절). 둘 다 오면 규칙 3 에 따라 Transfer-Encoding 이 이기지만 공격 시도일 수 있어 오류로 다루는 것이 좋으며, 전달해야 하는 중계자는 반드시 Content-Length 를 제거해야 한다.",
      en: "A sender MUST NOT send Content-Length alongside Transfer-Encoding (RFC 9112 section 6.2). Under rule 3, Transfer-Encoding overrides Content-Length, yet the message may be a request-smuggling attempt and ought to be treated as an error; any intermediary that forwards it MUST remove Content-Length first.",
    },
  },
];
