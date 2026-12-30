"use client";

// DHCP 임대와 타이머 장면 (NET-015): T1 유니캐스트 갱신, 서버 A 장애 시 T2 브로드캐스트 재바인딩.
import { Lineup, scene, type CardRow, type Parcel } from "@/components/stage";
import { describe, scenarios, type DhcpLeaseState } from "./frames";

function cardRows(s: DhcpLeaseState, ko: boolean): readonly CardRow[] {
  const state = ko ? "상태" : "State";
  const packet = ko ? "패킷" : "Msg";
  switch (s.step) {
    case "bound":
      return [
        { name: state, value: "BOUND (192.0.2.100)", tone: "done" },
        { name: ko ? "요청" : "Packet", value: ko ? "대기 중 (T1 까지 유지)" : "Idle until T1" },
      ];
    case "t1-req":
      return [
        { name: state, value: "RENEWING (T1 = 50%)", tone: "active" },
        {
          name: packet,
          value: ko ? "REQUEST 유니캐스트 -> A, ciaddr=.100" : "REQUEST unicast -> A, ciaddr=.100",
          tone: "active",
        },
      ];
    case "t1-ack":
      return [
        { name: state, value: "RENEWING -> BOUND", tone: "done" },
        { name: packet, value: "ACK (A -> .100, Opt 51=3600s)", tone: "done" },
      ];
    case "extended":
      return [
        { name: state, value: "BOUND (192.0.2.100)", tone: "done" },
        {
          name: ko ? "타이머" : "Timers",
          value: ko ? "새 3600초 시작 (T1, T2 뒤로 밀림)" : "Fresh 3600s (T1 & T2 shifted)",
          tone: "done",
        },
      ];
    case "down":
      return [
        { name: state, value: "BOUND (192.0.2.100)", tone: "focus" },
        {
          name: ko ? "서버 A" : "Srv A",
          value: ko ? "중단됨, 남은 임대 동안 통신 유지" : "Down, PC keeps using IP",
          tone: "danger",
        },
      ];
    case "t1-retry":
      return [
        { name: state, value: "RENEWING (T1 ~ T2)", tone: "focus" },
        {
          name: packet,
          value: ko
            ? "REQUEST 유니캐스트 재시도 (남은 시간 절반)"
            : "REQUEST unicast retries (half left)",
          tone: "danger",
        },
      ];
    case "t2-bcast":
      return [
        { name: state, value: "REBINDING (T2 = 87.5%)", tone: "focus" },
        {
          name: packet,
          value: ko ? "REQUEST 브로드캐스트, ciaddr=.100" : "REQUEST broadcast, ciaddr=.100",
          tone: "focus",
        },
      ];
    case "b-ack":
      return [
        { name: state, value: "BOUND (192.0.2.100)", tone: "done" },
        {
          name: packet,
          value: ko ? "ACK: 서버 B 가 연장 확정 (같은 IP)" : "ACK: server B extends same IP",
          tone: "done",
        },
      ];
    case "expire":
      return [
        { name: state, value: ko ? "INIT (주소 지워짐)" : "INIT (IP dropped)", tone: "danger" },
        { name: packet, value: "DISCOVER 0.0.0.0 -> 255.255.255.255", tone: "danger" },
      ];
  }
}

function parcelOf({ step }: DhcpLeaseState, ko: boolean): Parcel | null {
  const near = { at: ["pc", "a"], by: "pc" } as const;
  switch (step) {
    case "t1-req":
      return { ...near, label: "REQUEST (T1)", sub: "unicast -> A, ciaddr=.100" };
    case "t1-ack":
      return {
        ...near,
        by: "a",
        tone: "done",
        label: "ACK (3600s)",
        sub: "server A -> 192.0.2.100",
      };
    case "t1-retry":
      return {
        ...near,
        tone: "danger",
        label: ko ? "REQUEST 무응답" : "REQUEST timeout",
        sub: "unicast -> A (down)",
      };
    case "t2-bcast":
      return {
        at: "a",
        by: "pc",
        tone: "focus",
        label: "REQUEST (T2)",
        sub: "broadcast, ciaddr=.100",
      };
    case "b-ack":
      return {
        at: ["a", "b"],
        by: "b",
        tone: "done",
        label: "ACK (3600s)",
        sub: "server B -> 192.0.2.100",
      };
    case "expire":
      return {
        at: "a",
        by: "pc",
        tone: "danger",
        label: "DISCOVER",
        sub: "0.0.0.0 -> 255.255.255.255",
      };
    default:
      return null;
  }
}

export default scene(
  { ko: "DHCP 임대 타이머 T1 과 T2", en: "DHCP lease timers T1 and T2" },
  { scenarios, describe },
  (s: DhcpLeaseState, v, ko) => {
    const aDown = s.mode === "t2";
    const isRetry = s.step === "t1-retry";
    const aReq = s.step === "t1-req" || isRetry;
    const aAck = s.step === "t1-ack";
    const bReq = s.step === "t2-bcast";
    const bAck = s.step === "b-ack";
    const isExpire = s.step === "expire";

    return (
      <Lineup
        items={[
          {
            id: "pc",
            kind: "pc",
            label: ko ? "내 PC" : "My PC",
            tone: isExpire ? "danger" : bReq || isRetry ? "focus" : aReq ? "active" : "done",
            lift: aReq || bReq || isExpire,
          },
          {
            id: "a",
            kind: "server",
            label: ko ? "서버 A" : "Server A",
            tone: aDown ? "danger" : aAck ? "done" : "teal",
            dim: aDown,
            lift: aAck,
            wrong: aDown,
          },
          {
            id: "b",
            kind: "server",
            label: ko ? "서버 B" : "Server B",
            tone: bAck ? "done" : bReq ? "focus" : "idle",
            dim: !aDown || s.step === "down" || isRetry,
            lift: bAck,
          },
        ]}
        roads={[
          {
            ...(aAck ? { from: "a", to: "pc" } : { from: "pc", to: "a" }),
            tone: isRetry ? "danger" : aAck ? "done" : aReq ? "active" : "idle",
            active: aReq || aAck,
            broken: aDown,
            dim: bReq || bAck,
          },
          {
            ...(bAck ? { from: "b", to: "pc" } : { from: "pc", to: "b" }),
            over: true,
            tone: bAck ? "done" : bReq ? "focus" : isExpire ? "danger" : "idle",
            active: bReq || bAck || isExpire,
            dim: !bReq && !bAck && !isExpire,
          },
        ]}
        parcel={parcelOf(s, ko)}
        level={{
          label: ko ? `임대 시간 진행: ${s.elapsed}` : `Lease elapsed: ${s.elapsed}`,
          value: s.gauge,
          tone: isExpire
            ? "danger"
            : bReq || isRetry
              ? "focus"
              : s.step === "t1-req"
                ? "active"
                : "done",
          marks: [
            { at: 0, text: "0s" },
            { at: 0.5, text: "T1 50%", tone: aReq ? "active" : undefined },
            {
              at: 0.875,
              text: v.narrow ? "T2" : "T2 87.5%",
              tone: bReq ? "focus" : undefined,
            },
            {
              at: 1,
              text: v.narrow ? (ko ? "끝" : "End") : "3600s",
              tone: isExpire ? "danger" : undefined,
            },
          ],
        }}
        cards={[
          {
            id: "client",
            title: ko ? "클라이언트 상태와 REQUEST 모양" : "Client state and REQUEST shape",
            rows: cardRows(s, ko),
          },
        ]}
      />
    );
  },
);
