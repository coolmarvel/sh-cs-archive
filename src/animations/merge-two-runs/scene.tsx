"use client";

// 두 줄 합치기 (DSA-005). 주황이 견줄 맨 앞의 두 장, 초록이 아래로 옮긴 카드, 회색이 뒤에서 기다리는 카드다.
import { Pill, Say, ScenePlayer, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { rowActors, slotX, type RowLook } from "../insertion-sort/card-actors";
import type { Card } from "../insertion-sort/cards";
import { describe, scenarios, type MergeState } from "./frames";

function draw(s: MergeState, v: StageView, ko: boolean) {
  const total = s.left.length + s.right.length;
  const card = {
    step: v.pick(102, 60),
    w: v.pick(88, 50),
    h: v.pick(80, 56),
    size: v.pick(28, 20),
  };
  const topY = v.cy - v.pick(70, 66);
  const side = v.pick(222, 98);
  const left: RowLook = { ...card, x: v.cx - side, y: topY };
  const right: RowLook = { ...card, x: v.cx + side, y: topY };
  const out: RowLook = { ...card, x: v.cx, y: v.cy + v.pick(120, 104) };
  const both = s.i < s.left.length && s.j < s.right.length;
  const waiting = (line: readonly Card[], gone: number) =>
    line.map((c, k) => (k < gone ? null : c));
  const nameY = topY - card.h / 2 - v.pick(32, 26);
  const fits = (look: RowLook) => ({ ...look, ...(v.narrow ? { step: 56 } : {}) });
  const l = fits(left);
  const r = fits(right);
  const o = v.narrow ? { ...out, step: 58 } : out;
  const top = (name: string, line: readonly Card[], gone: number, look: RowLook) =>
    rowActors(v, name, waiting(line, gone), look, {
      tone: (_, k) => (both && k === gone ? "focus" : "idle"),
      lift: (_, k) => both && k === gone,
    });
  return (
    <>
      <Pill
        key="count"
        x={v.cx}
        y={v.cy - v.pick(196, 172)}
        size={v.pick(20, 15)}
        text={ko ? `견줌 ${s.count}` : `compared ${s.count}`}
        tone={s.count ? "focus" : "idle"}
      />
      <Say
        key="leftName"
        x={l.x}
        y={nameY}
        size={v.pick(20, 14)}
        text={ko ? "왼쪽 줄" : "left line"}
        dim
      />
      <Say
        key="rightName"
        x={r.x}
        y={nameY}
        size={v.pick(20, 14)}
        text={ko ? "오른쪽 줄" : "right line"}
        dim
      />
      {top("left", s.left, s.i, l)}
      {top("right", s.right, s.j, r)}
      {rowActors(
        v,
        "out",
        Array.from({ length: total }, (_, k) => s.out[k] ?? null),
        o,
        { tone: () => "done", lift: (c) => s.moved.includes(c.id) },
      )}
      <Say
        key="outName"
        x={(slotX(o, total, 0) + slotX(o, total, total - 1)) / 2}
        y={o.y + card.h / 2 + v.pick(48, 38)}
        size={v.pick(20, 14)}
        text={ko ? "합친 줄" : "merged line"}
        tone="done"
      />
    </>
  );
}

export function MergeTwoRunsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "정렬된 두 줄을 한 줄로 합치기" : "Merging two sorted lines into one"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
