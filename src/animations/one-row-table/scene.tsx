"use client";

// 한 줄로 줄이기 (DSA-008). 회색이 옛 값, 초록이 이번 짐으로 고친 새 값, 주황이 방금 고친 칸, 보라가 그러려고 본 옛 값, 빨강이 거듭 넣은 탓에 틀린 것이다.
import { Block, Pill, Say, ScenePlayer, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { hop } from "../bottom-up-table/scene";
import { tableActors } from "../bottom-up-table/table-actors";
import { ITEMS, LIMIT } from "../knapsack-01/bag";
import { VALUES, bagActors, bagLook } from "../knapsack-01/bag-actors";
import { describe, scenarios, type RowState } from "./frames";

type Of<V extends RowState["view"]> = Extract<RowState, { view: V }>;

function rows(s: Of<"rows">, v: StageView, ko: boolean) {
  if (s.keep === "all")
    return bagActors(
      v,
      v.cy + v.pick(14, 10),
      ko,
      (r, c) => ({
        text: String(VALUES[r][c]),
        tone: r === 3 ? "focus" : r === 2 ? "active" : "idle",
        dim: r < 2,
      }),
      (kind, i) => (kind === "row" && i > 1 ? (i === 3 ? "focus" : "active") : undefined),
    );
  const look = bagLook(v, v.cy + v.pick(14, 10));
  return tableActors(v, {
    ...look,
    rows: 2,
    dy: v.pick(110, 88),
    h: v.pick(78, 62),
    size: v.pick(26, 18),
    colHead: (c) => (v.narrow ? String(c) : `${c}kg`),
    rowHead: (r) => (ko ? (r ? "C 줄" : "B 줄") : r ? "row C" : "row B"),
    headTone: (kind, i) => (kind === "row" ? (i ? "focus" : "active") : undefined),
    cell: (r, c) => ({ text: String(VALUES[r + 2][c]), tone: r ? "focus" : "active" }),
  });
}

function line(s: Of<"line">, v: StageView, ko: boolean) {
  const step = v.pick(120, 54);
  const w = v.pick(104, 48);
  const h = v.pick(94, 68);
  const y = v.cy + v.pick(6, 4);
  const x = (room: number) => spread(v.cx, LIMIT + 1, step, room);
  const item = ITEMS[s.item];
  const tone = (room: number): Tone =>
    room === s.wrote
      ? s.twice
        ? "danger"
        : "focus"
      : room === s.read
        ? s.twice
          ? "danger"
          : "violet"
        : s.wrong.includes(room)
          ? "danger"
          : s.answer && room === LIMIT
            ? "focus"
            : s.fresh.includes(room)
              ? "done"
              : "idle";
  const last = s.line[LIMIT];
  const said =
    s.answer === "once"
      ? ko
        ? `짐이 하나씩일 때의 답 ${last}`
        : `one of each: ${last}`
      : s.answer === "many"
        ? ko
          ? `짐이 얼마든지일 때의 답 ${last}`
          : `any number of each: ${last}`
        : s.answer === "wrong"
          ? ko
            ? `8 + 8 + 8 = ${last}, 틀린 답`
            : `8 + 8 + 8 = ${last}, wrong`
          : s.wrote >= 0
            ? s.fresh.length
              ? `${s.line[s.wrote] - item.value} + ${item.value} = ${s.line[s.wrote]}`
              : ko
                ? `${item.name} 를 넣으면 ${s.line[s.read]} + ${item.value}`
                : `taking ${item.name}: ${s.line[s.read]} + ${item.value}`
            : s.fresh.length
              ? ko
                ? `${item.name} 까지 넣어 본 줄`
                : `the row after ${item.name}`
              : ko
                ? "지금은 모두 B 줄의 옛 값"
                : "all old values, from row B";
  return (
    <>
      <Say
        key="item"
        x={v.cx}
        y={y - h / 2 - v.pick(92, 72)}
        size={v.pick(21, 14)}
        text={
          ko
            ? `이번 짐 ${item.name}: ${item.weight}kg, 값 ${item.value}`
            : `item ${item.name}: ${item.weight} kg, worth ${item.value}`
        }
      />
      {s.line.map((value, room) => (
        <Block
          key={`c${room}`}
          x={x(room)}
          y={y}
          w={w}
          h={h}
          depth={v.pick(8, 5)}
          size={v.pick(30, 20)}
          label={String(value)}
          sub={`${room}kg`}
          tone={tone(room)}
        />
      ))}
      {s.wrote >= 0
        ? hop(
            v,
            `h${s.item}-${s.wrote}-${s.read}`,
            { x: x(s.read), y: y - h / 2 - v.pick(8, 5) },
            { x: x(s.wrote), y: y - h / 2 - v.pick(10, 6) },
            v.pick(34, 26),
          )
        : null}
      <Pill
        key="say"
        x={v.cx}
        y={y + h / 2 + v.pick(62, 48)}
        size={v.pick(21, 14)}
        text={said}
        tone={
          s.twice || s.answer === "wrong"
            ? "danger"
            : s.answer || (s.wrote >= 0 && s.fresh.length)
              ? "focus"
              : s.fresh.length
                ? "done"
                : s.wrote >= 0
                  ? "violet"
                  : "idle"
        }
      />
    </>
  );
}

export function OneRowTableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "표를 한 줄로 줄이기" : "Cutting the table down to one row"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "rows" ? rows(s, v, ko) : line(s, v, ko))}
    </ScenePlayer>
  );
}
