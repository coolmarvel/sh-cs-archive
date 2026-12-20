// 자바 PKIX 오류와 신뢰 저장소 프레임 (NET-011).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type JavaTlsState =
  | { mode: "pkix"; step: "req" | "lookup" | "fail" | "import" | "ok" }
  | { mode: "trap"; step: "only-lab" | "lab-ok" | "pub-fail" | "copy-fix" };

export function describe(s: JavaTlsState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<JavaTlsState>[] {
  const ko = locale === "ko";

  const pkix: readonly Frame<JavaTlsState>[] = [
    {
      state: { mode: "pkix", step: "req" },
      caption: ko
        ? "자바 HttpClient 가 사설 루트로 서명된 shop.example 에 접속한다."
        : "Java HttpClient connects to shop.example signed by a lab root.",
    },
    {
      state: { mode: "pkix", step: "lookup" },
      caption: ko
        ? "JSSE 가 trustStore -> jssecacerts -> cacerts 차례로 루트를 찾는다."
        : "JSSE checks trustStore, then jssecacerts, then default cacerts.",
    },
    {
      state: { mode: "pkix", step: "fail" },
      caption: ko
        ? "cacerts 에 실험 루트가 없어 PKIX 오류가 나고 경고 없이 FIN 한다."
        : "Root missing in cacerts: PKIX error thrown, TCP FIN with no alert.",
    },
    {
      state: { mode: "pkix", step: "import" },
      caption: ko
        ? "keytool -importcert 로 루트를 넣은 저장소를 -D 옵션으로 넘긴다."
        : "Import the root via keytool and pass -Djavax.net.ssl.trustStore.",
    },
    {
      state: { mode: "pkix", step: "ok" },
      caption: ko
        ? "사슬이 루트에 닿아 TLSv1.3 연결과 200 OK 응답을 받는다."
        : "The chain reaches the trusted root and returns TLSv1.3 200 OK.",
    },
  ];

  const trap: readonly Frame<JavaTlsState>[] = [
    {
      state: { mode: "trap", step: "only-lab" },
      caption: ko
        ? "새 빈 파일 lab-trust.p12 에 실험 루트 한 장만 넣어 JVM 에 넘긴다."
        : "A fresh lab-trust.p12 holding only the lab root is passed to JVM.",
    },
    {
      state: { mode: "trap", step: "lab-ok" },
      caption: ko
        ? "사내 사이트 shop.example 은 실험 루트와 맞아 정상 연결된다."
        : "Internal shop.example matches the lab root and connects fine.",
    },
    {
      state: { mode: "trap", step: "pub-fail" },
      caption: ko
        ? "trustStore 를 주면 그 파일만 쓰므로 공인 사이트는 PKIX 로 실패한다."
        : "Setting trustStore replaces cacerts, so public HTTPS sites fail PKIX.",
    },
    {
      state: { mode: "trap", step: "copy-fix" },
      caption: ko
        ? "실무에서는 cacerts 를 복사한 뒤 사내 루트를 더해 둘 다 살린다."
        : "Copy cacerts first and import internal roots so both work.",
    },
  ];

  return [
    {
      label: ko ? "PKIX 해결" : "Fix PKIX",
      frames: pkix,
    },
    {
      label: ko ? "저장소 함정" : "Store trap",
      frames: trap,
    },
  ];
}
