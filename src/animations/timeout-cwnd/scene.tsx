"use client";

// 시간 초과와 혼잡 창 (NET-014): 가로가 시간이다. 기둥은 혼잡 창, 기둥 사이의 막대는 아무 일도 없이 기다린 시간이다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

const SPAN = 1250;

export function TimeoutCwndScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "긴 침묵과 창 1" : "A long silence and a window of 1"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const left = v.pick(104, 38);
        const right = v.pick(880, 380);
        const floor = v.pick(404, 350);
        const unit = v.pick(30, 24);
        const w = v.pick(50, 22);
        const x = (t: number) => left + ((right - left) * t) / SPAN;
        const y = (n: number) => floor - unit * (n + 0.5);
        const last = s.towers.length - 1;
        const lineY = floor - unit * (s.ssthresh ?? 0) - 1;
        const wait = s.waits.at(-1);
        const ticking = wait && s.towers.at(-1)!.at < wait.to;
        return (
          <>
            <Shelf
              key="floor"
              x={v.pick(v.cx, 197)}
              y={floor + v.pick(8, 6)}
              w={v.pick(856, 352)}
            />
            {s.waits.map((gap, i) => (
              <Gauge
                key={`wait-${i}`}
                x={(x(gap.from) + x(gap.to)) / 2}
                y={floor - v.pick(26, 20)}
                w={x(gap.to) - x(gap.from) - w - v.pick(22, 12)}
                h={v.pick(24, 16)}
                value={1}
                tone={i === s.waits.length - 1 && ticking ? "focus" : "idle"}
                label={`${gap.to - gap.from} ms`}
                size={v.pick(20, 13)}
              />
            ))}
            {s.towers.flatMap((t, i) =>
              Array.from({ length: t.cwnd }, (_, n) => (
                <Block
                  key={`b-${i}-${n}`}
                  x={x(t.at)}
                  y={y(n)}
                  w={w}
                  h={unit - 3}
                  depth={v.pick(10, 5)}
                  tone={t.lost ? "danger" : "active"}
                  from={i ? { x: x(s.towers[i - 1].at), y: y(0) } : undefined}
                  after={i > 3 ? (i - 3) * 0.5 : 0}
                />
              )),
            )}
            {s.towers.map((t, i) =>
              t.lost ? (
                <Cross
                  key={`cross-${i}`}
                  x={x(t.at)}
                  y={y(t.cwnd) - v.pick(40, 30)}
                  r={v.pick(15, 10)}
                />
              ) : null,
            )}
            {s.towers.map((t, i) => (
              <Say
                key={`cwnd-${i}`}
                x={x(t.at)}
                y={y(t.cwnd) - v.pick(6, 4)}
                text={String(t.cwnd)}
                size={i === last ? v.pick(28, 18) : v.pick(22, 15)}
                tone={i === last ? "focus" : undefined}
                mono
              />
            ))}
            {s.towers.map((t, i) =>
              v.narrow && i > 2 && i !== last ? null : (
                <Say
                  key={`time-${i}`}
                  x={x(t.at)}
                  y={floor + v.pick(38, 28)}
                  text={String(t.at)}
                  size={v.pick(18, 12)}
                  mono
                />
              ),
            )}
            <Say
              key="axis"
              x={v.pick(v.cx, 200)}
              y={floor + v.pick(68, 52)}
              text={ko ? "시간 (ms)" : "time (ms)"}
              size={v.pick(19, 14)}
            />
            <Say
              key="name"
              x={v.pick(60, 22)}
              y={v.pick(62, 44)}
              text={ko ? "혼잡 창 (조각 수)" : "congestion window (segments)"}
              size={v.pick(20, 14)}
              anchor="start"
            />
            {s.ssthresh === null ? null : (
              <>
                <Wire
                  key="line"
                  from={{ x: x(150), y: lineY }}
                  to={{ x: right + v.pick(20, 4), y: lineY }}
                  broken
                />
                <Say
                  key="threshold"
                  x={x(600)}
                  y={lineY - v.pick(18, 14)}
                  text={`ssthresh ${s.ssthresh}`}
                  size={v.pick(20, 14)}
                  tone="danger"
                />
              </>
            )}
            {ticking ? (
              <Device
                key="clock"
                kind="clock"
                x={x(600)}
                y={v.pick(150, 120)}
                size={v.pick(84, 50)}
                tone="focus"
                minutes={(wait.to - wait.from) / 20}
                label={`RTO ${wait.to - wait.from} ms`}
                labelSize={v.pick(20, 14)}
              />
            ) : null}
            {s.compare ? (
              <Pill
                key="compare"
                x={x(600)}
                y={v.pick(150, 130)}
                text={ko ? "900 ms 침묵, 창 1" : "900 ms silent, window 1"}
                tone="danger"
                size={v.pick(24, 15)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
