"use client";

// 이상 현상 (DB-009). 보라가 같은 사실을 되풀이해 적은 칸, 주황이 방금 고치거나 넣은 칸, 빨강이 어긋나거나 사라지거나 거절된 것,
// 초록이 맞는 값과 답, 무사한 것이다. 파랑은 지금 보는 줄이고 마지막 시나리오에서는 주문 이야기, 청록은 손님 이야기다.
import { Block, Cross, Say, ScenePlayer, spread } from "@/components/stage";
import type { StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  cellAt,
  drawTables,
  tableHeight,
  tableWidth,
  type Cell,
  type CellTable,
} from "./cell-table";
import { describe, scenarios, type AnomalyState } from "./frames";
import { SHEET, say, type Row } from "./ledger";

type Shape = Omit<CellTable, "rows">;

function columns(v: StageView, ko: boolean) {
  return {
    no: { id: "no", label: ko ? "주문" : "order", w: v.pick(82, 62) },
    item: { id: "item", label: ko ? "상품" : "item", w: v.pick(108, 84) },
    who: { id: "who", label: ko ? "손님" : "customer", w: v.pick(118, 92) },
    city: { id: "city", label: ko ? "도시" : "city", w: v.pick(118, 92) },
  };
}

function rowCells(s: AnomalyState, r: Row, ko: boolean): Record<string, Cell> {
  const cell = (id: string, text?: string): Cell => {
    const key = `${id}-${r.id}`;
    return { key, text, tone: s.tones[key], lift: s.tones[key] === "focus" };
  };
  return {
    no: cell("no", r.no === null ? undefined : String(r.no)),
    item: cell("item", r.item ? say(r.item, ko) : undefined),
    who: cell("who", say(r.who, ko)),
    city: cell("city", say(r.city, ko)),
  };
}

/** 처음부터 있던 줄은 제자리에, 지운 줄은 빈자리로, 새 줄은 맨 아래에 */
function rows(s: AnomalyState, cols: readonly string[], ko: boolean): Cell[][] {
  const ids = [...SHEET.map((r) => r.id), 5];
  return ids.flatMap((id) => {
    const row = s.rows.find((r) => r.id === id);
    if (row) return [cols.map((c) => rowCells(s, row, ko)[c])];
    return s.gone.includes(id) ? [cols.map((c) => ({ key: `${c}-${id}` }))] : [];
  });
}

function oneTable(s: AnomalyState, v: StageView, ko: boolean) {
  const c = columns(v, ko);
  const size = v.pick(24, 17);
  const cols = [c.no, c.item, c.who, c.city];
  const w = tableWidth(cols, size);
  const h = tableHeight(s.slots, size);
  const side = v.pick(276, 0);
  const gap = v.pick(56, 26);
  const below = v.pick(0, 78);
  const alone = s.view === "whole";
  const left = v.cx - (w + gap + side) / 2;
  const table: Shape = {
    key: "sheet",
    title: ko ? "주문 장부" : "order sheet",
    x: v.pick(alone ? v.cx : left + w / 2, v.cx),
    top: v.cy - (alone ? h : v.pick(h, h + gap + below)) / 2,
    size,
    cols,
  };
  const refused = s.refused === null ? null : cellAt(table, s.slots - 1, 0);
  const px = v.pick(left + w + gap + side / 2, v.cx);
  const py = v.pick(v.cy, table.top + h + gap + below / 2);
  const answers = s.ask?.answers ?? [];
  const aw = v.pick(126, 104);
  const ah = v.pick(58, 40);
  const tables = [{ ...table, rows: rows(s, ["no", "item", "who", "city"], ko) }];
  const extra = (
    <>
      {refused ? <Cross key="refused" x={refused.x} y={refused.y} r={v.pick(17, 12)} /> : null}
      {s.ask ? (
        <Say
          key="question"
          x={px}
          y={py - v.pick(54, 27)}
          text={say(s.ask.question, ko)}
          size={v.pick(22, 16)}
        />
      ) : null}
      {s.ask
        ? (answers.length ? answers : [null]).map((a, i, list) => (
            <Block
              key={`answer-${i}`}
              x={spread(px, list.length, aw + v.pick(20, 14), i)}
              y={py + v.pick(14, 14)}
              w={aw}
              h={ah}
              mono={false}
              size={v.pick(26, 18)}
              tone={s.ask!.tone}
              label={a ? say(a, ko) : ko ? "없음" : "unknown"}
            />
          ))
        : null}
    </>
  );
  return { tables, extra };
}

function twoTables(s: AnomalyState, v: StageView, ko: boolean) {
  const c = columns(v, ko);
  const size = v.pick(24, 16);
  const people = s.people ?? [];
  const left = [c.no, c.item, c.who];
  const right = [{ ...c.who, id: "person" }, c.city];
  const gap = v.pick(92, 24);
  const wl = tableWidth(left, size);
  const wr = tableWidth(right, size);
  const hl = tableHeight(4, size);
  const hr = tableHeight(3, size);
  const start = v.cx - (wl + gap + wr) / 2;
  const top = v.cy - v.pick(hl, hl + gap + hr) / 2;
  const orders: Shape = {
    key: "sheet",
    title: ko ? "주문 표" : "orders",
    x: v.pick(start + wl / 2, v.cx),
    top,
    size,
    cols: left,
  };
  const customers: Shape = {
    key: "people",
    title: ko ? "손님 표" : "customers",
    x: v.pick(start + wl + gap + wr / 2, v.cx),
    top: v.pick(top, top + hl + gap),
    size,
    cols: right,
  };
  const tables = [
    { ...orders, rows: rows(s, ["no", "item", "who"], ko) },
    {
      ...customers,
      rows: people.map((p) => {
        const first = SHEET.find((r) => r.who === p.who)?.id ?? 5;
        const [name, city] = [`p-${first}`, `city-${first}`];
        return [
          {
            key: name,
            text: say(p.who, ko),
            tone: s.tones[name] ?? "teal",
            lift: s.tones[name] === "focus",
            from: first <= 4 ? cellAt(orders, first - 1, 2) : undefined,
          },
          {
            key: city,
            text: say(p.city, ko),
            tone: s.tones[city] ?? "teal",
            lift: s.tones[city] === "focus",
          },
        ];
      }),
    },
  ];
  return { tables, extra: null };
}

/** 두 배치가 칸을 같은 자리의 목록 하나에 담아야, 표를 나눌 때 칸이 이어서 옮겨 간다 */
function draw(s: AnomalyState, v: StageView, ko: boolean) {
  const { tables, extra } = s.view === "two" ? twoTables(s, v, ko) : oneTable(s, v, ko);
  return (
    <>
      {drawTables(tables)}
      {extra}
    </>
  );
}

export function UpdateAnomaliesScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "한 표에 다 적으면" : "Everything in one table"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
