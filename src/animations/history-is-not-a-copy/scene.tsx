"use client";

// 이력은 사본이 아니다 (DB-009). 파랑이 지금 보는 칸과 물은 날이 든 기간, 주황이 방금 바꾸거나 넣은 것, 빨강이 틀린 합계와 거절된 기간,
// 초록이 그대로여야 맞는 칸, 보라가 키인 열, 흐린 칸이 고치기 전에 받은 답이다.
import { Block, Cross, Pointer, Say, ScenePlayer, Shelf } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  drawTables,
  tableHeight,
  tableWidth,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { say } from "@/animations/update-anomalies/ledger";
import {
  describe,
  holds,
  monthAt,
  scenarios,
  type DatesState,
  type HistoryState,
  type Period,
  type SumState,
} from "./frames";

function drawSums(s: SumState, v: StageView, ko: boolean) {
  const size = v.pick(23, 14);
  const col = (id: string, label: [string, string], wide: number, narrow: number, key = false) => ({
    id,
    label: label[ko ? 0 : 1],
    w: v.pick(wide, narrow),
    key,
  });
  const lineCols = [
    col("no", ["주문", "order"], 78, 42, true),
    col("item", ["상품", "item"], 84, 46, true),
    col("qty", ["개수", "quantity"], 92, 54),
    ...(s.paid ? [col("paid", ["받은 값", "paid"], 96, 52)] : []),
  ];
  const productCols = [
    col("item", ["상품", "item"], 84, 46, true),
    col("price", ["지금 값", "price now"], 106, 62),
  ];
  const sumCols = [col("no", ["주문", "order"], 78, 46), col("sum", ["합계", "total"], 92, 58)];
  const [wl, wp, ws] = [lineCols, productCols, sumCols].map((c) => tableWidth(c, size));
  const gap = v.pick(56, 34);
  const rows = 4;
  const first = tableHeight(rows, size);
  const second = tableHeight(3, size);
  const height = v.pick(first, first + 16 + second);
  const top = v.cy - height / 2;
  const whole = v.pick(wl + wp + ws + gap * 2, wl + wp + gap);
  const left = v.cx - whole / 2;
  const cell = (key: string, text: string) => ({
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
      rows: s.lines.map((l, i) => [
        cell(`no-${i}`, String(l.no)),
        cell(`item-${i}`, say(l.item, ko)),
        cell(`qty-${i}`, String(l.qty)),
        ...(s.paid ? [cell(`paid-${i}`, String(l.paid))] : []),
      ]),
    },
    {
      key: "products",
      title: ko ? "상품 표" : "products",
      x: left + wl + gap + wp / 2,
      top,
      size,
      cols: productCols,
      rows: s.products.map((p) => [
        cell(`product-${p.item.en}`, say(p.item, ko)),
        cell(`price-${p.item.en}`, String(p.price)),
      ]),
    },
    {
      key: "sums",
      title: s.paid
        ? ko
          ? "받은 값으로"
          : "at the price paid"
        : ko
          ? "지금 값으로"
          : "at today's price",
      x: v.pick(left + wl + gap + wp + gap + ws / 2, v.cx),
      top: v.pick(top, top + first + 16),
      size,
      cols: sumCols,
      rows: s.answer.map((a) => [
        { ...cell(`order-${a.no}`, String(a.no)), dim: s.old },
        { ...cell(`sum-${a.no}`, String(a.sum)), dim: s.old },
      ]),
    },
  ];
  return <>{drawTables(tables)}</>;
}

/** 그림에 그리는 달의 수 */
const MONTHS = 8;
const EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

function drawDates(s: DatesState, v: StageView, ko: boolean) {
  const month = v.pick(102, 44);
  const wide = month * MONTHS;
  const left = v.cx - wide / 2;
  const x = (day: string | null) => left + (day === null ? MONTHS : monthAt(day)) * month;
  const h = v.pick(76, 54);
  const y = v.cy + v.pick(24, 16);
  const size = v.pick(30, 20);
  const day = (d: string) => {
    const [, m, date] = d.split("-").map(Number);
    return ko ? `${m}월 ${date}일` : `${EN[m - 1]} ${date}`;
  };
  const block = (p: Period, tone: Tone, at: number, key: string) => (
    <Block
      key={key}
      x={(x(p.from) + x(p.to)) / 2}
      y={at}
      w={x(p.to) - x(p.from) - v.pick(6, 4)}
      h={h}
      depth={v.pick(9, 7)}
      size={size}
      tone={tone}
      lift={tone === "active" || tone === "focus"}
      label={String(p.price)}
    />
  );
  const refused = s.refused;
  const above = y - h - v.pick(46, 40);
  return (
    <>
      <Say
        key="title"
        x={v.cx}
        y={v.cy - v.pick(190, 150)}
        text={ko ? "펜의 값" : "the price of a pen"}
        size={v.pick(24, 17)}
      />
      <Shelf key="shelf" x={v.cx} y={y + h / 2 + v.pick(12, 9)} w={wide + v.pick(20, 12)} />
      {Array.from({ length: MONTHS }, (_, i) => (
        <Say
          key={`month-${i}`}
          x={left + i * month}
          y={y + h / 2 + v.pick(50, 38)}
          text={ko ? `${i + 1}월` : EN[i]}
          size={v.pick(18, 13)}
          dim
        />
      ))}
      {s.periods.map((p) =>
        block(
          p,
          s.ask && holds(p, s.ask) ? "active" : s.changed.includes(p.price) ? "focus" : "idle",
          y,
          `period-${p.price}`,
        ),
      )}
      {refused ? block(refused, "danger", above, "refused") : null}
      {refused ? (
        <Cross key="cross" x={x(refused.to) + v.pick(30, 18)} y={above} r={v.pick(16, 10)} />
      ) : null}
      {s.ask ? (
        <Pointer
          key="ask"
          x={x(s.ask)}
          y={y - h / 2 - v.pick(12, 10)}
          label={day(s.ask)}
          side="above"
          tone="active"
          size={v.pick(20, 14)}
          mono={false}
        />
      ) : null}
      {s.periods.map((p) => (
        <Say
          key={`from-${p.price}`}
          x={x(p.from)}
          y={y + h / 2 + v.pick(82, 62)}
          text={ko ? `${day(p.from)}부터` : `from ${day(p.from)}`}
          size={v.pick(17, 12)}
          anchor="start"
          dim
        />
      ))}
      <Say
        key="open-end"
        x={left + wide}
        y={y + h / 2 + v.pick(82, 62)}
        text={ko ? "끝 없음" : "no end"}
        size={v.pick(17, 12)}
        anchor="end"
        dim
      />
    </>
  );
}

const draw = (s: HistoryState, v: StageView, ko: boolean) =>
  s.kind === "dates" ? drawDates(s, v, ko) : drawSums(s, v, ko);

export function HistoryIsNotACopyScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "그때의 값과 지금의 값" : "The value then and the value now"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}
