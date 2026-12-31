"use client";

// 비용 숫자는 무엇을 더한 것일까 (DB-011). 파랑이 페이지를 읽는 값, 청록이 줄을 다루는 값, 주황이 견주는 값, 초록이 합과 가장 싼 길, 회색이 개수와 나머지, 점선이 아직 셈하지 않은 칸이다.
import {
  Block,
  Pill,
  Say,
  Wire,
  lay,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  LOOKUP,
  PRICED,
  SCAN,
  WAYS,
  cheapest,
  costOf,
  describe,
  lookupCost,
  scanCost,
  scenarios,
  type LookupState,
  type RaceState,
  type ScanState,
  type Way,
} from "./frames";

const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 4 });
const PART: Record<string, Tone> = {
  pages: "active",
  rows: "teal",
  checks: "focus",
  descent: "focus",
  leaf: "active",
  table: "active",
  row: "teal",
};

/** 셈한 값을 길이로 이어 붙인 막대와 그 합. 너무 작은 값은 보일 만큼만 넓힌다 */
function Sum({
  v,
  y,
  parts,
  shown,
  total,
}: {
  v: StageView;
  y: number;
  parts: readonly { id: string; cost: number }[];
  /** 지금까지 셈한 것의 수 */
  shown: number;
  total?: string;
}) {
  const room = v.pick(800, 356);
  const left = v.cx - room / 2;
  const h = v.pick(54, 38);
  const gap = v.pick(4, 3);
  const least = v.pick(8, 5);
  const free = room - gap * (parts.length - 1);
  const whole = parts.reduce((sum, p) => sum + p.cost, 0);
  const raw = parts.map((p) => Math.max(least, (p.cost / whole) * free));
  const over = raw.reduce((sum, w) => sum + w, -free);
  const widths = raw.map((w) =>
    w === Math.max(...raw) ? w - over / raw.filter((r) => r === w).length : w,
  );
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b + gap, left));
  return (
    <>
      <Block key="bar-room" x={v.cx} y={y} w={room} h={h} tone="ghost" label="" />
      {parts.slice(0, shown).map((p, i) => (
        <Block
          key={`bar-${p.id}`}
          x={starts[i] + widths[i] / 2}
          y={y}
          w={widths[i]}
          h={h}
          tone={PART[p.id]}
        />
      ))}
      {total ? (
        <Say
          key="total"
          x={v.cx}
          y={y + h / 2 + v.pick(30, 24)}
          size={v.pick(24, 17)}
          text={total}
          tone="done"
          mono
        />
      ) : null}
    </>
  );
}

function drawScan(s: ScanState, v: StageView, ko: boolean) {
  const names = ko
    ? { pages: "페이지 읽기", rows: "줄 다루기", checks: "조건 견주기" }
    : { pages: "Read pages", rows: "Handle rows", checks: "Check rows" };
  const h = v.pick(60, 44);
  const size = v.pick(21, 14);
  const [name, count, price, cost] = lay(
    v.cx,
    v.pick([190, 170, 130, 170], [104, 84, 58, 70]),
    v.pick([22, 46, 46], [8, 18, 18]),
  );
  const y = (i: number) => v.pick(100, 60) + i * (h + v.pick(24, 18));
  const shown = Math.max(2, s.parts);
  const sign = (i: number, x: number, text: string) => (
    <Say key={`sign-${i}-${text}`} x={x} y={y(i)} size={v.pick(22, 14)} text={text} dim />
  );
  return (
    <>
      {SCAN.slice(0, shown).map((part, i) => {
        const done = i < s.parts;
        const now = !s.sum && i === s.parts - 1;
        return [
          <Block
            key={`name-${part.id}`}
            {...name}
            y={y(i)}
            h={h}
            size={size}
            label={names[part.id]}
            mono={false}
            tone="dark"
          />,
          <Block
            key={`count-${part.id}`}
            {...count}
            y={y(i)}
            h={h}
            size={size}
            label={num(part.count)}
          />,
          sign(i, (count.x + count.w / 2 + price.x - price.w / 2) / 2, "x"),
          <Block
            key={`price-${part.id}`}
            {...price}
            y={y(i)}
            h={h}
            size={size}
            label={done ? num(part.price) : ""}
            tone={done ? "idle" : "ghost"}
          />,
          sign(i, (price.x + price.w / 2 + cost.x - cost.w / 2) / 2, "="),
          <Block
            key={`cost-${part.id}`}
            {...cost}
            y={y(i)}
            h={h}
            size={size}
            label={done ? num(costOf(i)) : ""}
            tone={done ? PART[part.id] : "ghost"}
            lift={now}
          />,
        ];
      })}
      <Sum
        v={v}
        y={v.pick(408, 318)}
        parts={SCAN.map(({ id }, i) => ({ id, cost: costOf(i) }))}
        shown={s.parts}
        total={s.sum ? `cost=0.00..${scanCost(s.parts).toFixed(2)}` : undefined}
      />
    </>
  );
}

