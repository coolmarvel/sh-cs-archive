"use client";

// 깊이 우선 탐색 (DSA-002). 파랑이 지금 서 있는 곳, 보라가 온 길, 초록이 다 보고 나온 곳이다.
import { ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { EXIT, MAZE, START } from "../bfs-on-a-grid/frames";
import type { Cell } from "../bfs-on-a-grid/grid";
import { gridActors } from "../bfs-on-a-grid/grid-actors";
import { describe, scenarios, type DownState } from "./frames";
import { mapActors, standTone } from "./path-actors";

function drawMap(s: DownState, v: StageView) {
  return (
    <>
      {mapActors(v, s, {
        cx: v.cx,
        cy: v.cy,
        col: v.pick(210, 104),
        row: v.pick(150, 132),
        w: v.pick(82, 52),
        h: v.pick(72, 50),
      })}
    </>
  );
}

function drawMaze(s: DownState, v: StageView) {
  const tone: (x: Cell) => Tone = standTone(s);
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
        label: (x) => (x === START ? "S" : x === EXIT ? "E" : undefined),
        lift: (x) => s.path[s.path.length - 1] === x,
      })}
    </>
  );
}

export function DfsOneWayDownScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "막힐 때까지 가고 되돌아오기" : "Go until stuck, then step back"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "maze" ? drawMaze(s, v) : drawMap(s, v))}
    </ScenePlayer>
  );
}
