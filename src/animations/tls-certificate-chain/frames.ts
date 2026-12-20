// 인증서 검사: 이름, 기간, 사슬 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type CertChainState =
  | { mode: "valid"; step: "recv" | "name" | "period" | "chain" | "ok" }
  | { mode: "untrusted"; step: "recv" | "name" | "period" | "fail" | "alert" };

export function describe(s: CertChainState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<CertChainState>[] {
  const ko = locale === "ko";

  const valid: readonly Frame<CertChainState>[] = [
    {
      state: { mode: "valid", step: "recv" },
      caption: ko
        ? "서버가 shop.example 과 Issuing CA 두 장만 보낸다."
        : "Server sends leaf shop.example and Issuing CA; root stays omitted.",
    },
    {
      state: { mode: "valid", step: "name" },
      caption: ko
        ? "CN 이 아니라 SAN 의 DNS 목록에서 shop.example 을 확인한다."
        : "Client matches shop.example against SAN dNSName, never CN.",
    },
    {
      state: { mode: "valid", step: "period" },
      caption: ko
        ? "사슬 모든 인증서의 유효 기간 안에 지금 시각이 드는지 본다."
        : "Client verifies today falls inside every cert's validity window.",
    },
    {
      state: { mode: "valid", step: "chain" },
      caption: ko
        ? "Issuing CA(CA:TRUE) 를 거쳐 신뢰 저장소의 Root CA 에 닿는다."
        : "Issuing CA (CA:TRUE) links up to Root CA in the trust store.",
    },
    {
      state: { mode: "valid", step: "ok" },
      caption: ko
        ? "세 검사를 모두 통과해 CertificateVerify 서명 확인으로 간다."
        : "All three checks pass; client proceeds to verify CertificateVerify.",
    },
  ];

  const untrusted: readonly Frame<CertChainState>[] = [
    {
      state: { mode: "untrusted", step: "recv" },
      caption: ko
        ? "신뢰 저장소에 실험 루트가 없는 클라이언트가 사슬을 받는다."
        : "A client lacking the lab root receives the same two-cert chain.",
    },
    {
      state: { mode: "untrusted", step: "name" },
      caption: ko
        ? "호스트 이름 shop.example 은 SAN 목록에 있어 통과한다."
        : "Hostname shop.example matches SAN dNSName, so name check passes.",
    },
    {
      state: { mode: "untrusted", step: "period" },
      caption: ko
        ? "인증서 유효 기간도 지금 시각과 맞아 통과한다."
        : "Every certificate in the chain is within its valid period.",
    },
    {
      state: { mode: "untrusted", step: "fail" },
      caption: ko
        ? "Issuing CA 를 발급한 Root CA 가 신뢰 저장소에 없어 실패한다."
        : "Root CA is missing from the trust store, so chain validation fails.",
    },
    {
      state: { mode: "untrusted", step: "alert" },
      caption: ko
        ? "unknown_ca(48) 경고를 보내고 끊는다. HTTP 요청은 없다."
        : "Client sends fatal unknown_ca(48) alert and aborts before HTTP.",
    },
  ];

  return [
    {
      label: ko ? "검증 통과" : "Valid chain",
      frames: valid,
    },
    {
      label: ko ? "루트 없음" : "Missing root",
      frames: untrusted,
    },
  ];
}
