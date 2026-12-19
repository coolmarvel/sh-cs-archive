// 캐시와 조건부 요청: ETag, 304 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_CACHING_ETAG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: '캐시가 ETag: W/"v1" 인 응답을 저장해 두었고, 상한 뒤 If-None-Match: W/"v1" 을 붙여 GET 을 보냈다. 서버의 현재 표현은 ETag: "v1" 이다. 서버의 답은?',
      en: 'A cache stored a response with ETag: W/"v1" and, once it went stale, sent a GET with If-None-Match: W/"v1". The server\'s current representation has ETag: "v1". What does the server answer?',
    },
    choices: [
      { ko: "304 Not Modified, 본문 없음", en: "304 Not Modified, no body" },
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
      ko: "Cache-Control: no-cache 와 Cache-Control: no-store 의 차이를 바르게 설명한 것은?",
      en: "Which statement accurately distinguishes Cache-Control: no-cache from Cache-Control: no-store?",
    },
    choices: [
      {
        ko: "no-cache 는 저장을 허용하되 다시 쓸 때마다 먼저 서버에 확인해야 하고, no-store 는 요청과 응답 어느 쪽도 저장하면 안 된다",
        en: "no-cache allows storing but requires server validation before every reuse, whereas no-store forbids storing any part of the request or response",
      },
      {
        ko: "no-cache 는 저장 자체를 금지하고, no-store 는 60초 동안만 저장한다",
        en: "no-cache forbids storage entirely, while no-store stores for 60 seconds",
      },
      {
        ko: "둘 다 저장을 금지하며, no-store 만 공유 캐시에 적용된다",
        en: "Both forbid storage, with no-store applying only to shared caches",
      },
      {
        ko: "no-store 를 쓰면 HTTPS 없이도 개인정보가 완벽히 보호된다",
        en: "Using no-store guarantees privacy even without HTTPS",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 9111 5.2.2.4절과 5.2.2.5절에 따라 저장 자체를 막는 것은 no-store 다. no-cache 는 저장할 수 있지만 매번 조건부 요청 등으로 서버에 확인을 받아야만 재사용할 수 있다. 또한 RFC 는 no-store 만으로 개인정보를 완전히 지킬 수는 없다고 덧붙인다.",
      en: "Under RFC 9111 sections 5.2.2.4 and 5.2.2.5, no-store prevents storage altogether, whereas no-cache allows storing so long as the cache revalidates with the origin before every reuse. RFC 9111 also notes no-store alone is not a reliable privacy mechanism.",
    },
  },
  {
    prompt: {
      ko: "두 클라이언트가 같은 자원을 처음 만들려다 한쪽 내용을 덮어쓰는 갱신 분실을 막기 위해, PUT 요청에 If-None-Match: * 를 붙였다. 대상 자원이 이미 존재할 때 서버가 돌려주는 응답은?",
      en: "To prevent lost updates when creating a resource, a client sends PUT with If-None-Match: *. If the target resource already exists, what does the server return?",
    },
    choices: [
      { ko: "304 Not Modified", en: "304 Not Modified" },
      { ko: "412 Precondition Failed", en: "412 Precondition Failed" },
      { ko: "204 No Content 로 덮어쓰기 완료", en: "204 No Content after overwriting" },
      { ko: "405 Method Not Allowed", en: "405 Method Not Allowed" },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9110 13.1.2절에 따라 If-None-Match: * 는 대상에 현재 표현이 하나라도 있으면 조건이 거짓이 된다. 조건이 거짓일 때 GET 과 HEAD 에는 304 를 보내지만, PUT 같은 나머지 메서드에는 메서드를 수행하지 않고 412 Precondition Failed 로 거절한다.",
      en: "Under RFC 9110 section 13.1.2, If-None-Match: * evaluates to false whenever any current representation exists. While GET and HEAD answer 304, state-changing methods like PUT do not execute and return 412 Precondition Failed.",
    },
  },
];
