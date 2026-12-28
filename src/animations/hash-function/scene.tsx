"use client";

// 해시 함수 (DSA-006). 보라가 표 밖의 키와 지금 계산하는 키, 주황이 계산, 빨강이 몰린 칸이다.
import { Pill, ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { calcActors, shapeOf, tableActors, waitingActors } from "../hash-table-slots/hash-actors";
import { describe, scenarios, type FunctionState } from "./frames";

function draw(s: FunctionState, v: StageView, ko: boolean) {
  const shape = shapeOf(v, { links: s.links, max: v.pick(120, 84) });
  const piled = (slot: number) => s.table[slot].length > 2;
  return (
    <>
      {tableActors(v, s.table, shape, {
        tone: (e, slot) => (e.key === s.calc?.key ? "violet" : piled(slot) ? "danger" : "active"),
        lift: (e) => e.key === s.calc?.key,
        number: (slot) => (slot === s.calc?.slot ? (piled(slot) ? "danger" : "focus") : null),
        wire: (slot) => (piled(slot) ? "danger" : null),
      })}
      {s.calc
        ? calcActors(v, ko, {
            key: s.calc.key,
            hash: s.calc.hash,
            slots: s.table.length,
            slot: s.calc.slot,
            sum: s.calc.sum,
            more: s.calc.more,
            rest: s.calc.rest,
            step: 2,
            shape,
          })
        : waitingActors(v, shape, s.waiting)}
      {s.calc === null && s.waiting.length === 0 ? (
        <Pill
          key="spread"
          x={v.pick(shape.calcX, v.cx)}
          y={v.pick(v.cy, 44)}
          size={v.pick(20, 14)}
          text={ko ? "가장 긴 사슬 1" : "longest chain 1"}
          tone="done"
        />
      ) : null}
    </>
  );
}

export function HashFunctionScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 키, 다른 계산" : "Same keys, different calculations"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
