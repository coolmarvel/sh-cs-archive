"use client";

// 들어갈 때와 나올 때 (DSA-002). 파랑이 지금 있는 폴더, 보라가 그 폴더를 품은 폴더, 초록이 다 보고 나온 폴더다.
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
import { onPath } from "../dfs-one-way-down/walk";
import { standTone } from "../dfs-one-way-down/path-actors";
import {
  FOLDERS,
  INSIDE,
  NUMBERS,
  OWN,
  TOTAL,
  describe,
  holds,
  scenarios,
  type VisitState,
} from "./frames";

/** 나무 모양의 자리: 가로, 세로 칸 */
const SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  A: [0, 0],
  B: [-1, 1],
  C: [1, 1],
  D: [-1.5, 2],
  E: [-0.5, 2],
  F: [0.5, 2],
  G: [1.5, 2],
};

/** 들어간 번호와 나온 번호를 이어 적는다. 좁은 막대에서는 빈칸을 뺀다 */
const range = (a: number, b: number | "", ko: boolean, tight = false) =>
  ko ? `${a}${tight ? "~" : " ~ "}${b}`.trim() : `${a}-${b}`;

const LINES = FOLDERS.flatMap((id) => INSIDE[id].map((x) => [id, x] as const));

function drawTree(s: VisitState, v: StageView, ko: boolean) {
  const w = v.pick(132, 80);
  const h = v.pick(76, 58);
  const row = v.pick(134, 122);
  const foot = v.pick(76, 62);
  const top = (v.h - (2 * row + h + foot)) / 2 + h / 2;
  const at = (id: Id): Point => ({
    x: v.cx + SPOT[id][0] * v.pick(196, 94),
    y: top + SPOT[id][1] * row,
  });
  const sizes = s.view === "sizes";
  const known = (id: Id) => s.left.includes(id);
  const sub = (id: Id) => {
    if (sizes) return `${known(id) ? TOTAL[id] : OWN[id]}MB`;
    const [a, b] = NUMBERS[id];
    return a > s.clock ? undefined : range(a, b > s.clock ? "" : b, ko);
  };
  const last = s.left[s.left.length - 1];
  const parts = last ? [OWN[last], ...INSIDE[last].map((x) => TOTAL[x])] : [];
  return (
    <>
      {graphActors(v, FOLDERS, LINES, {
        at,
        w,
        h,
        size: v.pick(24, 17),
        sub,
        tone: standTone(s),
        lift: (id) => s.path[s.path.length - 1] === id,
        line: (a, b) => {
          const on = onPath(s.path, a, b);
          return { tone: on ? "violet" : known(b) ? "done" : "idle", on };
        },
      })}
      <Pill
        key="foot"
        x={v.cx}
        y={top + 2 * row + h / 2 + v.pick(52, 42)}
        size={v.pick(19, 13)}
        text={
          sizes
            ? last
              ? `${last}: ${parts.length > 1 ? `${parts.join(" + ")} = ` : ""}${TOTAL[last]}MB`
              : ko
                ? "바로 든 파일만 적었다"
                : "only the files directly inside"
            : ko
              ? `마지막에 적은 번호 ${s.clock}`
              : `last number written: ${s.clock}`
        }
        tone={sizes && last ? "done" : "idle"}
      />
    </>
  );
}

const DEPTH: Readonly<Record<Id, number>> = Object.fromEntries(
  FOLDERS.map((id) => [id, SPOT[id][1]]),
);

function drawBars(s: VisitState, v: StageView, ko: boolean) {
  const count = 2 * FOLDERS.length;
  const unit = v.pick(58, 26);
  const h = v.pick(74, 58);
  const row = h + v.pick(26, 22);
  const top = v.cy - v.pick(128, 112);
  const x = (n: number) => v.cx + (n - (count + 1) / 2) * unit;
  const [outer, inner] = s.ask ?? [];
  const inside = outer && inner ? holds(outer, inner) : false;
  const tone = (id: Id): Exclude<Tone, "ghost" | "dark"> =>
    id === outer
      ? "violet"
      : id === inner
        ? inside
          ? "active"
          : "danger"
        : s.end
          ? "done"
          : "idle";
  return (
    <>
      {FOLDERS.map((id) => {
        const [a, b] = NUMBERS[id];
        return (
          <Block
            key={id}
            x={(x(a) + x(b)) / 2}
            y={top + DEPTH[id] * row}
            w={(b - a + 1) * unit - v.pick(12, 6)}
            h={h}
            depth={v.pick(8, 5)}
            size={v.pick(24, 17)}
            label={id}
            sub={range(a, b, ko, v.narrow)}
            tone={tone(id)}
            lift={id === inner}
            dim={s.ask !== null && id !== outer && id !== inner}
          />
        );
      })}
      {Array.from({ length: count }, (_, i) => {
        const n = i + 1;
        const mark = s.ask
          ? s.ask.find((id) => NUMBERS[id][0] === n || NUMBERS[id][1] === n)
          : undefined;
        return (
          <Say
            key={`n${n}`}
            x={x(n)}
            y={top + 2 * row + h / 2 + v.pick(36, 28)}
            size={v.pick(18, 13)}
            text={String(n)}
            tone={mark ? tone(mark) : "idle"}
            mono
          />
        );
      })}
      <Pill
        key="answer"
        x={v.cx}
        y={top + 2 * row + h / 2 + v.pick(88, 72)}
        size={v.pick(19, 13)}
        text={
          outer && inner
            ? inside
              ? ko
                ? `${inner} 는 ${outer} 안에 있다`
                : `${inner} is inside ${outer}`
              : ko
                ? `${inner} 는 ${outer} 안에 없다`
                : `${inner} is not inside ${outer}`
            : ko
              ? "들어간 번호 ~ 나온 번호"
              : "entry number - exit number"
        }
        tone={outer ? (inside ? "active" : "danger") : "idle"}
      />
    </>
  );
}

export function DfsEnterAndLeaveScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "들어갈 때와 나올 때" : "On the way in and on the way out"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "bars" ? drawBars(s, v, ko) : drawTree(s, v, ko))}
    </ScenePlayer>
  );
}
