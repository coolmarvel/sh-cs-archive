// HTTPS 와 TLS 레코드 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const HTTPS_AND_TLS_RECORDS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TLS 1.3 에서 암호화된 핸드셰이크 레코드(예: EncryptedExtensions, Finished)의 5바이트 레코드 머리 바깥 내용 형식은 무엇으로 적히나?",
      en: "In TLS 1.3, what outer content type is written in the 5-byte record header of an encrypted handshake record such as EncryptedExtensions or Finished?",
    },
    choices: [
      { ko: "handshake (22)", en: "handshake (22)" },
      { ko: "application_data (23)", en: "application_data (23)" },
      { ko: "change_cipher_spec (20)", en: "change_cipher_spec (20)" },
      { ko: "alert (21)", en: "alert (21)" },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9846 5.2절은 중간 장비 호환을 위해 암호화된 모든 TLS 1.3 레코드의 바깥 형식을 언제나 application_data(23) 로 적고, 진짜 형식은 암호문 안쪽 맨 끝 1바이트에 숨긴다.",
      en: "RFC 9846 section 5.2 fixes the outer content type of every encrypted TLS 1.3 record to application_data (23) for middlebox compatibility, placing the real inner type in the final encrypted byte.",
    },
  },
  {
    prompt: {
      ko: "평문 길이가 66바이트인 HTTP 요청을 TLS 1.3(AES-256-GCM, 태그 16바이트)으로 암호화해 보낼 때 패딩이 없다면 레코드 머리 5바이트를 뺀 레코드 본문 길이는?",
      en: "With no extra padding, what is the encrypted record payload length (excluding the 5-byte header) for a 66-byte HTTP request under TLS 1.3 AES-256-GCM with a 16-byte tag?",
    },
    choices: [
      { ko: "66바이트", en: "66 bytes" },
      { ko: "82바이트 (66 + 16)", en: "82 bytes (66 + 16)" },
      { ko: "83바이트 (66 + 1 + 16)", en: "83 bytes (66 + 1 + 16)" },
      { ko: "90바이트 (66 + 8 + 16)", en: "90 bytes (66 + 8 + 16)" },
    ],
    answer: 2,
    explanation: {
      ko: "TLS 1.3 암호화 레코드는 원래 내용 66바이트 뒤에 진짜 형식 1바이트와 AEAD 인증 태그 16바이트를 더해 83바이트가 된다. 8바이트 명시적 nonce 를 덧붙여 90바이트가 되는 것은 TLS 1.2 AES-GCM 이다.",
      en: "An encrypted TLS 1.3 record holds the 66-byte payload plus 1 byte for the inner content type and a 16-byte AEAD tag, totaling 83 bytes. Adding an 8-byte explicit nonce for 90 bytes is TLS 1.2 AES-GCM.",
    },
  },
  {
    prompt: {
      ko: "RFC 9846 1절이 말하는 TLS 의 세 가지 보안 성질과 한계로 맞는 설명은?",
      en: "Which statement accurately describes the three security properties and the stated limitation of TLS in RFC 9846 section 1?",
    },
    choices: [
      {
        ko: "인증, 기밀성, 무결성을 주며 패킷 길이와 전송 시각까지 완전히 감춘다",
        en: "It provides authentication, confidentiality and integrity, and hides record lengths completely",
      },
      {
        ko: "서버 인증, 기밀성, 무결성을 주지만 암호화된 데이터의 길이는 감추지 않는다",
        en: "It provides server authentication, confidentiality and integrity, but does not hide the length of transmitted data",
      },
      {
        ko: "기밀성만 주며 서버가 진짜인지 확인하는 일은 HTTP Host 헤더가 맡는다",
        en: "It provides only confidentiality while the HTTP Host header handles server authentication",
      },
      {
        ko: "클라이언트 인증서를 언제나 필수로 요구해야 연결이 열린다",
        en: "It always requires a client certificate before a connection can open",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 9846 1절은 TLS 가 서버 인증(클라이언트 인증은 선택), 연결 뒤 데이터의 기밀성, 변조를 가리는 무결성을 주지만 전송되는 데이터의 길이는 감추지 않는다고 명시한다.",
      en: "RFC 9846 section 1 states that TLS provides server authentication (client auth is optional), confidentiality and integrity, while explicitly noting that data lengths are not hidden.",
    },
  },
];
