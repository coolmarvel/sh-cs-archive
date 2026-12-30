"use client";

// HTTPS 의 세 성질과 TLS 1.3 레코드 포장 장면 (NET-011).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type RecordState } from "./frames";

export default scene(
  { ko: "TLS 1.3 암호화 레코드 포장", en: "Wrapping a TLS 1.3 encrypted record" },
  { scenarios, describe },
  (s: RecordState, v, ko) => {
    const isHttp = s.mode === "http-rec";
    const isPlain = s.step === "plain";
    const isInner = s.step === "inner";
    const isAead = s.step === "aead";
    const isWire = s.step === "wire";

    const plainSize = isHttp ? 66 : 52;
    const totalSize = isHttp ? 83 : 69;
    const innerType = isHttp ? "23" : "22";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "원래 내용" : "Payload",
        value: isHttp
          ? v.narrow
            ? "GET /hello.txt (66 B)"
            : "GET /hello.txt HTTP/1.1 (66 B)"
          : v.narrow
            ? "Finished (52 B)"
            : "Finished: 4 B hdr + 48 B MAC (52 B)",
        tone: isPlain ? "active" : undefined,
      },
      {
        name: ko ? "안쪽 형식" : "Inner type",
        value: isPlain
          ? "-"
          : isHttp
            ? v.narrow
              ? "23 app_data (+1 B)"
              : "23 application_data (+1 B, encrypted)"
            : v.narrow
              ? "22 handshake (+1 B)"
              : "22 handshake (+1 B, hidden inside)",
        tone: isInner ? "focus" : undefined,
      },
      {
        name: ko ? "AEAD 태그" : "AEAD tag",
        value:
          isAead || isWire
            ? v.narrow
              ? `+16 B -> ${totalSize} B`
              : `${plainSize} + 1 + 16 = ${totalSize} B`
            : "-",
        tone: isAead ? "teal" : undefined,
      },
      {
        name: ko ? "바깥 머리" : "Outer hdr",
        value: isWire
          ? v.narrow
            ? `23 | 0x0303 | ${totalSize} B`
            : `type=23 (app_data) | ver=0x0303 | len=${totalSize} (5 B)`
          : ko
            ? "아직 붙지 않음"
            : "Not added yet",
        tone: isWire ? "done" : undefined,
        mono: isWire,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "hdr",
            label: ko ? "머리 5 B" : "Hdr 5 B",
            sub: isWire ? "23|0303" : "...",
            tone: isWire ? "done" : "idle",
            lift: isWire,
          },
          {
            id: "body",
            label: isHttp ? "HTTP" : "Finished",
            sub: `${plainSize} B`,
            tone: isPlain ? "active" : isAead || isWire ? "teal" : "idle",
            lift: isPlain || isAead,
          },
          {
            id: "type",
            label: ko ? "형식 1 B" : "Type 1 B",
            sub: isPlain ? "-" : `type ${innerType}`,
            tone: isInner ? "focus" : isAead || isWire ? "teal" : "idle",
            lift: isInner,
          },
          {
            id: "tag",
            label: ko ? "태그 16 B" : "Tag 16 B",
            sub: isAead || isWire ? "AEAD" : "-",
            tone: isAead ? "teal" : isWire ? "done" : "idle",
            lift: isAead,
          },
        ]}
        cards={[
          {
            id: "rec",
            title: isHttp
              ? ko
                ? "응용 데이터 레코드 (RFC 9846 5.2절)"
                : "Application data record (RFC 9846 sec 5.2)"
              : ko
                ? "핸드셰이크 레코드도 바깥은 23 (RFC 9846 5.2절)"
                : "Handshake record also uses outer type 23",
            rows,
          },
        ]}
        verdict={
          isWire
            ? ko
              ? v.narrow
                ? `바깥 23, 길이 ${totalSize} B 노출`
                : `줄 위: 바깥 형식 23 고정, 내용 감춤, 길이 ${totalSize} B 는 보임`
              : v.narrow
                ? `Outer 23, len ${totalSize} B visible`
                : `On wire: outer type 23 fixed, bytes hidden, ${totalSize} B length visible`
            : ko
              ? v.narrow
                ? `길이 = 내용 + 1 + 16 = ${totalSize} B`
                : `암호화 길이 = 원래 내용 ${plainSize} + 안쪽 형식 1 + 태그 16 = ${totalSize} B`
              : v.narrow
                ? `Length = payload + 1 + 16 = ${totalSize} B`
                : `Ciphertext length = payload ${plainSize} + inner type 1 + tag 16 = ${totalSize} B`
        }
        tone={isWire ? "done" : isAead ? "teal" : "focus"}
      />
    );
  },
);
