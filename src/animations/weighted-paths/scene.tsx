"use client";

// 적게 건너는 경로와 싼 경로 (DSA-003). 보라가 지금 견주는 경로, 초록이 가장 빠른 경로나 번져서 닿은 곳, 파랑이 지금 둘러보는 곳, 주황이 방금 찾은 곳, 빨강이 너비 우선이 고른 경로다.
import { Block, Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { lineId, type Id } from "../graph-dots-and-lines/graph";
import { ARRIVE, CHEAPEST, describe, reachedBeads, scenarios, type PathsState } from "./frames";
import { TOWN_SIDE, roadActors, townPlace } from "./road-actors";
import { TOWN, partsOf, pathCost } from "./roads";

function footer(s: PathsState, ko: boolean): { text: string; tone: Tone } {
  if (s.view === "spread")
    return {
      text: ko ? `떠난 뒤 ${s.minute}분` : `${s.minute} min after leaving`,
      tone: s.minute ? "done" : "idle",
    };
  if (s.path.length) {
    const total = pathCost(TOWN, s.path);
    const sum = `${partsOf(TOWN, s.path).join(" + ")} = ${total}`;
    return {
      text: ko ? `${sum}분` : `${sum} min`,
      tone: total === pathCost(TOWN, CHEAPEST) ? "done" : s.view === "steps" ? "danger" : "violet",
    };
  }
  return {
    text:
      s.view === "steps"
        ? ko
          ? "상자의 숫자는 건넌 수"
          : "in the boxes: roads crossed"
        : ko
          ? "선의 숫자는 분"
          : "on the lines: minutes",
    tone: "idle",
  };
}

function draw(s: PathsState, v: StageView, ko: boolean) {
  const w = v.pick(84, 56);
  const h = v.pick(66, 52);
  const row = v.pick(240, 220);
  const foot = v.pick(78, 66);
  const cy = (v.h - (row + h + foot)) / 2 + (row + h) / 2;
  const at = townPlace(v.cx, cy, v.pick(232, 104), row);
  const spreadOut = s.view === "spread";
  const there = (id: Id) => spreadOut && ARRIVE[id] <= s.minute;
  const found = (id: Id) => s.view === "steps" && id in s.steps;
  const onPath = (a: Id, b: Id) =>
    s.path.some((id, i) => lineId(id, s.path[i + 1] ?? id) === lineId(a, b));
  const said = footer(s, ko);
  const pathTone: Tone = said.tone;
  const tone = (id: Id): Tone =>
    s.path.length
      ? s.path.includes(id)
        ? pathTone
        : "idle"
      : s.at === id
        ? "active"
        : s.added.includes(id) && s.at
          ? "focus"
          : there(id) || found(id)
            ? "done"
            : "idle";
  return (
    <>
      {roadActors(v, TOWN, {
        at,
        w,
        h,
        size: v.pick(27, 19),
        side: TOWN_SIDE,
        tone,
        lift: (id) => s.at === id,
        sub: (id) =>
          found(id)
            ? String(s.steps[id])
            : there(id)
              ? ko
                ? `${ARRIVE[id]}분`
                : `${ARRIVE[id]} min`
              : undefined,
        line: (a, b) => {
          if (s.path.length) {
            const on = onPath(a, b);
            return { tone: on ? pathTone : "idle", on };
          }
          const used =
            s.at !== null &&
            ((s.at === a && s.added.includes(b)) || (s.at === b && s.added.includes(a)));
          return { tone: used ? "focus" : "idle", on: used };
        },
      })}
      {spreadOut
        ? TOWN.roads.flatMap(([a, b, cost]) => {
            const p = at(a);
            const q = at(b);
            const lit = reachedBeads(a, b, cost, s.minute);
            // 상자에 가려지지 않는 구간을 걸리는 분만큼 고르게 나눈다
            const dx = q.x - p.x;
            const dy = q.y - p.y;
            const hide = Math.min(
              w / 2 / Math.max(1, Math.abs(dx)),
              h / 2 / Math.max(1, Math.abs(dy)),
            );
            return Array.from({ length: cost - 1 }, (_, i) => i + 1).map((k) => {
              const t = hide + (k / cost) * (1 - 2 * hide);
              return (
                <Block
                  key={`bead${a}${b}${k}`}
                  x={p.x + dx * t}
                  y={p.y + dy * t}
                  w={v.pick(15, 8)}
                  h={v.pick(15, 8)}
                  depth={v.pick(3, 2)}
                  tone={lit.includes(k) ? "done" : "idle"}
                />
              );
            });
          })
        : null}
      <Pill
        key="foot"
        x={v.cx}
        y={cy + row / 2 + h / 2 + v.pick(54, 44)}
        size={v.pick(20, 14)}
        text={said.text}
        tone={said.tone}
      />
    </>
  );
}

export function WeightedPathsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "적게 건너는 경로와 빠른 경로" : "Fewest roads or fewest minutes"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
