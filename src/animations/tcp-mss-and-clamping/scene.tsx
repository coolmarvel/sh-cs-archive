"use client";

// TCP MSS, 경로 MTU, MSS 고정 장면 (NET-012): Frag Needed 뒤 MSS 축소 대 라우터 TCPMSS 고정.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type MssState } from "./frames";

export default scene(
  {
    ko: "TCP MSS 축소와 라우터 TCPMSS 고정 비교",
    en: "TCP MSS reduction vs router TCPMSS clamping",
  },
  { scenarios, describe },
  (s: MssState, v, ko) => {
    if (s.mode === "pmtud") {
      const isSyn = s.step === "syn-1460";
      const isSeg = s.step === "seg-1500";
      const isFn = s.step === "frag-need";
      const isMss = s.step === "mss-536";
      const isThree = s.step === "three-segs";

      const rows: readonly CardRow[] = [
        {
          name: "PMTU",
          value: isMss || isThree ? "576, MSS 536 (MAXSEG 524)" : "1500, MSS 1460 (MAXSEG 1448)",
          tone: isMss ? "focus" : isThree ? "done" : "active",
        },
        {
          name: ko ? "전송" : "Send",
          value: isSyn
            ? "SYN MSS=1460 <-> SYN-ACK MSS=1460"
            : isSeg
              ? "1500 B TCP seg (DF=1, off=0)"
              : isFn
                ? "R1 drop -> Frag Needed (mtu=576)"
                : isMss
                  ? ko
                    ? "1460B -> 536 + 536 + 388 재분할"
                    : "Splits 1460 into 536 + 536 + 388"
                  : "576, 576, 428 B (off=0, Frags 0)",
          tone: isFn ? "danger" : isThree ? "done" : isMss ? "focus" : "active",
        },
      ];

      return (
        <Lineup
          items={[
            {
              id: "a",
              kind: "pc",
              label: "A (.1.10)",
              tone: isThree ? "done" : isMss ? "focus" : "active",
              lift: isMss || isThree,
            },
            {
              id: "r1",
              kind: "router",
              label: "R1",
              tone: isFn ? "danger" : "teal",
              lift: isFn,
              wrong: isFn,
            },
            {
              id: "b",
              kind: "server",
              label: "B (.3.10)",
              tone: isThree ? "done" : "idle",
              lift: isThree,
            },
          ]}
          roads={[
            {
              ...(isFn ? { from: "r1", to: "a" } : { from: "a", to: "r1" }),
              sign: { text: "MTU 1500" },
              tone: isFn ? "danger" : isThree ? "done" : "active",
              active: !isMss,
            },
            {
              from: "r1",
              to: "b",
              sign: { text: "MTU 576", tone: "focus" },
              tone: isThree ? "done" : isSyn ? "active" : "idle",
              active: isSyn || isThree,
              broken: isFn,
            },
          ]}
          parcel={{
            at: isFn || isMss ? ["a", "r1"] : isThree ? ["r1", "b"] : "r1",
            by: isFn ? "r1" : "a",
            tone: isFn ? "danger" : isThree ? "done" : isMss ? "focus" : "active",
            label: isSyn
              ? "SYN MSS 1460 (1500 - 40)"
              : isSeg
                ? "TCP seg 1500 B (DF=1)"
                : isFn
                  ? "Frag Needed (3, 4, mtu=576)"
                  : isMss
                    ? "MSS 1460 -> 536 (576 - 40)"
                    : "seg 1..3: 576 / 576 / 428 B",
            sub: isSyn
              ? ko
                ? "양 끝 모두 가운데 576 링크를 모름"
                : "Neither endpoint knows MTU 576"
              : isSeg
                ? "id 25350, data 1460 B, off=0"
                : isFn
                  ? "R1 drops oversized DF segment"
                  : isMss
                    ? ko
                      ? "IP 조각이 아니라 TCP 가 작게 자름"
                      : "TCP re-segments; zero IP fragments"
                    : "off=0, MF=0, IpFragCreates 0",
          }}
          cards={[
            {
              id: "mss",
              title: ko ? "DF + Frag Needed 로 MSS 낮추기" : "Lowering MSS via Frag Needed",
              rows,
            },
          ]}
        />
      );
    }

    // Router TCPMSS clamping
    const isSyn = s.step === "clamp-syn";
    const isR1 = s.step === "clamp-r1";
    const isAck = s.step === "clamp-synack";
    const isData = s.step === "clamp-data";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "규칙" : "Rule",
        value: "TCPMSS --clamp-mss-to-pmtu (MTU - 40)",
        tone: isR1 || isAck ? "focus" : "teal",
      },
      {
        name: ko ? "결과" : "Effect",
        value: isData
          ? ko
            ? "TCP_MAXSEG 524 고정, Frag Needed 0개"
            : "TCP_MAXSEG 524, 0 Frag Needed"
          : ko
            ? "SYN/SYN-ACK 의 MSS 1460 -> 536 덮어쓰기"
            : "Rewrites SYN/SYN-ACK MSS 1460 -> 536",
        tone: isData ? "done" : isR1 || isAck ? "focus" : "active",
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "a",
            kind: "pc",
            label: "A (.1.10)",
            tone: isData ? "done" : "active",
            lift: isSyn || isData,
          },
          {
            id: "r1",
            kind: "router",
            label: "R1 (TCPMSS)",
            tone: isR1 || isAck ? "focus" : "teal",
            lift: isR1 || isAck,
          },
          {
            id: "b",
            kind: "server",
            label: "B (.3.10)",
            tone: isData ? "done" : isAck ? "focus" : "idle",
            lift: isData,
          },
        ]}
        roads={[
          {
            ...(isAck ? { from: "r1", to: "a" } : { from: "a", to: "r1" }),
            sign: { text: "MTU 1500" },
            tone: isData ? "done" : isAck ? "focus" : "active",
            active: true,
          },
          {
            ...(isAck ? { from: "b", to: "r1" } : { from: "r1", to: "b" }),
            sign: { text: "MTU 576", tone: "focus" },
            tone: isData ? "done" : isSyn ? "idle" : "focus",
            active: !isSyn,
          },
        ]}
        parcel={{
          at: isSyn ? ["a", "r1"] : isData ? ["r1", "b"] : "r1",
          by: isAck ? "b" : isR1 ? "r1" : "a",
          tone: isData ? "done" : isR1 || isAck ? "focus" : "active",
          label: isSyn
            ? "SYN (MSS = 1460)"
            : isR1
              ? "R1 rewrite: MSS 1460 -> 536"
              : isAck
                ? "SYN-ACK clamped: MSS = 536"
                : ko
                  ? "데이터 전송: Frag Needed 0개"
                  : "Data transfer: 0 Frag Needed",
          sub: isSyn
            ? ko
              ? "출발지 A 가 보낸 원래 SYN"
              : "Original SYN from host A"
            : isR1
              ? "iptables mangle FORWARD TCPMSS"
              : isAck
                ? ko
                  ? "PPPoE 1492 -> 1452, IPv6 는 -60"
                  : "PPPoE 1492 -> 1452, IPv6 subtracts 60"
                : ko
                  ? "ICMP 막힌 망에서도 연결 정상 동작"
                  : "Works even if ICMP is blocked",
        }}
        cards={[
          {
            id: "clamp",
            title: ko ? "라우터 MSS 고정 (iptables TCPMSS)" : "Router MSS clamping (TCPMSS)",
            rows,
          },
        ]}
      />
    );
  },
);
