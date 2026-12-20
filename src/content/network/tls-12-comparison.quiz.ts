// TLS 1.2 비교: 2-RTT 와 평문 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const TLS_12_COMPARISON_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TLS 1.2 전체 핸드셰이크가 TLS 1.3 보다 왕복을 한 번 더(2-RTT) 쓰는 까닭은?",
      en: "Why does a full TLS 1.2 handshake require one more round trip (2-RTT) than TLS 1.3?",
    },
    choices: [
      {
        ko: "클라이언트가 ClientHello 에 키 교환 값을 미리 보내지 않아, 서버 키를 받은 뒤 둘째 왕복에 ClientKeyExchange 와 Finished 를 주고받아야 하기 때문이다",
        en: "ClientHello carries no key share upfront, so client key exchange and Finished verification require a second round trip",
      },
      {
        ko: "TLS 1.2 는 인증서를 두 번 나누어 보내기 때문이다",
        en: "Because TLS 1.2 sends the certificate twice in separate flights",
      },
      {
        ko: "TLS 1.2 는 매번 DNS 를 한 번 더 조회하기 때문이다",
        en: "Because TLS 1.2 runs an extra DNS lookup mid-handshake",
      },
      {
        ko: "TLS 1.2 는 AES-GCM 을 지원하지 않기 때문이다",
        en: "Because TLS 1.2 does not support AES-GCM",
      },
    ],
    answer: 0,
    explanation: {
      ko: "TLS 1.2 에서는 첫 왕복에 서버가 ServerKeyExchange 로 공개 키를 보내고, 둘째 왕복에 클라이언트가 ClientKeyExchange 와 Finished 를 보내 서버의 Finished 까지 받은 뒤에야 HTTP 요청이 나간다.",
      en: "In TLS 1.2 the server sends its key in ServerKeyExchange during RTT 1, and only in RTT 2 do ClientKeyExchange and both Finished messages complete before HTTP data can be sent.",
    },
  },
  {
    prompt: {
      ko: "같은 서버에 TLS 1.2 와 TLS 1.3 으로 접속했을 때 패킷을 엿보는 쪽이 TLS 1.2 에서만 추가로 읽을 수 있는 정보는?",
      en: "When connecting to the same server, what extra information can a wire observer read in TLS 1.2 that TLS 1.3 hides?",
    },
    choices: [
      { ko: "HTTP 요청 경로와 쿠키", en: "HTTP request path and cookies" },
      { ko: "ClientHello 의 SNI 호스트 이름", en: "The SNI hostname in ClientHello" },
      {
        ko: "서버의 Certificate 사슬과 서버가 고른 ALPN",
        en: "The server Certificate chain and server-chosen ALPN",
      },
      { ko: "HTTP 응답 본문 글자", en: "The HTTP response body text" },
    ],
    answer: 2,
    explanation: {
      ko: "TLS 1.2 는 암호화 키가 둘째 왕복에야 완성되므로 첫 왕복의 ServerHello(고른 ALPN 포함)와 Certificate 레코드(986바이트)가 모두 평문으로 지나간다. TLS 1.3 은 ServerHello 바로 뒤부터 모두 암호화한다.",
      en: "Because TLS 1.2 keys are not ready in flight 1, ServerHello (including chosen ALPN) and Certificate (986 bytes) travel in plaintext. TLS 1.3 encrypts everything immediately after ServerHello.",
    },
  },
  {
    prompt: {
      ko: "같은 66바이트 HTTP 요청이 TLS 1.3 에서는 83바이트 레코드가 되는데 TLS 1.2 AES-GCM 에서는 90바이트가 되는 까닭은?",
      en: "Why does the same 66-byte HTTP request become an 83-byte record in TLS 1.3 but a 90-byte record in TLS 1.2 AES-GCM?",
    },
    choices: [
      {
        ko: "TLS 1.2 AES-GCM 은 레코드마다 8바이트 명시적 nonce 와 16바이트 태그를 붙이기 때문이다(66 + 8 + 16)",
        en: "TLS 1.2 AES-GCM prepends an 8-byte explicit nonce plus a 16-byte tag (66 + 8 + 16)",
      },
      {
        ko: "TLS 1.2 는 HTTP 요청을 UTF-16 으로 바꿔 보내기 때문이다",
        en: "TLS 1.2 converts HTTP requests to UTF-16 before encrypting",
      },
      {
        ko: "TLS 1.2 의 레코드 머리가 12바이트이기 때문이다",
        en: "TLS 1.2 uses a 12-byte record header instead of 5 bytes",
      },
      {
        ko: "TLS 1.2 는 인증 태그가 24바이트이기 때문이다",
        en: "TLS 1.2 uses a 24-byte authentication tag",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 5288 3절에 따라 TLS 1.2 AES-GCM 은 레코드 본문에 8바이트 명시적 nonce 를 함께 실어 66 + 8 + 16 = 90바이트가 된다. TLS 1.3 은 시퀀스 번호로 nonce 를 계산하므로 1바이트 안쪽 형식과 16바이트 태그만 더해 83바이트다.",
      en: "Per RFC 5288 section 3, TLS 1.2 AES-GCM carries an 8-byte explicit nonce in each record (66 + 8 + 16 = 90 bytes). TLS 1.3 derives nonces from the sequence number, adding only the 1-byte inner type and 16-byte tag (83 bytes).",
    },
  },
];
