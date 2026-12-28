"use client";

// 충돌과 사슬 (DSA-006). 보라가 지금 다루는 키, 주황이 견준 키, 빨강이 부딪힌 칸, 초록이 찾은 키다.
import { Gauge, Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { sumOf } from "../hash-table-slots/hash";
import { calcActors, cellAt, shapeOf, tableActors } from "../hash-table-slots/hash-actors";
import { DRAWN, describe, scenarios, type CollisionState } from "./frames";

function draw(s: CollisionState, v: StageView, ko: boolean) {
  const pile = s.kind === "pile";
  const shape = shapeOf(v, {
    links: pile ? 5 : 1,
    side: !pile,
    head: pile ? v.pick(40, 40) : 0,
    max: v.pick(130, 104),
  });
  const tone = (key: string, slot: number, k: number): Tone => {
    if (slot !== s.slot) return "idle";
    if (s.result === "found" && k === s.seen - 1) return "done";
    if (s.result === "put" && key === s.key) return "violet";
    if (s.kind === "odds" && s.result === "hit" && key === s.key) return "violet";
    return k < s.seen ? "focus" : "idle";
  };
  return (
    <>
      {tableActors(v, s.table, shape, {
        tone: (e, slot, k) => tone(e.key, slot, k),
        lift: (e, slot, k) => slot === s.slot && k === s.seen - 1 && s.result !== "put",
        number: (slot) =>
          slot !== s.slot
            ? null
            : s.result === "hit"
              ? "danger"
              : s.result === "found"
                ? "done"
                : "focus",
        wire: (slot, k) =>
          slot === s.slot && k < s.seen ? "focus" : s.result === "put" && k > 0 ? "violet" : null,
      })}
      {s.kind === "chain" && s.key
        ? calcActors(v, ko, {
            key: s.key,
            hash: sumOf(s.key),
            slots: s.table.length,
            step: 2,
            shape,
          })
        : null}
      {s.kind === "odds" ? (
        <>
          <Gauge
            key="odds"
            x={v.pick(shape.calcX, 200)}
            y={v.pick(250, 52)}
            w={v.pick(270, 340)}
            h={v.pick(26, 18)}
            value={s.odds ?? 0}
            tone={(s.odds ?? 1) < 0.5 ? "danger" : "active"}
            label={ko ? "한 번도 안 부딪혔을 가능성" : "chance of no collision so far"}
            size={v.pick(18, 13)}
          />
          <Say
            key="odds-number"
            x={v.pick(shape.calcX, 200)}
            y={v.pick(290, 76)}
            size={v.pick(24, 15)}
            mono
            text={`${Math.round((s.odds ?? 0) * 100)}%`}
            tone={(s.odds ?? 1) < 0.5 ? "danger" : "active"}
          />
          <Say
            key="odds-keys"
            x={v.pick(shape.calcX, 56)}
            y={v.pick(340, 76)}
            size={v.pick(18, 13)}
            text={
              ko
                ? `키 ${s.key ? DRAWN.indexOf(s.key as (typeof DRAWN)[number]) + 1 : 0}개`
                : `${s.key ? DRAWN.indexOf(s.key as (typeof DRAWN)[number]) + 1 : 0} keys`
            }
            dim
          />
        </>
      ) : null}
      {pile ? (
        <Pill
          key="count"
          x={v.cx}
          y={cellAt(shape, 0).y - shape.row / 2 - v.pick(24, 20)}
          size={v.pick(19, 13)}
          text={ko ? `견줌 ${s.seen}` : `${s.seen} compared`}
          tone={s.seen > 1 ? "danger" : s.seen === 1 ? "done" : "idle"}
        />
      ) : null}
    </>
  );
}

export function HashCollisionsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "같은 칸을 받은 키 잇기" : "Linking keys that share a cell"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
