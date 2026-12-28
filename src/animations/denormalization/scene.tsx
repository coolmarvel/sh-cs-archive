"use client";

// 알고 남기는 사본 (DB-009). 파랑이 더하는 칸과 움직이는 쪽, 청록이 적어 둔 사본, 주황이 방금 고친 칸, 빨강이 어긋난 합계,
// 초록이 맞는 합계와 확정한 줄, 보라가 키인 열과 아직 확정하지 않은 것, 흐린 줄이 더하지 못한 줄이다.
import { Block, Gauge, Pill, Say, ScenePlayer, Wire, spread } from "@/components/stage";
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
  COST,
  describe,
  scenarios,
  totalOf,
  type CopyLessonState,
  type CopyState,
  type CostState,
  type RaceState,
  type Side,
} from "./frames";

function drawCopy(s: CopyState, v: StageView, ko: boolean) {
  const size = v.pick(24, 14);
  const lineCols = [
    { id: "no", label: ko ? "주문" : "order", w: v.pick(88, 44), key: true },
    { id: "item", label: ko ? "상품" : "item", w: v.pick(100, 48), key: true },
    { id: "qty", label: ko ? "개수" : "quantity", w: v.pick(100, 54) },
    { id: "paid", label: ko ? "받은 값" : "paid", w: v.pick(108, 52) },
  ];
  const orderCols = [
    { id: "no", label: ko ? "주문" : "order", w: v.pick(88, 44), key: true },
    { id: "total", label: ko ? "합계" : "total", w: v.pick(108, 56) },
  ];
  const [wl, wo] = [tableWidth(lineCols, size), tableWidth(orderCols, size)];
  const gap = v.pick(100, 30);
  const left = v.cx - (wl + gap + wo) / 2;
  const body = tableHeight(3, size);
  const pill = v.pick(80, 56);
  const top = v.cy - (body + pill) / 2;
  const cell = (key: string, text: string | undefined) => ({
    key,
    text,
    tone: s.tones[key],
    lift: s.tones[key] === "focus",
  });
  const tables: CellTable[] = [
    {
      key: "lines",
      title: ko ? "주문 상품 표" : "order items",
      x: left + wl / 2,
      top,
      size,
      cols: lineCols,
      rows: s.lines.map((l) => [
        cell(`no-${l.id}`, String(l.no)),
        cell(`item-${l.id}`, say(l.item, ko)),
        cell(`qty-${l.id}`, String(l.qty)),
        cell(`paid-${l.id}`, String(l.paid)),
      ]),
    },
    {
      key: "orders",
      title: ko ? "주문 표" : "orders",
      x: left + wl + gap + wo / 2,
      top,
      size,
      cols: orderCols,
      rows: [1, 2].map((no) => [
        cell(`order-${no}`, String(no)),
        cell(`total-${no}`, s.stored ? String(s.stored[no - 1]) : undefined),
      ]),
    },
  ];
  return (
    <>
      {drawTables(tables)}
      {s.sum ? (
        <Pill
          key="sum"
          x={v.cx}
          y={top + body + pill / 2 + v.pick(8, 6)}
          text={
            ko
              ? `1번 주문의 줄을 더하면 ${totalOf(s.lines, 1)}`
              : `the lines of order 1 add up to ${totalOf(s.lines, 1)}`
          }
          tone={s.sum}
          size={v.pick(21, 14)}
        />
      ) : null}
    </>
  );
}

