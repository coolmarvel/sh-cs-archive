"use client";

// 조각 나누기와 8바이트 오프셋 장면 (NET-012): 1500B -> 572/572/396 분할과 조각 재분할.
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
import { describe, scenarios, type FragFieldState } from "./frames";

export function IpFragmentationFieldsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "IPv4 조각 나누기: 오프셋 계산과 조각 재분할"
          : "IPv4 fragmentation: offset math and re-splitting"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: FragFieldState, v) => {
        const a: Point = v.pick({ x: 164, y: 110 }, { x: 64, y: 94 });
        const r1: Point = v.pick({ x: 480, y: 110 }, { x: 200, y: 94 });
        const b: Point = v.pick({ x: 796, y: 110 }, { x: 336, y: 94 });
        const dsz = v.pick(64, 40);
        const off = v.pick(42, 26);

        if (s.mode === "split576") {
          const isSend = s.step === "send-1500";
          const isCalc = s.step === "calc-552";
          const isSplit = s.step === "split-3";
          const isHex = s.step === "hex-check";
          const isDone = s.step === "reasm-ok";

          const rows: readonly CardRow[] = [
            {
              name: "frag 1",
              value:
                isSend || isCalc
                  ? "-"
                  : isHex
                    ? "572 B · 0x2000 (MF=1, off=0)"
                    : "572 B · 0..551 · off 0 · MF=1",
              tone: isSplit || isHex ? "active" : isDone ? "done" : undefined,
            },
            {
              name: "frag 2",
              value:
                isSend || isCalc
                  ? "-"
                  : isHex
                    ? "572 B · 0x2045 (MF=1, off=69)"
                    : "572 B · 552..1103 · off 69 · MF=1",
              tone: isSplit || isHex ? "focus" : isDone ? "done" : undefined,
            },
            {
              name: "frag 3",
              value:
                isSend || isCalc
                  ? "-"
                  : isHex
                    ? "396 B · 0x008a (MF=0, off=138)"
                    : "396 B · 1104..1479 · off 138 · MF=0",
              tone: isSplit || isHex ? "teal" : isDone ? "done" : undefined,
            },
          ];

          return (
            <>
              <Wire
                key="w-a-r1"
                from={{ x: a.x + off, y: a.y }}
                to={{ x: r1.x - off, y: r1.y }}
                tone={isSend ? "active" : "idle"}
                active={isSend}
                arrow={isSend}
              />
              <Wire
                key="w-r1-b"
                from={{ x: r1.x + off, y: r1.y }}
                to={{ x: b.x - off, y: b.y }}
                tone={isDone ? "done" : isSplit || isHex ? "focus" : "idle"}
                active={isSplit || isHex || isDone}
                arrow={isSplit || isHex || isDone}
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
                tone={isSend ? "active" : "idle"}
                lift={isSend}
              />
              <Device
                key="dev-r1"
                kind="router"
                x={r1.x}
                y={r1.y}
                size={dsz}
                label="R1"
                labelSize={v.pick(16, 12)}
                tone={isCalc || isSplit || isHex ? "focus" : "teal"}
                lift={isCalc || isSplit || isHex}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (.3.10)"
                labelSize={v.pick(16, 12)}
                tone={isDone ? "done" : "idle"}
                lift={isDone}
              />

              <Block
                key="pkt-split"
                x={v.narrow ? 200 : isSend ? 322 : isDone ? 638 : 480}
                y={v.pick(222, 186)}
                w={v.pick(372, 312)}
                h={v.pick(54, 44)}
                depth={v.pick(7, 4)}
                tone={isDone ? "done" : isCalc || isSplit || isHex ? "focus" : "active"}
                lift
                label={
                  isSend
                    ? "IPv4 1500 B (DF=0 · id 33661)"
                    : isCalc
                      ? "floor((576 - 20) / 8) * 8 = 552 B"
                      : isSplit
                        ? "572 B + 572 B + 396 B (id 33661)"
                        : isHex
                          ? "Hex: 2000 / 2045 / 008a"
                          : ko
                            ? "B 재조립 완료: 1480 B 복원"
                            : "B reassembles: 1480 B restored"
                }
                sub={
                  isSend
                    ? "hdr 20 + data 1480 · off 0 · MF=0"
                    : isCalc
                      ? ko
                        ? "1480 = 552 + 552 + 376 (8B 단위)"
                        : "1480 = 552 + 552 + 376 (8-byte grid)"
                      : isSplit
                        ? "off 0 (0) · 69 (552) · 138 (1104)"
                        : isHex
                          ? ko
                            ? "tcpdump 는 오프셋 x8 바이트로 출력"
                            : "tcpdump prints offset * 8 bytes"
                          : "IpFragCreates 3 · IpReasmOKs 1"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-split"
                x={v.pick(480, 200)}
                y={v.pick(382, 352)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "세 조각의 길이, 오프셋(8B), MF 비교" : "Three fragments: length, offset, MF"
                }
                rows={rows}
              />
            </>
          );
        }

        // Re-fragmenting fragments (4000B -> 3 -> 8)
        const isHost = s.step === "host-split";
        const isR1 = s.step === "r1-resplit";
        const isMf = s.step === "mf-keep";
        const isAll = s.step === "all-8";

        const rows: readonly CardRow[] = [
          {
            name: "f2-1",
            value: isHost ? "A frag 2: 1500 B · off 185 · MF=1" : "572 B · off 185 (1480B) · MF=1",
            tone: isHost ? "active" : isR1 ? "focus" : isAll ? "done" : undefined,
          },
          {
            name: "f2-2",
            value: isHost ? "-" : "572 B · off 254 (2032B) · MF=1",
            tone: isR1 ? "focus" : isAll ? "done" : undefined,
          },
          {
            name: "f2-3",
            value: isHost ? "-" : "396 B · off 323 (2584B) · MF=1 !",
            tone: isMf ? "danger" : isR1 ? "focus" : isAll ? "done" : undefined,
          },
        ];

        return (
          <>
            <Wire
              key="w-a-r1"
              from={{ x: a.x + off, y: a.y }}
              to={{ x: r1.x - off, y: r1.y }}
              tone={isHost ? "active" : "idle"}
              active={isHost}
              arrow={isHost}
            />
            <Wire
              key="w-r1-b"
              from={{ x: r1.x + off, y: r1.y }}
              to={{ x: b.x - off, y: b.y }}
              tone={isAll ? "done" : isR1 || isMf ? "focus" : "idle"}
              active={!isHost}
              arrow={!isHost}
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
              tone={isHost ? "active" : "idle"}
              lift={isHost}
            />
            <Device
              key="dev-r1"
              kind="router"
              x={r1.x}
              y={r1.y}
              size={dsz}
              label="R1"
              labelSize={v.pick(16, 12)}
              tone={isMf ? "danger" : isR1 ? "focus" : "teal"}
              lift={isR1 || isMf}
            />
            <Device
              key="dev-b"
              kind="server"
              x={b.x}
              y={b.y}
              size={dsz}
              label="B (.3.10)"
              labelSize={v.pick(16, 12)}
              tone={isAll ? "done" : "idle"}
              lift={isAll}
            />

            <Block
              key="pkt-resplit"
              x={v.narrow ? 200 : isHost ? 322 : isAll ? 638 : 480}
              y={v.pick(222, 186)}
              w={v.pick(372, 312)}
              h={v.pick(54, 44)}
              depth={v.pick(7, 4)}
              tone={isAll ? "done" : isMf ? "danger" : isR1 ? "focus" : "active"}
              lift
              label={
                isHost
                  ? ko
                    ? "A 분할: 3조각 (off 0, 185, 370)"
                    : "A splits: 3 frags (off 0, 185, 370)"
                  : isR1
                    ? ko
                      ? "R1 재분할: frag 2 -> 3조각"
                      : "R1 re-splits frag 2 -> 3 pieces"
                    : isMf
                      ? ko
                        ? "원래 MF=1 -> 셋째 조각도 MF=1"
                        : "Original MF=1 -> f2-3 keeps MF=1"
                      : ko
                        ? "B 도착: 총 8조각 -> 4000 B 복원"
                        : "B gets 8 pieces -> 4000 B restored"
              }
              sub={
                isHost
                  ? "ping -s 3972 (4000 B · data 3980 B)"
                  : isR1
                    ? "1480 B -> 552 + 552 + 376 (from off 185)"
                    : isMf
                      ? ko
                        ? "오프셋도 185 에서 이어서 계산"
                        : "Offsets keep counting from 185"
                      : ko
                        ? "마지막 488 B (off 439) 만 MF=0"
                        : "Only last 488 B (off 439) has MF=0"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-resplit"
              x={v.pick(480, 200)}
              y={v.pick(382, 352)}
              w={v.pick(720, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "A 의 둘째 조각(off 185, MF=1) 재분할 결과"
                  : "Re-splitting A's frag 2 (off 185, MF=1)"
              }
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
