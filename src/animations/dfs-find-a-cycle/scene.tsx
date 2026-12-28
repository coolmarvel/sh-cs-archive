"use client";

// 제자리로 돌아오는 길 찾기 (DSA-002). 파랑이 지금 서 있는 곳, 보라가 아직 나오지 않은 곳, 초록이 다 보고 나온 곳, 빨강이 사이클이다.
import { Pill, ScenePlayer, type Point, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import type { Id } from "../graph-dots-and-lines/graph";
import { graphActors } from "../graph-dots-and-lines/graph-actors";
import { onPath } from "../dfs-one-way-down/walk";
import { standTone } from "../dfs-one-way-down/path-actors";
import { GRAPH, cycleOf, describe, scenarios, type CycleState } from "./frames";

/** 점이 놓이는 자리: 가로 0 ~ 3, 세로 0 ~ 1 */
const SPOT: Readonly<Record<CycleState["view"], Readonly<Record<Id, readonly [number, number]>>>> =
  {
    round: { A: [0, 0.5], B: [1.4, 0], C: [1.4, 1], D: [3, 1], E: [3, 0] },
    diamond: { A: [0, 0.5], B: [1.5, 0], C: [1.5, 1], D: [3, 0.5] },
    plain: { A: [0, 0.5], B: [1.4, 0.5], C: [3, 0], D: [3, 1] },
  };

function verdict(s: CycleState, ko: boolean): { text: string; tone: Tone } {
  const loop = cycleOf(s);
  if (loop.length)
    return { text: ko ? `사이클: ${loop.join(" ")}` : `cycle: ${loop.join(" ")}`, tone: "danger" };
  if (s.found === "left")
    return {
      text: ko ? `${s.look![1]} 는 이미 나온 곳` : `${s.look![1]}: already left`,
      tone: "done",
    };
  if (s.found === "came")
    return { text: ko ? "방금 온 선" : "the line we came along", tone: "focus" };
  if (s.path.length === 0) return { text: ko ? "사이클 없음" : "no cycle", tone: "done" };
  return {
    text: ko ? `아직 나오지 않은 곳: ${s.path.join(" ")}` : `not left yet: ${s.path.join(" ")}`,
    tone: "violet",
  };
}

function draw(s: CycleState, v: StageView, ko: boolean) {
  const g = GRAPH[s.view];
  const w = v.pick(92, 62);
  const h = v.pick(72, 56);
  const row = v.pick(210, 190);
  const foot = v.pick(82, 70);
  const top = (v.h - (row + h + foot)) / 2 + h / 2;
  const at = (id: Id): Point => ({
    x: v.cx + (SPOT[s.view][id][0] - 1.5) * v.pick(210, 100),
    y: top + SPOT[s.view][id][1] * row,
  });
  const loop = cycleOf(s);
  const stand = standTone(s);
  const said = verdict(s, ko);
  return (
    <>
      {graphActors(v, g.dots, g.lines, {
        at,
        w,
        h,
        tone: (id) => (loop.includes(id) ? "danger" : stand(id)),
        lift: (id) => s.path[s.path.length - 1] === id,
        line: (a, b) => {
          const looked =
            s.look !== null &&
            ((s.look[0] === a && s.look[1] === b) ||
              (!g.oneWay && s.look[0] === b && s.look[1] === a));
          const on = onPath(s.path, a, b);
          const inLoop = loop.includes(a) && loop.includes(b) && (on || looked);
          return {
            tone: inLoop ? "danger" : looked ? "focus" : on ? "violet" : "idle",
            on: inLoop || looked || on,
            arrow: g.oneWay,
          };
        },
      })}
      <Pill
        key="said"
        x={v.cx}
        y={top + row + h / 2 + v.pick(58, 48)}
        size={v.pick(20, 14)}
        text={said.text}
        tone={said.tone}
      />
    </>
  );
}

export function DfsFindACycleScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "사이클 찾기" : "Finding a cycle"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
