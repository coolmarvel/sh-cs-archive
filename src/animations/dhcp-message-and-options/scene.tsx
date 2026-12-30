"use client";

// DHCP 메시지와 옵션 (NET-015): 고정 236B + 매직 쿠키 4B + TLV 옵션, 그리고 브로드캐스트 플래그.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type DhcpMsgState, type MsgStep } from "./frames";

function formatRows(
  step: MsgStep,
  ko: boolean,
): { fixed: readonly CardRow[]; opts: readonly CardRow[] } {
  switch (step) {
    case "layout":
      return {
        fixed: [
          { name: "op", value: ko ? "1 요청 / 2 답" : "1 req / 2 reply" },
          { name: "ciaddr", value: ko ? "이미 쓰는 IP" : "Client current IP" },
          { name: "yiaddr", value: ko ? "서버가 주는 IP" : "Your new IP" },
          { name: "chaddr", value: "02:00:00:00:00:0a" },
        ],
        opts: [
          { name: "Opt 53", value: ko ? "메시지 종류" : "Message type" },
          { name: "50 / 54", value: ko ? "요청 IP / 서버 ID" : "Req IP / Server ID" },
          { name: "Opt 51", value: ko ? "임대 시간 (초)" : "Lease time (s)" },
          { name: "1 / 3 / 6", value: ko ? "마스크 / GW / DNS" : "Mask / GW / DNS" },
        ],
      };
    case "discover":
      return {
        fixed: [
          { name: "op", value: "1 (BOOTREQUEST)", tone: "active" },
          { name: "ciaddr", value: "0.0.0.0" },
          { name: "yiaddr", value: "0.0.0.0" },
          { name: "chaddr", value: "02:00:00:00:00:0a" },
        ],
        opts: [
          { name: "Opt 53", value: "1 (DISCOVER)", tone: "active" },
          { name: "Opt 55", value: "1, 3, 6 (Mask,GW,DNS)", tone: "active" },
          { name: "Opt 51", value: "-" },
          { name: "Opt 255", value: ko ? "옵션 끝 (0xff)" : "End (0xff)" },
        ],
      };
    case "offer":
      return {
        fixed: [
          { name: "op", value: "2 (BOOTREPLY)", tone: "focus" },
          { name: "ciaddr", value: "0.0.0.0" },
          { name: "yiaddr", value: "192.0.2.100", tone: "focus" },
          { name: "chaddr", value: "02:00:00:00:00:0a" },
        ],
        opts: [
          { name: "Opt 53", value: "2 (OFFER)", tone: "focus" },
          { name: "Opt 54", value: "192.0.2.2" },
          { name: "Opt 51", value: "3600s (T1 1800)", tone: "focus" },
          { name: "1 / 3 / 6", value: "/24, .1, .53" },
        ],
      };
    case "ack":
      return {
        fixed: [
          { name: "op", value: "2 (BOOTREPLY)", tone: "done" },
          { name: "ciaddr", value: "0.0.0.0" },
          { name: "yiaddr", value: "192.0.2.100", tone: "done" },
          { name: "chaddr", value: "02:00:00:00:00:0a" },
        ],
        opts: [
          { name: "Opt 53", value: "5 (ACK)", tone: "done" },
          { name: "Opt 54", value: "192.0.2.2" },
          { name: "Opt 51", value: "3600s", tone: "done" },
          { name: "1 / 3 / 6", value: "/24, .1, .53", tone: "done" },
        ],
      };
    case "renew":
      return {
        fixed: [
          { name: "op", value: "1 (BOOTREQUEST)", tone: "teal" },
          { name: "ciaddr", value: "192.0.2.100", tone: "teal" },
          { name: "yiaddr", value: "0.0.0.0" },
          { name: "chaddr", value: "02:00:00:00:00:0a" },
        ],
        opts: [
          { name: "Opt 53", value: "3 (REQUEST)", tone: "teal" },
          { name: "50 / 54", value: ko ? "비움 (넣지 않음)" : "Omitted", tone: "teal" },
          { name: "Opt 51", value: "-" },
          { name: "Opt 255", value: ko ? "옵션 끝 (0xff)" : "End (0xff)" },
        ],
      };
  }
}

