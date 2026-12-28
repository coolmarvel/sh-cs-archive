"use client";

// 깊은 쪽과 넓은 쪽 (DSA-002). 파랑이 너비 우선, 보라가 깊이 우선이 찾은 길이거나 들고 있는 곳이고, 초록이 다 본 곳이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { graphActors } from "../graph-dots-and-lines/graph-actors";
import type { Id } from "../graph-dots-and-lines/graph";
import { gridActors } from "../bfs-on-a-grid/grid-actors";
import { EXIT, MAZE, START } from "../bfs-on-a-grid/frames";
import { AVERAGE, CHAIN, TREE, describe, scenarios, type CompareState } from "./frames";

const nameOf = (way: CompareState["way"], ko: boolean) =>
  way === "wide" ? (ko ? "너비 우선" : "breadth-first") : ko ? "깊이 우선" : "depth-first";

function drawPath(s: CompareState, v: StageView, ko: boolean) {
  const dx = v.pick(97, 52);
  const dy = v.pick(76, 62);
  const y = v.cy - v.pick(26, 24);
  const tone = s.way === "wide" ? "active" : "violet";
  return (
    <>
      {gridActors(v, MAZE, {
        x: v.cx,
        y,
        dx,
        dy,
        w: dx - v.pick(8, 5),
        h: dy - v.pick(9, 7),
        tone: (x) => (s.path.includes(x) ? tone : "idle"),
        label: (x) => {
          if (x === START) return "S";
          if (x === EXIT) return "E";
          const i = s.path.indexOf(x);
          return i > 0 ? String(s.way === "wide" ? s.path.length - 1 - i : i) : undefined;
        },
      })}
      <Pill
        key="steps"
        x={v.cx}
        y={y + 2.5 * dy + v.pick(40, 36)}
        size={v.pick(20, 14)}
        text={
          ko
            ? `${nameOf(s.way, ko)}: ${s.path.length - 1}걸음`
            : `${nameOf(s.way, ko)}: ${s.path.length - 1} steps`
        }
        tone={tone}
      />
    </>
  );
}

function drawAverage(v: StageView, ko: boolean) {
  const w = v.pick(300, 168);
  const h = v.pick(140, 116);
  const step = v.pick(360, 188);
  return (
    <>
      <Say
        key="title"
        x={v.cx}
        y={v.cy - v.pick(136, 116)}
        size={v.pick(21, 14)}
        text={ko ? "찾은 길의 평균 길이" : "average length of the path found"}
        dim
      />
      {(["wide", "deep"] as const).map((way, i) => (
        <Block
          key={way}
          x={v.cx + (i - 0.5) * step}
          y={v.cy + v.pick(8, 6)}
          w={w}
          h={h}
          depth={v.pick(11, 7)}
          size={v.pick(34, 21)}
          label={way === "wide" ? String(AVERAGE.wide) : AVERAGE.deep.toLocaleString("en-US")}
          sub={nameOf(way, ko)}
          tone={way === "wide" ? "active" : "violet"}
        />
      ))}
      <Say
        key="unit"
        x={v.cx}
        y={v.cy + v.pick(136, 112)}
        size={v.pick(18, 13)}
        text={ko ? "점 만 개, 선 5만 개" : "10,000 dots, 50,000 lines"}
        dim
      />
    </>
  );
}

function drawHold(s: CompareState, v: StageView, ko: boolean) {
  const chain = s.graph === "chain";
  const g = chain ? CHAIN : TREE;
  const w = chain ? v.pick(70, 58) : v.pick(46, 38);
  const h = chain ? v.pick(62, 52) : v.pick(46, 40);
  const row = v.pick(94, 82);
  const y = chain ? v.cy - v.pick(30, 24) : v.cy - v.pick(32, 28) - 1.5 * row;
  const at = (id: Id): Point => {
    const n = Number(id);
    if (chain) {
      // 좁은 화면에서는 네 곳씩 두 줄로 접는다
      if (!v.narrow) return { x: v.cx + (n - 4.5) * 106, y };
      const upper = n <= 4;
      return {
        x: v.cx + (upper ? n - 2.5 : 6.5 - n) * 92,
        y: y + (upper ? -56 : 56),
      };
    }
    const depth = Math.floor(Math.log2(n));
    const count = 2 ** depth;
    const span = v.pick(816, 376);
    return { x: v.cx + ((n - count + 0.5) / count - 0.5) * span, y: y + depth * row };
  };
  const tone = s.way === "wide" ? "active" : "violet";
  const foot = chain ? y + v.pick(118, 142) : y + 3 * row + h / 2 + v.pick(52, 46);
  return (
    <>
      {graphActors(v, g.dots, g.lines, {
        at,
        w,
        h,
        size: v.pick(20, 14),
        tone: (id) => (s.held.includes(id) ? tone : s.done.includes(id) ? "done" : "idle"),
        lift: (id) => s.held.includes(id),
      })}
      <Pill
        key="held"
        x={v.cx}
        y={foot}
        size={v.pick(20, 14)}
        text={
          ko
            ? `${nameOf(s.way, ko)}: 많아야 ${s.held.length}`
            : `${nameOf(s.way, ko)}: ${s.held.length} at most`
        }
        tone={tone}
      />
    </>
  );
}

