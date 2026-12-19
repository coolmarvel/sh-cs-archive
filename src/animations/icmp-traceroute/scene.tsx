"use client";

// 리눅스 traceroute 장면 (NET-010): TTL 1, 2, 3 UDP 탐침과 Time Exceeded / Port Unreachable.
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
import { describe, scenarios, type IcmpTraceState } from "./frames";

function hopRows(s: IcmpTraceState, ko: boolean): readonly CardRow[] {
  const h1Done = s.step !== "t1-send";
  const h2Done = s.step === "t2-r2" || s.step === "t3-send" || s.step === "t3-b";
  const h3Done = s.step === "t3-b";
  return [
    {
      name: ko ? "1홉" : "Hop 1",
      value: h1Done
        ? "10.0.1.1 (Time Exceeded 11/0 · :33434)"
        : ko
          ? "탐침 중 (TTL 1 · UDP :33434)"
          : "Probing (TTL 1, UDP :33434)",
      tone: s.step === "t1-r1" ? "focus" : h1Done ? "teal" : "active",
    },
    {
      name: ko ? "2홉" : "Hop 2",
      value: h2Done
        ? "10.0.2.2 (Time Exceeded 11/0 · :33435)"
        : s.step === "t2-send"
          ? ko
            ? "탐침 중 (TTL 2 · UDP :33435)"
            : "Probing (TTL 2, UDP :33435)"
          : "-",
      tone:
        s.step === "t2-r2"
          ? "focus"
          : h2Done
            ? "teal"
            : s.step === "t2-send"
              ? "active"
              : undefined,
    },
    {
      name: ko ? "3홉" : "Hop 3",
      value: h3Done
        ? "10.0.3.10 (Port Unreachable 3/3 · :33436)"
        : s.step === "t3-send"
          ? ko
            ? "탐침 중 (TTL 3 · UDP :33436)"
            : "Probing (TTL 3, UDP :33436)"
          : "-",
      tone: h3Done ? "done" : s.step === "t3-send" ? "active" : undefined,
    },
  ];
}

