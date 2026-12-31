"use client";

// 어느 표부터 이을까 (DB-011). 파랑이 잰 줄 수와 시간, 주황이 지금 셈한 비용과 가짓수, 초록이 고른 길, 빨강이 버린 길과 헛되이 옮긴 줄, 회색이 나머지, 점선이 아직 빈 칸이다.
import {
  Block,
  Gauge,
  Pill,
  Say,
  Wire,
  lay,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  COST,
  PLANNING,
  ROUTES,
  ROWS,
  WHOLE,
  describe,
  orders,
  scenarios,
  sets,
  type GrowState,
  type RouteId,
  type RouteState,
  type SetState,
} from "./frames";

const num = (n: number | bigint) => n.toLocaleString("en-US");
const ROUTE_IDS: readonly RouteId[] = ["small", "big"];

function drawRoute(s: RouteState, v: StageView, ko: boolean) {
  const w = v.pick(400, 372);
  const names: Record<RouteId, readonly string[]> = ko
    ? {
        small: ["섬 도시", "손님과 이은 뒤", "주문과 이은 뒤"],
        big: ["주문", "손님과 이은 뒤", "섬 도시와 이은 뒤"],
      }
    : {
        small: ["island cities", "after customers", "after orders"],
        big: ["orders", "after customers", "after island cities"],
      };
  const title: Record<RouteId, string> = ko
    ? { small: "도시부터", big: "주문부터" }
    : { small: "cities first", big: "orders first" };
  return (
    <>
      {ROUTE_IDS.map((id, side) => {
        const x = v.pick(v.cx + (side - 0.5) * 460, v.cx);
        const top = v.pick(108, 34 + side * 218);
        const { rows, ms } = ROUTES[id];
        const done = s[id] === rows.length;
        const good = id === "small";
        return [
          <Say
            key={`title-${id}`}
            x={x - w / 2}
            y={top}
            size={v.pick(24, 16)}
            text={title[id]}
            anchor="start"
          />,
          done ? (
            <Pill
              key={`time-${id}`}
              x={x + w / 2 - v.pick(48, 34)}
              y={top}
              size={v.pick(20, 14)}
              text={ko ? `${ms}ms` : `${ms} ms`}
              tone={good ? "done" : "danger"}
            />
          ) : null,
          ...rows.map((n, i) => {
            const seen = i < s[id];
            const wasted = !good && i === 1;
            return (
              <Gauge
                key={`rows-${id}-${i}`}
                x={x}
                y={top + v.pick(100, 58) + i * v.pick(102, 54)}
                w={w}
                h={v.pick(30, 20)}
                size={v.pick(19, 13)}
                value={seen ? Math.max(n / ROWS, 0.012) : 0}
                tone={wasted ? "danger" : "active"}
                label={
                  seen
                    ? `${names[id][i]}${ko ? "" : ":"} ${num(n)}${ko ? "줄" : " rows"}`
                    : names[id][i]
                }
              />
            );
          }),
        ];
      })}
    </>
  );
}

