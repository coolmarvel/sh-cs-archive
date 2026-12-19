// HTTP/2, HTTP/3 과 자바 HttpClient 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP2_HTTP3_AND_JAVA_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HTTP/2(RFC 9113)에서 메시지 경계와 연결 관리를 이진 프레임이 맡게 되면서 넣으면 잘못된 메시지가 되는 금지 규칙으로 옳은 것은?",
      en: "In HTTP/2 (RFC 9113), binary frames handle framing and connection management. Which items make an HTTP/2 message malformed?",
    },
    choices: [
      {
        ko: "대문자가 들어간 헤더 이름과 Connection, Keep-Alive, Transfer-Encoding, Upgrade 같은 연결 전용 헤더",
        en: "Uppercase letters in header names and connection-specific headers like Connection, Keep-Alive, Transfer-Encoding and Upgrade",
      },
      { ko: "ETag 와 If-None-Match 헤더", en: "ETag and If-None-Match headers" },
      { ko: "Content-Type 과 Content-Length 헤더", en: "Content-Type and Content-Length headers" },
      {
        ko: "가짜 헤더 :method, :scheme, :authority, :path",
        en: "The pseudo-headers :method, :scheme, :authority and :path",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 9113 8.2.1절은 헤더 이름에 대문자를 금지하고, 8.2.2절은 Connection, Keep-Alive, Proxy-Connection, Transfer-Encoding, Upgrade 같은 연결 전용 헤더를 금지한다. 요청 줄과 Host 대신 :method, :scheme, :authority, :path 가짜 헤더를 쓴다.",
      en: "RFC 9113 section 8.2.1 forbids uppercase characters in field names, and section 8.2.2 forbids connection-specific headers (Connection, Keep-Alive, Proxy-Connection, Transfer-Encoding, Upgrade). Pseudo-headers replace the HTTP/1.1 request line and Host.",
    },
  },
  {
    prompt: {
      ko: "HTTP/3(RFC 9114)의 아래 전송 프로토콜과 상태 표현으로 옳은 것은?",
      en: "Which transport protocol and status representation does HTTP/3 (RFC 9114) use?",
    },
    choices: [
      {
        ko: "TCP 위 글자 줄과 상태 코드 및 이유 문구",
        en: "Text lines over TCP with status code and reason phrase",
      },
      {
        ko: "UDP 위의 QUIC 이진 프레임과 :status 가짜 헤더 하나(이유 문구 없음)",
        en: "Binary frames over QUIC on UDP with a single :status pseudo-header and no reason phrase",
      },
      {
        ko: "TCP 위 이진 프레임과 필수 이유 문구",
        en: "Binary frames over TCP with a mandatory reason phrase",
      },
      { ko: "ICMP 위 데이터그램과 Host 헤더", en: "Datagrams over ICMP with a Host header" },
    ],
    answer: 1,
    explanation: {
      ko: "HTTP/3 은 UDP 위에서 도는 QUIC 을 전송 계층으로 쓰며 이진 프레임으로 다중 스트림을 나른다. HTTP/2 와 같은 가짜 헤더(:method, :scheme, :authority, :path, :status)를 쓰고, HTTP/1.1 의 이유 문구는 없다(RFC 9114 4.3절).",
      en: "HTTP/3 runs binary frames over QUIC on top of UDP, multiplexing independent streams. It uses the same pseudo-headers as HTTP/2 (:method, :scheme, :authority, :path, :status) and omits reason phrases (RFC 9114 section 4.3).",
    },
  },
  {
    prompt: {
      ko: "자바 21 HttpClient.newHttpClient() 로 평문 http://localhost:8080/x 에 요청을 보냈을 때 요청 바이트에 Upgrade: h2c 와 HTTP2-Settings 줄이 붙어 나가는 까닭과 없애는 방법은?",
      en: "When Java 21 HttpClient.newHttpClient() requests a plain http://localhost:8080/x URL, why do Upgrade: h2c and HTTP2-Settings appear on the wire, and how can you omit them?",
    },
    choices: [
      {
        ko: "기본값이 HTTP/2 선호라 http:// 에서도 업그레이드를 시도하기 때문이며, .version(HttpClient.Version.HTTP_1_1) 로 만들면 없어진다",
        en: "The default prefers HTTP/2 and attempts cleartext upgrade on every request; building with .version(HttpClient.Version.HTTP_1_1) omits them",
      },
      {
        ko: "RFC 9113 이 모든 http:// 요청에 Upgrade: h2c 를 필수(MUST)로 요구하기 때문이다",
        en: "Because RFC 9113 mandates Upgrade: h2c on every http:// request",
      },
      {
        ko: "Redirect.NEVER 정책 때문에 자동으로 붙으며 Redirect.NORMAL 로 바꾸면 사라진다",
        en: "Because Redirect.NEVER adds them and switching to Redirect.NORMAL removes them",
      },
      {
        ko: "BodyHandlers.ofString() 이 강제로 추가하므로 discarding() 을 써야 한다",
        en: "Because BodyHandlers.ofString() injects them unless discarding() is used",
      },
    ],
    answer: 0,
    explanation: {
      ko: "평문 h2c 업그레이드는 RFC 9113 3.1절에서 폐기되었지만, 자바 21 HttpClient 는 기본값이 HTTP/2 선호라 http:// 요청마다 업그레이드를 시도한다. nginx 가 무시하면 HTTP_1_1 로 답하며, 처음부터 .version(HttpClient.Version.HTTP_1_1) 로 만들면 Upgrade 줄을 보내지 않는다.",
      en: "Although RFC 9113 section 3.1 deprecated cleartext h2c upgrades, Java 21 HttpClient prefers HTTP/2 by default and still tries h2c on http:// URLs. Servers like nginx ignore it and answer HTTP/1.1, and building with .version(HttpClient.Version.HTTP_1_1) avoids sending those headers.",
    },
  },
];
