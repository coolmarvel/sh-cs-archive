"use client";

// ICMP 메시지와 오류 규칙 장면 (NET-010).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type IcmpMsgState } from "./frames";

export default scene(
  { ko: "ICMP 오류 메시지 구조와 금지 규칙", en: "ICMP error quoting and suppression rules" },
  { scenarios, describe },
  (s: IcmpMsgState, v, ko) => {
    if (s.mode === "error") {
      const isSend = s.step === "send";
      const isDrop = s.step === "drop";
      const isQuote = s.step === "quote";
      const isArr = s.step === "arrive";
      const color = isDrop ? "danger" : isQuote ? "focus" : isArr ? "done" : "active";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "바깥 IP" : "Outer",
          value: isSend
            ? "10.0.1.10 -> 10.0.3.10 (TTL 2 -> 1)"
            : isDrop
              ? ko
                ? "R2 에서 버림 (TTL <= 1)"
                : "Dropped at R2 (TTL <= 1)"
              : isQuote
                ? "10.0.2.2 -> 10.0.1.10 (TTL 64, 0xc0)"
                : "10.0.2.2 -> 10.0.1.10 (TTL 63, 112 B)",
          tone: color,
        },
        {
          name: "ICMP",
          value: isSend ? "Echo (Type 8, Code 0), 84 B" : "Time Exceeded (Type 11, Code 0), 8 B",
          tone: isQuote ? "focus" : isArr ? "done" : undefined,
        },
        {
          name: ko ? "원본" : "Quote",
          value: isSend
            ? "-"
            : isDrop
              ? ko
                ? "원래 IP 헤더 + 데이터 앞 8B+ 준비"
                : "Preparing IP header + >= 8 B data"
              : ko
                ? "원래 패킷 84B 그대로 (담긴 TTL = 1)"
                : "Original 84 B unchanged (quoted TTL = 1)",
          tone: isQuote || isArr ? "teal" : undefined,
        },
      ];
      const parcel = {
        send: { label: "Echo Request (TTL 2 -> 1)", sub: "10.0.1.10 -> 10.0.3.10, 84 B" },
        drop: ko
          ? { label: "TTL 만료 -> 패킷 버림", sub: "R2 에서 0 으로 내리지 않고 버림" }
          : { label: "TTL expired -> drop", sub: "R2 drops at TTL 1" },
        quote: { label: "Time Exceeded (11, 0)", sub: "IP 20 + ICMP 8 + orig 84 (TTL 1)" },
        arrive: ko
          ? { label: "A 수신 (112B, TTL 63)", sub: "담긴 원래 헤더로 소켓 매칭" }
          : { label: "A receives (112 B, TTL 63)", sub: "Quoted header identifies socket" },
      }[s.step as "send" | "drop" | "quote" | "arrive"];

      return (
        <Lineup
          items={[
            {
              id: "a",
              kind: "pc",
              label: "A (.1.10)",
              tone: isArr ? "done" : isSend ? "active" : "idle",
              lift: isSend || isArr,
            },
            { id: "r1", kind: "router", label: "R1", tone: isSend ? "active" : "teal" },
            {
              id: "r2",
              kind: "router",
              label: "R2 (.2.2)",
              tone: isDrop ? "danger" : isQuote ? "focus" : "teal",
              lift: isDrop || isQuote,
              wrong: isDrop,
            },
            { id: "b", kind: "server", label: "B (.3.10)", tone: "idle", dim: true },
          ]}
          roads={[
            {
              ...(isArr ? { from: "r1", to: "a" } : { from: "a", to: "r1" }),
              tone: isArr ? "done" : isSend ? "active" : "idle",
              active: isSend || isArr,
            },
            {
              ...(isQuote || isArr ? { from: "r2", to: "r1" } : { from: "r1", to: "r2" }),
              tone: isDrop ? "idle" : color,
              active: !isDrop,
            },
            { from: "r2", to: "b", dim: true },
          ]}
          parcel={{
            ...parcel,
            at: isSend ? ["r1", "r2"] : isArr ? ["a", "r1"] : "r2",
            by: isSend ? "a" : "r2",
            tone: color,
          }}
          cards={[
            {
              id: "error",
              title: ko ? "Time Exceeded (112바이트) 해부" : "Inside Time Exceeded (112 bytes)",
              rows,
            },
          ]}
        />
      );
    }

    // 오류를 돌려보내면 안 되는 때
    const isQuery = s.step === "query";
    const isErr = s.step === "err-on-err";
    const isBcast = s.step === "bcast";
    const color = isQuery ? "done" : "danger";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "입력" : "Input",
        value: isQuery
          ? ko
            ? "유니캐스트 Echo (유형 8, 질의)"
            : "Unicast Echo (Type 8, query)"
          : isErr
            ? ko
              ? "ICMP 오류 메시지 (유형 3, 11 등)"
              : "ICMP error message (Type 3, 11)"
            : isBcast
              ? ko
                ? "IP, 링크 브로드캐스트, 멀티캐스트"
                : "IP/link broadcast or multicast"
              : ko
                ? "둘째 이후 조각, 비단일 출발지"
                : "Non-initial fragment / bad src",
        tone: color,
      },
      {
        name: ko ? "회신" : "Reply",
        value: isQuery
          ? ko
            ? "허용: Time Exceeded 돌려보냄"
            : "Allowed: returns Time Exceeded"
          : ko
            ? "금지 (MUST NOT): 조용히 버림"
            : "MUST NOT send error: silent drop",
        tone: color,
      },
      {
        name: ko ? "까닭" : "Why",
        value: isQuery
          ? ko
            ? "질의는 오류가 아니므로 추적 가능"
            : "Queries are not error messages"
          : isErr
            ? ko
              ? "오류에 대한 오류 무한 순환 방지"
              : "Stops infinite error loops"
            : isBcast
              ? ko
                ? "모든 호스트 응답 시 브로드캐스트 폭풍"
                : "Stops LAN broadcast storms"
              : ko
                ? "포트 없음, 응답 돌려줄 대상 불명"
                : "No port bytes / no single host",
        tone: "teal",
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "src",
            kind: "pc",
            label: ko ? "출발지" : "Source",
            tone: isQuery ? "done" : "active",
            lift: isQuery,
          },
          {
            id: "rtr",
            kind: "router",
            label: ko ? "라우터 / 호스트" : "Router / Host",
            tone: color,
            lift: true,
          },
          {
            id: "dst",
            kind: "pc",
            label: isBcast ? (ko ? "망 전체" : "All hosts") : ko ? "목적지" : "Target",
            tone: isBcast ? "danger" : "idle",
            dim: !isBcast,
          },
        ]}
        roads={[
          { from: "rtr", to: "src", tone: color, active: true, blocked: !isQuery },
          { from: "rtr", to: "dst", tone: color, active: isBcast, dim: !isBcast },
        ]}
        parcel={{
          at: "rtr",
          tone: color,
          label: isQuery
            ? ko
              ? "Echo (질의) -> Time Exceeded"
              : "Echo (query) -> Time Exceeded"
            : isErr
              ? ko
                ? "ICMP 오류 -> 오류 회신 금지"
                : "ICMP error -> no error reply"
              : isBcast
                ? ko
                  ? "255.255.255.255 -> 회신 금지"
                  : "255.255.255.255 -> silent"
                : ko
                  ? "조각(offset>0) / 0.0.0.0 -> 금지"
                  : "Frag (off>0) / 0.0.0.0 -> silent",
          sub: isQuery
            ? ko
              ? "RFC 1122: 질의 메시지에는 오류 가능"
              : "RFC 1122: queries may get errors"
            : ko
              ? "RFC 1122 3.2.2절 MUST NOT"
              : "RFC 1122 sec 3.2.2 MUST NOT",
        }}
        cards={[
          {
            id: "forbid",
            title: ko ? "ICMP 오류 회신 금지 규칙 (RFC 1122)" : "When NOT to send ICMP errors",
            rows,
          },
        ]}
      />
    );
  },
);
