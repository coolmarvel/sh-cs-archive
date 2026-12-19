// Content-Type, charset 과 MIME 스니핑 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTP_CONTENT_TYPE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버가 한글 본문을 EUC-KR 로 인코딩해 보내면서 Content-Type: text/plain 만 적고 charset 을 빠뜨렸다. 자바 21 HttpClient 의 BodyHandlers.ofString() 으로 읽으면 어떻게 되나?",
      en: "A server encodes Korean text in EUC-KR but sends only Content-Type: text/plain without a charset. What happens when Java 21 BodyHandlers.ofString() decodes it?",
    },
    choices: [
      {
        ko: "바이트를 자동 분석해 EUC-KR 로 정확히 풀어 준다",
        en: "It auto-detects EUC-KR and decodes cleanly",
      },
      {
        ko: "charset 이 없으므로 UTF-8 로 디코딩해 한글이 깨진다",
        en: "With no charset it falls back to UTF-8, garbling the Korean text",
      },
      {
        ko: "UnsupportedEncodingException 예외를 던진다",
        en: "It throws UnsupportedEncodingException",
      },
      {
        ko: "운영체제 기본 로캘(MS949)을 항상 사용한다",
        en: "It always uses the OS default locale",
      },
    ],
    answer: 1,
    explanation: {
      ko: "자바 21 HttpResponse.BodyHandlers.ofString() 은 Content-Type 의 charset 으로 본문을 풀고, charset 이 없거나 지원하지 않는 이름이면 UTF-8 을 쓴다. 그래서 EUC-KR 바이트를 UTF-8 로 풀다가 한글이 깨진다.",
      en: "Java 21 BodyHandlers.ofString() uses the charset from Content-Type, falling back to UTF-8 whenever charset is missing or unsupported. Decoding EUC-KR bytes as UTF-8 garbles Korean text.",
    },
  },
  {
    prompt: {
      ko: "RFC 8259 가 정하는 application/json 미디어 타입의 문자 인코딩과 charset 매개변수 규칙으로 옳은 것은?",
      en: "Which statement correctly reflects RFC 8259 for the application/json media type and its charset parameter?",
    },
    choices: [
      {
        ko: "application/json 에는 charset 매개변수가 정의되어 있지 않으며, 닫힌 시스템 밖에서 주고받는 JSON 은 UTF-8 이어야 한다",
        en: "No charset parameter is defined for application/json, and JSON exchanged outside a closed ecosystem MUST be UTF-8",
      },
      {
        ko: "charset=utf-16 을 꼭 붙여야 JSON 파서가 한글을 읽는다",
        en: "You must append charset=utf-16 for parsers to read Korean text",
      },
      {
        ko: "JSON 은 기본적으로 ISO-8859-1 이므로 charset=utf-8 이 없으면 오류다",
        en: "JSON defaults to ISO-8859-1, so omitting charset=utf-8 is an error",
      },
      {
        ko: "type 과 subtype 은 대소문자를 엄격히 구별해 APPLICATION/JSON 은 거절한다",
        en: "type and subtype are case-sensitive, so APPLICATION/JSON is rejected",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 8259 8.1절은 시스템 사이에 주고받는 JSON 을 반드시 UTF-8 로 인코딩해야 한다고 정하고(MUST), 11절 IANA 등록에는 charset 매개변수가 정의되어 있지 않다고 못 박는다. 한편 미디어 타입의 type 과 subtype 은 대소문자를 가리지 않는다(RFC 9110 8.3.1절).",
      en: "RFC 8259 section 8.1 mandates UTF-8 for JSON exchanged between systems, and section 11 explicitly notes that no charset parameter is defined for application/json. Media type and subtype names are case-insensitive (RFC 9110 section 8.3.1).",
    },
  },
  {
    prompt: {
      ko: "본문이 있는 응답에 Content-Type 헤더가 빠져 있을 때, 받는 쪽이 본문 바이트를 들여다보고 형식을 짐작하는 동작과 그 위험을 바르게 말한 것은?",
      en: "When a response with a body lacks a Content-Type header, what is peeking at the bytes to guess the format called, and why does RFC 9110 warn against it?",
    },
    choices: [
      {
        ko: "MIME 스니핑이라 하며, 일반 텍스트가 HTML 스크립트로 오인되는 등 잘못된 해석과 보안 문제를 일으킬 수 있다",
        en: "MIME sniffing, which can misclassify plain data as executable HTML scripts and cause security issues",
      },
      {
        ko: "chunked 디코딩이라 하며, 16진수 크기를 십진수로 오인하게 만든다",
        en: "Chunked decoding, which confuses hexadecimal sizes with decimal",
      },
      {
        ko: "가상 호스팅이라 하며, Host 헤더가 없을 때 기본 사이트를 고른다",
        en: "Virtual hosting, which selects the default site when Host is absent",
      },
      {
        ko: "파이프라이닝이라 하며, 응답 순서가 뒤바뀐다",
        en: "Pipelining, which reorders responses",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 9110 8.3절은 Content-Type 이 없을 때 받는 쪽이 application/octet-stream 으로 여기거나 내용을 보고 짐작(MIME sniffing)할 수 있지만, 짐작은 잘못된 결론과 보안 취약점을 낳을 수 있으므로 보내는 쪽이 Content-Type 을 꼭 넣어야 한다(SHOULD)고 경고한다.",
      en: "RFC 9110 section 8.3 notes that without Content-Type a recipient may assume application/octet-stream or sniff the content, but warns that MIME sniffing leads to wrong conclusions and security vulnerabilities, so senders SHOULD always provide Content-Type.",
    },
  },
];
