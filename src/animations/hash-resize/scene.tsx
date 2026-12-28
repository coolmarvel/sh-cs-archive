"use client";

// 늘리기 (DSA-006). 파랑이 이번에 옮긴 키, 보라가 새로 넣는 키, 초록이 찾은 키다. 8번부터는 옆 줄이라 여덟 칸 뒤가 바로 옆이다.
import { Block, Pill, Say, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { cellAt, shapeOf, tableActors } from "../hash-table-slots/hash-actors";
import { FILL, SEVENTH, describe, scenarios, type ResizeState } from "./frames";

function drawAll(s: ResizeState, v: StageView, ko: boolean) {
  // 사슬은 왼쪽 줄에서만 한 칸 더 나간다. 비는 오른쪽만큼 표를 가운데로 민다
  const plain = shapeOf(v, {
    columns: 2,
    links: 1,
    side: false,
    head: v.pick(62, 58),
    row: v.pick(52, 42),
  });
  const shape = { ...plain, x: plain.x + plain.step / 2 };
  const keys = s.table.flat().length;
  const waiting = s.key !== null && !s.table.flat().some((e) => e.key === s.key);
  const slots = s.table.length;
  const y = v.pick(60, 36);
  return (
    <>
      {tableActors(v, s.table, shape, {
        tone: (e) => (e.key === s.key ? "violet" : s.moved.includes(e.key) ? "active" : "idle"),
        lift: (e) => s.moved.includes(e.key),
      })}
      {waiting ? (
        <Block
          key={`e${SEVENTH}`}
          x={shape.x}
          y={y}
          w={shape.w}
          h={shape.h}
          depth={v.pick(6, 4)}
          size={v.pick(21, 14)}
          label={SEVENTH}
          tone="violet"
          lift
        />
      ) : null}
      <Pill
        key="load"
        x={shape.x + shape.column - v.pick(40, 26)}
        y={y}
        size={v.pick(19, 13)}
        text={
          ko
            ? `키 ${keys}, 칸 ${slots}, 많아야 ${slots * FILL}`
            : `${keys} keys, ${slots} cells, ${slots * FILL} at most`
        }
        tone={keys >= slots * FILL ? "danger" : "active"}
      />
    </>
  );
}

function drawBit(s: ResizeState, v: StageView, ko: boolean) {
  const shape = shapeOf(v, { columns: 2, links: 0, side: false, head: v.pick(40, 34) });
  const right = { ...shape, x: shape.x + shape.column };
  const next = s.next ?? [];
  const oldGone = s.done >= s.table.length;
  const tone = (key: string, where: "old" | "new"): Tone =>
    s.moved.includes(key)
      ? "active"
      : key === s.key
        ? s.found === where && key === "pear"
          ? "violet"
          : "done"
        : "idle";
  const headY = cellAt(shape, 0).y - shape.row / 2 - v.pick(18, 14);
  return (
    <>
      {oldGone
        ? null
        : tableActors(v, s.table, shape, {
            name: "old-",
            tone: (e) => tone(e.key, "old"),
            lift: (e) => e.key === s.key,
          })}
      {tableActors(v, next, right, {
        name: "new-",
        tone: (e) => tone(e.key, "new"),
        lift: (e) => e.key === s.key,
      })}
      <Say
        key="old-title"
        x={shape.x}
        y={headY}
        size={v.pick(19, 13)}
        text={oldGone ? (ko ? "옛 표는 버림" : "old table gone") : ko ? "옛 표" : "old table"}
        dim={oldGone}
      />
      <Say
        key="new-title"
        x={right.x}
        y={headY}
        size={v.pick(19, 13)}
        text={ko ? "새 표" : "new table"}
      />
      {s.done > 0 ? (
        <Pill
          key="done"
          x={shape.x}
          y={cellAt(shape, 5).y}
          size={v.pick(18, 13)}
          text={
            ko ? `옮긴 옛 칸 ${s.done}` : `${s.done} old ${s.done === 1 ? "cell" : "cells"} moved`
          }
          tone="active"
        />
      ) : null}
    </>
  );
}

export function HashResizeScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "칸을 늘려 다시 놓기" : "More cells, and everything placed again"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "all" ? drawAll(s, v, ko) : drawBit(s, v, ko))}
    </ScenePlayer>
  );
}
