"use client";

// 양쪽에서 찾기 (DSA-001). 청록이 S 에서 번진 칸, 보라가 T 에서 번진 칸, 주황이 찾거나 만난 칸이다.
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Zone,
  spread,
  type StageView,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import type { Cell } from "../bfs-on-a-grid/grid";
import { gridActors } from "../bfs-on-a-grid/grid-actors";
import {
  FIELD,
  FROM_S,
  FROM_T,
  LINKS,
  S,
  T,
  describe,
  found,
  scenarios,
  together,
  type EndsState,
} from "./frames";

function drawField(s: EndsState, v: StageView, ko: boolean) {
  const dx = v.pick(50, 23);
  const dy = v.pick(30, 25);
  const y = v.cy - v.pick(26, 22);
  const has = found(s.a, s.b);
  const mine = (x: Cell) => FROM_S.get(x)! <= s.a;
  const theirs = (x: Cell) => FROM_T.get(x)! <= s.b;
  const w = FIELD.cols * dx + v.pick(20, 10);
  const h = FIELD.rows * dy + v.pick(20, 14);
  return (
    <>
      <Zone key="field" x={v.cx} y={y} w={w} h={h} />
      {gridActors(v, FIELD, {
        x: v.cx,
        y,
        dx,
        dy,
        w: v.pick(43, 20),
        h: v.pick(24, 21),
        size: v.pick(18, 13),
        skip: (x) => x !== S && x !== T && !has.has(x),
        tone: (x) =>
          x === s.meet ? "focus" : mine(x) ? "teal" : theirs(x) || x === T ? "violet" : "idle",
        label: (x) => (x === S ? "S" : x === T ? "T" : undefined),
        lift: (x) => x === s.meet,
      })}
      <Pill
        key="count"
        x={v.cx}
        y={y + h / 2 + v.pick(34, 28)}
        size={v.pick(20, 14)}
        text={ko ? `찾은 칸 ${has.size}` : `cells found: ${has.size}`}
        tone={s.meet ? "focus" : "idle"}
      />
    </>
  );
}

function drawCrowd(s: EndsState, v: StageView, ko: boolean) {
  const step = v.pick(120, 54);
  const w = v.pick(104, 47);
  const h = v.pick(64, 48);
  const rowGap = v.pick(118, 100);
  const top = v.cy - rowGap / 2 - v.pick(18, 14);
  const short = (n: number) =>
    ko
      ? (["1", "10", "100", "1천", "1만", "10만", "100만"][Math.log10(n)] ?? String(n))
      : (["1", "10", "100", "1K", "10K", "100K", "1M"][Math.log10(n)] ?? String(n));
  const x = (i: number) => spread(v.cx, LINKS + 1, step, i);
  const total = together(s.a, s.b);
  const rows = [
    { key: "s", y: top, reach: s.a, col: (i: number) => i, tone: "teal" as const },
    {
      key: "t",
      y: top + rowGap,
      reach: s.b,
      col: (i: number) => LINKS - i,
      tone: "violet" as const,
    },
  ];
  return (
    <>
      {rows.map((r) => (
        <Shelf
          key={`shelf${r.key}`}
          x={v.cx}
          y={r.y + h / 2 + v.pick(11, 9)}
          w={(LINKS + 1) * step + v.pick(10, 2)}
        />
      ))}
      {[0, LINKS].map((i) => (
        <Say
          key={`end${i}`}
          x={x(i)}
          y={top - h / 2 - v.pick(34, 28)}
          size={v.pick(24, 17)}
          text={i === 0 ? "S" : "T"}
          tone={i === 0 ? "teal" : "violet"}
          mono
        />
      ))}
      <Say
        key="title"
        x={v.cx}
        y={top - h / 2 - v.pick(34, 28)}
        size={v.pick(18, 13)}
        text={ko ? "다리마다 새로 찾은 사람" : "people found at each link"}
        dim
      />
      {rows.flatMap((r) =>
        Array.from({ length: LINKS + 1 }, (_, i) =>
          i <= r.reach ? (
            <Block
              key={`${r.key}${i}`}
              x={x(r.col(i))}
              y={r.y}
              w={w}
              h={h}
              depth={v.pick(8, 5)}
              size={v.pick(23, 14)}
              label={short(10 ** i)}
              tone={r.tone}
              from={{ x: x(r.col(Math.max(0, i - 1))), y: r.y }}
            />
          ) : (
            <Block
              key={`${r.key}gap${i}`}
              x={x(r.col(i))}
              y={r.y}
              w={w}
              h={h}
              depth={0}
              tone="ghost"
            />
          ),
        ),
      )}
      <Pill
        key="sum"
        x={v.cx}
        y={top + rowGap + h / 2 + v.pick(62, 50)}
        size={v.pick(21, 14)}
        text={
          ko
            ? `찾은 사람 ${total.toLocaleString("en-US")}`
            : `people found: ${total.toLocaleString("en-US")}`
        }
        tone={s.b < 0 ? (s.a === LINKS ? "danger" : "idle") : "done"}
      />
    </>
  );
}

export function BfsFromBothEndsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한쪽에서 찾기와 양쪽에서 찾기" : "Searching from one end and from both"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "field" ? drawField(s, v, ko) : drawCrowd(s, v, ko))}
    </ScenePlayer>
  );
}
