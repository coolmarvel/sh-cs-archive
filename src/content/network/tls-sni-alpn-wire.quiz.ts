// SNI, ALPN 과 줄 위 평문 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const TLS_SNI_ALPN_WIRE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HTTP 요청에 이미 Host 헤더가 있는데도 TLS ClientHello 에 SNI(server_name) 확장을 따로 싣는 까닭은?",
      en: "HTTP already carries a Host header. Why does TLS ClientHello also carry the SNI (server_name) extension?",
    },
    choices: [
      {
        ko: "HTTP 요청과 Host 헤더는 TLS 핸드셰이크가 끝난 뒤에야 암호화되어 도착하므로, 서버가 그전에 어느 인증서를 보낼지 고르려면 핸드셰이크에서 이름이 필요하기 때문이다",
        en: "HTTP and its Host header arrive encrypted only after the handshake, so the server needs the hostname earlier to choose the right certificate",
      },
      {
        ko: "SNI 는 DNS 서버에 IP 주소를 물어보기 위한 확장이다",
        en: "SNI is used to query a DNS server for the host IP address",
      },
      {
        ko: "HTTP/1.1 에서는 Host 헤더를 생략할 수 있기 때문이다",
        en: "Because HTTP/1.1 allows omitting the Host header",
      },
      {
        ko: "SNI 로 요청 경로(/hello.txt)를 암호화해 전달하기 때문이다",
        en: "Because SNI encrypts and carries the request path such as /hello.txt",
      },
    ],
    answer: 0,
    explanation: {
      ko: "한 IP 주소에 여러 사이트가 공존할 때 서버는 HTTP 요청을 받기 전 핸드셰이크 단계에서 인증서를 보내야 한다. RFC 6066 3절의 SNI 는 ClientHello 에 열려는 DNS 이름을 담아 서버가 알맞은 인증서를 고르게 한다.",
      en: "When one IP serves multiple sites, the server must send a certificate before any HTTP request arrives. SNI (RFC 6066 section 3) puts the target DNS name in ClientHello so the server picks the right certificate.",
    },
  },
  {
    prompt: {
      ko: "클라이언트가 TLS 1.3 으로 https://shop.example/hello.txt 를 요청할 때 중간에서 패킷을 엿보는 사람이 읽을 수 있는 것은?",
      en: "When a client fetches https://shop.example/hello.txt over TLS 1.3, what can a passive wire observer read?",
    },
    choices: [
      {
        ko: "요청 경로 /hello.txt 와 HTTP Host 헤더",
        en: "The request path /hello.txt and the HTTP Host header",
      },
      {
        ko: "ClientHello 의 SNI 이름 shop.example 과 레코드 길이",
        en: "The SNI hostname shop.example in ClientHello and the record lengths",
      },
      {
        ko: "서버가 EncryptedExtensions 에서 고른 ALPN 프로토콜",
        en: "The ALPN protocol chosen by the server in EncryptedExtensions",
      },
      {
        ko: "서버가 보낸 인증서 사슬과 응답 본문 hello, tls",
        en: "The server certificate chain and response body hello, tls",
      },
    ],
    answer: 1,
    explanation: {
      ko: "TLS 1.3 에서 인증서, 서버가 고른 ALPN, HTTP 경로, Host 헤더, 본문은 모두 암호화된다. 그러나 평문 ClientHello 에 담긴 SNI(shop.example), 클라이언트 ALPN 목록, 각 레코드 길이와 전송 시각은 줄에서 보인다.",
      en: "In TLS 1.3, the certificate, server-chosen ALPN, HTTP path, Host header and body are encrypted. The plaintext ClientHello SNI, client ALPN offer, record lengths and timing remain visible on the wire.",
    },
  },
  {
    prompt: {
      ko: "ALPN(RFC 7301)의 동작으로 맞는 설명은?",
      en: "Which statement accurately describes ALPN (RFC 7301)?",
    },
    choices: [
      {
        ko: "핸드셰이크가 끝난 뒤 별도 왕복을 한 번 더 거쳐 h2 와 http/1.1 가운데 고른다",
        en: "It adds an extra round trip after the handshake to pick between h2 and http/1.1",
      },
      {
        ko: "클라이언트가 ClientHello 에 목록을 보내면 서버가 그중 하나를 골라 왕복 추가 없이 프로토콜을 정한다",
        en: "The client sends a protocol list in ClientHello and the server picks one with no extra round trip",
      },
      {
        ko: "TLS 1.3 과 TLS 1.2 모두 서버가 고른 ALPN 을 평문으로 보낸다",
        en: "Both TLS 1.3 and TLS 1.2 send the server's chosen ALPN in plaintext",
      },
      {
        ko: "IP 주소 리터럴을 담기 위해 만들어진 확장이다",
        en: "It was created to carry IP address literals during the handshake",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 7301 1절과 3.2절대로 ALPN 은 핸드셰이크에 얹혀 가므로 추가 왕복 없이 응용 프로토콜을 정한다. 고른 결과는 TLS 1.3 에서 EncryptedExtensions 안에 암호화되고, TLS 1.2 에서는 평문 ServerHello 에 담긴다.",
      en: "Under RFC 7301 sections 1 and 3.2, ALPN rides inside the handshake with zero extra round trips. The chosen protocol is encrypted in EncryptedExtensions in TLS 1.3, whereas it is plaintext in ServerHello in TLS 1.2.",
    },
  },
];
