"use client";

// 인증서 검사: 이름, 기간, 사슬 장면 (NET-011).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type CertChainState } from "./frames";

export default scene(
  { ko: "인증서 3단계 검사와 신뢰 사슬", en: "Certificate 3-step check and trust chain" },
  { scenarios, describe },
  (s: CertChainState, v, ko) => {
    const isValid = s.mode === "valid";
    const isRecv = s.step === "recv";
    const isName = s.step === "name";
    const isPeriod = s.step === "period";
    const isChain = s.step === "chain" || s.step === "fail";
    const isEnd = s.step === "ok" || s.step === "alert";
    const chainFail = !isValid && (s.step === "fail" || s.step === "alert");

    const passLabel = ko ? "통과" : "PASS";
    const failLabel = ko ? "실패 (루트 없음)" : "FAIL (no root)";
    const waitLabel = ko ? "대기" : "Pending";

    const nameDone = !isRecv;
    const periodDone = isPeriod || isChain || isEnd;
    const chainDone = isChain || isEnd;

    const rows: readonly CardRow[] = [
      {
        name: ko ? "1 이름 (SAN)" : "1 Name",
        value: !nameDone
          ? waitLabel
          : v.narrow
            ? `shop.example -> ${passLabel}`
            : `SAN DNS:shop.example (no CN) -> ${passLabel}`,
        tone: isName ? "focus" : nameDone ? "done" : undefined,
        mono: false,
      },
      {
        name: ko ? "2 기간" : "2 Period",
        value: !periodDone
          ? waitLabel
          : v.narrow
            ? `90d valid -> ${passLabel}`
            : `notBefore..notAfter (all certs) -> ${passLabel}`,
        tone: isPeriod ? "focus" : periodDone ? "done" : undefined,
        mono: false,
      },
      {
        name: ko ? "3 사슬" : "3 Chain",
        value: !chainDone
          ? waitLabel
          : isValid
            ? v.narrow
              ? `Issuing -> Root (${passLabel})`
              : `Issuing CA (cA:TRUE) -> Root CA (${passLabel})`
            : v.narrow
              ? failLabel
              : ko
                ? "실패: Root CA 가 신뢰 저장소에 없음"
                : "FAIL: Root CA missing from trust store",
        tone: !chainDone ? undefined : isValid ? "done" : "danger",
        mono: false,
      },
      {
        name: ko ? "다음 동작" : "Result",
        value: !isEnd
          ? ko
            ? "검사 진행 중"
            : "Validating chain"
          : isValid
            ? ko
              ? "CertificateVerify 서명 확인으로 진행"
              : "Proceed to verify CertificateVerify"
            : v.narrow
              ? `Alert unknown_ca(48), ${ko ? "중단" : "abort"}`
              : ko
                ? "평문 Alert unknown_ca(48) 전송, HTTP 중단"
                : "Send fatal Alert unknown_ca(48), abort HTTP",
        tone: !isEnd ? undefined : isValid ? "teal" : "danger",
        mono: false,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "leaf",
            label: "shop.example",
            sub: "503 B (Leaf)",
            tone: isRecv || isName || isPeriod ? "active" : isValid && isEnd ? "done" : "idle",
            lift: isRecv || isName || isPeriod,
          },
          {
            id: "inter",
            label: "Issuing CA",
            sub: v.narrow ? "cA:TRUE" : "cA:TRUE 470 B",
            tone: isChain ? "focus" : isValid && isEnd ? "done" : "idle",
            lift: isChain,
          },
          {
            id: "root",
            label: isValid ? "Root CA" : ko ? "루트 없음" : "No Root",
            sub: isValid ? (ko ? "신뢰 저장소" : "Trust store") : "err 20 / 48",
            tone: chainFail ? "danger" : isValid && (isChain || isEnd) ? "done" : "idle",
            lift: isChain || isEnd,
            mono: !isValid,
          },
        ]}
        roads={[
          {
            from: "leaf",
            to: "inter",
            tone: isChain || isEnd ? "active" : "idle",
            active: isChain || isEnd,
            arrow: true,
          },
          {
            from: "inter",
            to: "root",
            tone: chainFail ? "danger" : isChain || (isValid && isEnd) ? "done" : "idle",
            active: isChain || isEnd,
            arrow: true,
            broken: chainFail,
          },
        ]}
        cards={[
          {
            id: "cert",
            title: isValid
              ? ko
                ? "인증서 검증 결과 (RFC 5280, RFC 9525)"
                : "Certificate validation (RFC 5280, RFC 9525)"
              : ko
                ? "신뢰할 수 없는 루트 -> 핸드셰이크 중단"
                : "Untrusted root -> handshake aborted",
            rows,
          },
        ]}
        verdict={
          chainFail
            ? ko
              ? v.narrow
                ? "unknown_ca(48) -> curl 60, HTTP 안 보냄"
                : "루트 누락 -> Alert unknown_ca(48), curl 종료 60, HTTP 전송 안 함"
              : v.narrow
                ? "unknown_ca(48) -> curl 60, no HTTP"
                : "Missing root -> Alert unknown_ca(48), curl exit 60, no HTTP sent"
            : ko
              ? v.narrow
                ? "루트는 줄에 안 싣고 저장소에서 확인"
                : "루트 인증서는 줄로 보내지 않고 클라이언트 신뢰 저장소에서 확인"
              : v.narrow
                ? "Root omitted on wire, checked locally"
                : "Root cert is omitted on wire and matched in local trust store"
        }
        tone={chainFail ? "danger" : isValid && isEnd ? "done" : "focus"}
      />
    );
  },
);
