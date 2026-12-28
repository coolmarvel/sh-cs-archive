"use client";

// A* (DSA-003). 초록이 확정한 칸, 파랑이 이번에 확정한 칸, 보라가 값만 적은 칸, 주황이 찾은 길, 어두운 칸이 벽이다.
import { Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { gridActors } from "../bfs-on-a-grid/grid-actors";
import type { Cell } from "../bfs-on-a-grid/grid";
import type { Id } from "../graph-dots-and-lines/graph";
import { roadActors } from "../weighted-paths/road-actors";
import {
  FIELD,
  GOAL,
  START,
  THREE,
  WRONG_GUESS,
  describe,
  guess,
  scenarios,
  type AStarState,
} from "./frames";

function drawField(s: AStarState, v: StageView, ko: boolean) {
  const { settled, steps } = s.walk;
  const place = new Map(settled.map((x, i) => [x, i]));
  const tone = (x: Cell): Tone => {
    if (s.path.includes(x)) return "focus";
    const i = place.get(x);
    if (i !== undefined) return i >= s.before ? "active" : "done";
    return x in steps ? "violet" : "idle";
  };
  const label = (x: Cell) => {
    if (x === GOAL) return "G";
    if (x === START && !settled.length && s.view === "flood") return "S";
    if (!(x in steps)) return undefined;
    // 번지는 쪽은 확정한 칸의 걸음만, 어림을 더하는 쪽은 적은 칸 모두의 합을 보인다
    if (s.view === "flood") return x === START ? "S" : place.has(x) ? String(steps[x]) : undefined;
    return String(steps[x] + guess(x));
  };
  const n = settled.length;
  const dy = v.pick(70, 62);
  return (
    <>
      {gridActors(v, FIELD, {
        x: v.cx,
        y: v.pick(228, 190),
        dx: v.pick(88, 41),
        dy,
        w: v.pick(76, 36),
        h: v.pick(58, 52),
        size: v.pick(22, 16),
        tone,
        label,
        lift: (x) => (place.get(x) ?? -1) >= s.before && !s.path.length,
      })}
      <Pill
        key="count"
        x={v.cx}
        y={v.pick(228, 190) + 2.5 * dy + v.pick(38, 36)}
        size={v.pick(20, 14)}
        text={
          s.path.length
            ? ko
              ? `${s.path.length - 1}걸음, 확정한 칸 ${n}`
              : `${s.path.length - 1} steps, ${n} cells settled`
            : ko
              ? `확정한 칸 ${n}`
              : `cells settled: ${n}`
        }
        tone={s.path.length ? "focus" : n ? "active" : "idle"}
      />
    </>
  );
}

const COST: Readonly<Record<Id, number>> = { S: 0, X: 1, E: 3 };

function drawThree(s: AStarState, v: StageView, ko: boolean) {
  const w = v.pick(170, 104);
  const h = v.pick(86, 68);
  const cy = v.pick(222, 188);
  const col = v.pick(270, 130);
  const row = v.pick(190, 180);
  const at = (id: Id) => ({
    x: v.cx + (id === "S" ? -col : id === "E" ? col : 0),
    y: cy + (id === "X" ? -row / 2 : row / 2),
  });
  const end = s.done.includes("E");
  return (
    <>
      {roadActors(v, THREE, {
        at,
        w,
        h,
        size: v.pick(27, 19),
        side: { "S-X": [-0.8, -0.8], "E-X": [0.8, -0.8], "E-S": [0, 1] },
        tone: (id) =>
          s.missed && id === "X"
            ? "danger"
            : s.done.at(-1) === id
              ? "active"
              : s.done.includes(id)
                ? "done"
                : s.known.includes(id)
                  ? "violet"
                  : "idle",
        lift: (id) => s.done.at(-1) === id && !s.missed,
        sub: (id) =>
          s.known.includes(id)
            ? `${COST[id]} + ${WRONG_GUESS[id]} = ${COST[id] + WRONG_GUESS[id]}`
            : ko
              ? `어림 ${WRONG_GUESS[id]}`
              : `guess ${WRONG_GUESS[id]}`,
        line: (a, b) => {
          const direct = a === "S" && b === "E";
          if (s.missed) return { tone: direct ? "idle" : "danger", on: !direct };
          return { tone: "active", on: direct && end };
        },
      })}
      <Pill
        key="answer"
        x={v.cx}
        y={cy + row / 2 + h / 2 + v.pick(72, 62)}
        size={v.pick(20, 14)}
        text={
          s.missed
            ? ko
              ? "X 를 거치면 2, 찾은 답은 3"
              : "2 through X, but we found 3"
            : end
              ? ko
                ? "찾은 답 3"
                : "answer: 3"
              : ko
                ? "지나온 값 + 남은 어림"
                : "cost so far + guess of the rest"
        }
        tone={s.missed ? "danger" : end ? "active" : "idle"}
      />
    </>
  );
}

export function AStarScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "남은 어림을 더해 찾기" : "Searching with a guess of the rest"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "wrong" ? drawThree(s, v, ko) : drawField(s, v, ko))}
    </ScenePlayer>
  );
}