export default scene(
  { ko: "DHCP 메시지 구조와 브로드캐스트 플래그", en: "DHCP message layout and broadcast flag" },
  { scenarios, describe },
  (s: DhcpMsgState, v, ko) => {
    if (s.mode === "format") {
      const rows = formatRows(s.step, ko);
      const isLayout = s.step === "layout";
      const isOffer = s.step === "offer";
      const isAck = s.step === "ack";
      const isRenew = s.step === "renew";
      const topTone = isAck ? "done" : isOffer ? "focus" : isRenew ? "teal" : "active";
      return (
        <Lineup
          items={[
            {
              id: "fixed",
              share: v.pick(3, 1.35),
              label: v.narrow
                ? ko
                  ? "고정 236B"
                  : "Fixed 236B"
                : ko
                  ? "고정 칸 236바이트"
                  : "Fixed header (236B)",
              sub: v.narrow ? "ciaddr, yiaddr" : "op, xid, flags, ciaddr, yiaddr",
              tone: isLayout || isRenew ? topTone : "active",
              lift: isLayout || isRenew,
            },
            {
              id: "cookie",
              share: v.pick(1.4, 1),
              label: v.narrow ? (ko ? "쿠키 4B" : "Cookie 4B") : "63 82 53 63",
              sub: v.narrow ? "0x63825363" : ko ? "매직 쿠키 4B" : "Magic cookie",
              tone: "violet",
              lift: isLayout,
            },
            {
              id: "options",
              share: v.pick(2.7, 1.35),
              label: v.narrow
                ? ko
                  ? "옵션 TLV"
                  : "Options"
                : ko
                  ? "옵션 구역 (TLV ... 255)"
                  : "Options (TLV ... 255)",
              sub: v.narrow
                ? "53, 51, 1, 3, 6"
                : ko
                  ? "번호, 길이, 값 반복"
                  : "Code, Length, Value",
              tone: isAck ? "done" : isOffer ? "focus" : "active",
              lift: s.step === "discover" || isOffer || isAck,
            },
          ]}
          cards={[
            {
              id: "fields",
              title: ko ? "고정 칸 (236B)" : "Fixed fields (236B)",
              rows: rows.fixed,
            },
            {
              id: "tlv",
              title: ko ? "옵션 (매직 쿠키 뒤)" : "Options (after cookie)",
              rows: rows.opts,
            },
          ]}
        />
      );
    }

    // broadcast flag scenario
    const isUni = s.step === "unicast";
    const isBcast = s.step === "broadcast";
    const isExc = s.step === "exception";
    const quiet = isUni || isExc;

    return (
      <Lineup
        items={[
          {
            id: "server",
            kind: "server",
            label: ko ? "DHCP 서버" : "DHCP server",
            tone: isUni ? "done" : isBcast ? "focus" : "teal",
            lift: isUni || isBcast,
          },
          {
            id: "pc",
            kind: "pc",
            label: ko ? "내 PC" : "My PC",
            tone: isUni ? "done" : isBcast ? "focus" : "idle",
            lift: isUni || isBcast,
          },
          {
            id: "other",
            kind: "pc",
            label: ko ? "다른 PC" : "Other PC",
            tone: isBcast ? "focus" : "idle",
            dim: quiet,
          },
        ]}
        roads={[
          {
            from: "server",
            to: "pc",
            tone: isUni ? "done" : isBcast ? "focus" : "idle",
            active: isUni || isBcast,
          },
          {
            from: "pc",
            to: "other",
            tone: isBcast ? "focus" : "idle",
            active: isBcast,
            dim: quiet,
          },
        ]}
        cards={[
          {
            id: "bit-0",
            title: ko ? "flags = 0x0000 (비트 0)" : "flags = 0x0000 (bit 0)",
            dim: isBcast || isExc,
            lift: isUni,
            rows: [
              {
                name: ko ? "받는 쪽" : "To",
                value: ko ? "유니캐스트 -> 내 PC MAC" : "Unicast -> PC MAC",
                tone: isUni ? "done" : undefined,
              },
              { name: "dst IP", value: "yiaddr (192.0.2.100)", tone: isUni ? "done" : undefined },
            ],
          },
          {
            id: "bit-1",
            title: ko ? "flags = 0x8000 (비트 1, -B)" : "flags = 0x8000 (bit 1, -B)",
            dim: isUni || isExc,
            lift: isBcast,
            rows: [
              { name: "dst IP", value: "255.255.255.255", tone: isBcast ? "focus" : undefined },
              { name: "dst MAC", value: "ff:ff:ff:ff:ff:ff", tone: isBcast ? "focus" : undefined },
            ],
          },
        ]}
        tone={isExc ? "teal" : isUni ? "done" : isBcast ? "focus" : "idle"}
        verdict={
          isExc
            ? ko
              ? "giaddr 있으면 릴레이로, ciaddr 있으면 그 IP 로 보낸다"
              : "giaddr -> relay; ciaddr -> that IP (flag ignored)"
            : ko
              ? "giaddr = 0, ciaddr = 0 일 때만 브로드캐스트 플래그 적용"
              : "Applies only when giaddr = 0 and ciaddr = 0"
        }
      />
    );
  },
);