export function IcmpTracerouteScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "리눅스 traceroute: Time Exceeded 와 Port Unreachable"
          : "Linux traceroute: Time Exceeded and Port Unreachable"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: IcmpTraceState, v) => {
        const a: Point = v.pick({ x: 135, y: 114 }, { x: 52, y: 66 });
        const r1: Point = v.pick({ x: 365, y: 114 }, { x: 150, y: 66 });
        const r2: Point = v.pick({ x: 595, y: 114 }, { x: 250, y: 66 });
        const b: Point = v.pick({ x: 825, y: 114 }, { x: 348, y: 66 });
        const dsz = v.pick(62, 38);
        const off = v.pick(40, 24);

        const isT1S = s.step === "t1-send";
        const isT1R = s.step === "t1-r1";
        const isT2S = s.step === "t2-send";
        const isT2R = s.step === "t2-r2";
        const isT3S = s.step === "t3-send";
        const isT3B = s.step === "t3-b";
        const returning = isT1R || isT2R || isT3B;

        return (
          <>
            <Wire
              key="w-a-r1"
              from={returning ? { x: r1.x - off, y: r1.y } : { x: a.x + off, y: a.y }}
              to={returning ? { x: a.x + off, y: a.y } : { x: r1.x - off, y: r1.y }}
              tone={isT3B ? "done" : isT1R || isT2R ? "focus" : "active"}
              active
              arrow
            />
            <Wire
              key="w-r1-r2"
              from={isT2R || isT3B ? { x: r2.x - off, y: r2.y } : { x: r1.x + off, y: r1.y }}
              to={isT2R || isT3B ? { x: r1.x + off, y: r1.y } : { x: r2.x - off, y: r2.y }}
              tone={isT3B ? "done" : isT2R ? "focus" : isT2S || isT3S ? "active" : "idle"}
              active={isT2S || isT2R || isT3S || isT3B}
              arrow={isT2S || isT2R || isT3S || isT3B}
              dim={isT1S || isT1R}
            />
            <Wire
              key="w-r2-b"
              from={isT3B ? { x: b.x - off, y: b.y } : { x: r2.x + off, y: r2.y }}
              to={isT3B ? { x: r2.x + off, y: r2.y } : { x: b.x - off, y: b.y }}
              tone={isT3B ? "done" : isT3S ? "active" : "idle"}
              active={isT3S || isT3B}
              arrow={isT3S || isT3B}
              dim={!isT3S && !isT3B}
            />

            <Device
              key="dev-a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={dsz}
              label="A (.1.10)"
              labelSize={v.pick(16, 12)}
              tone={isT3B ? "done" : "active"}
              lift={isT1S || isT2S || isT3S || isT3B}
            />
            <Device
              key="dev-r1"
              kind="router"
              x={r1.x}
              y={r1.y}
              size={dsz}
              label="R1 (.1.1)"
              labelSize={v.pick(16, 12)}
              tone={isT1R ? "focus" : "teal"}
              lift={isT1R}
            />
            <Device
              key="dev-r2"
              kind="router"
              x={r2.x}
              y={r2.y}
              size={dsz}
              label="R2 (.2.2)"
              labelSize={v.pick(16, 12)}
              tone={isT2R ? "focus" : "teal"}
              lift={isT2R}
              dim={isT1S || isT1R}
            />
            <Device
              key="dev-b"
              kind="server"
              x={b.x}
              y={b.y}
              size={dsz}
              label="B (.3.10)"
              labelSize={v.pick(16, 12)}
              tone={isT3B ? "done" : isT3S ? "active" : "idle"}
              lift={isT3B}
              dim={!isT3S && !isT3B}
            />

            {isT1R ? <Cross key="x-r1" x={r1.x} y={r1.y} r={v.pick(16, 11)} /> : null}
            {isT2R ? <Cross key="x-r2" x={r2.x} y={r2.y} r={v.pick(16, 11)} /> : null}

            <Block
              key="pkt-tr"
              x={v.narrow ? 200 : isT1S || isT1R ? 250 : isT2S || isT2R ? 480 : 620}
              y={v.pick(228, 152)}
              w={v.pick(348, 308)}
              h={v.pick(54, 42)}
              depth={v.pick(7, 4)}
              tone={isT3B ? "done" : isT1R || isT2R ? "focus" : "active"}
              lift
              label={
                isT1S
                  ? "UDP :33434 (TTL 1 · 60 B)"
                  : isT1R
                    ? "Time Exceeded (11, 0) · 88 B"
                    : isT2S
                      ? "UDP :33435 (TTL 2 -> 1)"
                      : isT2R
                        ? "Time Exceeded (11, 0) · 88 B"
                        : isT3S
                          ? "UDP :33436 (TTL 3 -> 1)"
                          : "Port Unreachable (3, 3) · 88 B"
              }
              sub={
                isT1S
                  ? "A -> B · DF=0"
                  : isT1R
                    ? "10.0.1.1 -> A · quoted TTL=1, :33434"
                    : isT2S
                      ? "A -> R1 -> R2 · DF=0"
                      : isT2R
                        ? "10.0.2.2 -> A · quoted TTL=1, :33435"
                        : isT3S
                          ? ko
                            ? "목적지 B 도착 (포트 닫힘)"
                            : "Reaches B (port closed)"
                          : "10.0.3.10 -> A · quoted :33436"
              }
              mono
              size={v.pick(15.5, 12)}
            />

            <Card
              key="card-tr"
              x={v.pick(480, 200)}
              y={v.pick(384, 318)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={
                ko ? "A 의 traceroute -n -q 1 10.0.3.10 결과" : "traceroute -n -q 1 10.0.3.10 on A"
              }
              rows={hopRows(s, ko)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
