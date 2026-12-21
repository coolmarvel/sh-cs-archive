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
      ko: "같은 서버의 주소 둘을 curl 한 번 실행에 함께 줄 때와, curl 을 두 번 따로 실행할 때의 TCP 연결 수로 옳은 것은?",
      en: "Fetching two URLs from one server, how many TCP connections does curl open when both URLs go in one run, and when curl runs twice separately?",
    },
    choices: [
      {
        ko: "둘 다 연결 하나다. curl 이 연결을 파일에 남겨 다음 실행이 이어 쓴다",
        en: "One in both cases; curl saves the connection to a file for the next run",
      },
      {
        ko: "둘 다 연결 둘이다. HTTP/1.1 은 연결을 다시 쓰지 않는다",
        en: "Two in both cases; HTTP/1.1 never reuses connections",
      },
      {
        ko: "한 번 실행은 연결 둘, 두 번 실행은 연결 하나다",
        en: "Two for the single run, one for the two runs",
      },
      {
        ko: "한 번 실행은 연결 하나를 다시 쓰고, 두 번 실행은 연결을 둘 연다",
        en: "The single run reuses one connection; the two runs open two",
      },
    ],
    answer: 3,
    explanation: {
      ko: "curl 매뉴얼은 연결 재사용이 한 번 실행에 적은 주소들 사이에서만 되고 따로 실행한 curl 사이에서는 안 된다고 적는다. 실제로 한 번 실행에서는 Reusing existing http: connection 이 찍혔고, 두 번 실행에서는 Established connection 이 두 번 찍히며 출발 포트도 달랐다. 연결을 보관하는 클라이언트가 사라지면 보관한 연결도 함께 사라진다.",
      en: "The curl manual says connection reuse works only among the URLs of a single invocation, never between separate curl runs. One run printed Reusing existing http: connection, while two runs printed Established connection twice from different source ports. When the client that keeps connections goes away, its kept connections go with it.",
    },
  },
];
