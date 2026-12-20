// 세션 티켓, 0-RTT, 양자 내성 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const TLS_SESSION_TICKETS_0RTT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "RFC 9846 4.7.1절에 따라 서버가 NewSessionTicket 을 보낼 수 있는 조건으로 맞는 설명은?",
      en: "Under RFC 9846 section 4.7.1, when may a server send a NewSessionTicket message?",
    },
    choices: [
      {
        ko: "ClientHello 가 도착하자마자 인증서보다 먼저 보낸다",
        en: "Immediately upon receiving ClientHello, before sending the certificate",
      },
      {
        ko: "클라이언트의 ClientHello 에 알맞은 psk_key_exchange_modes 확장이 있었고, 서버가 클라이언트 Finished 를 받은 뒤 언제든 보낼 수 있다",
        en: "At any time after receiving the client Finished message, provided ClientHello included a suitable psk_key_exchange_modes extension",
      },
      {
        ko: "클라이언트가 TLS 1.2 를 골랐을 때만 보낼 수 있다",
        en: "Only when the client negotiates TLS 1.2",
      },
      {
        ko: "0-RTT 가 켜져 있을 때만 티켓을 발급할 수 있다",
        en: "Only when 0-RTT early data is enabled on the server",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9846 4.7.1절은 클라이언트의 ClientHello 에 적합한 psk_key_exchange_modes 확장이 들어 있었을 때, 서버가 클라이언트 Finished 를 받은 뒤 언제든 NewSessionTicket 을 보낼 수 있다고 명시한다.",
      en: "RFC 9846 section 4.7.1 states that if ClientHello contained a suitable psk_key_exchange_modes extension, the server may send NewSessionTicket at any time after receiving the client Finished message.",
    },
  },
  {
    prompt: {
      ko: "세션 티켓으로 다시 붙을 때 0-RTT 조기 데이터를 결제나 주문 같은 상태 변경 요청에 바로 쓰면 위험한 까닭은?",
      en: "Why is sending a state-changing request like a payment or order inside 0-RTT early data dangerous?",
    },
    choices: [
      {
        ko: "0-RTT 데이터는 전혀 암호화되지 않고 평문으로 가기 때문이다",
        en: "Because 0-RTT data is sent completely unencrypted in plaintext",
      },
      {
        ko: "연결 사이의 되풀이(replay)를 막는 프로토콜 보장이 없어 공격자가 같은 요청을 다시 보낼 수 있고, PSK 키에만 의존해 전방 보안 성질도 약하기 때문이다",
        en: "There is no protocol guarantee against cross-connection replay and its forward secrecy properties are weaker than 1-RTT data",
      },
      {
        ko: "0-RTT 를 쓰면 왕복이 2-RTT 로 늘어나기 때문이다",
        en: "Because 0-RTT increases handshake latency to 2-RTT",
      },
      {
        ko: "0-RTT 는 HTTP GET 요청만 보낼 수 없기 때문이다",
        en: "Because 0-RTT forbids HTTP GET requests",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9846 2.3절은 0-RTT 데이터가 ServerHello 의 새 난수 없이 PSK 에서 나온 키로만 암호화되므로 전방 보안 성질이 약하고 연결 간 되풀이 공격을 막는 보장이 없다고 경고한다. nginx 기본값도 ssl_early_data off 다.",
      en: "RFC 9846 section 2.3 warns that 0-RTT data relies solely on PSK-derived keys (weaker forward secrecy) and has no built-in cross-connection replay protection. nginx keeps ssl_early_data off by default.",
    },
  },
  {
    prompt: {
      ko: "OpenSSL 3.5 기반 클라이언트가 기본으로 보내는 하이브리드 키 교환 그룹 X25519MLKEM768(IANA 4588)을 쓸 때 달라지는 점은?",
      en: "What changes on the wire when an OpenSSL 3.5 client negotiates the default hybrid group X25519MLKEM768 (IANA 4588)?",
    },
    choices: [
      {
        ko: "고전 x25519 와 양자 내성 ML-KEM-768 을 함께 써서 ClientHello 가 1558바이트 수준으로 커지지만, 핸드셰이크 순서와 1-RTT 왕복 수는 같다",
        en: "Combining x25519 and ML-KEM-768 grows ClientHello to around 1558 bytes, while handshake order and 1-RTT count stay unchanged",
      },
      {
        ko: "인증서 검사가 생략되고 0-RTT 로 자동 전환된다",
        en: "Certificate verification is skipped and the connection switches to 0-RTT",
      },
      {
        ko: "TLS 1.2 로 자동 강등되어 2-RTT 가 된다",
        en: "The connection downgrades to TLS 1.2 and takes 2-RTT",
      },
      {
        ko: "SNI 확장이 암호화되어 줄에서 사라진다",
        en: "The SNI extension is encrypted and disappears from plaintext",
      },
    ],
    answer: 0,
    explanation: {
      ko: "X25519MLKEM768 은 기존 x25519 와 NIST ML-KEM-768 을 결합한 하이브리드 그룹이다. 공개 키 공유 값이 커져 실험의 ClientHello 가 324바이트에서 1558바이트로 늘었지만 핸드셰이크 절차와 1-RTT 왕복 수는 그대로다.",
      en: "X25519MLKEM768 combines classical x25519 with NIST ML-KEM-768. The larger key share grew the observed ClientHello from 324 bytes to 1558 bytes, while keeping the exact same 1-RTT TLS 1.3 handshake flow.",
    },
  },
];
