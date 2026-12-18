"use client";

// 받는 창 (NET-014): 위는 번호가 매겨진 바이트 줄과 그 위로 미끄러지는 틀, 아래는 받는 버퍼와 앱.
// 조각은 줄에서 버퍼로, 버퍼에서 앱으로 옮겨 간다. 떠난 자리에는 번호만 남는다.
import {
  Block,
  Device,
  Pill,
  Pointer,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  spread,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CAPACITY, SEG, SEGMENTS, describe, first, scenarios } from "./frames";

export function ReceiveWindowScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "바이트 번호 위로 미끄러지는 받는 창" : "The receive window slides over the bytes"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const gap = v.pick(84, 40);
        const size = v.pick(75, 36);
        const stripY = v.pick(188, 158);
        const bufferY = v.pick(384, 334);
        const bufferX = v.pick(290, 114);
        const app: Point = { x: v.pick(756, 322), y: v.pick(374, 326) };
        const strip = (i: number): Point => ({ x: spread(v.cx, SEGMENTS, gap, i), y: stripY });
        /** 조각 i 의 왼쪽 금 */
        const edge = (i: number) => strip(i).x - gap / 2;
        const slot = (i: number): Point => ({
          x: spread(bufferX, CAPACITY, v.pick(88, 44), i),
          y: bufferY,
        });
        const left = (s.ack - 1) / SEG;
        const width = s.window / SEG;
        const frameW = Math.max(width * gap, v.pick(16, 10));
        const frameX = edge(left) + (width * gap) / 2;
        const closed = s.window === 0;
        return (
          <>
            {s.view === "bytes" ? null : (
              <Zone
                key="frame"
                x={frameX}
                y={stripY}
                w={frameW}
                h={size + v.pick(38, 26)}
                tone={closed ? "danger" : "focus"}
                on
              />
            )}
            <Shelf
              key="shelf"
              x={bufferX}
              y={bufferY + size / 2 + v.pick(8, 7)}
              w={v.pick(368, 180)}
              tone={closed ? "danger" : "dark"}
            />
            {Array.from({ length: CAPACITY }, (_, i) => (
              <Block key={`slot-${i}`} {...slot(i)} w={size} h={size} tone="ghost" />
            ))}
            <Say
              key="buffer"
              x={bufferX}
              y={bufferY + size / 2 + v.pick(42, 32)}
              text={ko ? "받는 버퍼 4000" : "Receive buffer, 4000"}
              size={v.pick(20, 14)}
            />
            <Wire
              key="read"
              from={{ x: slot(CAPACITY - 1).x + v.pick(60, 28), y: bufferY }}
              to={{ x: app.x - v.pick(60, 34), y: bufferY }}
              active={s.moved === "right"}
              tone="done"
              arrow
            />
            {Array.from({ length: SEGMENTS }, (_, i) =>
              i < left ? (
                <Block
                  key={`number-${i}`}
                  {...strip(i)}
                  w={size}
                  h={size}
                  tone="ghost"
                  label={String(first(i))}
                  size={v.pick(20, 13)}
                />
              ) : null,
            )}
            {Array.from({ length: SEGMENTS }, (_, i) => {
              const inBuffer = s.buffer.indexOf(i);
              const gone = i < s.read;
              const inFrame = s.view !== "bytes" && i >= left && i < left + width;
              const where = gone ? app : inBuffer >= 0 ? slot(CAPACITY - 1 - inBuffer) : strip(i);
              return (
                <Block
                  key={`piece-${i}`}
                  {...where}
                  w={gone ? v.pick(40, 24) : size}
                  h={gone ? v.pick(40, 24) : size}
                  tone={gone ? "done" : inBuffer >= 0 ? "violet" : inFrame ? "active" : "idle"}
                  label={gone ? undefined : String(first(i))}
                  size={v.pick(20, 13)}
                  after={(i % 4) * 0.16}
                />
              );
            })}
            <Device
              key="app"
              kind="terminal"
              x={app.x}
              y={app.y}
              size={v.pick(104, 60)}
              tone={s.read ? "done" : "idle"}
              label={
                ko
                  ? v.pick(`앱이 읽은 바이트 ${s.read * SEG}`, `앱이 읽음 ${s.read * SEG}`)
                  : v.pick(`App has read ${s.read * SEG}`, `App read ${s.read * SEG}`)
              }
              labelSize={v.pick(20, 14)}
            />
            {s.view === "bytes" ? null : (
              <Pointer
                key="left"
                x={strip(left).x}
                y={stripY - size / 2 - v.pick(26, 18)}
                side="above"
                label={
                  s.view === "frame"
                    ? `ACK ${s.ack}`
                    : ko
                      ? v.pick("도착이 민다", "도착")
                      : v.pick("pushed by arrivals", "arrivals")
                }
                mono={s.view === "frame" || !ko}
                size={v.pick(20, 13)}
                tone={s.moved === "left" ? "focus" : "teal"}
              />
            )}
            {s.view === "edges" ? (
              <Pointer
                key="right"
                x={strip(left + width - 1).x}
                y={stripY - size / 2 - v.pick(26, 18)}
                side="above"
                label={ko ? v.pick("읽기가 민다", "읽기") : v.pick("by reads", "reads")}
                mono={!ko}
                size={v.pick(20, 13)}
                tone="done"
              />
            ) : null}
            {s.view === "bytes" ? null : (
              <Pill
                key="window"
                x={frameX}
                y={stripY + size / 2 + v.pick(44, 32)}
                text={ko ? `창 ${s.window}` : `window ${s.window}`}
                tone={closed ? "danger" : "focus"}
                size={v.pick(20, 14)}
              />
            )}
          </>
        );
      }}
    </ScenePlayer>
  );
}
