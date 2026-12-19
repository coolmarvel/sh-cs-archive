"use client";

// 자바 DatagramSocket 과 큰 UDP 장면 (NET-012): 65,507B(133조각)/65,508B 예외와 IP_DONTFRAGMENT 첫 전송 침묵.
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
import { describe, scenarios, type JavaUdpState } from "./frames";

export function JavaUdpAndDfScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "자바 DatagramSocket: 큰 UDP 와 IP_DONTFRAGMENT"
          : "Java DatagramSocket: large UDP and IP_DONTFRAGMENT"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: JavaUdpState, v) => {
        const a: Point = v.pick({ x: 164, y: 110 }, { x: 64, y: 94 });
        const r1: Point = v.pick({ x: 480, y: 110 }, { x: 200, y: 94 });
        const b: Point = v.pick({ x: 796, y: 110 }, { x: 336, y: 94 });
        const dsz = v.pick(64, 40);
        const off = v.pick(42, 26);

        if (s.mode === "nodf") {
          const is4k = s.step === "udp-4000";
          const isMax = s.step === "udp-65507";
          const isOver = s.step === "udp-65508";
          const isApp = s.step === "udp-app";

          const rows: readonly CardRow[] = [
            {
              name: "4000 B",
              value: ko ? "A 3조각 -> B 8조각 (수신 성공)" : "A 3 frags -> B 8 frags (OK)",
              tone: is4k ? "active" : undefined,
            },
            {
              name: "65507 B",
              value: ko ? "A 45조각 -> B 133조각 (1개 손실=전멸)" : "A 45 -> B 133 frags (fragile)",
              tone: isMax ? "focus" : undefined,
            },
            {
              name: isApp ? (ko ? "앱 분할" : "App cap") : "65508 B",
              value: isApp
                ? ko
                  ? "대안: 앱이 직접 분할 (예: EDNS 1232 B)"
                  : "Fix: app caps size (e.g. EDNS 1232 B)"
                : "EMSGSIZE -> SocketException",
              tone: isOver ? "danger" : isApp ? "done" : undefined,
            },
          ];

          return (
            <>
              <Wire
                key="w-a-r1"
                from={{ x: a.x + off, y: a.y }}
                to={{ x: r1.x - off, y: r1.y }}
                tone={isOver ? "danger" : isApp ? "done" : isMax ? "focus" : "active"}
                active={!isOver}
                arrow={!isOver}
                broken={isOver}
              />
              <Wire
                key="w-r1-b"
                from={{ x: r1.x + off, y: r1.y }}
                to={{ x: b.x - off, y: b.y }}
                tone={isApp ? "done" : isMax ? "focus" : is4k ? "active" : "idle"}
                active={!isOver}
                arrow={!isOver}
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
                kind="terminal"
                x={a.x}
                y={a.y}
                size={dsz}
                label="Java (A)"
                labelSize={v.pick(15.5, 12)}
                tone={isOver ? "danger" : isApp ? "done" : "active"}
                lift={isOver || isApp}
              />
              <Device
                key="dev-r1"
                kind="router"
                x={r1.x}
                y={r1.y}
                size={dsz}
                label="R1"
                labelSize={v.pick(15.5, 12)}
                tone={isMax ? "focus" : "teal"}
                lift={is4k || isMax}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="UDP :9999"
                labelSize={v.pick(15.5, 12)}
                tone={isApp ? "done" : is4k || isMax ? "active" : "idle"}
                lift={is4k || isMax || isApp}
              />

              {isOver ? <Cross key="x-a" x={a.x} y={a.y} r={v.pick(18, 12)} /> : null}

              <Block
                key="pkt-udp"
                x={v.narrow ? 200 : isOver ? 240 : 480}
                y={v.pick(222, 186)}
                w={v.pick(372, 312)}
                h={v.pick(54, 42)}
                depth={v.pick(7, 4)}
                tone={isOver ? "danger" : isApp ? "done" : isMax ? "focus" : "active"}
                lift
                label={
                  is4k
                    ? "send(4000 B) -> 3 -> 8 frags"
                    : isMax
                      ? "send(65507 B) -> 45 -> 133 frags"
                      : isOver
                        ? "send(65508 B) -> SocketException"
                        : ko
                          ? "UDP 앱 설계: 작은 조각 직접 관리"
                          : "UDP app: cap & chunk yourself"
                }
                sub={
                  is4k
                    ? "IP data 4008 B = 1480 + 1480 + 1048"
                    : isMax
                      ? "65535 - 20 (IP) - 8 (UDP) = 65507 B"
                      : isOver
                        ? "Message too long (OS EMSGSIZE)"
                        : "EDNS 1232 = 1280 - 40 - 8 (RFC 8900)"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-udp"
                x={v.pick(480, 200)}
                y={v.pick(382, 354)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "OpenJDK 21 DatagramSocket (DF 끔)" : "OpenJDK 21 DatagramSocket (DF off)"
                }
                rows={rows}
              />
            </>
          );
        }

        // IP_DONTFRAGMENT silent first drop trap
        const is4k = s.step === "df-4000";
        const isFirst = s.step === "df-1472-first";
        const isFn = s.step === "df-frag-needed";
        const isSecond = s.step === "df-1472-second";
        const is548 = s.step === "df-548";

        const rows: readonly CardRow[] = [
          {
            name: "1) 4KB",
            value: ko ? "첫 링크 1500 초과 -> 즉시 예외" : "> link 1500 -> throws at once",
            tone: is4k ? "danger" : undefined,
          },
          {
            name: "2) 1472",
            value: isFn
              ? "R1 drop -> Frag Needed (mtu=576)"
              : ko
                ? "send() 성공, R1 버림 -> B 미수신!"
                : "send() OK, R1 drops -> silent loss!",
            tone: isFirst || isFn ? "focus" : undefined,
          },
          {
            name: is548 ? "4) 548" : "3) 1472",
            value: is548
              ? ko
                ? "548 B (전체 576, ID 0) -> B 수신 성공"
                : "548 B (576 total, ID 0) -> OK!"
              : ko
                ? "재시도 1472 -> 캐시 576 으로 예외"
                : "Retry 1472 -> throws (pmtu 576)",
            tone: isSecond ? "danger" : is548 ? "done" : undefined,
          },
        ];

        return (
          <>
            <Wire
              key="w-a-r1"
              from={isFn ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
              to={isFn ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
              tone={isFn ? "focus" : is548 ? "done" : isFirst ? "active" : "danger"}
              active={isFirst || isFn || is548}
              arrow={isFirst || isFn || is548}
              broken={is4k || isSecond}
            />
            <Wire
              key="w-r1-b"
              from={{ x: r1.x + off, y: r1.y }}
              to={{ x: b.x - off, y: b.y }}
              tone={is548 ? "done" : "idle"}
              active={is548}
              arrow={is548}
              broken={isFirst || isFn}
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
              kind="terminal"
              x={a.x}
              y={a.y}
              size={dsz}
              label="Java (DF=1)"
              labelSize={v.pick(15.5, 12)}
              tone={is4k || isSecond ? "danger" : is548 ? "done" : "active"}
              lift={is4k || isSecond || is548}
            />
            <Device
              key="dev-r1"
              kind="router"
              x={r1.x}
              y={r1.y}
              size={dsz}
              label="R1"
              labelSize={v.pick(15.5, 12)}
              tone={isFirst || isFn ? "focus" : "teal"}
              lift={isFirst || isFn}
            />
            <Device
              key="dev-b"
              kind="server"
              x={b.x}
              y={b.y}
              size={dsz}
              label="UDP :9999"
              labelSize={v.pick(15.5, 12)}
              tone={is548 ? "done" : "idle"}
              lift={is548}
            />

            {is4k || isSecond ? <Cross key="x-local" x={a.x} y={a.y} r={v.pick(18, 12)} /> : null}
            {isFirst || isFn ? <Cross key="x-r1" x={r1.x} y={r1.y} r={v.pick(18, 12)} /> : null}

            <Block
              key="pkt-df"
              x={v.narrow ? 200 : is4k || isSecond ? 240 : is548 ? 638 : 480}
              y={v.pick(222, 186)}
              w={v.pick(372, 312)}
              h={v.pick(54, 42)}
              depth={v.pick(7, 4)}
              tone={is4k || isSecond ? "danger" : isFirst || isFn ? "focus" : "done"}
              lift
              label={
                is4k
                  ? "4000 B -> SocketException"
                  : isFirst
                    ? ko
                      ? "1차 1472 B: 예외 없이 조용히 사라짐!"
                      : "1st 1472 B: silent drop, no error!"
                    : isFn
                      ? "R1 -> A: Frag Needed (mtu=576)"
                      : isSecond
                        ? ko
                          ? "2차 1472 B -> SocketException"
                          : "2nd 1472 B -> SocketException"
                        : "548 B -> OK (548 + 8 + 20 = 576)"
              }
              sub={
                is4k
                  ? "Message too long (> local MTU 1500)"
                  : isFirst
                    ? "send() returns OK · R1 drops 1500 B"
                    : isFn
                      ? ko
                        ? "A 커널 경로 캐시에 mtu 576 기록"
                        : "A caches mtu 576 for next send"
                      : isSecond
                        ? "Message too long (cached pmtu 576)"
                        : "DF=1 · ID=0 (RFC 6864 atomic)"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-df"
              x={v.pick(480, 200)}
              y={v.pick(382, 354)}
              w={v.pick(720, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title={
                ko
                  ? "ExtendedSocketOptions.IP_DONTFRAGMENT 실험"
                  : "ExtendedSocketOptions.IP_DONTFRAGMENT lab"
              }
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