function drawLookup(s: LookupState, v: StageView, ko: boolean) {
  const stops = ko
    ? v.pick(
        ["색인의 뿌리", "가운데 층", "색인의 잎", "표의 페이지"],
        ["뿌리", "가운데", "잎", "표"],
      )
    : v.pick(
        ["index root", "middle level", "index leaf", "table page"],
        ["root", "middle", "leaf", "table"],
      );
  const w = v.pick(176, 66);
  const h = v.pick(76, 52);
  const x = (i: number) => spread(v.cx, stops.length, w + v.pick(40, 32), i);
  const y = v.pick({ stop: 112, cost: 232, sum: 372 }, { stop: 92, cost: 186, sum: 306 });
  const at = s.parts === 0 ? -1 : Math.min(3, s.parts);
  const seen = (i: number) => i <= at;
  const read = (i: number) => i >= 2 && seen(i);
  const [descent, , , row] = LOOKUP;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Wire
          key={`step-${i}`}
          from={{ x: x(i), y: y.stop }}
          to={{ x: x(i + 1), y: y.stop }}
          tone={i < 1 ? "focus" : "active"}
          active={seen(i + 1)}
          arrow={seen(i + 1)}
        />
      ))}
      {stops.map((name, i) => (
        <Block
          key={`stop-${i}`}
          x={x(i)}
          y={y.stop}
          w={w}
          h={h}
          size={v.pick(20, 13)}
          label={name}
          mono={false}
          tone={read(i) ? "active" : seen(i) ? "focus" : "idle"}
          lift={i === at && s.parts < 4}
        />
      ))}
      {s.parts >= 1 ? (
        <Pill
          key="cost-descent"
          x={(x(0) + x(1)) / 2}
          y={y.cost}
          size={v.pick(20, 14)}
          text={v.pick(
            ko ? `견주기 ${descent.cost}` : `compare ${descent.cost}`,
            String(descent.cost),
          )}
          tone="focus"
        />
      ) : null}
      {[2, 3].map((i) =>
        s.parts >= i ? (
          <Pill
            key={`cost-${i}`}
            x={x(i)}
            y={y.cost}
            size={v.pick(20, 14)}
            text={v.pick(
              ko ? `읽기 ${LOOKUP[i - 1].cost}` : `read ${LOOKUP[i - 1].cost}`,
              String(LOOKUP[i - 1].cost),
            )}
            tone="active"
          />
        ) : null,
      )}
      {s.parts >= 4 ? (
        <Pill
          key="cost-row"
          x={v.cx}
          y={y.cost + v.pick(58, 46)}
          size={v.pick(20, 14)}
          text={ko ? `줄 하나 ${row.cost}` : `one row ${row.cost}`}
          tone="teal"
        />
      ) : null}
      <Sum
        v={v}
        y={y.sum}
        parts={LOOKUP}
        shown={s.parts}
        total={s.parts >= 4 ? "cost=0.42..8.44" : s.parts ? num(lookupCost(s.parts)) : undefined}
      />
    </>
  );
}

function drawRace(s: RaceState, v: StageView, ko: boolean) {
  const names: Record<Way, string> = ko
    ? { each: "하나씩 따라가기", gather: "자리를 모아서", scan: "전체 스캔" }
    : { each: "one by one", gather: "collect first", scan: "full scan" };
  const nameW = v.pick(200, 116);
  const room = v.pick(500, 150);
  const gap = v.pick(20, 10);
  const h = v.pick(66, 48);
  const step = h + v.pick(30, 24);
  const left = v.cx - (nameW + gap + room + v.pick(110, 78)) / 2;
  const barX = left + nameW + gap;
  const y = (i: number) => spread(v.cy + v.pick(38, 32), WAYS.length, step, i);
  const p = s.shown === null ? undefined : PRICED[s.shown];
  const best = p && cheapest(p);
  const longest = PRICED.at(-1)!.each;
  return (
    <>
      <Pill
        key="pick"
        x={v.cx}
        y={y(0) - h / 2 - v.pick(58, 46)}
        size={v.pick(22, 14)}
        text={
          p
            ? ko
              ? `손님 ${p.customers === 60_000 ? "6만" : num(p.customers)}${p.customers === 60_000 ? " " : ""}명, 어림 ${num(p.rows)}줄`
              : `${num(p.customers)} customer${p.customers > 1 ? "s" : ""}, guess ${num(p.rows)} rows`
            : ko
              ? "손님 몇 명?"
              : "how many customers?"
        }
        tone={p ? "focus" : "idle"}
      />
      {WAYS.map((way, i) => {
        const cost = p?.[way] ?? (way === "scan" ? PRICED[0].scan : undefined);
        const len = cost === undefined ? room : Math.max(v.pick(14, 9), (cost / longest) * room);
        const won = way === best;
        return [
          <Block
            key={`${way}-name`}
            x={left + nameW / 2}
            y={y(i)}
            w={nameW}
            h={h}
            size={v.pick(21, 14)}
            mono={false}
            label={names[way]}
            tone="dark"
          />,
          <Block
            key={`${way}-bar`}
            x={barX + len / 2}
            y={y(i)}
            w={len}
            h={h}
            size={v.pick(22, 15)}
            label={cost === undefined ? "?" : undefined}
            tone={cost === undefined ? "ghost" : won ? "done" : "idle"}
          />,
          cost === undefined ? null : (
            <Say
              key={`${way}-cost`}
              x={barX + len + v.pick(18, 9)}
              y={y(i)}
              size={v.pick(20, 13)}
              anchor="start"
              text={num(Math.round(cost))}
              tone={won ? "done" : "idle"}
            />
          ),
        ];
      })}
    </>
  );
}

export default scene(
  { ko: "비용 숫자는 무엇을 더한 것일까", en: "What the cost adds up" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "scan"
      ? drawScan(s, v, ko)
      : s.kind === "lookup"
        ? drawLookup(s, v, ko)
        : drawRace(s, v, ko),
);
