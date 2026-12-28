"use client";

// 벨만-포드 (DSA-003). 위는 지도, 아래는 길을 보는 차례다. 주황이 이번에 고친 길과 곳, 초록이 값이 적힌 곳, 회색이 모르는 곳과 그대로인 길이다.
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
import { lineId, type Id } from "../graph-dots-and-lines/graph";
import { SLOPE_SIDE, slopePlace } from "../negative-edges/slope-actors";
import { roadActors } from "../weighted-paths/road-actors";
import { MAPS, changes, describe, scenarios, type Map, type RoundState, type Seen } from "./frames";

const SPOTS: Readonly<Record<Exclude<Map, "slope">, Readonly<Record<Id, Point>>>> = {
  chain: {
    A: { x: -2, y: 0.5 },
    B: { x: -1, y: -0.5 },
    C: { x: 0, y: 0.5 },
    D: { x: 1, y: -0.5 },
    E: { x: 2, y: 0.5 },
  },
  loop: {
    A: { x: -1, y: 0 },
    B: { x: 0, y: 0 },
    C: { x: 1, y: -0.5 },
    D: { x: 1, y: 0.5 },
  },
};

const SIDES = {
  chain: {
    "A-B": [-0.6, -0.9],
    "B-C": [0.6, -0.9],
    "C-D": [-0.7, -0.9],
    "D-E": [0.6, -0.9],
  },
  slope: SLOPE_SIDE,
  loop: { "A-B": [0, -1], "B-C": [-0.5, -0.9], "C-D": [1.1, 0], "B-D": [-0.6, 0.9] },
} as const;

function footer(s: RoundState, ko: boolean): { text: string; tone: Tone } {
  if (!s.round) return { text: ko ? "아직 보기 전" : "not started", tone: "idle" };
  const n = changes(s);
  const over = s.map === "loop" && s.round >= MAPS.loop.dots.length;
  return {
    text: ko
      ? `${s.round}바퀴째: ${n ? `${n}번 고침` : "바뀐 것 없음"}`
      : `round ${s.round}: ${n ? `${n} changed` : "no change"}`,
    tone: over ? "danger" : n ? "focus" : "done",
  };
}

/** 길 상자의 작은 글: 새로 적은 값, 그대로, 떠날 곳을 아직 모름 */
function subOf(seen: Seen | undefined, to: Id, ko: boolean) {
  if (seen === undefined) return undefined;
  if (seen === "same") return ko ? "그대로" : "same";
  if (seen === "skip") return ko ? "모름" : "unknown";
  return `${to} ${seen}`;
}

function draw(s: RoundState, v: StageView, ko: boolean) {
  const g = MAPS[s.map];
  const w = v.pick(80, s.map === "chain" ? 52 : 62);
  const h = v.pick(66, 52);
  const row = v.pick(150, 132);
  const listH = v.pick(62, 52);
  const gap = v.pick(80, 66);
  const pillGap = v.pick(48, 42);
  const cy = (v.h - (row + h + gap + listH + pillGap)) / 2 + (row + h) / 2;
  const listY = cy + (row + h) / 2 + gap + listH / 2;
  const col = s.map === "chain" ? v.pick(178, 80) : v.pick(250, 136);
  const at =
    s.map === "slope"
      ? slopePlace(v.cx, cy, col, row)
      : (id: Id): Point => {
          const p = SPOTS[s.map as "chain" | "loop"][id];
          return { x: v.cx + p.x * col, y: cy + p.y * row };
        };
  const fresh = (i: number) => i >= s.since && typeof s.seen[i] === "number";
  const said = footer(s, ko);
  const slot = v.pick(124, 90);
  return (
    <>
      {roadActors(v, g, {
        at,
        w,
        h,
        size: v.pick(25, 18),
        side: SIDES[s.map],
        tone: (id) =>
          g.roads.some((r, i) => r[1] === id && fresh(i))
            ? "focus"
            : id in s.notes
              ? "done"
              : "idle",
        lift: (id) => g.roads.some((r, i) => r[1] === id && fresh(i)),
        sub: (id) => String(s.notes[id]?.cost ?? "?"),
        line: (a, b) => {
          const i = g.roads.findIndex((r) => lineId(r[0], r[1]) === lineId(a, b));
          return { tone: fresh(i) ? "focus" : "idle", on: fresh(i), arrow: true };
        },
        cost: (_a, _b, cost) => (cost < 0 ? { tone: "danger" } : {}),
      })}
      <Say
        key="listTitle"
        x={v.cx}
        y={listY - listH / 2 - v.pick(28, 22)}
        size={v.pick(19, 13)}
        text={ko ? "길을 보는 차례" : "the roads, in the order we look"}
        dim
      />
      <Shelf key="shelf" x={v.cx} y={listY + listH / 2 + 5} w={4 * slot + v.pick(18, 4)} />
      {g.roads.map(([a, b], i) => {
        const seen = s.seen[i];
        return (
          <Block
            key={`road${i}`}
            x={spread(v.cx, 4, slot, i)}
            y={listY}
            w={slot - v.pick(20, 12)}
            h={listH}
            depth={v.pick(8, 4)}
            size={v.pick(21, 15)}
            label={`${a}->${b}`}
            sub={subOf(seen, b, ko)}
            mono
            tone={fresh(i) ? "focus" : typeof seen === "number" ? "done" : "idle"}
          />
        );
      })}
      <Pill
        key="foot"
        x={v.cx}
        y={listY + listH / 2 + pillGap}
        size={v.pick(19, 13)}
        text={said.text}
        tone={said.tone}
      />
    </>
  );
}

export function BellmanFordScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "모든 길을 되풀이해서 보기" : "Going over every road again and again"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
