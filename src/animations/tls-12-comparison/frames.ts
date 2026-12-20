// TLS 1.2 와 비교: 2-RTT 와 평문 인증서 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Tls12State =
  | { mode: "flow12"; step: "ch" | "cert-plain" | "rtt1" | "cke" | "rtt2" | "http" }
  | { mode: "diff"; step: "rtt" | "cert" | "suite" | "record" };

export function describe(s: Tls12State): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<Tls12State>[] {
  const ko = locale === "ko";

  const flow12: readonly Frame<Tls12State>[] = [
    {
      state: { mode: "flow12", step: "ch" },
      caption: ko
        ? "TLS 1.2 ClientHello(219 B) 는 키 교환 값을 미리 싣지 않는다."
        : "TLS 1.2 ClientHello (219 B) sends no key share upfront.",
    },
    {
      state: { mode: "flow12", step: "cert-plain" },
      caption: ko
        ? "ServerHello 와 Certificate 986 B 가 평문이라 엿보는 쪽이 읽는다."
        : "ServerHello and Certificate (986 B) go in plaintext; observers read them.",
    },
    {
      state: { mode: "flow12", step: "rtt1" },
      caption: ko
        ? "ServerKeyExchange 와 ServerHelloDone 으로 첫 왕복이 끝난다."
        : "ServerKeyExchange and ServerHelloDone end RTT 1 with no HTTP yet.",
    },
    {
      state: { mode: "flow12", step: "cke" },
      caption: ko
        ? "클라이언트가 ClientKeyExchange, CCS, Finished(40 B) 를 보낸다."
        : "Client sends ClientKeyExchange, CCS and Finished (outer handshake 40 B).",
    },
    {
      state: { mode: "flow12", step: "rtt2" },
      caption: ko
        ? "서버가 NST, CCS, Finished 를 돌려줘 둘째 왕복이 끝난다."
        : "Server returns NST, CCS and Finished, completing RTT 2.",
    },
    {
      state: { mode: "flow12", step: "http" },
      caption: ko
        ? "이제야 HTTP 요청이 나간다. 명시적 nonce 8 B 때문에 90 B 다."
        : "HTTP GET finally leaves: 90 B because AES-GCM adds an 8 B nonce.",
    },
  ];

  const diff: readonly Frame<Tls12State>[] = [
    {
      state: { mode: "diff", step: "rtt" },
      caption: ko
        ? "TLS 1.3 은 key_share 를 미리 보내 1-RTT, TLS 1.2 는 2-RTT 다."
        : "TLS 1.3 sends key_share upfront for 1 RTT; TLS 1.2 takes 2 RTT.",
    },
    {
      state: { mode: "diff", step: "cert" },
      caption: ko
        ? "TLS 1.3 인증서와 고른 ALPN 은 암호화되지만 TLS 1.2 는 평문이다."
        : "TLS 1.3 encrypts certs and chosen ALPN; TLS 1.2 sends them plain.",
    },
    {
      state: { mode: "diff", step: "suite" },
      caption: ko
        ? "TLS 1.3 암호 모음은 AEAD 와 해시만, 1.2 는 키 교환과 서명까지 묶는다."
        : "TLS 1.3 suites list AEAD + hash only; 1.2 bundles key exchange + auth.",
    },
    {
      state: { mode: "diff", step: "record" },
      caption: ko
        ? "같은 66 B 요청이 1.3 은 83 B(+1+16), 1.2 는 90 B(+8+16) 다."
        : "The same 66 B request is 83 B in 1.3 (+1+16) vs 90 B in 1.2 (+8+16).",
    },
  ];

  return [
    {
      label: ko ? "TLS 1.2 흐름" : "TLS 1.2 flow",
      frames: flow12,
    },
    {
      label: ko ? "1.3 vs 1.2 대조" : "1.3 vs 1.2",
      frames: diff,
    },
  ];
}
