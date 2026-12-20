// 인증서 검사: 이름, 기간, 사슬 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const TLS_CERTIFICATE_CHAIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "SAN 에 *.shop.example 만 적힌 인증서가 RFC 9525 규칙에 따라 일치하는 호스트 이름은?",
      en: "Under RFC 9525, which hostname matches a certificate whose SAN contains only *.shop.example?",
    },
    choices: [
      { ko: "shop.example", en: "shop.example" },
      { ko: "api.shop.example", en: "api.shop.example" },
      { ko: "a.b.shop.example", en: "a.b.shop.example" },
      { ko: "api-shop.example", en: "api-shop.example" },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9525 6.3절은 와일드카드가 맨 왼쪽 레이블 전체로 쓰였을 때 정확히 한 레이블에만 맞도록 정한다. 따라서 api.shop.example 만 맞고, 레이블이 없는 shop.example 이나 두 단계인 a.b.shop.example 은 맞지 않는다.",
      en: "RFC 9525 section 6.3 restricts a wildcard to the entire leftmost label and matches exactly one label. Only api.shop.example matches; shop.example and a.b.shop.example do not.",
    },
  },
  {
    prompt: {
      ko: "클라이언트 신뢰 저장소에 루트 인증서가 있고 서버 인증서도 그 루트로 이어지는데, 서버가 중간 인증서를 보내지 않았을 때 벌어지는 일은?",
      en: "The client trusts the root CA and the server leaf was signed by an intermediate under that root, but the server omits the intermediate certificate. What happens?",
    },
    choices: [
      {
        ko: "루트가 신뢰 저장소에 있으므로 사슬 검사가 그대로 통과한다",
        en: "Chain validation succeeds because the root is already in the trust store",
      },
      {
        ko: "서버 인증서와 루트 사이 고리가 끊겨 unable to get local issuer certificate(오류 20)로 실패한다",
        en: "The link between leaf and root is broken, failing with unable to get local issuer certificate (error 20)",
      },
      {
        ko: "클라이언트가 bad_certificate 대신 HTTP 404 를 돌려받는다",
        en: "The client receives HTTP 404 instead of a TLS failure",
      },
      {
        ko: "TLS 1.3 은 자동으로 중간 인증서 검사를 건너뛴다",
        en: "TLS 1.3 automatically skips intermediate certificate validation",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9846 4.5.1절대로 루트(신뢰 앵커)는 빼도 되지만 중간 인증서는 사슬을 잇기 위해 서버가 함께 보내야 한다. 빠지면 클라이언트가 발급자를 찾지 못해 사슬 검사가 실패하고 경고 뒤 끊는다.",
      en: "Under RFC 9846 section 4.5.1 the root trust anchor may be omitted, but the server must send intermediate certificates. Without the intermediate, path validation breaks and the handshake aborts.",
    },
  },
  {
    prompt: {
      ko: "openssl s_client 로 서버 인증서 설정을 점검할 때 꼭 주의해야 할 동작은?",
      en: "What must you watch out for when testing a server's certificate with openssl s_client?",
    },
    choices: [
      {
        ko: "기본값이 검증 실패 시에도 핸드셰이크를 이어 가므로 -verify_return_error 를 주거나 Verify return code 가 0 인지 확인해야 한다",
        en: "By default it continues even when verification fails, so you must pass -verify_return_error or check Verify return code is 0",
      },
      {
        ko: "s_client 는 TLS 1.2 만 지원하고 TLS 1.3 은 시험할 수 없다",
        en: "s_client supports only TLS 1.2 and cannot test TLS 1.3",
      },
      {
        ko: "s_client 는 SAN 을 보지 않고 언제나 CN 만 검사한다",
        en: "s_client ignores SAN and always checks only the Common Name",
      },
      {
        ko: "s_client 는 검증 실패 시 자동으로 루트 인증서를 운영체제에 설치한다",
        en: "s_client automatically installs unknown root certificates into the OS store",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OpenSSL 문서는 s_client 를 시험 도구로 설명하며, -verify_return_error 없이 실행하면 인증서 검증이 실패해도 연결을 끊지 않는다. curl -k 와 마찬가지로 검증이 켜져 있는지 먼저 확인해야 한다.",
      en: "OpenSSL documents s_client as a diagnostic tool that continues after verification errors unless -verify_return_error is passed. Always confirm verification is active rather than ignoring failures.",
    },
  },
];
