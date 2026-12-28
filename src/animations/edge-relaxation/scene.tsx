"use client";

// 완화 (DSA-003). 파랑이 길을 보러 떠난 곳, 주황이 방금 적거나 고친 곳과 방금 본 길, 초록이 값이 적힌 곳, 회색이 아직 모르는 곳이다.
import { Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import type { Id } from "../graph-dots-and-lines/graph";
import { TOWN_SIDE, roadActors, townPlace } from "../weighted-paths/road-actors";
import { TOWN } from "../weighted-paths/roads";
import { describe, lookSum, scenarios, type RelaxState } from "./frames";

function footer(s: RelaxState, ko: boolean): { text: string; tone: Tone } {
  if (s.view === "order")
    return {
      text: ko ? `길을 본 수 ${s.looks}` : `looks at roads: ${s.looks}`,
      tone: s.looks > 6 ? "danger" : "idle",
    };
  const sum = lookSum(s);
  if (s.view === "settled" && s.checked === TOWN.roads.length)
    return { text: ko ? "길 여섯 모두 확인" : "all six roads checked", tone: "done" };
  if (!sum)
    return {
      text: ko ? "상자의 숫자는 A 에서 오는 데 드는 분" : "in the boxes: minutes from A",
      tone: "idle",
    };
  const text = `${sum.from} + ${sum.cost} = ${sum.total}`;
  if (s.view === "settled")
    return {
      text: ko
        ? `${text}, ${s.notes[sum.to].cost} 보다 크다`
        : `${text}, more than ${s.notes[sum.to].cost}`,
      tone: "done",
    };
  const old = s.fixed[sum.to];
  return {
    text:
      old === null || old === undefined
        ? text
        : ko
          ? `${text}, ${old} 보다 작다`
          : `${text}, less than ${old}`,
    tone: "focus",
  };
}

function draw(s: RelaxState, v: StageView, ko: boolean) {
  const w = v.pick(88, 60);
  const h = v.pick(78, 60);
  const row = v.pick(232, 214);
  const foot = v.pick(78, 66);
  const cy = (v.h - (row + h + foot)) / 2 + (row + h) / 2;
  const at = townPlace(v.cx, cy, v.pick(232, 103), row);
  const looked = (a: Id, b: Id) =>
    s.look !== null &&
    ((s.look[0] === a && s.look[1] === b) || (s.look[0] === b && s.look[1] === a));
  const tone = (id: Id): Tone =>
    id in s.fixed
      ? "focus"
      : s.look?.[0] === id && s.view !== "order"
        ? "active"
        : id in s.notes
          ? "done"
          : "idle";
  const said = footer(s, ko);
  return (
    <>
      {roadActors(v, TOWN, {
        at,
        w,
        h,
        size: v.pick(27, 19),
        side: TOWN_SIDE,
        tone,
        lift: (id) => id in s.fixed,
        sub: (id) => String(s.notes[id]?.cost ?? "?"),
        line: (a, b) => {
          // 적힌 값이 온 길은 초록으로 이어 둔다
          const child = s.notes[a]?.from === b ? a : s.notes[b]?.from === a ? b : null;
          const fresh = s.view === "order" ? child !== null && child in s.fixed : looked(a, b);
          return { tone: fresh ? "focus" : child ? "done" : "idle", on: fresh || child !== null };
        },
      })}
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

export function EdgeRelaxationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "더 싼 경로를 찾으면 고쳐 적기" : "Found a cheaper path? Write it down"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
