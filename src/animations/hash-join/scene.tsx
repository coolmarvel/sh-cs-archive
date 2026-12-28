"use client";

// 해시 조인 (DB-010). 청록이 해시 표를 만드는 손님, 파랑이 지금 묻는 주문, 초록이 짝이 된 줄, 회색이 아직 읽지 않은 줄, 빨강이 짝이 없어 빠진 주문, 보라가 NULL 을 채워 남긴 줄이다.
import { Block, Pill, Say, ScenePlayer, Wire, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { CUSTOMERS, ORDERS, nameOf } from "../join-pairs-rows/shop";
import { drawTable, rowsHeight, tableBox, type Table } from "../join-pairs-rows/shop-actors";
import {
  ASKS,
  MANY,
  SLOTS,
  build,
  describe,
  matchedIds,
  outRows,
  pieceOf,
  probe,
  scenarios,
  slotOf,
  type HashState,
} from "./frames";

type Of<V extends HashState["view"]> = Extract<HashState, { view: V }>;

function table(s: Of<"table">, v: StageView, ko: boolean) {
  const size = v.pick(23, 13);
  const full = s.keep === "full";
  const slots = build(CUSTOMERS);
  const now = s.at >= 0 ? ORDERS[s.at] : undefined;
  const asked = now ? probe(now, slots) : undefined;
  const met = matchedIds(s);
  const out = outRows(s);
  const tall = rowsHeight(full ? 5 : 4, size);
  const bar = v.pick(30, 24);
  const gap = v.pick(40, 34);
  const top = v.cy - (tall + (full ? 0 : gap + bar)) / 2;
  const orders: Table = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: v.pick(158, 64),
    top: full ? v.cy - rowsHeight(4, size) / 2 : top,
    size,
    cols: [
      { label: ko ? "주문" : "order", w: v.pick(90, 46) },
      { label: ko ? "손님" : "cust.", w: v.pick(110, 58) },
    ],
    rows: ORDERS.map((o, i) => {
      const paired = probe(o, slots).found !== null;
      const alone: Tone = full ? "violet" : "danger";
      const tone: Tone =
        i === s.at ? (paired ? "active" : alone) : i < s.seen ? (paired ? "done" : alone) : "idle";
      return {
        key: o.id,
        cells: [o.id, o.customer === null ? "NULL" : String(o.customer)],
        tone,
        lift: i === s.at,
      };
    }),
  };
  const right: Table = full
    ? {
        key: "out",
        title: ko ? "결과" : "result",
        x: v.pick(800, 334),
        top,
        size,
        slots: 5,
        cols: [
          { label: ko ? "주문" : "order", w: v.pick(96, 54) },
          { label: ko ? "이름" : "name", w: v.pick(110, 58) },
        ],
        rows: out.map((r) => ({
          key: `${r.order?.id ?? "-"}${r.customer?.id ?? "-"}`,
          cells: [r.order?.id ?? "NULL", r.customer ? nameOf(r.customer, ko) : "NULL"],
          tone: r.order && r.customer ? "done" : "violet",
        })),
      }
    : {
        key: "customers",
        title: ko ? "손님 표" : "customers",
        x: v.pick(800, 336),
        top,
        size,
        cols: [
          { label: ko ? "번호" : "no.", w: v.pick(90, 46) },
          { label: ko ? "이름" : "name", w: v.pick(110, 58) },
        ],
        rows: CUSTOMERS.map((c) => ({
          key: String(c.id),
          cells: [String(c.id), nameOf(c, ko)],
          tone: s.built ? "teal" : "idle",
          dim: s.built && s.seen > 0,
        })),
      };
  const a = tableBox(orders);
  const b = tableBox(right);
  const slotW = v.pick(170, 84);
  const slotH = v.pick(52, 38);
  const slotX = (a.right + b.left) / 2 + v.pick(2, 1);
  const slotsTop = v.pick(54, 36);
  const slotY = (i: number) =>
    spread(top + tall / 2 + slotsTop / 2, SLOTS, slotH + v.pick(18, 12), i);
  return (
    <>
      {drawTable(orders)}
      {drawTable(right)}
      <Say
        key="slots"
        x={slotX}
        y={slotY(0) - slotH / 2 - v.pick(26, 17)}
        size={v.pick(20, 13)}
        text={ko ? "해시 표(메모리)" : "hash table"}
        tone="teal"
      />
      {slots.map((held, i) => {
        const c = s.built ? held[0] : undefined;
        const hit = asked?.found && asked.slot === i;
        const lone = s.swept && c && !met.has(c.id);
        const mark = c && full ? (met.has(c.id) ? 1 : 2) : 0;
        return (
          <Block
            key={`s${i}`}
            x={slotX}
            y={slotY(i)}
            w={slotW}
            h={slotH}
            depth={v.pick(7, 4)}
            size={v.pick(21, 13)}
            mono={false}
            label={c ? `${c.id} ${nameOf(c, ko)}` : undefined}
            sub={
              mark
                ? ko
                  ? mark === 1
                    ? "짝 있음"
                    : s.swept
                      ? "짝 없음"
                      : "아직 없음"
                  : mark === 1
                    ? "partner"
                    : s.swept
                      ? "no partner"
                      : "none yet"
                : ko
                  ? `${i}번 칸`
                  : `slot ${i}`
            }
            tone={!c ? "ghost" : lone ? "violet" : hit || (full && met.has(c.id)) ? "done" : "teal"}
            lift={!!hit || !!lone}
          />
        );
      })}
      {!full && s.built && s.seen === 0
        ? CUSTOMERS.map((c, i) => (
            <Wire
              key={`in${c.id}`}
              from={{ x: b.left - v.pick(6, 4), y: b.rowY(i) }}
              to={{ x: slotX + slotW / 2 + v.pick(12, 7), y: slotY(slotOf(c.id)) }}
              tone="teal"
              active
              arrow
            />
          ))
        : null}
      {now && asked && asked.slot !== null ? (
        <Wire
          key="ask"
          from={{ x: a.right + v.pick(11, 7), y: a.rowY(s.at) }}
          to={{ x: slotX - slotW / 2 - v.pick(6, 3), y: slotY(asked.slot) }}
          tone="active"
          active
          arrow
        />
      ) : null}
      {full ? null : (
        <>
          <Pill
            key="read"
            x={v.cx - v.pick(130, 84)}
            y={top + tall + gap + bar / 2}
            size={v.pick(20, 13)}
            text={
              ko
                ? `읽은 줄: 손님 ${s.built ? CUSTOMERS.length : 0}, 주문 ${s.seen}`
                : `read: ${s.built ? CUSTOMERS.length : 0} customers, ${s.seen} ${s.seen === 1 ? "order" : "orders"}`
            }
            tone="focus"
          />
          <Pill
            key="rows"
            x={v.cx + v.pick(130, 84)}
            y={top + tall + gap + bar / 2}
            size={v.pick(20, 13)}
            text={
              ko
                ? `나온 줄 ${out.length}`
                : `${out.length} ${out.length === 1 ? "row" : "rows"} out`
            }
            tone={out.length ? "done" : "idle"}
          />
        </>
      )}
    </>
  );
}

