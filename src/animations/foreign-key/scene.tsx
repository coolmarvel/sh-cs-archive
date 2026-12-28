"use client";

// 외래 키 (DB-009). 파랑이 지금 보는 손님과 그 줄을 가리키는 칸과 읽은 줄, 빨강이 갈 곳 없는 번호와 거절된 일, 주황이 방금 고친 칸,
// 점선이 지운 줄과 비운 칸, 보라가 키와 외래 키, 청록이 색인, 초록이 찾아낸 답이다.
import { Block, Cross, Gauge, Pill, ScenePlayer, Wire, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  cellAt,
  drawTables,
  tableHeight,
  tableWidth,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { say } from "@/animations/update-anomalies/ledger";
import {
  CELLS,
  MS,
  describe,
  orphans,
  scenarios,
  type ForeignKeyState,
  type LinkState,
  type SearchState,
} from "./frames";

function drawLinks(s: LinkState, v: StageView, ko: boolean) {
  const size = v.pick(24, 15);
  const orderCols = [
    { id: "no", label: ko ? "주문" : "order", w: v.pick(100, 48), key: true },
    { id: "to", label: ko ? "손님 번호" : "customer no.", w: v.pick(150, 84) },
  ];
  const customerCols = [
    { id: "id", label: ko ? "번호" : "number", w: v.pick(100, 50), key: true },
    { id: "who", label: ko ? "이름" : "name", w: v.pick(130, 62) },
  ];
  const [wo, wc] = [tableWidth(orderCols, size), tableWidth(customerCols, size)];
  const gap = v.pick(170, 66);
  const left = v.cx - (wo + gap + wc) / 2;
  const body = tableHeight(5, size);
  const pill = v.pick(62, 42);
  const top = v.cy - (body + pill) / 2;
  const lost = orphans(s.orders, s.customers);
  const orders: CellTable = {
    key: "orders",
    title: ko ? "주문 표" : "orders",
    x: left + wo / 2,
    top,
    size,
    cols: orderCols,
    rows: s.orders.map((o) => {
      const gone = s.goneOrders.includes(o.no);
      const refused = s.refused?.order === o.no;
      const fresh = s.changed.includes(o.no);
      const tone: Tone = lost.includes(o.no)
        ? "danger"
        : fresh
          ? "focus"
          : s.look !== null && o.to === s.look
            ? "active"
            : "idle";
      return [
        {
          key: `no-${o.no}`,
          text: gone ? undefined : String(o.no),
          tone: refused ? "danger" : "idle",
        },
        {
          key: `to-${o.no}`,
          text: gone || o.to === null ? undefined : String(o.to),
          tone,
          lift: tone === "focus",
        },
      ];
    }),
  };
  const customers: CellTable = {
    key: "customers",
    title: ko ? "손님 표" : "customers",
    x: left + wo + gap + wc / 2,
    top,
    size,
    cols: customerCols,
    rows: s.customers.map((c) => {
      const gone = s.goneCustomers.includes(c.id);
      const tone: Tone = c.id === s.look ? "active" : "idle";
      return [
        { key: `id-${c.id}`, text: gone ? undefined : String(c.id), tone },
        { key: `who-${c.id}`, text: gone ? undefined : say(c.who, ko), tone },
      ];
    }),
  };
  const refused = {
    order: s.orders.findIndex((o) => o.no === s.refused?.order),
    customer: s.customers.findIndex((c) => c.id === s.refused?.customer),
  };
  const near = v.pick(34, 17);
  const rule: { text: string; tone: Tone } | null = {
    none: null,
    refused: { text: ko ? "외래 키를 걸지 못함" : "foreign key refused", tone: "danger" as const },
    plain: { text: ko ? "외래 키" : "foreign key", tone: "violet" as const },
    cascade: {
      text: ko ? "외래 키, ON DELETE CASCADE" : "foreign key, ON DELETE CASCADE",
      tone: "violet" as const,
    },
    null: {
      text: ko ? "외래 키, ON DELETE SET NULL" : "foreign key, ON DELETE SET NULL",
      tone: "violet" as const,
    },
  }[s.rule];
  return (
    <>
      {s.orders.map((o, i) => {
        const at = cellAt(orders, i, 1);
        const from = { x: at.x + orderCols[1].w / 2 + 4, y: at.y };
        const row = s.customers.findIndex((c) => c.id === o.to);
        if (s.goneOrders.includes(o.no) || o.to === null) return null;
        if (row < 0)
          return (
            <Wire
              key={`wire-${o.no}`}
              from={from}
              to={{ x: from.x + gap * 0.5, y: at.y }}
              tone="danger"
              broken
            />
          );
        const to = cellAt(customers, row, 0);
        return (
          <Wire
            key={`wire-${o.no}`}
            from={from}
            to={{ x: to.x - customerCols[0].w / 2 - 4, y: to.y }}
            tone={o.to === s.look ? "active" : "idle"}
            active={o.to === s.look}
            arrow
          />
        );
      })}
      {drawTables([orders, customers])}
      {refused.order >= 0 ? (
        <Cross
          key="refused-order"
          x={left - near}
          y={cellAt(orders, refused.order, 0).y}
          r={v.pick(16, 9)}
        />
      ) : null}
      {refused.customer >= 0 ? (
        <Cross
          key="refused-customer"
          x={left + wo + gap + wc + near}
          y={cellAt(customers, refused.customer, 0).y}
          r={v.pick(16, 9)}
        />
      ) : null}
      {rule ? (
        <Pill
          key="rule"
          x={v.cx}
          y={top + body + pill / 2 + v.pick(6, 4)}
          text={rule.text}
          tone={rule.tone}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

function drawSearch(s: SearchState, v: StageView, ko: boolean) {
  const [cols, rows] = v.pick([8, 5], [10, 4]);
  const cell = v.pick({ w: 42, h: 30, gap: 8 }, { w: 27, h: 20, gap: 7 });
  const zone = {
    w: cols * (cell.w + cell.gap) + v.pick(28, 18),
    h: rows * (cell.h + cell.gap) + v.pick(52, 38),
  };
  const box = v.pick({ w: 210, h: 56 }, { w: 142, h: 38 });
  const bar = v.pick(72, 46);
  const height = v.pick(zone.h + 40 + bar, box.h + 26 + zone.h + 44 + bar * 2);
  const top = v.cy - height / 2;
  const zoneAt = v.pick(
    { x: v.cx + 170, y: top + zone.h / 2 },
    { x: v.cx, y: top + box.h + 26 + zone.h / 2 },
  );
  const leftX = v.pick(v.cx - 270, v.cx - 108);
  const customer = { x: leftX, y: top + box.h / 2 + v.pick(12, 0) };
  const index = v.pick({ x: leftX, y: customer.y + 110 }, { x: v.cx + 108, y: customer.y });
  const answer = v.pick({ x: leftX, y: index.y + 82 }, { x: v.cx, y: zoneAt.y + zone.h / 2 + 24 });
  const known = s.read === CELLS || s.asked;
  const gauges = [
    { id: "scan" as const, text: ko ? "색인 없이" : "without the index" },
    { id: "index" as const, text: ko ? "색인으로" : "with the index" },
  ];
  return (
    <>
      <Zone
        key="table"
        x={zoneAt.x}
        y={zoneAt.y}
        w={zone.w}
        h={zone.h}
        size={v.pick(18, 13)}
        label={ko ? "주문 표, 100만 줄" : "orders, one million rows"}
      />
      <Wire
        key="ask"
        from={v.pick(
          { x: customer.x + box.w / 2 + 6, y: customer.y },
          { x: customer.x, y: customer.y + box.h / 2 + 4 },
        )}
        to={v.pick(
          { x: zoneAt.x - zone.w / 2 - 4, y: customer.y },
          { x: customer.x, y: zoneAt.y - zone.h / 2 - 2 },
        )}
        tone={s.read ? "active" : "idle"}
        active={s.read > 0}
        dim={s.index}
        arrow
      />
      {s.index ? (
        <Wire
          key="ask-index"
          from={v.pick(
            { x: customer.x, y: customer.y + box.h / 2 + 6 },
            { x: customer.x + box.w / 2 + 6, y: customer.y },
          )}
          to={v.pick(
            { x: index.x, y: index.y - box.h / 2 - 8 },
            { x: index.x - box.w / 2 - 4, y: index.y },
          )}
          tone="active"
          active
          arrow
        />
      ) : null}
      <Block
        key="customer"
        x={customer.x}
        y={customer.y}
        w={box.w}
        h={box.h}
        depth={v.pick(8, 6)}
        size={v.pick(21, 15)}
        mono={false}
        tone="active"
        label={ko ? "7번 손님 지우기" : "delete customer 7"}
      />
      <Block
        key="index"
        x={index.x}
        y={index.y}
        w={box.w}
        h={box.h}
        depth={v.pick(8, 6)}
        size={v.pick(21, 15)}
        mono={false}
        tone={s.index ? "teal" : "ghost"}
        label={
          s.index
            ? ko
              ? "손님 번호의 색인"
              : "index on customer no."
            : ko
              ? "색인 없음"
              : "no index"
        }
      />
      {Array.from({ length: CELLS }, (_, i) => (
        <Block
          key={`row-${i}`}
          x={spread(zoneAt.x, cols, cell.w + cell.gap, i % cols)}
          y={
            zoneAt.y -
            zone.h / 2 +
            v.pick(44, 32) +
            Math.floor(i / cols) * (cell.h + cell.gap) +
            cell.h / 2 -
            v.pick(4, 2)
          }
          w={cell.w}
          h={cell.h}
          depth={4}
          tone={i < s.read ? "active" : "idle"}
          after={s.read ? Math.floor(i / cols) * 0.4 : 0}
        />
      ))}
      <Pill
        key="answer"
        x={answer.x}
        y={answer.y}
        text={
          known
            ? ko
              ? "가리키는 주문 없음"
              : "no order points to it"
            : ko
              ? "가리키는 주문이 있나?"
              : "does any order point to it?"
        }
        tone={known ? "done" : "idle"}
        size={v.pick(18, 14)}
      />
      {gauges.map((g, i) => {
        const on = s.times.includes(g.id);
        const w = v.pick(380, 340);
        return on ? (
          <Gauge
            key={`time-${g.id}`}
            x={v.pick(v.cx + (i ? 220 : -220), v.cx)}
            y={v.pick(top + height - 14, answer.y + 58 + i * bar)}
            w={w}
            h={v.pick(20, 14)}
            value={Math.max(0.012, MS[g.id] / MS.scan)}
            tone={i ? "teal" : "active"}
            size={v.pick(18, 14)}
            label={`${g.text} ${MS[g.id]} ms`}
          />
        ) : null;
      })}
    </>
  );
}

const draw = (s: ForeignKeyState, v: StageView, ko: boolean) =>
  s.kind === "search" ? drawSearch(s, v, ko) : drawLinks(s, v, ko);

export function ForeignKeyScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "없는 줄을 가리키지 않게" : "Never pointing at a missing row"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
