// TLS 1.3 핸드셰이크와 1-RTT / HelloRetryRequest 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Handshake13State =
  | {
      mode: "rtt1";
      step: "ch" | "sh" | "flight" | "verify" | "req" | "res";
    }
  | {
      mode: "hrr";
      step: "ch1" | "hrr" | "ch2" | "flight" | "req";
    };

export function describe(s: Handshake13State): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<Handshake13State>[] {
  const ko = locale === "ko";

  const rtt1: readonly Frame<Handshake13State>[] = [
    {
      state: { mode: "rtt1", step: "ch" },
      caption: ko
        ? "ClientHello 에 x25519 키 교환 값(key_share)을 미리 싣는다."
        : "ClientHello sends an x25519 key_share upfront in plaintext.",
    },
    {
      state: { mode: "rtt1", step: "sh" },
      caption: ko
        ? "ServerHello 가 x25519 키를 돌려주며 핸드셰이크 키가 생긴다."
        : "ServerHello returns its x25519 share; both derive handshake keys.",
    },
    {
      state: { mode: "rtt1", step: "flight" },
      caption: ko
        ? "EE, Certificate, CertificateVerify, Finished 가 암호화로 온다."
        : "EE, Certificate, CertificateVerify and Finished arrive encrypted.",
    },
    {
      state: { mode: "rtt1", step: "verify" },
      caption: ko
        ? "인증서와 서명, Finished 를 확인하고 응용 키를 계산한다."
        : "Client verifies cert, signature and Finished, deriving app keys.",
    },
    {
      state: { mode: "rtt1", step: "req" },
      caption: ko
        ? "클라이언트 Finished 바로 뒤에 HTTP 요청이 나간다. 1-RTT 다."
        : "Client Finished is followed immediately by HTTP GET in 1 RTT.",
    },
    {
      state: { mode: "rtt1", step: "res" },
      caption: ko
        ? "서버가 세션 티켓 둘과 200 OK 응답을 응용 키로 돌려준다."
        : "Server replies with two session tickets and 200 OK under app keys.",
    },
  ];

  const hrr: readonly Frame<Handshake13State>[] = [
    {
      state: { mode: "hrr", step: "ch1" },
      caption: ko
        ? "클라이언트가 secp256r1 공개 키만 담아 ClientHello 를 보낸다."
        : "Client sends ClientHello with only a secp256r1 key_share.",
    },
    {
      state: { mode: "hrr", step: "hrr" },
      caption: ko
        ? "서버가 x25519 를 원해 HelloRetryRequest 로 다시 요청한다."
        : "Server prefers x25519 and replies with HelloRetryRequest.",
    },
    {
      state: { mode: "hrr", step: "ch2" },
      caption: ko
        ? "클라이언트가 x25519 key_share 를 담아 두 번째 Hello 를 보낸다."
        : "Client sends a second ClientHello carrying an x25519 key_share.",
    },
    {
      state: { mode: "hrr", step: "flight" },
      caption: ko
        ? "이제 키가 맞아 ServerHello 와 암호화 인증 묶음이 도착한다."
        : "Keys match now; ServerHello and the encrypted flight arrive.",
    },
    {
      state: { mode: "hrr", step: "req" },
      caption: ko
        ? "HRR 때문에 요청이 나가기까지 왕복이 한 번 늘어 2-RTT 가 된다."
        : "HelloRetryRequest adds one round trip, making it 2 RTT before GET.",
    },
  ];

  return [
    {
      label: ko ? "1-RTT 핸드셰이크" : "1-RTT handshake",
      frames: rtt1,
    },
    {
      label: ko ? "키 불일치 (HRR)" : "Mismatch (HRR)",
      frames: hrr,
    },
  ];
}
