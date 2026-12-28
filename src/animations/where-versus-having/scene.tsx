"use client";

// WHERE 와 HAVING (DB-002). 주황이 지금 묻는 조건, 초록이 지난 줄과 남은 무리, 빨강이 빠진 줄과 무리, 청록이 무리에 담긴 줄이다.
import { Block, ScenePlayer } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { drawPiles, pileLayout, type Item, type Pile } from "../group-by-piles/piles";
import { customerLabel, orderSub, totals } from "../group-by-piles/scene";
import {
  LEAST_COUNT,
  LEAST_PRICE,
  describe,
  passes,
  run,
  scenarios,
  type FilterState,
} from "./frames";

/** 조건 상자가 차지하는 만큼 아래의 그림을 내린다 */
const shift = (v: StageView) => (v.pick(46, 32) + v.pick(24, 16)) / 2;

function clauses(s: FilterState, v: StageView, ko: boolean) {
  const box = pileLayout(v, 3, 2, true, shift(v));
  const w = v.pick(300, 176);
  const h = v.pick(46, 32);
  const y = box.rowY - box.itemH / 2 - v.pick(24, 16) - h / 2;
  const list: { key: string; text: string; on: boolean; tone: Tone }[] = [];
  if (s.where)
    list.push({
      key: "where",
      text: ko ? `WHERE 값 >= ${LEAST_PRICE}` : `WHERE price >= ${LEAST_PRICE}`,
      on: s.step === "rows",
      tone: s.step === "rows" ? "focus" : "dark",
    });
  if (s.having)
    list.push({
      key: "having",
      text: ko ? `HAVING 건수 >= ${LEAST_COUNT}` : `HAVING count >= ${LEAST_COUNT}`,
      on: s.step === "groups",
      tone: s.step === "groups" ? "focus" : "dark",
    });
  return list.map((c, i) => (
    <Block
      key={c.key}
      x={v.cx + (i - (list.length - 1) / 2) * (w + v.pick(28, 12))}
      y={y}
      w={w}
      h={h}
      depth={8}
      size={v.pick(20, 13)}
      mono={false}
      label={c.text}
      tone={c.tone}
      lift={c.on}
    />
  ));
}

function draw(s: FilterState, v: StageView, ko: boolean) {
  const r = run(s.where, s.having);
  const grouped = s.step === "piles" || s.step === "counted" || s.step === "groups";
  const counted = s.step === "counted" || s.step === "groups";
  const items: Item[] = ORDERS.map((o) => {
    const out = s.where && s.step !== "ask" && !passes(o);
    const kept = r.kept.some((g) => g.rows.includes(o));
    return {
      id: o.id,
      label: o.id,
      sub: orderSub(o, v, ko),
      tone: out ? "danger" : s.step === "rows" ? "done" : grouped ? "teal" : "idle",
      lift: s.step === "rows" && out,
      dim: (out && s.step !== "rows") || (!out && s.step === "groups" && !kept),
    };
  });
  const piles: Pile[] = (grouped ? r.groups : []).map((g) => {
    const kept = r.kept.includes(g);
    const judged = s.step === "groups";
    return {
      key: String(g.key[0]),
      label: customerLabel(g.key[0], v, ko),
      items: g.rows.map((o) => o.id),
      foot: counted
        ? {
            label: totals(g.rows, ko).sub,
            tone: judged ? (kept ? "done" : "danger") : "done",
            lift: !judged || kept,
            dim: judged && !kept,
          }
        : undefined,
    };
  });
  return (
    <>
      {clauses(s, v, ko)}
      {drawPiles({ v, items, piles, slots: 3, dy: shift(v) })}
    </>
  );
}

export function WhereVersusHavingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "줄을 거르기와 무리를 거르기" : "Filtering rows, filtering piles"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
