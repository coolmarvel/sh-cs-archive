"use client";

// 두 서버 경쟁과 INIT-REBOOT/NAK 장면 (NET-015).
import {
  Block,
  Card,
  Device,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DhcpTwoNakState } from "./frames";

export function DhcpTwoServersAndNakScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 서버 선택과 INIT-REBOOT NAK" : "Two competing servers and INIT-REBOOT NAK"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DhcpTwoNakState, v) => {
        const left: Point = v.pick({ x: 180, y: 120 }, { x: 74, y: 68 });
        const mid: Point = v.pick({ x: 480, y: 120 }, { x: 200, y: 68 });
        const right: Point = v.pick({ x: 780, y: 120 }, { x: 326, y: 68 });
        const dsz = v.pick(70, 44);
        const off = v.pick(46, 28);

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
                : isOff || isReq || isClear
                  ? ko
                    ? "제안함 (.100)"
                    : "Offered (.100)"
                  : ko
                    ? "비어 있음"
                    : "Empty",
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
                  : isOff || isReq
                    ? ko
                      ? "제안함 (.150)"
                      : "Offered (.150)"
                    : ko
                      ? "비어 있음"
                      : "Empty",
              tone: isClear ? "danger" : isOff ? "focus" : undefined,
            },
          ];

          return (
            <>
              <Wire
                key="w-a"
                from={
                  isOff || isAck ? { x: left.x + off, y: left.y } : { x: mid.x - off, y: mid.y }
                }
                to={isOff || isAck ? { x: mid.x - off, y: mid.y } : { x: left.x + off, y: left.y }}
                tone={isAck ? "done" : isOff || isReq || isDisc ? "active" : "idle"}
                active={isDisc || isOff || isReq || isAck}
                arrow={isDisc || isOff || isReq || isAck}
              />
              <Wire
                key="w-b"
                from={isOff ? { x: right.x - off, y: right.y } : { x: mid.x + off, y: mid.y }}
                to={isOff ? { x: mid.x + off, y: mid.y } : { x: right.x - off, y: right.y }}
                tone={isClear ? "danger" : isOff || isReq ? "focus" : isDisc ? "active" : "idle"}
                active={isDisc || isOff || isReq}
                arrow={isDisc || isOff || isReq}
                dim={isAck}
              />

              <Device
                key="dev-a"
                kind="server"
                x={left.x}
                y={left.y}
                size={dsz}
                label={ko ? "서버 A (.2)" : "Server A (.2)"}
                labelSize={v.pick(17, 12.5)}
                tone={isAck ? "done" : isOff || isReq ? "active" : "teal"}
                lift={isOff || isAck}
              />
              <Device
                key="dev-pc"
                kind="pc"
                x={mid.x}
                y={mid.y}
                size={dsz}
                label={ko ? "내 PC" : "My PC"}
                labelSize={v.pick(17, 12.5)}
                tone={isAck ? "done" : isDisc || isReq ? "active" : "idle"}
                lift={isDisc || isReq || isAck}
              />
              <Device
                key="dev-b"
                kind="server"
                x={right.x}
                y={right.y}
                size={dsz}
                label={ko ? "서버 B (.3)" : "Server B (.3)"}
                labelSize={v.pick(17, 12.5)}
                tone={isClear ? "danger" : isOff ? "focus" : "idle"}
                dim={isAck}
                lift={isOff || isClear}
              />

              {isOff ? (
                <>
                  <Block
                    key="pkt-off-a"
                    x={v.pick(316, 118)}
                    y={v.pick(242, 158)}
                    w={v.pick(220, 146)}
                    h={v.pick(56, 44)}
                    depth={v.pick(7, 4)}
                    tone="active"
                    lift
                    label="OFFER (.100)"
                    sub="54=192.0.2.2"
                    mono
                    size={v.pick(16, 12)}
                  />
                  <Block
                    key="pkt-off-b"
                    x={v.pick(644, 282)}
                    y={v.pick(242, 158)}
                    w={v.pick(220, 146)}
                    h={v.pick(56, 44)}
                    depth={v.pick(7, 4)}
                    tone="focus"
                    lift
                    label="OFFER (.150)"
                    sub="54=192.0.2.3"
                    mono
                    size={v.pick(16, 12)}
                  />
                </>
              ) : (
                <Block
                  key="pkt-main"
                  x={isAck ? v.pick(330, 136) : isClear ? v.pick(630, 264) : v.pick(480, 200)}
                  y={v.pick(242, 158)}
                  w={v.pick(344, 240)}
                  h={v.pick(56, 44)}
                  depth={v.pick(7, 4)}
                  tone={isAck ? "done" : isClear ? "danger" : isReq ? "focus" : "active"}
                  lift
                  label={
                    isDisc
                      ? "DISCOVER (broadcast)"
                      : isReq
                        ? "REQUEST (broadcast)"
                        : isClear
                          ? ko
                            ? "Opt 54 != 서버 B"
                            : "Opt 54 != Server B"
                          : "ACK (yiaddr=.100)"
                  }
                  sub={
                    isDisc
                      ? "0.0.0.0 -> 255.255.255.255"
                      : isReq
                        ? "50=.100 · 54=192.0.2.2"
                        : isClear
                          ? ko
                            ? "제안 회수 -> .150 비움"
                            : "Withdraw .150 offer"
                          : "192.0.2.2 -> 192.0.2.100"
                  }
                  mono
                  size={v.pick(16, 12)}
                />
              )}

              <Card
                key="card-a"
                x={v.pick(272, 200)}
                y={v.pick(392, 266)}
                w={v.pick(364, 348)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "서버 A (192.0.2.2)" : "Server A (192.0.2.2)"}
                rows={rowsA}
              />
              <Card
                key="card-b"
                x={v.pick(688, 200)}
                y={v.pick(392, 382)}
                w={v.pick(364, 348)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "서버 B (192.0.2.3)" : "Server B (192.0.2.3)"}
                rows={rowsB}
              />
            </>
          );
        }

        // NAK / INIT-REBOOT scenario
        const isBoot = s.step === "boot";
        const isInit = s.step === "init-req";
        const isNak = s.step === "nak";
        const isRestart = s.step === "restart";
        const isNew = s.step === "new-ip";

        const laptopRows: readonly CardRow[] = [
          {
            name: ko ? "상태" : "State",
            value: isBoot
              ? "INIT-REBOOT"
              : isInit
                ? "INIT-REBOOT (REQUEST)"
                : isNak || isRestart
                  ? "INIT (DISCOVER)"
                  : "BOUND",
            tone: isNak ? "danger" : isNew ? "done" : "active",
          },
          {
            name: ko ? "주소" : "IP",
            value:
              isBoot || isInit
                ? ko
                  ? "기억: 198.51.100.23"
                  : "Saved: 198.51.100.23"
                : isNak || isRestart
                  ? ko
                    ? "없음 (옛 주소 폐기)"
                    : "None (old IP dropped)"
                  : "192.0.2.100 / 24",
            tone: isNak ? "danger" : isNew ? "done" : isBoot || isInit ? "focus" : undefined,
          },
        ];

        const srvRows: readonly CardRow[] = [
          {
            name: ko ? "망" : "Subnet",
            value: "192.0.2.0/24",
          },
          {
            name: ko ? "판정" : "Action",
            value: isBoot
              ? ko
                ? "대기 중"
                : "Listening"
              : isInit
                ? ko
                  ? "50=.23 · 54 없음 -> 망 불일치"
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
            tone: isNak ? "danger" : isNew ? "done" : isInit ? "focus" : "active",
          },
        ];

        return (
          <>
            <Wire
              key="w-l-s"
              from={isNak || isNew ? { x: mid.x - off, y: mid.y } : { x: left.x + off, y: left.y }}
              to={isNak || isNew ? { x: left.x + off, y: left.y } : { x: mid.x - off, y: mid.y }}
              tone={
                isNak ? "danger" : isNew ? "done" : isInit ? "focus" : isRestart ? "active" : "idle"
              }
              active={isInit || isNak || isRestart || isNew}
              arrow={isInit || isNak || isRestart || isNew}
            />
            <Wire
              key="w-s-o"
              from={{ x: mid.x + off, y: mid.y }}
              to={{ x: right.x - off, y: right.y }}
              tone={isNak ? "danger" : isInit ? "focus" : isRestart ? "active" : "idle"}
              active={isInit || isNak || isRestart}
              arrow={isInit || isNak || isRestart}
              dim={isBoot || isNew}
            />

            <Device
              key="dev-lap"
              kind="pc"
              x={left.x}
              y={left.y}
              size={dsz}
              label={ko ? "노트북" : "Laptop"}
              labelSize={v.pick(17, 12.5)}
              tone={isNak ? "danger" : isNew ? "done" : isInit ? "focus" : "active"}
              lift={isInit || isRestart || isNew}
            />
            <Device
              key="dev-srv"
              kind="server"
              x={mid.x}
              y={mid.y}
              size={dsz}
              label={ko ? "회사 서버" : "Office srv"}
              labelSize={v.pick(17, 12.5)}
              tone={isNak ? "danger" : isNew ? "done" : "teal"}
              lift={isNak || isNew}
            />
            <Device
              key="dev-oth"
              kind="pc"
              x={right.x}
              y={right.y}
              size={dsz}
              label={ko ? "다른 PC" : "Other PC"}
              labelSize={v.pick(17, 12.5)}
              tone={isNak ? "danger" : "idle"}
              dim={isBoot || isNew}
            />

            <Block
              key="pkt-nak"
              x={isNak || isRestart ? v.pick(480, 200) : v.pick(330, 148)}
              y={v.pick(242, 158)}
              w={v.pick(360, 260)}
              h={v.pick(56, 44)}
              depth={v.pick(7, 4)}
              tone={isNak ? "danger" : isNew ? "done" : isInit ? "focus" : "active"}
              lift={!isBoot}
              label={
                isBoot
                  ? ko
                    ? "저장된 임대: 198.51.100.23"
                    : "Saved lease: 198.51.100.23"
                  : isInit
                    ? "REQUEST (INIT-REBOOT)"
                    : isNak
                      ? "NAK (255.255.255.255)"
                      : isRestart
                        ? "DISCOVER (broadcast)"
                        : "ACK (yiaddr=192.0.2.100)"
              }
              sub={
                isBoot
                  ? ko
                    ? "회사 망 192.0.2.0/24 에 연결"
                    : "Joined 192.0.2.0/24 LAN"
                  : isInit
                    ? "ciaddr=0 · 50=198.51.100.23 · no 54"
                    : isNak
                      ? "yiaddr=0.0.0.0 · 56=wrong network"
                      : isRestart
                        ? "0.0.0.0 -> 255.255.255.255"
                        : "192.0.2.2 -> 192.0.2.100"
              }
              mono
              size={v.pick(16, 12)}
            />

            <Card
              key="card-lap"
              x={v.pick(272, 200)}
              y={v.pick(392, 266)}
              w={v.pick(364, 348)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "노트북 상태" : "Laptop state"}
              rows={laptopRows}
            />
            <Card
              key="card-srv"
              x={v.pick(688, 200)}
              y={v.pick(392, 382)}
              w={v.pick(364, 348)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "회사 DHCP 서버" : "Office DHCP server"}
              rows={srvRows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
