"use client";

// 두 서버 경쟁과 INIT-REBOOT/NAK 장면 (NET-015).
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type DhcpTwoNakState } from "./frames";

export default scene(
  { ko: "두 서버 선택과 INIT-REBOOT NAK", en: "Two competing servers and INIT-REBOOT NAK" },
  { scenarios, describe },
  (s: DhcpTwoNakState, v, ko) => {
    if (s.mode === "two") {
      const isDisc = s.step === "discover";
      const isOff = s.step === "offers";
      const isReq = s.step === "request";
      const isClear = s.step === "clear-b";
      const isAck = s.step === "ack-a";

      const rowsA: readonly CardRow[] = [
        { name: ko ? "풀" : "Pool", value: "192.0.2.100 ~ .120" },
        {
          name: ko ? "기록" : "Lease",
          value: isAck
            ? ko
              ? "빌려줌 (.100 확정)"
              : "Leased (.100)"
            : isDisc
              ? ko
                ? "비어 있음"
                : "Empty"
              : ko
                ? "제안함 (.100)"
                : "Offered (.100)",
          tone: isAck ? "done" : isOff || isReq ? "active" : undefined,
        },
      ];
      const rowsB: readonly CardRow[] = [
        { name: ko ? "풀" : "Pool", value: "192.0.2.150 ~ .170" },
        {
          name: ko ? "기록" : "Lease",
          value:
            isClear || isAck
              ? ko
                ? "비워짐 (미선택)"
                : "Cleared (not picked)"
              : isDisc
                ? ko
                  ? "비어 있음"
                  : "Empty"
                : ko
                  ? "제안함 (.150)"
                  : "Offered (.150)",
          tone: isClear ? "danger" : isOff ? "focus" : undefined,
        },
      ];

      return (
        <Lineup
          items={[
            {
              id: "a",
              kind: "server",
              label: ko ? "서버 A (.2)" : "Server A (.2)",
              tone: isAck ? "done" : isOff || isReq ? "active" : "teal",
              lift: isOff || isAck,
            },
            {
              id: "pc",
              kind: "pc",
              label: ko ? "내 PC" : "My PC",
              tone: isAck ? "done" : isDisc || isReq ? "active" : "idle",
              lift: isDisc || isReq || isAck,
            },
            {
              id: "b",
              kind: "server",
              label: ko ? "서버 B (.3)" : "Server B (.3)",
              tone: isClear ? "danger" : isOff ? "focus" : "idle",
              dim: isAck,
              lift: isOff || isClear,
            },
          ]}
          roads={[
            {
              ...(isOff || isAck ? { from: "a", to: "pc" } : { from: "pc", to: "a" }),
              tone: isAck ? "done" : isClear ? "idle" : "active",
              active: !isClear,
            },
            {
              ...(isOff ? { from: "b", to: "pc" } : { from: "pc", to: "b" }),
              tone: isClear ? "danger" : isOff || isReq ? "focus" : isDisc ? "active" : "idle",
              active: isDisc || isOff || isReq,
              dim: isAck,
            },
          ]}
          parcel={
            isOff
              ? [
                  { at: "a", by: "a", label: "OFFER (.100)", sub: "54=192.0.2.2" },
                  { at: "b", by: "b", label: "OFFER (.150)", sub: "54=192.0.2.3", tone: "focus" },
                ]
              : {
                  at: isAck ? ["a", "pc"] : isClear ? ["pc", "b"] : "pc",
                  by: isAck ? "a" : isClear ? "b" : "pc",
                  tone: isAck ? "done" : isClear ? "danger" : isReq ? "focus" : "active",
                  label: isDisc
                    ? "DISCOVER (broadcast)"
                    : isReq
                      ? "REQUEST (broadcast)"
                      : isClear
                        ? ko
                          ? "Opt 54 != 서버 B"
                          : "Opt 54 != Server B"
                        : "ACK (yiaddr=.100)",
                  sub: isDisc
                    ? "0.0.0.0 -> 255.255.255.255"
                    : isReq
                      ? "50=.100, 54=192.0.2.2"
                      : isClear
                        ? ko
                          ? "제안 회수 -> .150 비움"
                          : "Withdraw .150 offer"
                        : "192.0.2.2 -> 192.0.2.100",
                }
          }
          cards={[
            {
              id: "a-card",
              title: ko ? "서버 A (192.0.2.2)" : "Server A (192.0.2.2)",
              rows: rowsA,
            },
            {
              id: "b-card",
              title: ko ? "서버 B (192.0.2.3)" : "Server B (192.0.2.3)",
              rows: rowsB,
            },
          ]}
        />
      );
    }

    // NAK 과 INIT-REBOOT
    const isBoot = s.step === "boot";
    const isInit = s.step === "init-req";
    const isNak = s.step === "nak";
    const isRestart = s.step === "restart";
    const isNew = s.step === "new-ip";
    const color = isNak ? "danger" : isNew ? "done" : isInit ? "focus" : "active";

    const laptopRows: readonly CardRow[] = [
      {
        name: ko ? "상태" : "State",
        value: isBoot
          ? "INIT-REBOOT"
          : isInit
            ? "INIT-REBOOT (REQUEST)"
            : isNew
              ? "BOUND"
              : "INIT (DISCOVER)",
        tone: isNak ? "danger" : isNew ? "done" : "active",
      },
      {
        name: ko ? "주소" : "IP",
        value:
          isBoot || isInit
            ? ko
              ? "기억: 198.51.100.23"
              : "Saved: 198.51.100.23"
            : isNew
              ? "192.0.2.100 / 24"
              : ko
                ? "없음 (옛 주소 폐기)"
                : "None (old IP dropped)",
        tone: isNak ? "danger" : isNew ? "done" : isRestart ? undefined : "focus",
      },
    ];
    const srvRows: readonly CardRow[] = [
      { name: ko ? "망" : "Subnet", value: "192.0.2.0/24" },
      {
        name: ko ? "판정" : "Action",
        value: isBoot
          ? ko
            ? "대기 중"
            : "Listening"
          : isInit
            ? ko
              ? "50=.23, 54 없음 -> 망 불일치"
              : "50=.23, no 54 -> wrong net"
            : isNak
              ? "NAK broadcast (Opt 56)"
              : isRestart
                ? ko
                  ? "새 주소 192.0.2.100 제안"
                  : "Offer 192.0.2.100"
                : ko
                  ? "ACK 확정 (192.0.2.100)"
                  : "ACK confirmed (.100)",
        tone: color,
      },
    ];
    const parcel = {
      boot: ko
        ? { label: "저장된 임대: 198.51.100.23", sub: "회사 망 192.0.2.0/24 에 연결" }
        : { label: "Saved lease: 198.51.100.23", sub: "Joined 192.0.2.0/24 LAN" },
      "init-req": { label: "REQUEST (INIT-REBOOT)", sub: "ciaddr=0, 50=198.51.100.23, no 54" },
      nak: { label: "NAK (255.255.255.255)", sub: "yiaddr=0.0.0.0, 56=wrong network" },
      restart: { label: "DISCOVER (broadcast)", sub: "0.0.0.0 -> 255.255.255.255" },
      "new-ip": { label: "ACK (yiaddr=192.0.2.100)", sub: "192.0.2.2 -> 192.0.2.100" },
    }[s.step as "boot" | "init-req" | "nak" | "restart" | "new-ip"];

    return (
      <Lineup
        items={[
          {
            id: "laptop",
            kind: "pc",
            label: ko ? "노트북" : "Laptop",
            tone: color,
            lift: isInit || isRestart || isNew,
          },
          {
            id: "server",
            kind: "server",
            label: ko ? "회사 서버" : "Office srv",
            tone: isNak ? "danger" : isNew ? "done" : "teal",
            lift: isNak || isNew,
          },
          {
            id: "other",
            kind: "pc",
            label: ko ? "다른 PC" : "Other PC",
            tone: isNak ? "danger" : "idle",
            dim: isBoot || isNew,
          },
        ]}
        roads={[
          {
            ...(isNak || isNew
              ? { from: "server", to: "laptop" }
              : { from: "laptop", to: "server" }),
            tone: isBoot ? "idle" : color,
            active: !isBoot,
          },
          {
            from: "server",
            to: "other",
            tone: isBoot || isNew ? "idle" : color,
            active: isInit || isNak || isRestart,
            dim: isBoot || isNew,
          },
        ]}
        parcel={{
          ...parcel,
          at: isNak || isRestart ? "server" : ["laptop", "server"],
          by: isNak || isNew ? "server" : "laptop",
          tone: color,
        }}
        cards={[
          { id: "laptop-card", title: ko ? "노트북 상태" : "Laptop state", rows: laptopRows },
          {
            id: "server-card",
            title: ko ? "회사 DHCP 서버" : "Office DHCP server",
            rows: srvRows,
          },
        ]}
      />
    );
  },
);
