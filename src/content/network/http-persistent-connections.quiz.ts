// 지속 연결, 파이프라이닝, 쿠키 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_PERSISTENT_CONNECTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HTTP/1.1 과 HTTP/1.0 의 연결 유지 기본 규칙을 바르게 짝지은 것은?",
      en: "Which statement accurately compares persistent connection defaults in HTTP/1.1 and HTTP/1.0?",
    },
    choices: [
      {
        ko: "HTTP/1.1 은 Connection: close 가 없으면 이어 가고, HTTP/1.0 은 keep-alive 가 있을 때만 이어 간다",
        en: "HTTP/1.1 stays open unless Connection: close is present, while HTTP/1.0 stays open only if keep-alive is present",
      },
      {
        ko: "HTTP/1.1 은 매 응답마다 닫고, HTTP/1.0 이 기본으로 이어 간다",
        en: "HTTP/1.1 closes after every reply while HTTP/1.0 persists by default",
      },
      {
        ko: "두 버전 모두 Connection: keep-alive 를 보내야만 연결을 유지한다",
        en: "Both versions close unless Connection: keep-alive is sent",
      },
      {
        ko: "두 버전 모두 Content-Length 가 없으면 연결을 계속 이어 간다",
        en: "Both versions reuse connections even without explicit body framing",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 9112 9.3절에 따라 받는 쪽은 가장 최근 메시지에 Connection: close 가 있으면 닫고, 없으면 HTTP/1.1 이상은 이어 가며, HTTP/1.0 은 keep-alive 가 있을 때만 이어 간다.",
      en: "Under RFC 9112 section 9.3, Connection: close shuts the connection down; otherwise HTTP/1.1 and later stay open by default, whereas HTTP/1.0 persists only when keep-alive is explicitly signaled.",
    },
  },
  {
    prompt: {
      ko: "HTTP/1.1 파이프라이닝에서 앞선 첫 번째 요청의 처리가 오래 걸리면, 이미 처리를 끝낸 두 번째 요청의 응답은 어떻게 되나?",
      en: "With HTTP/1.1 pipelining, if the first request takes a long time to finish while the second finishes quickly, what must the server do with the second response?",
    },
    choices: [
      {
        ko: "준비된 두 번째 응답을 먼저 보내고 첫 번째를 나중에 보낸다",
        en: "Send the ready second response first and the first response later",
      },
      {
        ko: "요청을 받은 순서대로 응답해야 하므로 첫 번째 응답이 나갈 때까지 기다려야 한다",
        en: "Wait until the first response is sent, because responses MUST follow request order",
      },
      {
        ko: "두 번째 요청에 503 오류를 보내고 연결을 닫는다",
        en: "Reply 503 to the second request and close the connection",
      },
      {
        ko: "청크 헤더에 스트림 번호를 붙여 섞어 보낸다",
        en: "Interleave both replies using stream IDs in chunk headers",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9112 9.3.2절은 서버가 파이프라이닝 응답을 요청을 받은 순서대로 보내야 한다(MUST)고 못 박는다. 그래서 앞 응답이 늦으면 뒤 응답도 모두 막히는 문제가 생기며, HTTP/2 가 다중 스트림으로 이를 푼다.",
      en: "RFC 9112 section 9.3.2 requires servers to send pipelined responses strictly in request order (MUST). A slow first response blocks all subsequent ones until HTTP/2 introduces multiplexed streams.",
    },
  },
  {
    prompt: {
      ko: "자바 21 애플리케이션에서 HTTP 요청을 보낼 때마다 HttpClient.newHttpClient() 로 새 인스턴스를 만들면 생기는 문제로 가장 알맞은 것은?",
      en: "What problem occurs in Java 21 if your application calls HttpClient.newHttpClient() on every HTTP request?",
    },
    choices: [
      {
        ko: "매번 새 연결 풀이 만들어져 기존 TCP 지속 연결을 다시 쓰지 못한다",
        en: "Each instance gets its own connection pool, defeating persistent TCP connection reuse",
      },
      {
        ko: "HttpClient 가 HTTP/1.0 만 사용하게 된다",
        en: "HttpClient downgrades permanently to HTTP/1.0",
      },
      {
        ko: "Set-Cookie 헤더를 자동으로 삭제한다",
        en: "Set-Cookie headers are automatically stripped",
      },
      {
        ko: "Host 헤더가 비어 400 오류가 난다",
        en: "The Host header becomes empty and triggers 400",
      },
    ],
    answer: 0,
    explanation: {
      ko: "자바 HttpClient 는 클라이언트 객체마다 연결 풀을 관리한다. 작업마다 새 클라이언트를 만들면 연결을 재사용하지 못하므로, 불변인 HttpClient 를 하나 만들어 두고 애플리케이션에서 함께 쓰는 것이 맞다.",
      en: "Each Java HttpClient maintains its own connection pool. Creating a fresh client per operation prevents connection reuse; because HttpClient is immutable and thread-safe, build one and share it.",
    },
  },
];