function drawSets(s: SetState, v: StageView, ko: boolean) {
  const step = ["one", "two", "small", "big"].indexOf(s.at);
  const w = v.pick(216, 116);
  const h = v.pick(84, 58);
  const col = v.pick([190, 480, 770], [70, 200, 330]);
  const row = v.pick([442, 280, 100], [402, 256, 72]);
  const names = ko
    ? { cities: "도시", customers: "손님", orders: "주문", whole: "셋 모두" }
    : { cities: "cities", customers: "customers", orders: "orders", whole: "all three" };
  const size = v.pick(23, 15);
  const base = (["cities", "customers", "orders"] as const).map((id, i) => ({ id, x: col[i] }));
  const pairs = [
    { id: "small", x: col[0], of: [col[0], col[1]], name: `${names.cities}+${names.customers}` },
    { id: "big", x: col[2], of: [col[1], col[2]], name: `${names.customers}+${names.orders}` },
  ] as const;
  const won = step === 3;
  const mid = (x: number) => ({ x: (x + v.cx) / 2, y: (row[1] + row[2]) / 2 });
  return (
    <>
      {pairs.map(({ id, x, of }) =>
        step >= 1
          ? of.map((from) => (
              <Wire
                key={`pair-${id}-${from}`}
                from={{ x: from, y: row[0] }}
                to={{ x, y: row[1] }}
                straight
                arrow={false}
                active={step === 1 || (won && id === "small")}
                tone={won ? "done" : "focus"}
              />
            ))
          : null,
      )}
      {pairs.map(({ id, x }, i) =>
        step >= 2 + i ? (
          <Wire
            key={`whole-${id}`}
            from={{ x, y: row[1] }}
            to={{ x: v.cx, y: row[2] }}
            straight
            arrow={false}
            active
            tone={won ? (id === "small" ? "done" : "danger") : "focus"}
          />
        ) : null,
      )}
      {base.map(({ id, x }) => (
        <Block
          key={`one-${id}`}
          x={x}
          y={row[0]}
          w={w}
          h={h}
          size={size}
          label={names[id]}
          sub={num(COST[id])}
          mono={false}
          tone={step === 0 ? "focus" : won && id !== "orders" ? "done" : "idle"}
        />
      ))}
      {pairs.map(({ id, x, name }) => (
        <Block
          key={`two-${id}`}
          x={x}
          y={row[1]}
          w={w}
          h={h}
          size={v.pick(23, 14)}
          label={step >= 1 ? name : ""}
          sub={step >= 1 ? num(COST[id]) : undefined}
          mono={false}
          tone={
            step === 0 ? "ghost" : won && id === "small" ? "done" : step === 1 ? "focus" : "idle"
          }
          dim={won && id === "big"}
        />
      ))}
      <Block
        key="two-none"
        x={col[1]}
        y={row[1]}
        w={w}
        h={h}
        size={v.pick(21, 13)}
        label={step >= 1 ? `${names.cities}+${names.orders}` : ""}
        sub={step >= 1 ? (ko ? "조건 없음" : "no condition") : undefined}
        mono={false}
        tone="ghost"
      />
      <Block
        key="three"
        x={v.cx}
        y={row[2]}
        w={v.pick(240, 140)}
        h={h}
        size={size}
        label={step >= 2 ? names.whole : ""}
        sub={step >= 2 ? num(WHOLE.small) : undefined}
        mono={false}
        tone={step < 2 ? "ghost" : won ? "done" : "focus"}
        lift={step >= 2}
      />
      {pairs.map(({ id, x }, i) =>
        step >= 2 + i ? (
          <Pill
            key={`cost-${id}`}
            {...mid(x)}
            size={v.pick(20, 13)}
            text={num(WHOLE[id])}
            tone={id === "big" ? "danger" : won ? "done" : "focus"}
          />
        ) : null,
      )}
    </>
  );
}

function drawGrow(s: GrowState, v: StageView, ko: boolean) {
  const heads = ko
    ? ["표", "잇는 차례", v.pick("적어 둘 묶음", "묶음"), v.pick("짜는 시간", "시간")]
    : [
        "tables",
        v.pick("ways to join", "ways"),
        v.pick("sets to note", "sets"),
        v.pick("planning", "time"),
      ];
  const cols = lay(v.cx, v.pick([110, 330, 190, 190], [44, 156, 70, 84]), v.pick(14, 6));
  const h = v.pick(56, 46);
  const y = (i: number) => v.pick(132, 104) + i * (h + v.pick(16, 16));
  const box = { h, size: v.pick(22, 13.5), mono: false };
  return (
    <>
      {cols.map((c, i) => (
        <Say
          key={`head-${i}`}
          x={c.x}
          y={y(0) - h / 2 - v.pick(24, 18)}
          size={v.pick(18, 13)}
          text={heads[i]}
          dim
        />
      ))}
      {PLANNING.map((p, i) => {
        const seen = i < s.rows;
        const limited = s.time === "limited" && "limited" in p;
        const ms = limited ? p.limited : p.free;
        const cell = (
          id: string,
          col: number,
          label: string | undefined,
          tone: Tone,
          lift = false,
        ) => (
          <Block
            key={`${id}-${p.n}`}
            {...cols[col]}
            {...box}
            y={y(i)}
            label={label ?? ""}
            tone={label === undefined ? "ghost" : tone}
            lift={lift}
          />
        );
        return [
          cell("n", 0, String(p.n), "dark"),
          cell("orders", 1, seen ? num(orders(p.n)) : undefined, s.sets ? "idle" : "focus"),
          cell("sets", 2, s.sets ? num(sets(p.n)) : undefined, "done"),
          cell(
            "time",
            3,
            s.time === "none" ? undefined : ko ? `${ms}ms` : `${ms} ms`,
            limited ? "done" : p.free > 20 && s.time === "free" ? "danger" : "active",
            limited,
          ),
        ];
      })}
    </>
  );
}

export default scene(
  { ko: "어느 표부터 이을까", en: "Which tables to join first" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "route"
      ? drawRoute(s, v, ko)
      : s.kind === "sets"
        ? drawSets(s, v, ko)
        : drawGrow(s, v, ko),
);
