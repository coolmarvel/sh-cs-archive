// HTTP 메서드: 안전함과 멱등성 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_METHODS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "요청을 보낸 뒤 응답을 하나도 받기 전에 연결이 끊겼다. 클라이언트가 새 연결에서 저절로 다시 보내도 되는 요청은?",
      en: "The connection dropped after a request was sent and before any response arrived. Which request may the client resend automatically on a new connection?",
    },
    choices: [
      { ko: "POST /orders 로 주문 하나 넣기", en: "POST /orders to place one order" },
      { ko: "PATCH /users/7 로 나이를 1 늘리기", en: "PATCH /users/7 to add 1 to the age" },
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
      ko: "같은 DELETE /items/42 요청을 두 번 보냈더니 첫 번째는 200 OK, 두 번째는 404 Not Found 가 왔다. 이 DELETE 는 멱등인가?",
      en: "Sending the same DELETE /items/42 twice returns 200 OK the first time and 404 Not Found the second time. Is DELETE still idempotent?",
    },
    choices: [
      {
        ko: "아니다. 두 번의 응답 상태 코드가 다르므로 멱등이 아니다",
        en: "No, because the two responses have different status codes",
      },
      {
        ko: "그렇다. 멱등은 응답이 아니라 서버의 최종 상태가 같다는 뜻이다",
        en: "Yes, because idempotency is about the intended server state, not identical responses",
      },
      {
        ko: "아니다. DELETE 는 안전하지 않으므로 멱등일 수 없다",
        en: "No, because DELETE is not safe and therefore cannot be idempotent",
      },
      {
        ko: "첫 요청에 Content-Length 가 없을 때만 멱등이다",
        en: "Only when the first request had no Content-Length",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9110 9.2.2절의 멱등은 여러 번 보낸 효과가 한 번 보낸 서버 상태와 같다는 성질이며, 응답까지 같을 필요는 없다. 항목 42 가 삭제된 최종 상태는 한 번 보낸 뒤나 두 번 보낸 뒤나 똑같다.",
      en: "Idempotency in RFC 9110 section 9.2.2 concerns the intended effect on server state, not matching responses. Whether DELETE runs once or twice, item 42 is gone.",
    },
  },
  {
    prompt: {
      ko: "서버가 알고 있는 메서드이지만 이 특정 경로에는 허용하지 않을 때 보내는 상태 코드와 반드시 함께 넣어야 하는 헤더는?",
      en: "When a server recognizes the request method but does not allow it on the target resource, which status code and required header must it return?",
    },
    choices: [
      { ko: "501 Not Implemented 와 Host", en: "501 Not Implemented and Host" },
      { ko: "400 Bad Request 와 Location", en: "400 Bad Request and Location" },
      { ko: "405 Method Not Allowed 와 Allow", en: "405 Method Not Allowed and Allow" },
      { ko: "403 Forbidden 와 WWW-Authenticate", en: "403 Forbidden and WWW-Authenticate" },
    ],
    answer: 2,
    explanation: {
      ko: "모르는 메서드에는 501, 알지만 이 대상에 허용하지 않는 메서드에는 405 로 답한다(SHOULD, RFC 9110 9.1절). 그리고 405 응답에는 허용하는 메서드 목록을 담은 Allow 헤더를 반드시 넣어야 한다(MUST, 10.2.1절, 15.5.6절).",
      en: "Servers SHOULD send 501 for unknown methods and 405 when a known method is not allowed on that resource (RFC 9110 section 9.1). A 405 response MUST include an Allow header listing the permitted methods (sections 10.2.1 and 15.5.6).",
    },
  },
];
