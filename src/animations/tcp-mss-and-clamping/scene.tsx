"use client";

// TCP MSS, 경로 MTU, MSS 고정 장면 (NET-012): Frag Needed 뒤 MSS 축소 대 라우터 TCPMSS 고정.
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
import { describe, scenarios, type MssState } from "./frames";

export function TcpMssAndClampingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "TCP MSS 축소와 라우터 TCPMSS 고정 비교"
          : "TCP MSS reduction vs router TCPMSS clamping"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: MssState, v) => {
        const a: Point = v.pick({ x: 164, y: 110 }, { x: 64, y: 94 });
        const r1: Point = v.pick({ x: 480, y: 110 }, { x: 200, y: 94 });
        const b: Point = v.pick({ x: 796, y: 110 }, { x: 336, y: 94 });
        const dsz = v.pick(64, 40);
        const off = v.pick(42, 26);

        if (s.mode === "pmtud") {
          const isSyn = s.step === "syn-1460";
          const isSeg = s.step === "seg-1500";
          const isFn = s.step === "frag-need";
          const isMss = s.step === "mss-536";
          const isThree = s.step === "three-segs";

          const rows: readonly CardRow[] = [
            {
              name: "PMTU",
              value:
                isMss || isThree ? "576 · MSS 536 (MAXSEG 524)" : "1500 · MSS 1460 (MAXSEG 1448)",
              tone: isMss ? "focus" : isThree ? "done" : "active",
            },
            {
              name: ko ? "전송" : "Send",
              value: isSyn
                ? "SYN MSS=1460 <-> SYN-ACK MSS=1460"
                : isSeg
                  ? "1500 B TCP seg (DF=1 · off=0)"
                  : isFn
                    ? "R1 drop -> Frag Needed (mtu=576)"
                    : isMss
                      ? ko
                        ? "1460B -> 536 + 536 + 388 재분할"
                        : "Splits 1460 into 536 + 536 + 388"
                      : "576, 576, 428 B (off=0 · Frags 0)",
              tone: isFn ? "danger" : isThree ? "done" : isMss ? "focus" : "active",
            },
          ];

          return (
            <>
              <Wire
                key="w-a-r1"
                from={isFn ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
                to={isFn ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
                tone={isFn ? "danger" : isThree ? "done" : "active"}
                active={!isMss}
                arrow={!isMss}
              />
              <Wire
                key="w-r1-b"
                from={{ x: r1.x + off, y: r1.y }}
                to={{ x: b.x - off, y: b.y }}
                tone={isThree ? "done" : isSyn ? "active" : "idle"}
                active={isSyn || isThree}
                arrow={isSyn || isThree}
                broken={isFn}
              />

              <text
                x={v.pick(322, 132)}
                y={v.pick(72, 62)}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={v.pick(15, 12)}
                fontFamily="var(--sh-font-family-mono)"
              >
                MTU 1500
              </text>
              <text
                x={v.pick(638, 268)}
                y={v.pick(72, 62)}
                textAnchor="middle"
                fill="#fbbf24"
                fontSize={v.pick(15.5, 12)}
                fontFamily="var(--sh-font-family-mono)"
              >
                MTU 576
              </text>

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label="A (.1.10)"
                labelSize={v.pick(16, 12)}
                tone={isThree ? "done" : isMss ? "focus" : "active"}
                lift={isMss || isThree}
              />
              <Device
                key="dev-r1"
                kind="router"
                x={r1.x}
                y={r1.y}
                size={dsz}
                label="R1"
                labelSize={v.pick(16, 12)}
                tone={isFn ? "danger" : "teal"}
                lift={isFn}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (.3.10)"
                labelSize={v.pick(16, 12)}
                tone={isThree ? "done" : "idle"}
                lift={isThree}
              />

              {isFn ? <Cross key="x-r1" x={r1.x} y={r1.y} r={v.pick(18, 12)} /> : null}

              <Block
                key="pkt-mss"
                x={v.narrow ? 200 : isFn ? 322 : isMss ? 240 : isThree ? 638 : 480}
                y={v.pick(228, 188)}
                w={v.pick(372, 312)}
                h={v.pick(54, 42)}
                depth={v.pick(7, 4)}
                tone={isFn ? "danger" : isThree ? "done" : isMss ? "focus" : "active"}
                lift
                label={
                  isSyn
                    ? "SYN MSS 1460 (1500 - 40)"
                    : isSeg
                      ? "TCP seg 1500 B (DF=1)"
                      : isFn
                        ? "Frag Needed (3, 4 · mtu=576)"
                        : isMss
                          ? "MSS 1460 -> 536 (576 - 40)"
                          : "seg 1..3: 576 / 576 / 428 B"
                }
                sub={
                  isSyn
                    ? ko
                      ? "양 끝 모두 가운데 576 링크를 모름"
                      : "Neither endpoint knows MTU 576"
                    : isSeg
                      ? "id 25350 · data 1460 B · off=0"
                      : isFn
                        ? "R1 drops oversized DF segment"
                        : isMss
                          ? ko
                            ? "IP 조각이 아니라 TCP 가 작게 자름"
                            : "TCP re-segments; zero IP fragments"
                          : "off=0 · MF=0 · IpFragCreates 0"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-mss"
                x={v.pick(480, 200)}
                y={v.pick(386, 356)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "DF + Frag Needed 로 MSS 낮추기" : "Lowering MSS via Frag Needed"}
                rows={rows}
              />
            </>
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
                ? "TCP_MAXSEG 524 고정 · Frag Needed 0개"
                : "TCP_MAXSEG 524 · 0 Frag Needed"
              : ko
                ? "SYN/SYN-ACK 의 MSS 1460 -> 536 덮어쓰기"
                : "Rewrites SYN/SYN-ACK MSS 1460 -> 536",
            tone: isData ? "done" : isR1 || isAck ? "focus" : "active",
          },
        ];

        return (
          <>
            <Wire
              key="w-a-r1"
              from={isAck ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
              to={isAck ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
              tone={isData ? "done" : isAck ? "focus" : "active"}
              active
              arrow
            />
            <Wire
              key="w-r1-b"
              from={isAck ? { x: b.x - off, y: b.y } : { x: r1.x + off, y: r1.y }}
              to={isAck ? { x: r1.x + off, y: r1.y } : { x: b.x - off, y: b.y }}
              tone={isData ? "done" : isR1 || isAck ? "focus" : "idle"}
              active={!isSyn}
              arrow={!isSyn}
            />

            <text
              x={v.pick(322, 132)}
              y={v.pick(72, 62)}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize={v.pick(15, 12)}
              fontFamily="var(--sh-font-family-mono)"
            >
              MTU 1500
            </text>
            <text
              x={v.pick(638, 268)}
              y={v.pick(72, 62)}
              textAnchor="middle"
              fill="#fbbf24"
              fontSize={v.pick(15.5, 12)}
              fontFamily="var(--sh-font-family-mono)"
            >
              MTU 576
            </text>

            <Device
              key="dev-a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={dsz}
              label="A (.1.10)"
              labelSize={v.pick(16, 12)}
              tone={isData ? "done" : "active"}
              lift={isSyn || isData}
            />
            <Device
              key="dev-r1"
              kind="router"
              x={r1.x}
              y={r1.y}
              size={dsz}
              label="R1 (TCPMSS)"
              labelSize={v.pick(16, 12)}
              tone={isR1 || isAck ? "focus" : "teal"}
              lift={isR1 || isAck}
            />
            <Device
              key="dev-b"
              kind="server"
              x={b.x}
              y={b.y}
              size={dsz}
              label="B (.3.10)"
              labelSize={v.pick(16, 12)}
              tone={isData ? "done" : isAck ? "focus" : "idle"}
              lift={isData}
            />

            <Block
              key="pkt-clamp"
              x={v.narrow ? 200 : isSyn ? 322 : isR1 ? 480 : isAck ? 480 : 638}
              y={v.pick(228, 188)}
              w={v.pick(372, 312)}
              h={v.pick(54, 42)}
              depth={v.pick(7, 4)}
              tone={isData ? "done" : isR1 || isAck ? "focus" : "active"}
              lift
              label={
                isSyn
                  ? "SYN (MSS = 1460)"
                  : isR1
                    ? "R1 rewrite: MSS 1460 -> 536"
                    : isAck
                      ? "SYN-ACK clamped: MSS = 536"
                      : ko
                        ? "데이터 전송: Frag Needed 0개"
                        : "Data transfer: 0 Frag Needed"
              }
              sub={
                isSyn
                  ? ko
                    ? "출발지 A 가 보낸 원래 SYN"
                    : "Original SYN from host A"
                  : isR1
                    ? "iptables mangle FORWARD TCPMSS"
                    : isAck
                      ? ko
                        ? "PPPoE 1492 -> 1452 · IPv6 는 -60"
                        : "PPPoE 1492 -> 1452 · IPv6 subtracts 60"
                      : ko
                        ? "ICMP 막힌 망에서도 연결 정상 동작"
                        : "Works even if ICMP is blocked"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-clamp"
              x={v.pick(480, 200)}
              y={v.pick(386, 356)}
              w={v.pick(720, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "라우터 MSS 고정 (iptables TCPMSS)" : "Router MSS clamping (TCPMSS)"}
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
