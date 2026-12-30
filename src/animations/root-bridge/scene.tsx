"use client";

// 루트 뽑기 (NET-017): 고리로 이은 스위치 셋. 스위치에 붙은 이름표가 제가 아는 루트, 선 위의 상자가 알림(BPDU)이다.
// 색은 누구를 루트라고 하는지다: S1 보라, S2 청록, S3 주황. 가운데 표는 스위치마다의 번호다.
import { Block, Board, scene, type Point } from "@/components/stage";
import { Ring, Words, crossing, ringPlaces } from "../switch-loop/ring-art";
import { LINKS, SWITCHES, type SwitchId } from "../switch-loop/ring";
import { ROOT_TONE, claim } from "./claim";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "루트 뽑기: 가장 작은 번호", en: "Electing the root: the smallest ID" },
  { scenarios, describe },
  (s, v, ko) => {
    const at = ringPlaces(v);
    const tag = v.pick({ w: 132, h: 42 }, { w: 84, h: 28 });
    const plate: Record<SwitchId, Point> = v.pick(
      { 1: { x: 480, y: 98 }, 2: { x: 104, y: at.sw[2].y }, 3: { x: 856, y: at.sw[3].y } },
      { 1: { x: 200, y: 68 }, 2: { x: 64, y: 374 }, 3: { x: 336, y: 374 } },
    );
    const words = s.notes.map((n) => claim(n, ko));
    return (
      <>
        <Ring
          v={v}
          links={LINKS}
          hosts={[]}
          lit={crossing(words)}
          tones={Object.fromEntries(
            SWITCHES.map((n) => [
              n,
              s.judges.includes(n) || (s.settled && s.belief[n] === n) ? "active" : "idle",
            ]),
          )}
          lifted={s.settled ? SWITCHES.filter((n) => s.belief[n] === n) : s.judges}
        />
        <Board
          key="ids"
          {...at.inside}
          size={v.pick(18, 12)}
          cols={[
            { label: ko ? "스위치" : "Switch", w: v.pick(84, 46) },
            { label: ko ? "우선순위" : "Priority", w: v.pick(118, 62) },
            { label: "MAC", w: v.pick(84, 44) },
          ]}
          rows={SWITCHES.map((n) => ({
            key: `s${n}`,
            cells: [`S${n}`, String(s.ids[n].priority), String(s.ids[n].mac)],
            tone: s.row === n ? ROOT_TONE[n] : "dark",
            lift: s.row === n,
          }))}
        />
        {SWITCHES.map((n) => {
          const root = s.belief[n];
          return (
            <Block
              key={`plate-${n}`}
              {...plate[n]}
              {...tag}
              size={v.pick(18, 13)}
              label={
                root === n
                  ? ko
                    ? "내가 루트"
                    : "I am root"
                  : ko
                    ? `루트는 S${root}`
                    : `Root: S${root}`
              }
              mono={false}
              tone={ROOT_TONE[root]}
              lift={s.judges.includes(n)}
            />
          );
        })}
        <Words v={v} words={words} />
      </>
    );
  },
);
