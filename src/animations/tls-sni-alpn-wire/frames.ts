// SNI, ALPN 과 줄에서 보이는 것 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type SniAlpnState =
  | { mode: "sni-ok"; step: "ch" | "observer" | "pick" | "ee" | "http" }
  | { mode: "no-sni"; step: "connect" | "default" | "mismatch" | "alert" };

export function describe(s: SniAlpnState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<SniAlpnState>[] {
  const ko = locale === "ko";

  const sniOk: readonly Frame<SniAlpnState>[] = [
    {
      state: { mode: "sni-ok", step: "ch" },
      caption: ko
        ? "ClientHello 에 SNI shop.example 과 ALPN 목록을 평문으로 싣는다."
        : "ClientHello sends plaintext SNI shop.example and its ALPN list.",
    },
    {
      state: { mode: "sni-ok", step: "observer" },
      caption: ko
        ? "중간 엿보는 쪽이 SNI 이름과 클라이언트 ALPN 목록을 그대로 읽는다."
        : "An eavesdropper reads both the SNI hostname and client ALPN list.",
    },
    {
      state: { mode: "sni-ok", step: "pick" },
      caption: ko
        ? "nginx 가 SNI 로 shop.example 인증서와 http/1.1 을 고른다."
        : "nginx picks the shop.example cert and http/1.1 from the list.",
    },
    {
      state: { mode: "sni-ok", step: "ee" },
      caption: ko
        ? "TLS 1.3 은 고른 ALPN 과 인증서를 암호화해 엿보는 쪽에 감춘다."
        : "TLS 1.3 encrypts chosen ALPN and the cert inside the handshake.",
    },
    {
      state: { mode: "sni-ok", step: "http" },
      caption: ko
        ? "HTTP 경로와 Host 는 숨지만 레코드 길이 83 B, 259 B 는 보인다."
        : "HTTP path and Host stay hidden, yet record sizes 83 B and 259 B show.",
    },
  ];

  const noSni: readonly Frame<SniAlpnState>[] = [
    {
      state: { mode: "no-sni", step: "connect" },
      caption: ko
        ? "클라이언트가 SNI 를 비우거나(-noservername) 틀린 이름을 보낸다."
        : "Client omits SNI (-noservername) or sends an unmatched hostname.",
    },
    {
      state: { mode: "no-sni", step: "default" },
      caption: ko
        ? "맞는 서버 블록이 없는 nginx 는 기본 서버 인증서를 내려 보낸다."
        : "With no matching server_name, nginx serves its default server cert.",
    },
    {
      state: { mode: "no-sni", step: "mismatch" },
      caption: ko
        ? "클라이언트가 받은 SAN(shop.example)이 api.shop.example 과 다르다."
        : "SAN shop.example does not match target hostname api.shop.example.",
    },
    {
      state: { mode: "no-sni", step: "alert" },
      caption: ko
        ? "이름 검사 실패로 bad_certificate(42) 경고를 보내고 끊는다."
        : "Name check fails; client sends bad_certificate(42) and closes.",
    },
  ];

  return [
    {
      label: ko ? "SNI 와 엿보기" : "SNI & observer",
      frames: sniOk,
    },
    {
      label: ko ? "SNI 불일치" : "SNI mismatch",
      frames: noSni,
    },
  ];
}
