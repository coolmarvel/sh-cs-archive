"use client";

// 빠른 재전송과 빠른 회복 (NET-014): 위 길로 자료가 가고 아래 길로 ACK 가 온다. 맨 아래는 혼잡 창의 장부다.
import {
  Block,
  Cross,
  Device,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  spread,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

const SLOTS = 8;
/** 장부 칸 수 (창의 가장 큰 값) */
const CELLS = 11;

export function FastRecoveryScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "길을 비우지 않고 고치기" : "Repairing without emptying the road"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const gap = v.pick(72, 44);
        const size = v.pick(58, 37);
        const roadY = v.pick(112, 142);
        const ackY = v.pick(208, 208);
        const pc: Point = { x: v.pick(106, 44), y: v.pick(150, 54) };
        const server: Point = { x: v.pick(854, 356), y: v.pick(150, 54) };
        const cellGap = v.pick(62, 32);
        const cellY = v.pick(392, 344);
        /** 길의 자리. 앞서 간 조각이 오른쪽에 있다 */
        const slot = (i: number): Point => ({
          x: spread(v.cx, SLOTS, gap, SLOTS - 1 - i),
          y: roadY,
        });
        const lost = s.road.findIndex((p) => p.lost);
        const base = s.cwnd - s.extra;
        return (
          <>
            <Wire
              key="data-road"
              from={{ x: slot(SLOTS - 1).x - v.pick(40, 24), y: roadY + size / 2 + v.pick(12, 8) }}
              to={{ x: slot(0).x + v.pick(46, 26), y: roadY + size / 2 + v.pick(12, 8) }}
              active={s.look === "road"}
              arrow
            />
            <Wire
              key="ack-road"
              from={{ x: slot(0).x + v.pick(40, 24), y: ackY + v.pick(34, 24) }}
              to={{ x: slot(SLOTS - 1).x - v.pick(46, 26), y: ackY + v.pick(34, 24) }}
              active={s.look === "acks"}
              tone="violet"
              arrow
            />
            <Device
              key="pc"
              kind="pc"
              {...pc}
              size={v.pick(84, 48)}
              label={ko ? "보내는 쪽" : "Sender"}
              labelSize={v.pick(19, 14)}
            />
            <Device
              key="server"
              kind="server"
              {...server}
              size={v.pick(84, 48)}
              label={ko ? "받는 쪽" : "Receiver"}
              labelSize={v.pick(19, 14)}
              tone={s.got.length ? "done" : "idle"}
            />
            {s.road.map((p, i) => (
              <Block
                key={`piece-${p.n}${p.retry ? "-again" : ""}`}
                {...slot(i)}
                w={size}
                h={size}
                tone={p.lost ? "danger" : p.retry ? "focus" : "active"}
                label={String(p.n)}
                size={v.pick(24, 16)}
                from={pc}
                after={p.retry || s.got.length ? i * 0.2 : 0}
              />
            ))}
            {lost >= 0 ? (
              <Cross
                key="cross"
                x={slot(0).x}
                y={roadY - size / 2 - v.pick(4, 2)}
                r={v.pick(16, 11)}
              />
            ) : null}
            {s.acks.map((a, i) => (
              <Block
                key={a.id}
                x={spread(v.cx, s.acks.length, v.pick(112, 80), i)}
                y={ackY}
                w={v.pick(92, 66)}
                h={v.pick(42, 30)}
                mono={false}
                tone={a.want === 1 ? "violet" : "done"}
                label={`ACK ${a.want}`}
                size={v.pick(20, 14)}
                from={server}
                after={i * 0.3}
              />
            ))}
            <Say
              key="cwnd"
              x={v.pick(140, 26)}
              y={cellY - v.pick(62, 42)}
              text={
                s.extra
                  ? ko
                    ? `혼잡 창 ${s.cwnd} = ${base} + ${s.extra}`
                    : `Congestion window ${s.cwnd} = ${base} + ${s.extra}`
                  : ko
                    ? `혼잡 창 ${s.cwnd}`
                    : `Congestion window ${s.cwnd}`
              }
              size={v.pick(24, 16)}
              tone={s.look === "cwnd" ? "focus" : undefined}
              anchor="start"
            />
            <Shelf
              key="book"
              x={v.pick(v.cx, 198)}
              y={cellY + v.pick(34, 23)}
              w={v.pick(692, 356)}
            />
            {Array.from({ length: CELLS }, (_, i) => (
              <Block
                key={`cell-${i}`}
                x={spread(v.cx, CELLS, cellGap, i)}
                y={cellY}
                w={v.pick(50, 27)}
                h={v.pick(50, 30)}
                tone="ghost"
              />
            ))}
            {Array.from({ length: s.cwnd }, (_, i) => (
              <Block
                key={`unit-${i}`}
                x={spread(v.cx, CELLS, cellGap, i)}
                y={cellY}
                w={v.pick(50, 27)}
                h={v.pick(50, 30)}
                depth={v.pick(undefined, 6)}
                tone={i < base ? "teal" : "focus"}
                from={{ x: spread(v.cx, CELLS, cellGap, i), y: cellY - v.pick(70, 40) }}
                after={i < base ? 0 : 0.5 + (i - base) * 0.15}
              />
            ))}
            {s.ssthresh === null ? null : (
              <Say
                key="ssthresh"
                x={spread(v.cx, CELLS, cellGap, (s.ssthresh - 1) / 2)}
                y={cellY + v.pick(66, 50)}
                text={`ssthresh ${s.ssthresh}`}
                size={v.pick(20, 14)}
              />
            )}
            {s.extra ? (
              <Say
                key="extra"
                x={spread(v.cx, CELLS, cellGap, base + (s.extra - 1) / 2)}
                y={cellY + v.pick(66, 50)}
                text={ko ? `같은 ACK ${s.dup}개` : `${s.dup} repeats`}
                size={v.pick(20, 14)}
                tone="focus"
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
