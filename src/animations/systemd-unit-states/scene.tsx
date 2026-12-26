"use client";

// 유닛의 상태 (OS-010): 왼쪽 줄이 멈춤, 가운데 줄이 옮겨 가는 중, 오른쪽이 돌고 있음.
// app.service 가 자리를 옮겨 다니고, 이번에 지나온 길만 불이 켜진다.
import { Block, ScenePlayer, Wire, type Point, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { PATHS, describe, scenarios, statusLine, type Active } from "./frames";

const TONE: Record<Active, Tone> = {
  inactive: "idle",
  activating: "active",
  active: "done",
  deactivating: "focus",
  failed: "danger",
};
const STATES = Object.keys(TONE) as Active[];

export function SystemdUnitStatesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "유닛의 상태: ACTIVE 와 SUB" : "Unit states: ACTIVE and SUB"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const at: Record<Active, Point> = {
          inactive: v.pick({ x: 180, y: 228 }, { x: 64, y: 186 }),
          activating: v.pick({ x: 480, y: 228 }, { x: 200, y: 186 }),
          active: v.pick({ x: 780, y: 228 }, { x: 336, y: 186 }),
          deactivating: v.pick({ x: 480, y: 428 }, { x: 200, y: 368 }),
          failed: v.pick({ x: 780, y: 428 }, { x: 336, y: 368 }),
        };
        const w = v.pick(196, 96);
        const h = v.pick(50, 36);
        const side = w / 2 + v.pick(4, 2);
        /** 오른쪽 면에는 상자의 두께가 있어 더 뗀다 */
        const right = w / 2 + v.pick(16, 10);
        const under = h / 2 + 4;
        const over = h / 2 + v.pick(12, 8);
        const up = v.pick(68, 48);
        const lane = v.pick(10, 7);
        /** 아래로 돌아 처음 자리로 오는 길의 높이 */
        const back = v.pick(496, 420);
        const LINES: Record<string, Point[]> = {
          "inactive>activating": [
            { x: at.inactive.x + right, y: at.inactive.y - lane },
            { x: at.activating.x - side, y: at.activating.y - lane },
          ],
          "activating>inactive": [
            { x: at.activating.x - side, y: at.activating.y + lane },
            { x: at.inactive.x + right, y: at.inactive.y + lane },
          ],
          "activating>active": [
            { x: at.activating.x + right, y: at.activating.y },
            { x: at.active.x - side, y: at.active.y },
          ],
          "active>deactivating": [
            { x: at.active.x - w * 0.3, y: at.active.y + under },
            { x: at.deactivating.x + right, y: at.deactivating.y - lane * 1.6 },
          ],
          "deactivating>inactive": [
            { x: at.deactivating.x - side, y: at.deactivating.y - lane },
            { x: at.inactive.x + w * 0.3, y: at.inactive.y + under },
          ],
          "active>failed": [
            { x: at.active.x, y: at.active.y + under },
            { x: at.failed.x, y: at.failed.y - over },
          ],
          "failed>inactive": [
            { x: at.failed.x, y: at.failed.y + under },
            { x: at.failed.x, y: back },
            { x: at.inactive.x - w * 0.2, y: back },
            { x: at.inactive.x - w * 0.2, y: at.inactive.y + under },
          ],
        };
        return (
          <>
            {PATHS.map(([from, to]) => {
              const line = LINES[`${from}>${to}`];
              const on = s.move?.from === from && s.move.to === to;
              return (
                <Wire
                  key={`${from}-${to}`}
                  from={line[0]}
                  to={line[line.length - 1]}
                  bend={line.slice(1, -1)}
                  active={on}
                  tone={on ? TONE[to] : undefined}
                  arrow
                />
              );
            })}
            {STATES.map((name) => (
              <Block
                key={name}
                {...at[name]}
                w={w}
                h={h}
                size={v.pick(20, 13)}
                label={name}
                tone={s.active === name ? TONE[name] : "dark"}
              />
            ))}
            <Block
              key="token"
              x={at[s.active].x}
              y={at[s.active].y - up}
              w={v.pick(180, s.active === "deactivating" ? 116 : 96)}
              h={v.pick(62, 44)}
              size={v.pick(20, 13.5)}
              label="app.service"
              sub={`(${s.sub})`}
              tone={TONE[s.active]}
              lift
            />
            <Block
              key="status"
              x={v.cx}
              y={v.pick(76, 62)}
              w={v.pick(520, 340)}
              h={v.pick(52, 40)}
              size={v.pick(22, 14)}
              depth={v.pick(8, 6)}
              label={statusLine(s)}
              tone={s.look ? "focus" : "dark"}
              lift={s.look}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
