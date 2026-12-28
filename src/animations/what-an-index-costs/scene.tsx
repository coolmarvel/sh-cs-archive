"use client";

// 색인의 비용 (DB-003). 앞의 두 시나리오는 표의 두 페이지와 색인 셋이다. 색인의 항목은 값과 자리다.
// 보라가 새로 적은 줄과 항목, 파란 구역이 지금 쓰는 곳, 청록이 고치기 전의 줄과 그 항목, 흐린 것이 옛것이 된 줄과 항목,
// 점선이 빈자리, 주황이 마지막에 센 수다. 셋째는 잰 시간의 막대다.
import { Block, Gauge, Pill, ScenePlayer, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  INDEXES,
  MEASURED,
  PAGES,
  ROWS_PER_PAGE,
  describe,
  placeText,
  rowsAt,
  scenarios,
  type ChartState,
  type IndexName,
  type Row,
  type WriteState,
} from "./frames";

function write(s: WriteState, v: StageView, ko: boolean) {
  const bar = v.pick(38, 27);
  const space = v.pick(30, 13);
  const text = v.pick(17, 13);
  const name = v.pick(18, 13.5);
  // 표의 페이지
  const page = {
    w: v.pick(246, 181),
    head: v.pick(40, 28),
    row: v.pick(34, 24),
    gap: v.pick(7, 5),
    foot: v.pick(12, 8),
  };
  const pageH = page.head + ROWS_PER_PAGE * page.row + (ROWS_PER_PAGE - 1) * page.gap + page.foot;
  const pageGap = v.pick(14, 14);
  // 색인. 항목 여섯 자리
  const seats = 6;
  const tableH = v.pick(PAGES * pageH + pageGap, pageH);
  const list = {
    w: v.pick(190, 120),
    head: v.pick(40, 32),
    gap: v.pick(18, 10),
    foot: v.pick(12, 8),
  };
  const entry = { h: v.pick(36, 22), gap: v.pick(9, 5) };
  const listH = v.pick(tableH, list.head + seats * entry.h + (seats - 1) * entry.gap + list.foot);
  const body = v.pick(tableH, tableH + 12 + listH);
  const top = v.cy - (bar + space + body + space + bar) / 2;
  const tableTop = top + bar + space;
  const total = page.w + 3 * list.w + 3 * list.gap;
  const left = v.cx - total / 2;
  const pageX = (n: number) => v.pick(left + page.w / 2, spread(v.cx, PAGES, page.w + pageGap, n));
  const pageTop = (n: number) => tableTop + v.pick(n * (pageH + pageGap), 0);
  const rowSpot = (seat: number) => {
    const n = Math.floor(seat / ROWS_PER_PAGE);
    return {
      x: pageX(n),
      y: pageTop(n) + page.head + (seat % ROWS_PER_PAGE) * (page.row + page.gap) + page.row / 2,
    };
  };
  const listX = (i: number) =>
    v.pick(
      left + page.w + list.gap + list.w / 2 + i * (list.w + list.gap),
      spread(v.cx, 3, list.w + list.gap, i),
    );
  const listTop = v.pick(tableTop, tableTop + tableH + 12);
  const step = v.pick((listH - list.head - list.foot + entry.gap) / seats, entry.h + entry.gap);
  const seatY = (i: number) => listTop + list.head + i * step + (step - entry.gap) / 2;
  const now = s.done ? null : (s.wrote.at(-1) ?? null);
  const rows = rowsAt(s, "table");
  const isFresh = (r: Row) => r.key === s.fresh.key;
  const isOld = (r: Row) => s.old !== null && r.key === s.old.key;
  const tone = (r: Row): Tone => (isFresh(r) ? "violet" : isOld(r) ? "teal" : "idle");
  const names: Record<IndexName, string> = {
    customer: ko ? "손님의 색인" : "index: customer",
    day: ko ? "날짜의 색인" : "index: day",
    amount: ko ? "금액의 색인" : "index: amount",
  };
  const value = (r: Row, x: IndexName) =>
    x === "day" ? (ko ? `${r.day}일` : `day ${r.day}`) : String(r[x]);
  const line = (r: Row) =>
    ko
      ? `#${r.id} ${r.customer}번 ${r.day}일 ${r.amount}`
      : `#${r.id} no. ${r.customer}, day ${r.day}, ${r.amount}`;
  return (
    <>
      <Pill
        key="task"
        x={v.cx}
        y={top + bar / 2}
        size={v.pick(20, 14)}
        tone="violet"
        text={
          s.old
            ? ko
              ? `#${s.old.id} 의 금액을 ${s.old.amount}에서 ${s.fresh.amount}으로`
              : `amount of #${s.old.id}: from ${s.old.amount} to ${s.fresh.amount}`
            : ko
              ? `새 주문 #${s.fresh.id}: ${s.fresh.customer}번 손님, ${s.fresh.day}일, ${s.fresh.amount}`
              : `new order #${s.fresh.id}: customer ${s.fresh.customer}, day ${s.fresh.day}, ${s.fresh.amount}`
        }
      />
      {Array.from({ length: PAGES }, (_, n) => (
        <Zone
          key={`page${n}`}
          x={pageX(n)}
          y={pageTop(n) + pageH / 2}
          w={page.w}
          h={pageH}
          size={name}
          label={ko ? `표의 ${n + 1}페이지` : `table, page ${n + 1}`}
          on={now === "table" && Math.floor(s.fresh.seat / ROWS_PER_PAGE) === n}
          tone="active"
        />
      ))}
      {Array.from({ length: PAGES * ROWS_PER_PAGE }, (_, seat) => {
        const r = rows.find((x) => x.seat === seat);
        const at = rowSpot(seat);
        return (
          <Block
            key={r ? `row${r.key}` : `free${seat}`}
            x={at.x - v.pick(3, 2)}
            y={at.y}
            w={page.w - v.pick(30, 18)}
            h={page.row}
            depth={v.pick(6, 4)}
            size={text}
            mono={false}
            tone={r ? tone(r) : "ghost"}
            lift={r !== undefined && isFresh(r) && now === "table"}
            dim={r !== undefined && isOld(r) && s.wrote.includes("table")}
            label={r ? line(r) : undefined}
          />
        );
      })}
      {INDEXES.map((x, i) => (
        <Zone
          key={x}
          x={listX(i)}
          y={listTop + listH / 2}
          w={list.w}
          h={listH}
          size={name}
          label={names[x]}
          on={now === x}
          tone="active"
        />
      ))}
      {INDEXES.flatMap((x, i) =>
        rowsAt(s, x).map((r, seat) => (
          <Block
            key={`${x}${r.key}`}
            x={listX(i) - v.pick(3, 2)}
            y={seatY(seat)}
            w={list.w - v.pick(28, 16)}
            h={entry.h}
            depth={v.pick(6, 4)}
            size={text}
            tone={tone(r)}
            lift={isFresh(r) && now === x}
            dim={isOld(r) && s.wrote.includes(x)}
            label={`${value(r, x)} ${placeText(r)}`}
            from={isFresh(r) ? rowSpot(s.fresh.seat) : undefined}
          />
        )),
      )}
      <Pill
        key="wrote"
        x={v.cx}
        y={tableTop + body + space + bar / 2}
        size={v.pick(20, 14)}
        tone={s.done ? "focus" : s.wrote.length ? "active" : "idle"}
        text={ko ? `쓴 곳 ${s.wrote.length}` : `places written: ${s.wrote.length}`}
      />
    </>
  );
}

function chart(s: ChartState, v: StageView, ko: boolean) {
  const most = Math.max(...MEASURED.map((m) => m.ms));
  return MEASURED.map((m, i) => (
    <Gauge
      key={`bar${m.indexes}`}
      x={v.cx}
      y={spread(v.cy + v.pick(17, 13), MEASURED.length, v.pick(104, 92), i)}
      w={v.pick(780, 356)}
      h={v.pick(34, 26)}
      size={v.pick(22, 15)}
      value={i < s.shown ? m.ms / most : 0}
      tone={i < s.shown ? "active" : "idle"}
      label={
        (ko
          ? m.indexes
            ? `색인 ${m.indexes}개`
            : "색인 없음"
          : m.indexes
            ? `${m.indexes} ${m.indexes > 1 ? "indexes" : "index"}`
            : "no index") + (i < s.shown ? `: ${(m.ms / 1000).toFixed(2)}${ko ? "초" : " s"}` : "")
      }
    />
  ));
}

export function WhatAnIndexCostsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "줄 하나를 쓸 때 함께 쓰는 곳" : "The places written along with one row"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "write" ? write(s, v, ko) : chart(s, v, ko))}
    </ScenePlayer>
  );
}
