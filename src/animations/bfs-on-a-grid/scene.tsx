"use client";

// 미로와 격자 (DSA-001). 어두운 칸이 벽이다. 주황은 방금 번진 칸, 초록은 거리를 적은 칸, 보라는 되돌아온 길, 파랑은 지금 보는 칸이다.
import { ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { DIST, EXIT, MAZE, START, describe, scenarios, type MazeState } from "./frames";
import type { Cell } from "./grid";
import { gridActors } from "./grid-actors";

function draw(s: MazeState, v: StageView) {
  const known = (x: Cell) => (DIST.get(x) ?? Infinity) <= s.reach;
  const tone = (x: Cell): Tone => {
    if (s.path.includes(x)) return "violet";
    if (s.at === x) return "active";
    if (s.near.includes(x)) return "done";
    if (s.view === "spread" && DIST.get(x) === s.reach) return "focus";
    if (known(x)) return "done";
    return "idle";
  };
  return (
    <>
      {gridActors(v, MAZE, {
        x: v.cx,
        y: v.cy,
        dx: v.pick(98, 53),
        dy: v.pick(84, 60),
        w: v.pick(88, 48),
        h: v.pick(74, 54),
        size: v.pick(27, 18),
        tone,
        label: (x) =>
          known(x) ? String(DIST.get(x)) : x === START ? "S" : x === EXIT ? "E" : undefined,
        lift: (x) => s.at === x || (s.view === "path" && s.path[s.path.length - 1] === x),
        dim: (x) => s.view === "path" && !s.path.includes(x),
      })}
    </>
  );
}

export function BfsOnAGridScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "칸에서 칸으로 번지는 거리" : "Distances spreading from cell to cell"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v)}
    </ScenePlayer>
  );
}
