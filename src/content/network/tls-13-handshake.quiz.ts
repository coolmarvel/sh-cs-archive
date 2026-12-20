// TLS 1.3 핸드셰이크와 1-RTT 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const TLS_13_HANDSHAKE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TLS 1.3 에서 클라이언트와 서버의 첫 왕복(1-RTT) 만에 바로 HTTP 요청을 보낼 수 있게 만든 핵심 장치는?",
      en: "What key design change lets TLS 1.3 send the first HTTP request after just one round trip (1-RTT)?",
    },
    choices: [
      {
        ko: "인증서 검사를 첫 HTTP 응답 뒤로 미루기 때문이다",
        en: "Certificate verification is deferred until after the first HTTP response",
      },
      {
        ko: "ClientHello 의 key_share 확장에 키 교환 공개 값을 미리 실어 보내기 때문이다",
        en: "ClientHello sends key exchange shares upfront in the key_share extension",
      },
      {
        ko: "서버의 정적 RSA 공개 키로 세션 키를 바로 암호화해 보내기 때문이다",
        en: "The client encrypts a session key directly with the server's static RSA key",
      },
      {
        ko: "TCP 3-way 핸드셰이크를 생략하고 UDP 로 바로 보내기 때문이다",
        en: "TLS 1.3 skips the TCP three-way handshake and runs directly over UDP",
      },
    ],
    answer: 1,
    explanation: {
      ko: "클라이언트가 ClientHello 에 x25519 같은 key_share 를 미리 싣고 서버가 ServerHello 에 자기 공개 키를 돌려주므로, 첫 왕복 안에 양쪽이 핸드셰이크 키와 응용 키를 모두 계산해 클라이언트 Finished 바로 뒤에 요청을 보낼 수 있다.",
      en: "Because the client sends a key_share such as x25519 in ClientHello and the server answers in ServerHello, both sides derive keys in one round trip and the client sends HTTP right after Finished.",
    },
  },
  {
    prompt: {
      ko: "서버가 보낸 Certificate 뒤에 CertificateVerify 메시지를 따로 보내는 까닭은?",
      en: "Why does the server send a CertificateVerify message after sending its Certificate?",
    },
    choices: [
      {
        ko: "인증서는 누구나 복사할 수 있으므로 대응하는 개인 키를 실제로 가졌음을 핸드셰이크 해시 서명으로 증명하기 위해서다",
        en: "Anyone can copy a certificate, so signing the handshake transcript proves possession of the matching private key",
      },
      {
        ko: "중간 장비가 TLS 1.3 패킷을 버리지 못하게 더미 바이트를 채우기 위해서다",
        en: "To insert dummy bytes so legacy middleboxes do not drop the connection",
      },
      {
        ko: "응용 계층 프로토콜(h2 또는 http/1.1)을 고르기 위해서다",
        en: "To negotiate the application protocol such as h2 or http/1.1",
      },
      {
        ko: "다음 연결에서 쓸 세션 티켓을 발급하기 위해서다",
        en: "To issue a resumption ticket for future connections",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 9846 4.5.2절은 CertificateVerify 가 인증서에 대응하는 개인 키를 가졌다는 명시적 증거라고 정한다. 지금까지의 핸드셰이크 해시에 서명하므로 남의 인증서를 복사한 가짜 서버는 만들 수 없다.",
      en: "RFC 9846 section 4.5.2 defines CertificateVerify as explicit proof that the sender possesses the private key matching its certificate, signed over the handshake transcript so a copied certificate cannot be reused.",
    },
  },
  {
    prompt: {
      ko: "TLS 1.3 핸드셰이크 패킷을 잡았을 때 1바이트 ChangeCipherSpec 레코드와 ClientHello 의 legacy_version 0x0303 이 보이는 까닭은?",
      en: "Why do captured TLS 1.3 handshakes still show 1-byte ChangeCipherSpec records and legacy_version 0x0303 in ClientHello?",
    },
    choices: [
      {
        ko: "실제로는 TLS 1.2 로 내려가 연결되었기 때문이다",
        en: "Because the connection actually downgraded to TLS 1.2",
      },
      {
        ko: "판 번호가 높거나 CCS 가 없으면 연결을 끊던 옛 서버와 중간 장비에 맞추기 위한 호환 장치다",
        en: "For backward compatibility with older servers and middleboxes that reject higher versions or missing CCS records",
      },
      {
        ko: "암호화 키를 1바이트씩 나누어 교환하기 때문이다",
        en: "Because encryption keys are exchanged one byte at a time",
      },
      {
        ko: "정적 RSA 키 교환을 다시 켜기 위한 신호이기 때문이다",
        en: "To re-enable static RSA key exchange on the wire",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9846 4.2.2절과 부록 E.4는 실제 판을 supported_versions 확장으로 알리고, 옛 장비가 연결을 끊지 않도록 legacy_version 을 0x0303 으로 두고 뜻 없는 1바이트 ChangeCipherSpec 레코드를 끼워 보내는 호환 모드를 설명한다.",
      en: "RFC 9846 section 4.2.2 and appendix E.4 negotiate TLS 1.3 in supported_versions while keeping legacy_version at 0x0303 and sending dummy 1-byte ChangeCipherSpec records so older middleboxes pass the traffic.",
    },
  },
];
