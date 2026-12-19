// Content-Type, charset 과 MIME 스니핑 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type CTypeStep =
  | "media-type"
  | "euckr-bytes"
  | "garbled"
  | "json-utf8"
  | "no-ctype"
  | "octet"
  | "sniff-risk"
  | "send-should";

export interface CTypeState {
  mode: "charset" | "sniff";
  step: CTypeStep;
}

export function scenarios(locale: Locale): readonly Scenario<CTypeState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "charset 누락과 한글 깨짐" : "Missing charset",
      frames: [
        {
          state: { mode: "charset", step: "media-type" },
          caption: ko
            ? "Content-Type 은 type/subtype 으로 형식을 알리며 대소문자를 가리지 않는다."
            : "Content-Type gives type/subtype and parameters; type and subtype are case-insensitive.",
        },
        {
          state: { mode: "charset", step: "euckr-bytes" },
          caption: ko
            ? "EUC-KR 바이트를 보내며 charset 을 빼면(nginx 기본 off) 받는 쪽은 표를 모른다."
            : "If a server sends EUC-KR bytes without charset (nginx defaults to off), the client guesses.",
        },
        {
          state: { mode: "charset", step: "garbled" },
          caption: ko
            ? "자바 ofString() 은 charset 이 없으면 UTF-8 로 풀어 EUC-KR 한글이 깨진다."
            : "Java BodyHandlers.ofString() falls back to UTF-8 when charset is absent, garbling EUC-KR text.",
        },
        {
          state: { mode: "charset", step: "json-utf8" },
          caption: ko
            ? "application/json 은 charset 이 없으며 시스템 사이 JSON 은 UTF-8 필수다."
            : "application/json defines no charset parameter; exchanged JSON MUST be UTF-8 (RFC 8259).",
        },
      ],
    },
    {
      label: ko ? "MIME 스니핑 위험" : "MIME sniffing",
      frames: [
        {
          state: { mode: "sniff", step: "no-ctype" },
          caption: ko
            ? "본문이 있는 응답에서 Content-Type 헤더가 빠지면 받는 쪽이 형식을 스스로 결정해야 한다."
            : "When a response with a body omits Content-Type, the recipient must decide how to interpret the bytes.",
        },
        {
          state: { mode: "sniff", step: "octet" },
          caption: ko
            ? "안전한 기본값은 원시 바이트인 application/octet-stream 으로 여기는 것이다."
            : "The safe fallback is treating the payload as opaque application/octet-stream bytes.",
        },
        {
          state: { mode: "sniff", step: "sniff-risk" },
          caption: ko
            ? "내용을 들여다보고 짐작하는 MIME 스니핑을 하면 일반 텍스트가 HTML 스크립트로 실행될 수 있다."
            : "Guessing from content (MIME sniffing) can misread plain uploads as executable HTML scripts.",
        },
        {
          state: { mode: "sniff", step: "send-should" },
          caption: ko
            ? "본문이 있는 메시지에는 정확한 Content-Type 을 보내야 안전하다(SHOULD)."
            : "RFC 9110 section 8.3 says senders SHOULD include an accurate Content-Type on messages with a body.",
        },
      ],
    },
  ];
}

export function describe(s: CTypeState): string {
  return `${s.mode}:${s.step}`;
}
