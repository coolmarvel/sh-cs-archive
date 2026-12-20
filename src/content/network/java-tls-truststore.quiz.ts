// 자바 PKIX 오류와 신뢰 저장소 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const JAVA_TLS_TRUSTSTORE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자바 21 HttpClient 가 사내 루트 CA 로 서명된 서버에 접속할 때 PKIX path building failed 예외를 냈다. 가장 올바른 해결 방법은?",
      en: "Java 21 HttpClient throws PKIX path building failed when calling a server signed by an internal root CA. What is the right fix?",
    },
    choices: [
      {
        ko: "모든 인증서를 통과시키는 빈 X509TrustManager 를 등록해 검사를 끈다",
        en: "Install a no-op X509TrustManager that accepts every certificate",
      },
      {
        ko: "JDK 의 cacerts 를 복사한 파일에 keytool -importcert 로 사내 루트를 넣고 -Djavax.net.ssl.trustStore 로 지정한다",
        en: "Copy the JDK cacerts file, import the internal root with keytool -importcert, and pass it via -Djavax.net.ssl.trustStore",
      },
      {
        ko: "-Djdk.tls.client.protocols=TLSv1.2 로 TLS 판을 낮춘다",
        en: "Lower the TLS version with -Djdk.tls.client.protocols=TLSv1.2",
      },
      {
        ko: "URL 의 https 를 http 로 바꾸되 포트 443 을 유지한다",
        en: "Change the URL scheme to http while keeping port 443",
      },
    ],
    answer: 1,
    explanation: {
      ko: "PKIX path building failed 는 받은 사슬이 신뢰 저장소의 루트에 닿지 않았다는 뜻이다. TrustManager 를 끄면 가짜 서버까지 통과하므로 위험하고, cacerts 복사본에 사내 루트만 추가해 넘기는 것이 안전하다.",
      en: "PKIX path building failed means the certificate chain does not reach a trusted root. Disabling TrustManager accepts fake servers; copying cacerts and importing the internal root keeps validation intact.",
    },
  },
  {
    prompt: {
      ko: "사내 루트 한 장만 넣은 새 파일 lab-trust.p12 를 만들어 -Djavax.net.ssl.trustStore=lab-trust.p12 로 JVM 을 띄웠을 때 벌어지는 일은?",
      en: "You create a fresh lab-trust.p12 containing only your internal root and start the JVM with -Djavax.net.ssl.trustStore=lab-trust.p12. What happens?",
    },
    choices: [
      {
        ko: "JSSE 가 lab-trust.p12 와 기본 cacerts 를 자동으로 합쳐 사내와 공인 사이트 모두 열린다",
        en: "JSSE merges lab-trust.p12 with default cacerts so both internal and public sites work",
      },
      {
        ko: "JSSE 는 지정한 파일만 쓰므로 사내 사이트는 열리지만 공인 HTTPS 사이트는 모두 PKIX 오류로 실패한다",
        en: "JSSE uses only the specified file, so internal sites work while public HTTPS sites fail with PKIX errors",
      },
      {
        ko: "비밀번호가 changeit 이 아니면 JVM 이 시작되지 않는다",
        en: "The JVM refuses to start unless the password is changeit",
      },
      {
        ko: "jssecacerts 파일이 있으면 trustStore 옵션보다 먼저 쓰인다",
        en: "jssecacerts takes priority over the javax.net.ssl.trustStore property",
      },
    ],
    answer: 1,
    explanation: {
      ko: "JSSE 는 javax.net.ssl.trustStore -> jssecacerts -> cacerts 순으로 찾되, trustStore 속성이 주어지면 그 파일 하나만 쓴다. 공인 루트를 살리려면 기본 cacerts 를 복사해 사내 루트를 더해야 한다.",
      en: "JSSE checks javax.net.ssl.trustStore, then jssecacerts, then cacerts, and when trustStore is set it uses that file exclusively. Copy cacerts first so public roots remain trusted.",
    },
  },
  {
    prompt: {
      ko: "자바 애플리케이션에서 TLS 핸드셰이크 메시지가 어떤 차례로 오가는지 로그로 확인하려면 어떤 JVM 옵션을 쓰나?",
      en: "Which JVM system property prints each TLS handshake message as it is produced and consumed?",
    },
    choices: [
      { ko: "-Djavax.net.debug=ssl:handshake", en: "-Djavax.net.debug=ssl:handshake" },
      { ko: "-Djdk.tls.client.protocols=TLSv1.3", en: "-Djdk.tls.client.protocols=TLSv1.3" },
      { ko: "-Djavax.net.ssl.trustStoreType=PKCS12", en: "-Djavax.net.ssl.trustStoreType=PKCS12" },
      { ko: "-Djava.net.preferIPv4Stack=true", en: "-Djava.net.preferIPv4Stack=true" },
    ],
    answer: 0,
    explanation: {
      ko: "JDK 21 JSSE 문서는 -Djavax.net.debug=ssl:handshake 를 핸드셰이크 메시지마다 로그를 찍는 옵션으로 설명한다. Produced ClientHello 부터 Consuming NewSessionTicket 까지 한 줄씩 추적할 수 있다.",
      en: "The JDK 21 JSSE guide documents -Djavax.net.debug=ssl:handshake to log each handshake message as it is produced and consumed, from ClientHello through NewSessionTicket.",
    },
  },
];
