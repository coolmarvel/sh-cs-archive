"use client";

// DHCP 메시지와 옵션 (NET-015): 고정 236B + 매직 쿠키 4B + TLV 옵션, 그리고 브로드캐스트 플래그.
import {
  Block,
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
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

export function DhcpMessageAndOptionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "DHCP 메시지 구조와 브로드캐스트 플래그" : "DHCP message layout and broadcast flag"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DhcpMsgState, v) => {
        if (s.mode === "format") {
          const rows = formatRows(s.step, ko);
          const isLayout = s.step === "layout";
          const isOffer = s.step === "offer";
          const isAck = s.step === "ack";
          const isRenew = s.step === "renew";
          const topTone = isAck ? "done" : isOffer ? "focus" : isRenew ? "teal" : "active";

          return (
            <>
              <Block
                key="seg-fixed"
                x={v.pick(248, 92)}
                y={v.pick(118, 60)}
                w={v.pick(344, 132)}
                h={v.pick(66, 48)}
                depth={v.pick(9, 5)}
                tone={isLayout || isRenew ? topTone : "active"}
                lift={isLayout || isRenew}
                label={
                  v.narrow
                    ? ko
                      ? "고정 236B"
                      : "Fixed 236B"
                    : ko
                      ? "고정 칸 236바이트"
                      : "Fixed header (236B)"
                }
                sub={v.narrow ? "ciaddr · yiaddr" : "op, xid, flags, ciaddr, yiaddr"}
                mono
                size={v.pick(17, 12.5)}
              />
              <Block
                key="seg-cookie"
                x={v.pick(492, 204)}
                y={v.pick(118, 60)}
                w={v.pick(112, 72)}
                h={v.pick(66, 48)}
                depth={v.pick(9, 5)}
                tone="violet"
                lift={isLayout}
                label={v.narrow ? "쿠키 4B" : "63 82 53 63"}
                sub={v.narrow ? "0x63825363" : ko ? "매직 쿠키 4B" : "Magic cookie"}
                mono
                size={v.pick(15.5, 12)}
              />
              <Block
                key="seg-opts"
                x={v.pick(726, 310)}
                y={v.pick(118, 60)}
                w={v.pick(320, 120)}
                h={v.pick(66, 48)}
                depth={v.pick(9, 5)}
                tone={isAck ? "done" : isOffer ? "focus" : "active"}
                lift={s.step === "discover" || isOffer || isAck}
                label={
                  v.narrow
                    ? ko
                      ? "옵션 TLV"
                      : "Options"
                    : ko
                      ? "옵션 구역 (TLV ... 255)"
                      : "Options (TLV ... 255)"
                }
                sub={
                  v.narrow
                    ? "53, 51, 1, 3, 6"
                    : ko
                      ? "번호 · 길이 · 값 반복"
                      : "Code · Length · Value"
                }
                mono
                size={v.pick(17, 12.5)}
              />

              <Card
                key="card-fixed"
                x={v.pick(266, 200)}
                y={v.pick(336, 184)}
                w={v.pick(372, 344)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(9, 5)}
                title={ko ? "고정 칸 (236B)" : "Fixed fields (236B)"}
                rows={rows.fixed}
              />
              <Card
                key="card-opts"
                x={v.pick(694, 200)}
                y={v.pick(336, 336)}
                w={v.pick(372, 344)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(9, 5)}
                title={ko ? "옵션 (매직 쿠키 뒤)" : "Options (after cookie)"}
                rows={rows.opts}
              />
            </>
          );
        }

        // broadcast flag scenario
        const isUni = s.step === "unicast";
        const isBcast = s.step === "broadcast";
        const isExc = s.step === "exception";

        const srv: Point = v.pick({ x: 156, y: 126 }, { x: 70, y: 62 });
        const pc: Point = v.pick({ x: 480, y: 126 }, { x: 200, y: 62 });
        const other: Point = v.pick({ x: 804, y: 126 }, { x: 330, y: 62 });
        const dsz = v.pick(72, 44);
        const off = v.pick(46, 28);

        return (
          <>
            <Wire
              key="w-s-p"
              from={{ x: srv.x + off, y: srv.y }}
              to={{ x: pc.x - off, y: pc.y }}
              tone={isUni ? "done" : isBcast ? "focus" : "idle"}
              active={isUni || isBcast}
              arrow={isUni || isBcast}
            />
            <Wire
              key="w-p-o"
              from={{ x: pc.x + off, y: pc.y }}
              to={{ x: other.x - off, y: other.y }}
              tone={isBcast ? "focus" : "idle"}
              active={isBcast}
              arrow={isBcast}
              dim={!isBcast && s.step !== "compare"}
            />

            <Device
              key="dev-srv"
              kind="server"
              x={srv.x}
              y={srv.y}
              size={dsz}
              label={ko ? "DHCP 서버" : "DHCP server"}
              labelSize={v.pick(17, 13)}
              tone={isUni ? "done" : isBcast ? "focus" : "teal"}
              lift={isUni || isBcast}
            />
            <Device
              key="dev-pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={dsz}
              label={ko ? "내 PC" : "My PC"}
              labelSize={v.pick(17, 13)}
              tone={isUni ? "done" : isBcast ? "focus" : "idle"}
              lift={isUni || isBcast}
            />
            <Device
              key="dev-other"
              kind="pc"
              x={other.x}
              y={other.y}
              size={dsz}
              label={ko ? "다른 PC" : "Other PC"}
              labelSize={v.pick(17, 13)}
              tone={isBcast ? "focus" : "idle"}
              dim={!isBcast && s.step !== "compare"}
            />

            <Zone
              key="z-uni"
              x={v.pick(262, 200)}
              y={v.pick(328, 198)}
              w={v.pick(372, 356)}
              h={v.pick(188, 114)}
              label={ko ? "flags = 0x0000 (비트 0)" : "flags = 0x0000 (bit 0)"}
              tone={isUni ? "done" : "idle"}
              on={isUni}
              size={v.pick(17, 13)}
            />
            <Block
              key="b-uni"
              x={v.pick(262, 200)}
              y={v.pick(344, 214)}
              w={v.pick(320, 324)}
              h={v.pick(74, 52)}
              depth={v.pick(8, 5)}
              tone={isUni ? "done" : "idle"}
              lift={isUni}
              dim={isBcast || isExc}
              label={ko ? "유니캐스트 -> 내 PC MAC" : "Unicast -> PC MAC"}
              sub="dst IP: yiaddr (192.0.2.100)"
              mono
              size={v.pick(17, 13.5)}
            />

            <Zone
              key="z-bcast"
              x={v.pick(698, 200)}
              y={v.pick(328, 330)}
              w={v.pick(372, 356)}
              h={v.pick(188, 114)}
              label={ko ? "flags = 0x8000 (비트 1 · -B)" : "flags = 0x8000 (bit 1 · -B)"}
              tone={isBcast ? "focus" : "idle"}
              on={isBcast}
              size={v.pick(17, 13)}
            />
            <Block
              key="b-bcast"
              x={v.pick(698, 200)}
              y={v.pick(344, 346)}
              w={v.pick(320, 324)}
              h={v.pick(74, 52)}
              depth={v.pick(8, 5)}
              tone={isBcast ? "focus" : "idle"}
              lift={isBcast}
              dim={isUni || isExc}
              label="255.255.255.255"
              sub="dst MAC: ff:ff:ff:ff:ff:ff"
              mono
              size={v.pick(17, 13.5)}
            />

            <Pill
              key="flag-note"
              x={v.pick(480, 200)}
              y={v.pick(466, 418)}
              text={
                isExc
                  ? ko
                    ? "giaddr 있으면 릴레이로, ciaddr 있으면 그 IP 로 보낸다"
                    : "giaddr -> relay; ciaddr -> that IP (flag ignored)"
                  : ko
                    ? "giaddr = 0, ciaddr = 0 일 때만 브로드캐스트 플래그 적용"
                    : "Applies only when giaddr = 0 and ciaddr = 0"
              }
              tone={isExc ? "teal" : isUni ? "done" : isBcast ? "focus" : "idle"}
              size={v.pick(16, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
