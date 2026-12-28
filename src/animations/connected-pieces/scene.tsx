"use client";

// 이어진 덩어리 세기 (DSA-002). 색이 덩어리의 번호다: 1 파랑, 2 보라, 3 주황, 4 청록, 5 초록. 회색은 아직 번호가 없는 곳이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  spread,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { graphActors } from "../graph-dots-and-lines/graph-actors";
import type { Id } from "../graph-dots-and-lines/graph";
import { gridActors } from "../bfs-on-a-grid/grid-actors";
import { open } from "../bfs-on-a-grid/grid";
import {
  DOTS,
  GROWTH,
  ISLANDS,
  PARTS,
  PIECES,
  SEA,
  WIDER,
  describe,
  scenarios,
  type PieceState,
} from "./frames";

const COLORS: readonly Exclude<Tone, "ghost" | "dark">[] = [
  "active",
  "violet",
  "focus",
  "teal",
  "done",
];

const numberOf = (all: readonly (readonly Id[])[], found: number, x: Id) => {
  const i = all.findIndex((p) => p.includes(x));
  return i >= 0 && i < found ? i : null;
};

/** 여덟 곳의 자리: 가로, 세로 칸 */
const SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  A: [0, 0],
  B: [0.95, 0.35],
  C: [0, 1],
  D: [2, 0],
  E: [2, 1],
  F: [3, 0],
  G: [4, 0.5],
  H: [3, 1],
};

function drawNumbers(s: PieceState, v: StageView, ko: boolean) {
  const w = v.pick(92, 58);
  const h = v.pick(76, 60);
  const row = v.pick(190, 172);
  const foot = v.pick(84, 72);
  const top = (v.h - (row + h + foot)) / 2 + h / 2;
  const at = (id: Id): Point => ({
    x: v.cx + (SPOT[id][0] - 2) * v.pick(178, 80),
    y: top + SPOT[id][1] * row,
  });
  const n = (id: Id) => numberOf(PIECES, s.found, id);
  return (
    <>
      {graphActors(v, PARTS.dots, PARTS.lines, {
        at,
        w,
        h,
        size: v.pick(25, 18),
        tone: (id) => (n(id) === null || (s.ask && !s.ask.includes(id)) ? "idle" : COLORS[n(id)!]),
        sub: (id) => (n(id) === null ? undefined : String(n(id)! + 1)),
        lift: (id) => s.ask?.includes(id) ?? n(id) === s.found - 1,
        line: (a) => {
          const k = n(a);
          return {
            tone: k === null || s.ask ? "idle" : COLORS[k],
            on: k !== null && k === s.found - 1 && !s.ask,
          };
        },
      })}
      <Pill
        key="count"
        x={v.cx}
        y={top + row + h / 2 + v.pick(60, 50)}
        size={v.pick(20, 14)}
        text={
          s.ask
            ? ko
              ? "A 와 C 는 이어졌고, A 와 D 는 아니다"
              : "A and C: connected. A and D: not"
            : ko
              ? `지금까지 찾은 덩어리 ${s.found}`
              : `pieces so far: ${s.found}`
        }
        tone={s.found === PIECES.length ? "done" : "idle"}
      />
    </>
  );
}

function drawIslands(s: PieceState, v: StageView, ko: boolean) {
  const dx = v.pick(94, 52);
  const dy = v.pick(74, 60);
  const foot = v.pick(62, 54);
  const y = v.cy - foot / 2 + v.pick(4, 2);
  const all = s.wide ? WIDER : ISLANDS;
  const land = open(SEA.cols, SEA.rows);
  const n = (x: Id) => numberOf(all, s.found, x);
  return (
    <>
      {gridActors(v, land, {
        x: v.cx,
        y,
        dx,
        dy,
        w: dx - v.pick(8, 5),
        h: dy - v.pick(9, 7),
        tone: (x) => (SEA.walls.has(x) ? "dark" : n(x) === null ? "idle" : COLORS[n(x)!]),
        label: (x) => (n(x) === null ? undefined : String(n(x)! + 1)),
        dim: (x) => SEA.walls.has(x),
      })}
      <Pill
        key="count"
        x={v.cx}
        y={y + 2 * dy + dy / 2 + v.pick(42, 36)}
        size={v.pick(20, 14)}
        text={
          s.wide
            ? ko
              ? `비스듬한 칸까지 치면 섬 ${s.found}`
              : `islands with diagonals: ${s.found}`
            : ko
              ? `지금까지 센 섬 ${s.found}`
              : `islands so far: ${s.found}`
        }
        tone={s.found >= 4 ? "done" : "idle"}
      />
    </>
  );
}

function short(n: number, ko: boolean): string {
  if (n < 1000) return String(n);
  if (ko) return n < 20_000 ? "1만 1천" : `${Math.round(n / 10_000)}만`;
  return n < 1_000_000 ? `${Math.round(n / 1000)}k` : `${n / 1_000_000}M`;
}

function drawGrowth(s: PieceState, v: StageView, ko: boolean) {
  const step = v.pick(136, 62);
  const w = v.pick(100, 50);
  const tall = v.pick(270, 220);
  const base = v.cy + v.pick(156, 132);
  return (
    <>
      <Say
        key="title"
        x={v.cx}
        y={base - tall - v.pick(76, 60)}
        size={v.pick(20, 14)}
        text={
          ko ? "점 백만 개에서 가장 큰 덩어리의 크기" : "the biggest piece among a million dots"
        }
        dim
      />
      <Shelf key="floor" x={v.cx} y={base + 6} w={GROWTH.length * step + v.pick(10, 4)} />
      {GROWTH.map(([lines, big], i) => {
        const x = spread(v.cx, GROWTH.length, step, i);
        const h = Math.max(v.pick(8, 6), (big / DOTS) * tall);
        const shown = i < s.found;
        const now = i === s.found - 1;
        return shown ? (
          <Block
            key={`bar${lines}`}
            x={x}
            y={base - h / 2}
            w={w}
            h={h}
            depth={v.pick(8, 5)}
            tone={now ? "active" : "idle"}
          />
        ) : null;
      })}
      {GROWTH.map(([lines, big], i) =>
        i < s.found ? (
          <Say
            key={`big${lines}`}
            x={spread(v.cx, GROWTH.length, step, i)}
            y={base - Math.max(v.pick(8, 6), (big / DOTS) * tall) - v.pick(28, 21)}
            size={v.pick(20, 13)}
            text={short(big, ko)}
            tone={i === s.found - 1 ? "active" : "idle"}
          />
        ) : null,
      )}
      {GROWTH.map(([lines], i) => (
        <Say
          key={`lines${lines}`}
          x={spread(v.cx, GROWTH.length, step, i)}
          y={base + v.pick(36, 30)}
          size={v.pick(18, 13)}
          text={short(lines, ko)}
          dim={i >= s.found}
        />
      ))}
      <Say
        key="axis"
        x={v.cx}
        y={base + v.pick(66, 54)}
        size={v.pick(18, 13)}
        text={ko ? "그은 선의 수" : "lines drawn"}
        dim
      />
    </>
  );
}

export function ConnectedPiecesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "이어진 덩어리 세기" : "Counting connected pieces"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "number"
          ? drawNumbers(s, v, ko)
          : s.view === "islands"
            ? drawIslands(s, v, ko)
            : drawGrowth(s, v, ko)
      }
    </ScenePlayer>
  );
}
