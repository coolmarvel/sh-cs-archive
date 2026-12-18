"use client";

// 창 크기 조절 (NET-014): 위는 창 칸의 비트, 가운데는 창과 속도, 아래는 길에 실린 양.
// 배율 8 은 비트 줄 오른쪽에 0 여덟 개가 붙는 것으로 보인다.
import { Block, Device, Gauge, ScenePlayer, spread, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { FIELD_BITS, ROAD, describe, mb, mbit, scenarios } from "./frames";

export function WindowScalingScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "16비트 창과 배율" : "A 16-bit window and its scale"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const total = FIELD_BITS + s.shift;
        const cell = v.pick(30, 36);
        const gap = v.pick(34.5, 42);
        const bitsY = v.pick(96, 66);
        /** 비트 i 의 자리. 넓은 화면은 한 줄, 좁은 화면은 여덟씩 */
        const bit = (i: number): Point =>
          v.pick<Point>(
            { x: spread(v.cx, total, gap, i), y: bitsY },
            { x: spread(v.cx, 8, gap, i % 8), y: bitsY + Math.floor(i / 8) * gap },
          );
        const midY = v.pick(226, 238);
        const roadY = v.pick(402, 370);
        const pc = v.pick(118, 46);
        const server = v.pick(842, 354);
        const both = s.speed !== null;
        const boxW = v.pick(270, 166);
        const synced = s.scale === "syn";
        return (
          <>
            {Array.from({ length: total }, (_, i) => (
              <Block
                key={`bit-${i}`}
                {...bit(i)}
                w={cell}
                h={v.pick(44, 34)}
                tone={i < FIELD_BITS ? "violet" : "focus"}
                label={i < FIELD_BITS ? "1" : "0"}
                size={v.pick(20, 16)}
                from={{ x: bit(i).x + v.pick(60, 0), y: bit(i).y + v.pick(0, 30) }}
                after={i < FIELD_BITS ? 0 : 0.6 + (i - FIELD_BITS) * 0.1}
              />
            ))}
            <Block
              key="window"
              x={both ? spread(v.cx, 2, v.pick(310, 186), 0) : v.cx}
              y={midY}
              w={boxW}
              h={v.pick(84, 60)}
              mono={false}
              tone={s.scale === "set" ? "focus" : "violet"}
              label={s.window.toLocaleString("en-US")}
              sub={ko ? "창 (바이트)" : "window (bytes)"}
              size={v.pick(30, 22)}
              after={s.shift ? 1 : 0}
            />
            {s.speed === null ? null : (
              <Block
                key="speed"
                x={spread(v.cx, 2, v.pick(310, 186), 1)}
                y={midY}
                w={boxW}
                h={v.pick(84, 60)}
                mono={false}
                tone={s.speed < 1e8 ? "danger" : "done"}
                label={`${mbit(s.speed)} Mbit/s`}
                sub={ko ? "나오는 속도" : "resulting speed"}
                size={v.pick(30, 22)}
                after={1}
                from={{ x: v.cx, y: roadY }}
              />
            )}
            {s.road === null ? null : (
              <>
                <Device
                  key="pc"
                  kind="pc"
                  x={pc}
                  y={roadY}
                  size={v.pick(88, 50)}
                  label={ko ? "보내는 쪽" : "Sender"}
                  labelSize={v.pick(19, 14)}
                />
                <Device
                  key="server"
                  kind="server"
                  x={server}
                  y={roadY}
                  size={v.pick(88, 50)}
                  label={ko ? "받는 쪽" : "Receiver"}
                  labelSize={v.pick(19, 14)}
                />
                <Gauge
                  key="road"
                  x={v.cx}
                  y={roadY}
                  w={v.pick(540, 214)}
                  h={v.pick(40, 26)}
                  value={s.road / ROAD}
                  tone={s.road === ROAD ? "done" : "active"}
                  label={
                    ko
                      ? `길에 실린 양 ${mb(s.road)} / ${mb(ROAD)} MB`
                      : `On the road: ${mb(s.road)} / ${mb(ROAD)} MB`
                  }
                  size={v.pick(20, 14)}
                />
              </>
            )}
            {s.scale === "none" ? null : (
              <Block
                key="scale"
                x={v.cx}
                y={roadY + v.pick(64, 48)}
                w={v.pick(220, 150)}
                h={v.pick(44, 34)}
                mono={false}
                tone={synced || s.scale === "fixed" ? "focus" : "teal"}
                lift={s.scale === "fixed"}
                label={
                  s.scale === "syn"
                    ? ko
                      ? "SYN: 배율 8"
                      : "SYN: scale 8"
                    : s.scale === "set"
                      ? ko
                        ? "배율 8"
                        : "scale 8"
                      : ko
                        ? "배율 8, 고정"
                        : "scale 8, fixed"
                }
                size={v.pick(20, 15)}
                from={{ x: server, y: roadY + v.pick(64, 48) }}
              />
            )}
          </>
        );
      }}
    </ScenePlayer>
  );
}
