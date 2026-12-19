"use client";

// 충돌(ARP Probe + DECLINE)과 가짜 서버 방어(DHCP snooping) 장면 (NET-015).
import {
  Block,
  Card,
  Cross,
  Device,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type DhcpConflictState } from "./frames";

export function DhcpDeclineAndReleaseScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "주소 충돌 DECLINE 과 DHCP snooping" : "Address conflict DECLINE and DHCP snooping"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: DhcpConflictState, v) => {
        if (s.mode === "decline") {
          const left: Point = v.pick({ x: 180, y: 120 }, { x: 74, y: 68 });
          const mid: Point = v.pick({ x: 480, y: 120 }, { x: 200, y: 68 });
          const right: Point = v.pick({ x: 780, y: 120 }, { x: 326, y: 68 });
          const dsz = v.pick(70, 44);
          const off = v.pick(46, 28);

          const isAck = s.step === "ack";
          const isProbe = s.step === "probe";
          const isReply = s.step === "reply";
          const isDec = s.step === "decline";
          const isNext = s.step === "next-ip";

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
              tone: isReply || isDec ? "danger" : isNext ? "done" : isProbe ? "focus" : "active",
            },
            {
              name: ko ? "고정 기기" : "Static",
              value: "192.0.2.100 (02:...:0b)",
              tone: isReply ? "danger" : undefined,
            },
          ];

          return (
            <>
              <Wire
                key="w-s-p"
                from={
                  isAck || isNext ? { x: left.x + off, y: left.y } : { x: mid.x - off, y: mid.y }
                }
                to={isAck || isNext ? { x: mid.x - off, y: mid.y } : { x: left.x + off, y: left.y }}
                tone={isDec ? "danger" : isNext ? "done" : isAck ? "active" : "idle"}
                active={isAck || isDec || isNext}
                arrow={isAck || isDec || isNext}
                dim={isProbe || isReply}
              />
              <Wire
                key="w-p-st"
                from={isReply ? { x: right.x - off, y: right.y } : { x: mid.x + off, y: mid.y }}
                to={isReply ? { x: mid.x + off, y: mid.y } : { x: right.x - off, y: right.y }}
                tone={isReply || isDec ? "danger" : isProbe ? "focus" : "idle"}
                active={isProbe || isReply || isDec}
                arrow={isProbe || isReply || isDec}
                dim={isAck || isNext}
              />

              <Device
                key="dev-srv"
                kind="server"
                x={left.x}
                y={left.y}
                size={dsz}
                label={ko ? "DHCP 서버" : "DHCP server"}
                labelSize={v.pick(17, 12.5)}
                tone={isDec ? "danger" : isNext ? "done" : "teal"}
                lift={isAck || isDec || isNext}
              />
              <Device
                key="dev-pc"
                kind="pc"
                x={mid.x}
                y={mid.y}
                size={dsz}
                label={ko ? "내 PC" : "My PC"}
                labelSize={v.pick(17, 12.5)}
                tone={isReply || isDec ? "danger" : isNext ? "done" : isProbe ? "focus" : "active"}
                lift={isProbe || isDec || isNext}
              />
              <Device
                key="dev-static"
                kind="pc"
                x={right.x}
                y={right.y}
                size={dsz}
                label={ko ? "고정 IP (.100)" : "Static (.100)"}
                labelSize={v.pick(17, 12.5)}
                tone={isReply ? "danger" : "focus"}
                lift={isReply}
                dim={isNext}
              />

              <Block
                key="pkt-dec"
                x={
                  isAck || isNext
                    ? v.pick(330, 140)
                    : isProbe || isReply
                      ? v.pick(630, 260)
                      : v.pick(480, 200)
                }
                y={v.pick(242, 158)}
                w={v.pick(344, 244)}
                h={v.pick(56, 44)}
                depth={v.pick(7, 4)}
                tone={isReply || isDec ? "danger" : isNext ? "done" : isProbe ? "focus" : "active"}
                lift
                label={
                  isAck
                    ? "ACK (yiaddr=.100)"
                    : isProbe
                      ? "ARP Probe"
                      : isReply
                        ? "ARP Reply (.100)"
                        : isDec
                          ? "DECLINE (broadcast)"
                          : "ACK (yiaddr=.101)"
                }
                sub={
                  isAck
                    ? "192.0.2.2 -> 192.0.2.100"
                    : isProbe
                      ? "who-has .100 tell 0.0.0.0"
                      : isReply
                        ? ".100 is-at 02:...:0b"
                        : isDec
                          ? "50=.100 · 54=192.0.2.2"
                          : ko
                            ? "10초+ 대기 뒤 새 주소 확정"
                            : "New IP after >= 10 s wait"
                }
                mono
                size={v.pick(16, 12)}
              />

              <Card
                key="card-srv"
                x={v.pick(272, 200)}
                y={v.pick(392, 266)}
                w={v.pick(364, 348)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "서버 임대 풀" : "Server lease pool"}
                rows={srvRows}
              />
              <Card
                key="card-pc"
                x={v.pick(688, 200)}
                y={v.pick(392, 382)}
                w={v.pick(364, 348)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={ko ? "내 PC 와 충돌 상태" : "PC & conflict state"}
                rows={pcRows}
              />
            </>
          );
        }

        // Rogue DHCP & DHCP snooping scenario
        const pc: Point = v.pick({ x: 170, y: 158 }, { x: 66, y: 112 });
        const sw: Point = v.pick({ x: 480, y: 158 }, { x: 196, y: 112 });
        const real: Point = v.pick({ x: 790, y: 92 }, { x: 330, y: 58 });
        const rogue: Point = v.pick({ x: 790, y: 230 }, { x: 330, y: 168 });
        const dsz = v.pick(64, 40);
        const off = v.pick(42, 26);

        const isDisc = s.step === "s-disc";
        const isRogue = s.step === "s-rogue";
        const isDrop = s.step === "s-drop";
        const isSafe = s.step === "s-safe";

        const snoopRows: readonly CardRow[] = [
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
          <>
            <Wire
              key="w-p-sw"
              from={isSafe ? { x: sw.x - off, y: sw.y } : { x: pc.x + off, y: pc.y }}
              to={isSafe ? { x: pc.x + off, y: pc.y } : { x: sw.x - off, y: sw.y }}
              tone={isSafe ? "done" : isDisc ? "active" : "idle"}
              active={isDisc || isSafe}
              arrow={isDisc || isSafe}
            />
            <Wire
              key="w-sw-real"
              from={
                isSafe ? { x: real.x - off, y: real.y } : { x: sw.x + off, y: sw.y - v.pick(12, 8) }
              }
              to={
                isSafe ? { x: sw.x + off, y: sw.y - v.pick(12, 8) } : { x: real.x - off, y: real.y }
              }
              tone={isSafe ? "done" : isDisc ? "active" : "idle"}
              active={isDisc || isSafe}
              arrow={isDisc || isSafe}
              dim={isRogue || isDrop}
            />
            <Wire
              key="w-sw-rogue"
              from={
                isRogue || isDrop
                  ? { x: rogue.x - off, y: rogue.y }
                  : { x: sw.x + off, y: sw.y + v.pick(12, 8) }
              }
              to={
                isRogue || isDrop
                  ? { x: sw.x + off, y: sw.y + v.pick(12, 8) }
                  : { x: rogue.x - off, y: rogue.y }
              }
              tone={isRogue || isDrop ? "danger" : isDisc ? "active" : "idle"}
              active={isDisc || isRogue}
              arrow={isDisc || isRogue}
              broken={isDrop}
              dim={isSafe}
            />

            <Device
              key="dev-pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={dsz}
              label={ko ? "내 PC" : "My PC"}
              labelSize={v.pick(16.5, 12)}
              tone={isSafe ? "done" : isDisc ? "active" : "idle"}
              lift={isDisc || isSafe}
            />
            <Device
              key="dev-sw"
              kind="switch"
              x={sw.x}
              y={sw.y}
              size={dsz}
              label={ko ? "스위치" : "Switch"}
              labelSize={v.pick(16.5, 12)}
              tone={isDrop ? "danger" : isSafe ? "done" : "teal"}
              lift={isDrop || isSafe}
            />
            <Device
              key="dev-real"
              kind="server"
              x={real.x}
              y={real.y}
              size={dsz}
              label={ko ? "진짜 서버" : "Real server"}
              labelSize={v.pick(16.5, 12)}
              tone={isSafe ? "done" : "teal"}
              lift={isSafe}
              dim={isRogue || isDrop}
            />
            <Device
              key="dev-rogue"
              kind="router"
              x={rogue.x}
              y={rogue.y}
              size={dsz}
              label={ko ? "가짜 공유기" : "Rogue router"}
              labelSize={v.pick(16.5, 12)}
              tone="danger"
              lift={isRogue}
              dim={isSafe}
            />

            {isDrop ? (
              <Cross key="x-drop" x={v.pick(635, 263)} y={v.pick(196, 142)} r={v.pick(18, 12)} />
            ) : null}

            <Block
              key="pkt-snoop"
              x={v.pick(325, 200)}
              y={v.pick(276, 248)}
              w={v.pick(330, 312)}
              h={v.pick(52, 44)}
              depth={v.pick(7, 4)}
              tone={isRogue || isDrop ? "danger" : isSafe ? "done" : "active"}
              lift
              label={
                isDisc
                  ? "DISCOVER (broadcast)"
                  : isRogue
                    ? ko
                      ? "가짜 OFFER (악성 GW·DNS)"
                      : "Fake OFFER (rogue GW)"
                    : isDrop
                      ? ko
                        ? "DHCP snooping 차단"
                        : "Dropped by snooping"
                      : ko
                        ? "진짜 OFFER 통과"
                        : "Real OFFER allowed"
              }
              sub={
                isDisc
                  ? "0.0.0.0 -> 255.255.255.255"
                  : isRogue
                    ? "GW=rogue · DNS=rogue"
                    : isDrop
                      ? ko
                        ? "비신뢰 포트 응답 폐기"
                        : "Untrusted port reply blocked"
                      : "GW=192.0.2.1 · DNS=192.0.2.53"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-snoop"
              x={v.pick(480, 200)}
              y={v.pick(410, 360)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "스위치 DHCP snooping 포트 규칙" : "Switch DHCP snooping port rules"}
              rows={snoopRows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
