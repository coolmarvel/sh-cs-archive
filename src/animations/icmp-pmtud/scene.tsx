"use client";

// 경로 MTU 발견 장면 (NET-010): MTU 1400 병목, Frag Needed(3/4), 경로 캐시, sendmsg 거절, 1400B 통과.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type IcmpPmtudState } from "./frames";

export default scene(
  { ko: "경로 MTU 발견: DF 와 Frag Needed", en: "Path MTU Discovery: DF and Frag Needed" },
  { scenarios, describe },
  (s: IcmpPmtudState, v, ko) => {
    const isS15 = s.step === "send1500";
    const isFrag = s.step === "frag";
    const isCache = s.step === "cache";
    const isRef = s.step === "refuse";
    const isS14 = s.step === "send1400";
    const isRep = s.step === "reply1400";
    /** 작은 조각이 끝까지 오가는 두 단계 */
    const through = isS14 || isRep;
    const cached = !isS15 && !isFrag;
    const color = isFrag || isRef ? "danger" : isCache ? "focus" : isRep ? "done" : "active";
    const way = (near: string, far: string, back = isRep) =>
      back ? { from: far, to: near } : { from: near, to: far };

    const rows: readonly CardRow[] = [
      {
        name: ko ? "명령" : "Cmd",
        value: through ? "ping -M do -s 1372 (1400 B, DF=1)" : "ping -M do -s 1472 (1500 B, DF=1)",
        tone: isS14 ? "active" : isRep ? "done" : undefined,
      },
      {
        name: ko ? "캐시" : "PMTU",
        value: cached
          ? ko
            ? "mtu 1400 (expires 600s, ip route get)"
            : "mtu 1400 (route cache, 600 s)"
          : ko
            ? "없음 (첫 링크 MTU 1500 가정)"
            : "None (assumes first-hop MTU 1500)",
        tone: isCache ? "focus" : cached ? "teal" : undefined,
      },
      {
        name: ko ? "결과" : "Result",
        value: {
          send1500: ko ? "R1 으로 전송 중..." : "In flight to R1...",
          frag: "Frag Needed (3/4, mtu=1400, TTL=64)",
          cache: "10.0.1.1: Frag needed (mtu = 1400)",
          refuse: "ping: sendmsg: Message too large",
          send1400: ko ? "1400B 링크 통과 -> B 도착" : "Fits 1400 link -> reaches B",
          reply1400: "1380 bytes from 10.0.3.10: ttl=62",
        }[s.step],
        tone: color,
      },
    ];
    const parcel = {
      send1500: { label: "Echo 1500 B (DF=1)", sub: "1472 + 8 + 20 = 1500 B" },
      frag: { label: "Frag Needed (3, 4, mtu=1400)", sub: "576 B, 0x0578, quoted TTL=64" },
      cache: {
        label: ko ? "경로 캐시 저장: mtu 1400" : "Route cache: mtu 1400",
        sub: "net.ipv4.route.mtu_expires = 600",
      },
      refuse: {
        label: ko ? "송신 전 거절 (1500 > 1400)" : "Local refuse (1500 > 1400)",
        sub: "sendmsg: Message too large",
      },
      send1400: { label: "Echo 1400 B (DF=1)", sub: "1372 + 8 + 20 = 1400 B" },
      reply1400: { label: "Echo Reply 1400 B (ttl=62)", sub: "B -> R2 -> R1 -> A" },
    }[s.step];

    return (
      <Lineup
        items={[
          {
            id: "a",
            kind: "pc",
            label: "A (.1.10)",
            tone: isFrag ? "active" : color,
            lift: isCache || isRef || isRep,
            wrong: isRef,
          },
          {
            id: "r1",
            kind: "router",
            label: "R1 (.1.1)",
            tone: isFrag ? "danger" : "teal",
            lift: isFrag,
            wrong: isFrag,
          },
          { id: "r2", kind: "router", label: "R2", tone: through ? "teal" : "idle", dim: !through },
          {
            id: "b",
            kind: "server",
            label: "B (.3.10)",
            tone: isRep ? "done" : isS14 ? "active" : "idle",
            lift: isRep,
            dim: !through,
          },
        ]}
        roads={[
          {
            ...way("a", "r1", isFrag || isCache || isRep),
            sign: { text: "1500" },
            tone: isRef ? "idle" : isCache ? "danger" : color,
            active: !isRef,
            dim: isRef,
          },
          {
            ...way("r1", "r2"),
            sign: { text: "MTU 1400", tone: isFrag ? "danger" : "focus" },
            tone: through || isFrag ? color : "focus",
            active: through,
            broken: isFrag,
            dim: isCache || isRef,
          },
          {
            ...way("r2", "b"),
            sign: { text: "1500" },
            tone: through ? color : "idle",
            active: through,
            dim: !through,
          },
        ]}
        parcel={{
          ...parcel,
          at: isFrag ? "r1" : through ? ["r1", "r2"] : ["a", "r1"],
          by: isFrag || isCache ? "r1" : isRep ? "b" : "a",
          tone: color,
        }}
        cards={[
          {
            id: "kernel",
            title: ko ? "A 의 경로 MTU 발견과 커널 캐시" : "Path MTU Discovery and kernel cache",
            rows,
          },
        ]}
      />
    );
  },
);