function drawRace(s: RaceState, v: StageView, ko: boolean) {
  const size = v.pick(24, 16);
  const who = v.pick({ w: 190, h: 62 }, { w: 150, h: 42 });
  const status = v.pick(50, 36);
  const cols = [
    { id: "item", label: ko ? "상품" : "item", w: v.pick(120, 84) },
    { id: "paid", label: ko ? "받은 값" : "paid", w: v.pick(120, 78) },
  ];
  const w = tableWidth(cols, size);
  const body = tableHeight(2, size);
  const box = v.pick({ w: 190, h: 86 }, { w: 116, h: 60 });
  const gap = v.pick(130, 44);
  const foot = v.pick(60, 46);
  const space = v.pick(34, 22);
  const top = v.cy - (who.h + status + space + body + foot) / 2;
  const left = v.cx - (w + gap + box.w) / 2;
  const tableTop = top + who.h + status + space;
  const lines: CellTable = {
    key: "lines",
    title: ko ? "3번 주문의 줄" : "lines of order 3",
    x: left + w / 2,
    top: tableTop,
    size,
    cols,
    rows: s.rows.map((r) => {
      const dim = s.counted !== null && !s.counted.includes(r.by);
      const tone: Tone = r.open ? "violet" : "done";
      return [
        { key: `item-${r.by}`, text: say(r.item, ko), tone, dim },
        { key: `paid-${r.by}`, text: String(r.paid), tone, dim },
      ];
    }),
  };
  const total = { x: left + w + gap + box.w / 2, y: cellAt(lines, 0, 0).y + size * 1.1 };
  const word: Record<RaceState["status"][Side], [string, Tone]> = {
    ready: [ko ? "시작 전" : "not started", "idle"],
    writing: [ko ? "확정 전" : "not committed", "violet"],
    waiting: [ko ? "기다리는 중" : "waiting", "focus"],
    committed: [ko ? "확정함" : "committed", "done"],
  };
  const sum = s.rows.reduce((a, r) => a + r.paid, 0);
  // 더한 줄에서 합계로
  const row = s.rows.findIndex((r) => s.counted?.includes(r.by));
  const countY = row < 0 ? 0 : cellAt(lines, row, 1).y;
  return (
    <>
      {row >= 0 ? (
        <Wire
          key="count"
          from={{ x: left + w + 6, y: countY }}
          to={{ x: total.x - box.w / 2 - 6, y: countY }}
          tone="active"
          active
          arrow
        />
      ) : null}
      {(["T1", "T2"] as const).map((t, i) => {
        const x = spread(v.cx, 2, who.w + v.pick(150, 34), i);
        const [text, tone] = word[s.status[t]];
        return [
          <Block
            key={`who-${t}`}
            x={x}
            y={top + who.h / 2}
            w={who.w}
            h={who.h}
            depth={v.pick(9, 7)}
            size={v.pick(22, 16)}
            mono={false}
            tone={s.status[t] === "writing" ? "active" : "idle"}
            label={
              ko
                ? `${t}: ${i ? "펜 2 넣기" : "컵 7 넣기"}`
                : `${t}: ${i ? "add a pen, 2" : "add a cup, 7"}`
            }
          />,
          <Pill
            key={`status-${t}`}
            x={x}
            y={top + who.h + status / 2 + v.pick(8, 6)}
            text={text}
            tone={tone}
            size={v.pick(19, 14)}
          />,
        ];
      })}
      {drawTables([lines])}
      <Say
        key="total-name"
        x={total.x}
        y={tableTop + size * 0.6}
        text={ko ? "적어 둔 합계" : "stored total"}
        size={size}
      />
      <Block
        key="total"
        x={total.x}
        y={total.y}
        w={box.w}
        h={box.h}
        depth={v.pick(9, 7)}
        size={v.pick(34, 24)}
        tone={s.totalTone}
        label={String(s.total)}
      />
      {s.real ? (
        <Pill
          key="real"
          x={v.cx}
          y={tableTop + body + foot / 2 + v.pick(10, 8)}
          text={ko ? `줄을 더하면 ${sum}` : `the lines add up to ${sum}`}
          tone={s.real}
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

function drawCost(s: CostState, v: StageView, ko: boolean) {
  const size = v.pick(19, 14);
  const name = { sheet: ko ? "한 장" : "one sheet", parts: ko ? "세 표" : "three tables" };
  const rows = (n: number) => (ko ? `${n}줄` : `${n} row${n === 1 ? "" : "s"}`);
  const ms = (n: number) => `${n} ms`;
  const jobs = [
    {
      id: "move",
      title: ko ? "손님 한 명의 이사" : "one customer moves",
      ...COST.move,
      unit: rows,
    },
    { id: "order", title: ko ? "주문 하나 읽기" : "read one order", ...COST.order, unit: ms },
    {
      id: "cities",
      title: ko ? "도시마다 더하기" : "add up by city",
      ...COST.cities,
      unit: ms,
    },
  ];
  // 넓은 화면은 일마다 한 줄에 막대 둘, 좁은 화면도 같다. 이름은 왼쪽 위에 둔다
  const bar = { w: v.pick(330, 170), h: v.pick(22, 15) };
  const step = v.pick(112, 92);
  const head = v.pick(58, 44);
  const extra = v.pick(62, 48);
  const top = v.cy - (head + step * 3 + extra) / 2;
  const at = (i: number) => spread(v.cx, 2, bar.w + v.pick(60, 18), i);
  return (
    <>
      {(["sheet", "parts"] as const).map((k, i) => (
        <Block
          key={`head-${k}`}
          x={at(i)}
          y={top + v.pick(22, 16)}
          w={v.pick(200, 140)}
          h={v.pick(46, 32)}
          depth={v.pick(8, 6)}
          size={v.pick(21, 15)}
          mono={false}
          tone={i ? "teal" : "active"}
          label={name[k]}
        />
      ))}
      {jobs.map((j, r) => {
        const on = r < s.shown;
        const y = top + head + r * step + v.pick(28, 20);
        const most = Math.max(j.sheet, j.parts);
        return [
          <Say key={`job-${j.id}`} x={v.cx} y={y} text={j.title} size={size} />,
          ...(["sheet", "parts"] as const).map((k, i) => (
            <Gauge
              key={`${j.id}-${k}`}
              x={at(i)}
              y={y + v.pick(52, 44)}
              w={bar.w}
              h={bar.h}
              value={on ? Math.max(0.012, j[k] / most) : 0}
              tone={i ? "teal" : "active"}
              size={size}
              label={on ? j.unit(j[k]) : undefined}
            />
          )),
        ];
      })}
      {s.stored ? (
        <Pill
          key="stored"
          x={v.cx}
          y={top + head + step * 3 + extra / 2 + v.pick(4, 4)}
          text={
            ko
              ? `적어 둔 도시마다의 합계 읽기 ${COST.stored} ms`
              : `reading stored totals: ${COST.stored} ms`
          }
          tone="done"
          size={v.pick(20, 14)}
        />
      ) : null}
    </>
  );
}

const draw = (s: CopyLessonState, v: StageView, ko: boolean) =>
  s.kind === "copy"
    ? drawCopy(s, v, ko)
    : s.kind === "race"
      ? drawRace(s, v, ko)
      : drawCost(s, v, ko);

export function DenormalizationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "알고 남기는 사본" : "Copies kept on purpose"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
