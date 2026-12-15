// HTTP 요청과 응답 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_MESSAGES_QUIZ: readonly QuizQuestion[] = [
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
      {
        ko: "chunked 의 첫 크기 줄",
        en: "The first chunked size line",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9112 6.3절의 규칙 1 에 따라 HEAD 에 대한 응답은 헤더에 무엇이 있든 빈 줄에서 끝나고 본문이 없다. Content-Length: 12 는 GET 이었다면 보냈을 크기일 뿐이다(RFC 9110 9.3.2절). 이 숫자를 믿고 12바이트를 읽으면 둘째 응답의 첫 12바이트 HTTP/1.1 304 같은 바이트를 본문으로 삼킨다. 그래서 클라이언트는 각 응답이 어느 요청에 대한 것인지 기억해야 한다. 304, 204, 1xx 응답도 같은 규칙이다.",
      en: "By rule 1 of RFC 9112 section 6.3, a response to HEAD ends at the empty line whatever its headers say and has no body. Content-Length: 12 is only the size a GET would have had (RFC 9110 section 9.3.2). A parser that trusted it and read 12 bytes would swallow the first 12 bytes of the second response, such as HTTP/1.1 304, as a body. So a client must remember which request each response answers. 304, 204 and 1xx responses follow the same rule.",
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
      ko: "요청을 보낸 뒤 응답을 하나도 받기 전에 연결이 끊겼다. 클라이언트가 새 연결에서 저절로 다시 보내도 되는 요청은?",
      en: "The connection dropped after a request was sent and before any response arrived. Which request may the client resend automatically on a new connection?",
    },
    choices: [
      { ko: "POST /orders 로 주문 하나 넣기", en: "POST /orders to place one order" },
      {
        ko: "PATCH /users/7 로 나이를 1 늘리기",
        en: "PATCH /users/7 to add 1 to the age",
      },
      {
        ko: "PUT /users/7 로 사용자 7 의 전체 표현 보내기",
        en: "PUT /users/7 with the full representation of user 7",
      },
      { ko: "셋 다 안 된다", en: "None of the three" },
    ],
    answer: 2,
    explanation: {
      ko: "PUT 은 멱등이다. 같은 PUT 을 두 번 보내도 대상의 상태는 한 번 보낸 것과 같으므로, 첫 요청이 처리되었든 아니든 다시 보내도 된다(RFC 9110 9.2.2절). POST 와 PATCH 는 멱등이 아니라 다시 보내면 주문이 둘 생기거나 나이가 2 늘 수 있고, 클라이언트는 이런 요청을 저절로 다시 보내면 안 된다(SHOULD NOT). 자바로 치면 map.put 과 list.add 의 차이다.",
      en: "PUT is idempotent. Sending the same PUT twice leaves the target in the same state as sending it once, so it may be resent whether or not the first one was applied (RFC 9110 section 9.2.2). POST and PATCH are not idempotent, so resending could create two orders or add 2 to the age, and a client SHOULD NOT resend them automatically. In Java terms it is the difference between map.put and list.add.",
    },
  },
  {
    prompt: {
      ko: '캐시가 ETag: W/"v1" 인 응답을 저장해 두었고, 상한 뒤 If-None-Match: W/"v1" 을 붙여 GET 을 보냈다. 서버의 현재 표현은 ETag: "v1" 이다. 서버의 답은?',
      en: 'A cache stored a response with ETag: W/"v1" and, once it went stale, sent a GET with If-None-Match: W/"v1". The server\'s current representation has ETag: "v1". What does the server answer?',
    },
    choices: [
      {
        ko: "304 Not Modified, 본문 없음",
        en: "304 Not Modified, no body",
      },
      {
        ko: "200 과 본문. 한쪽은 약하고 한쪽은 강해서 다른 태그다",
        en: "200 with the body. One tag is weak and the other strong, so they differ",
      },
      { ko: "412 Precondition Failed", en: "412 Precondition Failed" },
      {
        ko: "400 Bad Request. 약한 태그는 조건에 쓸 수 없다",
        en: "400 Bad Request. Weak tags cannot be used in conditions",
      },
    ],
    answer: 0,
    explanation: {
      ko: 'If-None-Match 는 약한 비교를 쓴다(RFC 9110 13.1.2절). 약한 비교는 W/ 를 떼고 따옴표 안의 글자만 견주므로 W/"v1" 과 "v1" 은 같다(8.8.3.2절). 태그가 맞아 조건이 거짓이고 메서드가 GET 이므로 서버는 304 를 보내고, 캐시는 저장된 본문을 쓴다. 412 는 GET 과 HEAD 가 아닌 메서드에서 조건이 거짓일 때다.',
      en: 'If-None-Match uses weak comparison (RFC 9110 section 13.1.2). Weak comparison ignores W/ and compares only the characters inside the quotes, so W/"v1" and "v1" match (section 8.8.3.2). The tag matches, the condition is false, and the method is GET, so the server sends 304 and the cache uses its stored body. 412 is for a false condition on methods other than GET and HEAD.',
    },
  },
  {
    prompt: {
      ko: "POST /form 에 서버가 307 Temporary Redirect 와 Location: /form2 로 답했다. 규칙을 지키는 클라이언트가 리다이렉트를 저절로 따라간다면 보내는 요청은?",
      en: "A server answers POST /form with 307 Temporary Redirect and Location: /form2. If a conforming client follows the redirect automatically, what request does it send?",
    },
    choices: [
      { ko: "본문 없는 GET /form2", en: "GET /form2 without a body" },
      { ko: "같은 본문을 담은 POST /form 을 다시", en: "POST /form again with the same body" },
      { ko: "HEAD /form2", en: "HEAD /form2" },
      { ko: "같은 본문을 담은 POST /form2", en: "POST /form2 with the same body" },
    ],
    answer: 3,
    explanation: {
      ko: "307 은 저절로 따라갈 때 메서드를 바꾸면 안 되는 임시 리다이렉트다(RFC 9110 15.4.8절). Location 의 /form2 를 원래 대상에 대해 풀어 같은 메서드와 본문으로 보낸다. POST 를 GET 으로 바꿔도 되는 것은 301 과 302 의 역사적 관례이고, 303 은 GET 으로 가져오라는 뜻이다. curl 의 -L 도 301, 302, 303 에서만 POST 를 GET 으로 바꾼다.",
      en: "307 is a temporary redirect after which the method must not change when following automatically (RFC 9110 section 15.4.8). The client resolves /form2 against the original target and sends the same method and body. Changing POST to GET is a historical allowance of 301 and 302, and 303 means fetch with GET. curl's -L also turns POST into GET only for 301, 302 and 303.",
    },
  },
  {
    prompt: {
      ko: "자바의 HttpClient.newHttpClient() 로 만든 클라이언트로 GET 을 보냈더니 서버가 301 과 Location 을 보냈다. client.send(...) 는 무엇을 돌려주나?",
      en: "A client created with Java's HttpClient.newHttpClient() sends a GET, and the server answers 301 with a Location. What does client.send(...) return?",
    },
    choices: [
      {
        ko: "Location 을 따라가 받은 최종 응답",
        en: "The final response obtained by following Location",
      },
      {
        ko: "돌려주지 않고 IOException 을 던진다",
        en: "Nothing; it throws an IOException",
      },
      { ko: "301 응답 그 자체", en: "The 301 response itself" },
      {
        ko: "HTTPS 주소일 때만 따라간 응답",
        en: "A followed response, but only for HTTPS addresses",
      },
    ],
    answer: 2,
    explanation: {
      ko: "newHttpClient() 의 기본 리다이렉트 정책은 NEVER 라 301 을 그대로 돌려준다(자바 21 HttpClient 문서). 따라가게 하려면 HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL) 로 만든다. NORMAL 은 HTTPS 에서 HTTP 로 가는 경우만 빼고 따라가며, 중간 응답은 previousResponse() 로 볼 수 있다. HttpClient 는 3xx, 4xx, 5xx 를 예외로 바꾸지 않는다. 옛 HttpURLConnection 은 반대로 리다이렉트를 따라가는 것이 기본값이다.",
      en: "The default redirect policy of newHttpClient() is NEVER, so the 301 comes back as is (Java 21 HttpClient documentation). To follow redirects, build the client with HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NORMAL). NORMAL follows everything except HTTPS to HTTP, and the intermediate response is available from previousResponse(). HttpClient does not turn 3xx, 4xx or 5xx into exceptions. The old HttpURLConnection, by contrast, follows redirects by default.",
    },
  },
];
