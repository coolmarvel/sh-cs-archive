"use client";

// 충돌(ARP Probe + DECLINE)과 가짜 서버 방어(DHCP snooping) 장면 (NET-015).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type DhcpConflictState } from "./frames";

export default scene(
  { ko: "주소 충돌 DECLINE 과 DHCP snooping", en: "Address conflict DECLINE and DHCP snooping" },
  { scenarios, describe },
  (s: DhcpConflictState, v, ko) => {
    if (s.mode === "decline") {
      const isAck = s.step === "ack";
      const isProbe = s.step === "probe";
      const isReply = s.step === "reply";
      const isDec = s.step === "decline";
      const isNext = s.step === "next-ip";
      const color = isReply || isDec ? "danger" : isNext ? "done" : isProbe ? "focus" : "active";

      const srvRows: readonly CardRow[] = [
        {
          name: ".100",
          value:
            isDec || isNext
              ? ko
                ? "사용 불가 표시 (제외)"
                : "Marked unavailable"
              : ko
                ? "빌려줌 (충돌 모름)"
                : "Leased (unaware)",
          tone: isDec || isNext ? "danger" : "active",
        },
        {
          name: ".101",
          value: isNext
            ? ko
              ? "새로 빌려줌 (ACK)"
              : "Newly leased (ACK)"
            : ko
              ? "풀에서 대기 중"
              : "Free in pool",
          tone: isNext ? "done" : undefined,
        },
      ];
      const pcRows: readonly CardRow[] = [
        {
          name: ko ? "상태" : "State",
          value: isAck
            ? ko
              ? "ACK 수신, 검사 전"
              : "Got ACK, checking"
            : isProbe
              ? "ARP Probe (0.0.0.0)"
              : isReply
                ? ko
                  ? "충돌 감지!"
                  : "Conflict found!"
                : isDec
                  ? ko
                    ? "DECLINE 후 10초+ 대기"
                    : "DECLINE + wait >= 10 s"
                  : "BOUND (192.0.2.101)",
          tone: color,
        },
        {
          name: ko ? "고정 기기" : "Static",
          value: "192.0.2.100 (02:...:0b)",
          tone: isReply ? "danger" : undefined,
        },
      ];
      const parcel = {
        ack: { label: "ACK (yiaddr=.100)", sub: "192.0.2.2 -> 192.0.2.100" },
        probe: { label: "ARP Probe", sub: "who-has .100 tell 0.0.0.0" },
        reply: { label: "ARP Reply (.100)", sub: ".100 is-at 02:...:0b" },
        decline: { label: "DECLINE (broadcast)", sub: "50=.100, 54=192.0.2.2" },
        "next-ip": {
          label: "ACK (yiaddr=.101)",
          sub: ko ? "10초+ 대기 뒤 새 주소 확정" : "New IP after >= 10 s wait",
        },
      }[s.step as "ack" | "probe" | "reply" | "decline" | "next-ip"];

      return (
        <Lineup
          items={[
            {
              id: "server",
              kind: "server",
              label: ko ? "DHCP 서버" : "DHCP server",
              tone: isDec ? "danger" : isNext ? "done" : "teal",
              lift: isAck || isDec || isNext,
            },
            {
              id: "pc",
              kind: "pc",
              label: ko ? "내 PC" : "My PC",
              tone: color,
              lift: isProbe || isDec || isNext,
            },
            {
              id: "static",
              kind: "pc",
              label: ko ? "고정 IP (.100)" : "Static (.100)",
              tone: isReply ? "danger" : "focus",
              lift: isReply,
              dim: isNext,
            },
          ]}
          roads={[
            {
              ...(isAck || isNext ? { from: "server", to: "pc" } : { from: "pc", to: "server" }),
              tone: isProbe || isReply ? "idle" : color,
              active: isAck || isDec || isNext,
              dim: isProbe || isReply,
            },
            {
              ...(isReply ? { from: "static", to: "pc" } : { from: "pc", to: "static" }),
              tone: isAck || isNext ? "idle" : color,
              active: isProbe || isReply || isDec,
              dim: isAck || isNext,
            },
          ]}
          parcel={{
            ...parcel,
            at: isDec ? "pc" : isAck || isNext ? ["server", "pc"] : ["pc", "static"],
            by: isAck || isNext ? "server" : isReply ? "static" : "pc",
            tone: color,
          }}
          cards={[
            { id: "pool", title: ko ? "서버 임대 풀" : "Server lease pool", rows: srvRows },
            { id: "state", title: ko ? "내 PC 와 충돌 상태" : "PC & conflict state", rows: pcRows },
          ]}
        />
      );
    }

    // 가짜 서버와 DHCP snooping
    const isDisc = s.step === "s-disc";
    const isRogue = s.step === "s-rogue";
    const isDrop = s.step === "s-drop";
    const isSafe = s.step === "s-safe";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "신뢰" : "Trust",
        value: isSafe
          ? ko
            ? "진짜 서버 OFFER 통과 -> PC 적용"
            : "Real server OFFER allowed -> PC"
          : ko
            ? "진짜 DHCP 서버 연결 (허용)"
            : "Real DHCP server (allow replies)",
        tone: isSafe ? "done" : "teal",
      },
      {
        name: ko ? "비신뢰" : "Untrust",
        value: isDrop
          ? ko
            ? "가짜 OFFER 차단 (버림)"
            : "Rogue OFFER dropped!"
          : isRogue
            ? ko
              ? "가짜 공유기가 OFFER 송신 중"
              : "Rogue router sending OFFER"
            : ko
              ? "OFFER, ACK, NAK 모두 차단"
              : "Drop all OFFER, ACK, NAK",
        tone: isRogue || isDrop ? "danger" : undefined,
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "pc",
            kind: "pc",
            label: ko ? "내 PC" : "My PC",
            tone: isSafe ? "done" : isDisc ? "active" : "idle",
            lift: isDisc || isSafe,
          },
          {
            id: "switch",
            kind: "switch",
            label: ko ? "스위치" : "Switch",
            tone: isDrop ? "danger" : isSafe ? "done" : "teal",
            lift: isDrop || isSafe,
          },
          [
            {
              id: "real",
              kind: "server",
              label: ko ? "진짜 서버" : "Real server",
              tone: isSafe ? "done" : "teal",
              lift: isSafe,
              dim: isRogue || isDrop,
            },
            {
              id: "rogue",
              kind: "router",
              label: ko ? "가짜 공유기" : "Rogue router",
              tone: "danger",
              lift: isRogue,
              dim: isSafe,
            },
          ],
        ]}
        roads={[
          {
            ...(isSafe ? { from: "switch", to: "pc" } : { from: "pc", to: "switch" }),
            tone: isSafe ? "done" : isDisc ? "active" : "idle",
            active: isDisc || isSafe,
          },
          {
            ...(isSafe ? { from: "real", to: "switch" } : { from: "switch", to: "real" }),
            tone: isSafe ? "done" : isDisc ? "active" : "idle",
            active: isDisc || isSafe,
            dim: isRogue || isDrop,
          },
          {
            ...(isRogue || isDrop
              ? { from: "rogue", to: "switch" }
              : { from: "switch", to: "rogue" }),
            tone: isRogue || isDrop ? "danger" : isDisc ? "active" : "idle",
            active: isDisc || isRogue,
            blocked: isDrop,
            dim: isSafe,
          },
        ]}
        parcel={{
          at: ["pc", "switch"],
          by: isDisc ? "pc" : isSafe ? "real" : "rogue",
          tone: isRogue || isDrop ? "danger" : isSafe ? "done" : "active",
          label: isDisc
            ? "DISCOVER (broadcast)"
            : isRogue
              ? ko
                ? "가짜 OFFER (악성 GW, DNS)"
                : "Fake OFFER (rogue GW)"
              : isDrop
                ? ko
                  ? "DHCP snooping 차단"
                  : "Dropped by snooping"
                : ko
                  ? "진짜 OFFER 통과"
                  : "Real OFFER allowed",
          sub: isDisc
            ? "0.0.0.0 -> 255.255.255.255"
            : isRogue
              ? "GW=rogue, DNS=rogue"
              : isDrop
                ? ko
                  ? "비신뢰 포트 응답 폐기"
                  : "Untrusted port reply blocked"
                : "GW=192.0.2.1, DNS=192.0.2.53",
        }}
        cards={[
          {
            id: "ports",
            title: ko ? "스위치 DHCP snooping 포트 규칙" : "Switch DHCP snooping port rules",
            rows,
          },
        ]}
      />
    );
  },
);
