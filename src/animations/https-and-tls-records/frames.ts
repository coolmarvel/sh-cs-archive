// HTTPS 의 세 성질과 TLS 1.3 레코드 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type RecordState =
  | { mode: "http-rec"; step: "plain" | "inner" | "aead" | "wire" }
  | { mode: "hs-rec"; step: "plain" | "inner" | "aead" | "wire" };

export function describe(s: RecordState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<RecordState>[] {
  const ko = locale === "ko";

  const httpRec: readonly Frame<RecordState>[] = [
    {
      state: { mode: "http-rec", step: "plain" },
      caption: ko
        ? "평문 HTTP 요청 66바이트를 TLS 레코드 계층에 넘긴다."
        : "The 66-byte plain HTTP request enters the TLS record layer.",
    },
    {
      state: { mode: "http-rec", step: "inner" },
      caption: ko
        ? "진짜 형식 application_data(23) 1바이트를 끝에 붙인다."
        : "TLS appends the real inner content type 23 (1 byte) at the end.",
    },
    {
      state: { mode: "http-rec", step: "aead" },
      caption: ko
        ? "응용 키로 암호화하고 AEAD 인증 태그 16바이트를 더한다."
        : "AEAD encrypts payload plus type and adds a 16-byte auth tag.",
    },
    {
      state: { mode: "http-rec", step: "wire" },
      caption: ko
        ? "5바이트 머리(23, 0x0303, 83)를 붙여 보낸다. 길이는 보인다."
        : "A 5-byte header (23, 0x0303, 83) wraps it; length stays visible.",
    },
  ];

  const hsRec: readonly Frame<RecordState>[] = [
    {
      state: { mode: "hs-rec", step: "plain" },
      caption: ko
        ? "ServerHello 뒤 Finished 메시지 52바이트는 핸드셰이크(22)다."
        : "After ServerHello, the 52-byte Finished message has type 22.",
    },
    {
      state: { mode: "hs-rec", step: "inner" },
      caption: ko
        ? "안쪽 끝에 진짜 형식 handshake(22) 1바이트를 붙인다."
        : "TLS appends the real inner content type handshake (22), 1 byte.",
    },
    {
      state: { mode: "hs-rec", step: "aead" },
      caption: ko
        ? "핸드셰이크 키로 암호화하고 태그 16바이트를 더해 69바이트다."
        : "Handshake key AEAD adds a 16-byte tag, totaling 69 bytes.",
    },
    {
      state: { mode: "hs-rec", step: "wire" },
      caption: ko
        ? "바깥 형식은 언제나 23 으로 적는다. 엿보는 쪽은 속을 모른다."
        : "The outer type is always 23 for middleboxes; observers see 69 B.",
    },
  ];

  return [
    {
      label: ko ? "HTTP 요청 포장" : "Wrap HTTP",
      frames: httpRec,
    },
    {
      label: ko ? "핸드셰이크 포장" : "Wrap handshake",
      frames: hsRec,
    },
  ];
}