function pieces(s: Of<"pieces">, v: StageView, ko: boolean) {
  const box = v.pick(56, 42);
  const gapX = v.pick(16, 9);
  const depth = v.pick(8, 5);
  const zoneW = v.pick(410, 366);
  const zoneH = v.pick(150, 104);
  const rowH = v.pick(64, 46);
  const between = v.pick(34, 14);
  // 두 표의 이름이 앉을 높이
  const name = v.pick(30, 22);
  const zones = v.pick(zoneH, zoneH * 2 + 12);
  const total = (rowH + between + name) * 2 + zones;
  const mid = v.cy;
  const topY = v.cy - total / 2 + name + rowH / 2;
  const lowY = v.cy + total / 2 - rowH / 2;
  const zone = (i: 0 | 1) =>
    v.pick(
      { x: v.cx + (i ? 1 : -1) * (zoneW / 2 + 14), y: mid },
      { x: v.cx, y: mid + (i ? 1 : -1) * (zoneH / 2 + 6) },
    );
  // 구역 안의 다섯 자리: 앞의 셋이 손님, 뒤의 둘이 주문
  const seat = (i: 0 | 1, n: number) => ({
    x:
      spread(zone(i).x - v.pick(4, 2), 5, box + gapX, n) +
      (n > 2 ? v.pick(12, 8) : v.pick(-12, -8)),
    y: zone(i).y + v.pick(18, 12),
  });
  const outside = (y: number, count: number, i: number) => ({
    x: spread(v.cx, count, box + gapX, i),
    y,
  });
  const split = s.step >= 1;
  const asked = s.step >= 2;
  const second = s.step >= 3;
  const customers = MANY.map((id) => {
    const p = pieceOf(id);
    const n = MANY.filter((x) => pieceOf(x) === p).indexOf(id);
    const inMemory = p === 0 || second;
    const at = !split ? outside(topY, MANY.length, id - 1) : seat(inMemory ? 0 : 1, n);
    return { id, p, at, gone: second && p === 0, inMemory: split && inMemory };
  });
  const orders = ASKS.map((id, i) => {
    const p = pieceOf(id);
    const n = ASKS.filter((x) => pieceOf(x) === p).indexOf(id);
    const inMemory = p === 0 || s.step === 4;
    const at = !asked ? outside(lowY, ASKS.length, i) : seat(inMemory ? 0 : 1, 3 + n);
    return { id, p, at, gone: second && p === 0, done: asked && inMemory };
  });
  return (
    <>
      <Zone
        key="memory"
        {...zone(0)}
        w={zoneW}
        h={zoneH}
        size={v.pick(18, 13)}
        label={ko ? "메모리: 손님 셋까지" : "memory: room for three customers"}
        tone="active"
        on
      />
      <Zone
        key="disk"
        {...zone(1)}
        w={zoneW}
        h={zoneH}
        size={v.pick(18, 13)}
        label={ko ? "디스크" : "disk"}
        tone="idle"
      />
      <Say
        key="c-name"
        x={v.cx}
        y={topY - rowH / 2 - name / 2 - v.pick(5, 3)}
        size={v.pick(19, 13)}
        text={ko ? "손님 표" : "customers"}
      />
      <Say
        key="o-name"
        x={v.cx}
        y={lowY - rowH / 2 - name / 2 - v.pick(5, 3)}
        size={v.pick(19, 13)}
        text={ko ? "주문 표" : "orders"}
      />
      {split ? (
        <Block
          key="c-read"
          x={v.cx}
          y={topY}
          w={v.pick(420, 296)}
          h={box}
          size={v.pick(19, 13)}
          mono={false}
          label={ko ? "다 읽음" : "all read"}
          tone="ghost"
        />
      ) : null}
      {asked ? (
        <Block
          key="o-read"
          x={v.cx}
          y={lowY}
          w={v.pick(420, 296)}
          h={box}
          size={v.pick(19, 13)}
          mono={false}
          label={ko ? "다 읽음" : "all read"}
          tone="ghost"
        />
      ) : null}
      {customers.map((c) =>
        c.gone ? null : (
          <Block
            key={`c${c.id}`}
            {...c.at}
            w={box}
            h={box}
            depth={depth}
            size={v.pick(24, 17)}
            label={String(c.id)}
            tone={split && !c.inMemory ? "dark" : "teal"}
          />
        ),
      )}
      {orders.map((o) =>
        o.gone ? null : (
          <Block
            key={`o${o.id}`}
            {...o.at}
            w={box}
            h={box}
            depth={depth}
            size={v.pick(24, 17)}
            label={String(o.id)}
            tone={o.done ? "done" : asked ? "dark" : "active"}
            lift={o.done}
          />
        ),
      )}
    </>
  );
}

export function HashJoinScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko ? "해시 표를 만들고 한 칸씩 묻기" : "Build a hash table, then ask one slot at a time"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.view === "table" ? table(s, v, ko) : pieces(s, v, ko))}
    </ScenePlayer>
  );
}
