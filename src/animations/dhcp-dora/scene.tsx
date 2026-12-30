"use client";

// 네 메시지: 주소 받기 (NET-015): DISCOVER, OFFER, REQUEST, ACK 흐름과 브로드캐스트 범위.
import { Lineup, scene, type Tone } from "@/components/stage";
import { describe, scenarios, type DoraState } from "./frames";

interface Message {
  label: string;
  sub: string;
  tone: Tone;
  /** 망 전체로 가나 */
  broadcast?: boolean;
  /** 서버가 보내나 */
  reply?: boolean;
}

function messageOf(step: DoraState["step"], ko: boolean): Message | null {
  switch (step) {
    case "init":
    case "bound":
      return null;
    case "discover":
      return {
        label: "DISCOVER, xid 0xab863f5c",
        sub: "0.0.0.0:68 -> 255.255.255.255:67",
        tone: "active",
        broadcast: true,
      };
    case "offer":
      return {
        label: "OFFER, yiaddr=192.0.2.100",
        sub: "192.0.2.2:67 -> 192.0.2.100:68",
        tone: "focus",
        reply: true,
      };
    case "request":
      return {
        label: "REQUEST, 50=.100 54=.2",
        sub: ko ? "브로드캐스트 (255.255.255.255:67)" : "Broadcast (255.255.255.255:67)",
        tone: "active",
        broadcast: true,
      };
    case "ack":
      return {
        label: "ACK, yiaddr=192.0.2.100",
        sub: ko ? "임대 3600s, 마스크, GW, DNS" : "Lease 3600s, mask, GW, DNS",
        tone: "done",
        reply: true,
      };
  }
}

export default scene(
  { ko: "DHCP 네 메시지 (DORA)", en: "DHCP four messages (DORA)" },
  { scenarios, describe },
  (s: DoraState, v, ko) => {
    const message = messageOf(s.step, ko);
    const all = Boolean(message?.broadcast);
    const reply = Boolean(message?.reply);
    const isBound = s.step === "bound";
    const quiet = !all && s.step !== "init";
    const pool = {
      free: ko ? "비어 있음 (free)" : "free",
      offered: ko ? "제안함 (offered)" : "offered",
      leased: ko ? "빌려줌 (leased)" : "leased",
    }[s.poolState];

    return (
      <Lineup
        items={[
          {
            id: "pc",
            kind: "pc",
            label: ko ? "내 PC" : "My PC",
            tone: isBound ? "done" : message && !reply ? "active" : "idle",
            lift: isBound || Boolean(message && !reply),
          },
          {
            id: "server",
            kind: "server",
            label: ko ? "DHCP 서버, .2" : "DHCP server, .2",
            tone: s.step === "ack" || isBound ? "done" : s.step === "offer" ? "focus" : "teal",
            lift: reply,
          },
          {
            id: "other",
            kind: "pc",
            label: ko ? "다른 PC" : "Other PC",
            tone: all ? "active" : "idle",
            dim: quiet,
          },
        ]}
        roads={[
          {
            ...(reply ? { from: "server", to: "pc" } : { from: "pc", to: "server" }),
            tone: message?.tone ?? (isBound ? "done" : "idle"),
            active: Boolean(message),
          },
          { from: "server", to: "other", tone: all ? "active" : "idle", active: all, dim: quiet },
        ]}
        parcel={
          message && {
            label: message.label,
            sub: message.sub,
            tone: message.tone,
            at: all ? "server" : ["pc", "server"],
            by: reply ? "server" : "pc",
          }
        }
        cards={[
          {
            id: "pc-card",
            title: ko ? "내 PC 상태 (UDP 68)" : "PC state (UDP 68)",
            rows: [
              {
                name: ko ? "상태" : "State",
                value: s.clientState,
                tone: isBound ? "done" : s.step === "init" ? undefined : "active",
              },
              { name: "IP", value: s.clientIp, tone: isBound ? "done" : undefined },
              {
                name: ko ? "설정" : "Config",
                value: isBound ? "/24, GW .1, DNS .53" : "-",
                tone: isBound ? "done" : undefined,
              },
            ],
          },
          {
            id: "server-card",
            title: ko ? "DHCP 서버 기록 (UDP 67)" : "Server record (UDP 67)",
            rows: [
              { name: "xid", value: s.step === "init" ? "-" : "0xab863f5c" },
              {
                name: ".100",
                value: pool,
                tone: ({ free: undefined, offered: "focus", leased: "done" } as const)[s.poolState],
              },
              {
                name: ko ? "임대" : "Lease",
                value: s.poolState === "leased" ? "3600s (T1 1800 / T2 3150)" : "-",
              },
            ],
          },
        ]}
      />
    );
  },
);