interface Verdict {
  ko: string;
  en: string;
  tone: Exclude<Tone, "ghost" | "dark">;
}

/** 할 일, 너비 우선, 깊이 우선 */
const JOBS: readonly (readonly [name: Omit<Verdict, "tone">, wide: Verdict, deep: Verdict])[] = [
  [
    { ko: "가장 적게 건너기", en: "fewest steps" },
    { ko: "늘 찾는다", en: "always", tone: "done" },
    { ko: "운에 달렸다", en: "by luck", tone: "danger" },
  ],
  [
    { ko: "닿는 곳, 덩어리", en: "reach, pieces" },
    { ko: "된다", en: "yes", tone: "done" },
    { ko: "된다", en: "yes", tone: "done" },
  ],
  [
    { ko: "안쪽이 끝난 때", en: "inside finished?" },
    { ko: "모른다", en: "no idea", tone: "danger" },
    { ko: "나올 때 안다", en: "on leaving", tone: "done" },
  ],
  [
    { ko: "적게 들고 있기", en: "holds less" },
    { ko: "길쭉할 때", en: "if long", tone: "active" },
    { ko: "넓을 때", en: "if wide", tone: "violet" },
  ],
];

function drawJobs(s: CompareState, v: StageView, ko: boolean) {
  const nameW = v.pick(280, 150);
  const cellW = v.pick(210, 108);
  const gap = v.pick(18, 8);
  const h = v.pick(66, 56);
  const step = h + v.pick(20, 18);
  const total = nameW + 2 * cellW + 2 * gap;
  const left = v.cx - total / 2;
  const x = [
    left + nameW / 2,
    left + nameW + gap + cellW / 2,
    left + nameW + 2 * gap + cellW * 1.5,
  ];
  const top = v.cy - 1.5 * step + v.pick(18, 14);
  const y = (i: number) => top + i * step;
  return (
    <>
      {(["wide", "deep"] as const).map((way, i) => (
        <Say
          key={way}
          x={x[i + 1]}
          y={top - h / 2 - v.pick(34, 26)}
          size={v.pick(20, 14)}
          text={nameOf(way, ko)}
          tone={way === "wide" ? "active" : "violet"}
        />
      ))}
      {JOBS.map(([name, ...cells], i) => {
        const shown = i < s.rows;
        return [
          <Block
            key={`name${i}`}
            x={x[0]}
            y={y(i)}
            w={nameW}
            h={h}
            depth={shown ? v.pick(7, 5) : 0}
            size={v.pick(20, 13)}
            label={shown ? (ko ? name.ko : name.en) : undefined}
            tone={shown ? "idle" : "ghost"}
          />,
          ...cells.map((c, k) => (
            <Block
              key={`cell${i}-${k}`}
              x={x[k + 1]}
              y={y(i)}
              w={cellW}
              h={h}
              depth={shown ? v.pick(7, 5) : 0}
              size={v.pick(20, 14)}
              label={shown ? (ko ? c.ko : c.en) : undefined}
              tone={shown ? c.tone : "ghost"}
              lift={i === s.rows - 1}
            />
          )),
        ];
      })}
    </>
  );
}

export function DfsOrBfsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "깊은 쪽과 넓은 쪽" : "Deep or wide"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "path"
          ? drawPath(s, v, ko)
          : s.view === "average"
            ? drawAverage(v, ko)
            : s.view === "hold"
              ? drawHold(s, v, ko)
              : drawJobs(s, v, ko)
      }
    </ScenePlayer>
  );
}
