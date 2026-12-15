// HTTPS 와 TLS 핸드셰이크 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTPS_TLS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "클라이언트가 TLS 1.3 으로 https://shop.example/hello.txt 를 연다. 같은 망에서 패킷을 엿보기만 하는 사람이 읽을 수 있는 것은?",
      en: "A client opens https://shop.example/hello.txt over TLS 1.3. What can someone who only watches packets on the same network read?",
    },
    choices: [
      {
        ko: "경로 /hello.txt 와 Host 헤더",
        en: "The path /hello.txt and the Host header",
      },
      {
        ko: "아무것도 없다. 첫 바이트부터 모두 암호화된다",
        en: "Nothing. Everything is encrypted from the first byte",
      },
      {
        ko: "ClientHello 의 SNI 에 든 이름 shop.example 과 ALPN 의 http/1.1. 경로와 헤더는 읽지 못한다",
        en: "The name shop.example in the ClientHello's SNI and http/1.1 in ALPN, but not the path or headers",
      },
      {
        ko: "서버 인증서의 이름은 읽지만 SNI 는 암호화되어 읽지 못한다",
        en: "The name in the server certificate, but not the SNI, which is encrypted",
      },
    ],
    answer: 2,
    explanation: {
      ko: "ClientHello 와 ServerHello 는 키를 맞추기 전에 오가므로 평문이다. 실험에서도 ClientHello 레코드에 shop.example 과 http/1.1 바이트가 그대로 있었다. ServerHello 뒤의 핸드셰이크 메시지와 HTTP 요청은 암호화되어 바깥 형식 application_data 와 길이만 보인다. TLS 1.3 에서는 Certificate 도 암호화되지만, TLS 1.2 에서는 인증서가 평문으로 지나간다.",
      en: "The ClientHello and ServerHello travel before the keys are agreed, so they are plaintext. In the experiment the ClientHello record held the bytes of shop.example and http/1.1 as they are. The handshake messages after the ServerHello and the HTTP request are encrypted, so only the outer type application_data and the length are visible. In TLS 1.3 the Certificate is encrypted too, but in TLS 1.2 certificates pass in plaintext.",
    },
  },
  {
    prompt: {
      ko: "TLS 1.3 핸드셰이크에서 서버가 Certificate 뒤에 CertificateVerify 를 보내는 까닭은?",
      en: "Why does the server send CertificateVerify after Certificate in a TLS 1.3 handshake?",
    },
    choices: [
      {
        ko: "인증서의 개인 키를 가지고 있음을 보이려고. 지금까지의 핸드셰이크에 그 키로 서명한다",
        en: "To prove it holds the certificate's private key, by signing the handshake so far with that key",
      },
      {
        ko: "클라이언트가 가지고 있지 않을 수 있는 루트 인증서를 보내려고",
        en: "To send the root certificate the client might not have",
      },
      {
        ko: "고른 암호 모음을 클라이언트에게 알리려고",
        en: "To tell the client which cipher suite was chosen",
      },
      {
        ko: "HTTP 응답을 암호화할 키를 클라이언트에게 보내려고",
        en: "To send the client the key that will encrypt the HTTP response",
      },
    ],
    answer: 0,
    explanation: {
      ko: "인증서는 공개된 문서라 누구나 복사해 보낼 수 있다. RFC 8446 4.4.3절은 CertificateVerify 를 인증서에 대응하는 개인 키를 가졌다는 명시적 증거라고 적는다. 클라이언트는 인증서의 공개 키로 서명을 확인한다. 암호 모음은 ServerHello 가 알리고, 키는 보내지 않고 두 쪽이 key_share 로 각자 계산한다.",
      en: "A certificate is a public document, so anyone can copy and send it. RFC 8446 section 4.4.3 calls CertificateVerify explicit proof that an endpoint possesses the private key corresponding to its certificate. The client checks the signature with the certificate's public key. The cipher suite is announced in the ServerHello, and keys are never sent: each side computes them from the key_share values.",
    },
  },
  {
    prompt: {
      ko: "사내 인증 기관이 발급한 인증서를 쓰는 서버에 자바 HttpClient 로 접속하자 SSLHandshakeException: PKIX path building failed 가 났다. 알맞은 해결은?",
      en: "Connecting with Java's HttpClient to a server whose certificate was issued by an internal CA fails with SSLHandshakeException: PKIX path building failed. What is the right fix?",
    },
    choices: [
      {
        ko: "모든 인증서를 받아들이는 TrustManager 를 만들어 SSLContext 에 넣는다",
        en: "Write a TrustManager that accepts every certificate and put it in the SSLContext",
      },
      {
        ko: "-Djdk.tls.client.protocols=TLSv1.2 로 TLS 1.2 만 쓰게 한다",
        en: "Use only TLS 1.2 with -Djdk.tls.client.protocols=TLSv1.2",
      },
      {
        ko: "주소의 호스트 이름을 서버의 IP 주소로 바꾼다",
        en: "Replace the host name in the URL with the server's IP address",
      },
      {
        ko: "사내 루트 인증서를 keytool 로 신뢰 저장소에 넣고 JVM 이 그 저장소를 쓰게 한다",
        en: "Import the internal root certificate into a trust store with keytool and make the JVM use that store",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이 오류는 받은 사슬을 신뢰 저장소의 루트까지 잇지 못했다는 뜻이다. 실험에서도 기본 cacerts 로는 같은 오류가 났고, 루트를 넣은 저장소를 javax.net.ssl.trustStore 로 주자 TLSv1.3 으로 200 을 받았다. 이 속성을 주면 그 파일만 쓰므로 공인 사이트도 함께 열려면 cacerts 를 복사한 뒤 루트를 더한다. 모든 인증서를 받아들이면 가짜 서버도 통과한다. 판을 바꾸거나 IP 로 접속해도 사슬 문제는 그대로다(IP 로 접속하면 이름 검사까지 실패한다).",
      en: "The error means the received chain could not be linked to a root in the trust store. In the experiment the default cacerts gave the same error, and with a store holding the root, given through javax.net.ssl.trustStore, the request got 200 over TLSv1.3. With this property only that file is used, so to keep public sites working, copy cacerts and add the root to the copy. Accepting every certificate lets fake servers through too. Changing the version or connecting by IP leaves the chain problem as it is (by IP, the name check fails as well).",
    },
  },
  {
    prompt: {
      ko: "서버 인증서의 subjectAltName 에 shop.example 과 www.shop.example 이 있다. 이 인증서로 이름 검사에 실패하는 주소는?",
      en: "A server certificate's subjectAltName lists shop.example and www.shop.example. Which URL fails the name check with this certificate?",
    },
    choices: [
      {
        ko: "https://www.shop.example/",
        en: "https://www.shop.example/",
      },
      {
        ko: "https://api.shop.example/",
        en: "https://api.shop.example/",
      },
      {
        ko: "https://SHOP.EXAMPLE/",
        en: "https://SHOP.EXAMPLE/",
      },
      {
        ko: "https://shop.example/hello.txt",
        en: "https://shop.example/hello.txt",
      },
    ],
    answer: 1,
    explanation: {
      ko: "이름은 레이블마다 대소문자 없이 비교한다. api.shop.example 은 목록의 어느 이름과도 레이블이 맞지 않고, 와일드카드 *.shop.example 도 없다. 실험에서 curl 은 no alternative certificate subject name matches target hostname 'api.shop.example', 자바는 No subject alternative DNS name matching api.shop.example found. 를 냈다. 경로는 이름 검사와 상관없다.",
      en: "Names are compared label by label, ignoring case. api.shop.example matches no name in the list label by label, and there is no wildcard *.shop.example either. In the experiment curl reported no alternative certificate subject name matches target hostname 'api.shop.example', and Java reported No subject alternative DNS name matching api.shop.example found. The path has nothing to do with the name check.",
    },
  },
  {
    prompt: {
      ko: "TCP 연결이 열린 뒤 처음 하는 전체 핸드셰이크에서, 클라이언트가 HTTP 요청을 보낼 수 있을 때까지 드는 왕복 수는?",
      en: "In a first, full handshake after the TCP connection is open, how many round trips pass before the client can send the HTTP request?",
    },
    choices: [
      {
        ko: "TLS 1.3 과 TLS 1.2 모두 1번",
        en: "One for both TLS 1.3 and TLS 1.2",
      },
      {
        ko: "TLS 1.3 은 0번, TLS 1.2 는 1번",
        en: "Zero for TLS 1.3, one for TLS 1.2",
      },
      {
        ko: "TLS 1.3 은 1번, TLS 1.2 는 2번",
        en: "One for TLS 1.3, two for TLS 1.2",
      },
      {
        ko: "TLS 1.3 은 2번, TLS 1.2 는 3번",
        en: "Two for TLS 1.3, three for TLS 1.2",
      },
    ],
    answer: 2,
    explanation: {
      ko: "TLS 1.3 의 ClientHello 는 key_share 를 미리 담아, 서버의 첫 답을 받은 클라이언트가 곧바로 Finished 와 요청을 보낸다. TLS 1.2 는 ServerKeyExchange 를 받은 뒤 ClientKeyExchange 와 Finished 를 보내고, 서버의 Finished 를 한 번 더 기다린다. 실험의 패킷 순서도 이와 같았다. 0번 왕복(0-RTT) 은 이전 연결의 세션 티켓으로 다시 붙을 때만 쓸 수 있고 되풀이 공격에 약하다.",
      en: "A TLS 1.3 ClientHello carries a key_share in advance, so after the server's first answer the client sends Finished and the request at once. TLS 1.2 sends ClientKeyExchange and Finished only after the ServerKeyExchange, then waits once more for the server's Finished. The packet order in the experiment was the same. Zero round trips (0-RTT) is possible only when reconnecting with a session ticket from an earlier connection, and it is open to replay.",
    },
  },
  {
    prompt: {
      ko: "nginx 한 대가 IP 주소 하나로 HTTPS 사이트 shop.example 과 blog.example 을 함께 연다. 서버는 어느 인증서를 보낼지 무엇을 보고 정하나?",
      en: "One nginx serves the HTTPS sites shop.example and blog.example on one IP address. What does the server look at to decide which certificate to send?",
    },
    choices: [
      {
        ko: "ClientHello 의 SNI 에 든 이름",
        en: "The name in the ClientHello's SNI",
      },
      {
        ko: "HTTP 요청의 Host 헤더",
        en: "The Host header of the HTTP request",
      },
      {
        ko: "ALPN 으로 고른 프로토콜",
        en: "The protocol chosen through ALPN",
      },
      {
        ko: "두 인증서를 모두 보내고 클라이언트가 고르게 한다",
        en: "It sends both certificates and lets the client choose",
      },
    ],
    answer: 0,
    explanation: {
      ko: "인증서는 HTTP 요청보다 먼저 핸드셰이크에서 보내므로 Host 헤더는 아직 없다. RFC 6066 의 SNI 가 바로 이 문제를 위해 클라이언트가 열려는 이름을 ClientHello 에 담는 확장이다. 실험에서 SNI 를 blog.example 로 주면 blog.example 인증서가, 이름을 빼거나 없는 이름을 주면 기본 서버인 shop.example 의 인증서가 왔다.",
      en: "The certificate is sent in the handshake before the HTTP request, so there is no Host header yet. SNI from RFC 6066 is the extension for exactly this: the client puts the name it wants into the ClientHello. In the experiment, SNI blog.example brought the blog.example certificate, and leaving the name out or giving an unknown name brought the certificate of the default server, shop.example.",
    },
  },
];
