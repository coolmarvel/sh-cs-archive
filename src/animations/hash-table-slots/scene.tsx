"use client";

// 해시 테이블 (DSA-006). 보라가 지금 다루는 키, 주황이 계산과 들여다보는 칸, 초록이 답이다. 키 옆의 작은 칸이 값(남은 개수)이다.
import { Block, Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { COUNTS, describe, scenarios, type SlotsState } from "./frames";
import { sumOf } from "./hash";
import { calcActors, cellAt, shapeOf, tableActors } from "./hash-actors";

function draw(s: SlotsState, v: StageView, ko: boolean) {
  const shape = shapeOf(v, { links: 1, head: v.pick(22, 14), max: v.pick(150, 120) });
  const value = { w: v.pick(80, 60), x: shape.w / 2 + v.pick(58, 42) };
  const top = cellAt(shape, 0);
  const tone = (slot: number): Tone =>
    slot !== s.look ? "idle" : s.result === "found" ? "done" : "violet";
  const headY = top.y - shape.row / 2 - v.pick(17, 12);
  return (
    <>
      <Say key="head-key" x={top.x} y={headY} size={v.pick(17, 12)} text={ko ? "키" : "key"} dim />
      <Say
        key="head-value"
        x={top.x + value.x}
        y={headY}
        size={v.pick(17, 12)}
        text={ko ? "값" : "value"}
        dim
      />
      {tableActors(v, s.table, shape, {
        tone: (_, slot) => tone(slot),
        lift: (_, slot) => slot === s.look,
        number: (slot) => (slot === s.look ? (s.result === "found" ? "done" : "focus") : null),
      })}
      {s.table.map((chain, i) => {
        const p = cellAt(shape, i);
        const at = { x: p.x + value.x, y: p.y };
        const e = chain[0];
        return e ? (
          <Block
            key={`v${e.id}`}
            {...at}
            w={value.w}
            h={shape.h}
            depth={v.pick(6, 4)}
            size={v.pick(21, 14)}
            label={String(COUNTS[e.key])}
            tone={i === s.look && s.result === "found" ? "done" : "teal"}
            lift={i === s.look && s.result === "found"}
          />
        ) : (
          <Block key={`vs${i}`} {...at} w={value.w} h={shape.h} depth={0} tone="ghost" />
        );
      })}
      {s.key
        ? calcActors(v, ko, {
            key: s.key,
            hash: sumOf(s.key),
            slots: s.table.length,
            step: s.step,
            shape,
          })
        : null}
      {s.look !== null && s.result === "none" ? (
        <Pill
          key="answer"
          x={cellAt(shape, s.look).x}
          y={cellAt(shape, s.look).y}
          size={v.pick(18, 13)}
          text={ko ? "비었음" : "empty"}
          tone="danger"
        />
      ) : null}
      {s.look !== null && s.key === null ? (
        <Pill
          key="seen"
          x={v.pick(shape.calcX, 200)}
          y={v.pick(262, 44)}
          size={v.pick(20, 14)}
          text={ko ? "본 칸 하나" : "one cell looked at"}
          tone={s.result === "none" ? "danger" : "done"}
        />
      ) : null}
    </>
  );
}

export function HashTableSlotsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "키를 계산해 칸으로 가기" : "From the key to its cell"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
