"use client";

// 같은 문장, 다른 값 (DB-011). 파랑이 실제 줄과 돌리는 시간, 주황이 어림과 짜는 시간, 초록이 값을 보고 새로 짠 계획, 빨강이 이 값에 맞지 않는 돌려 쓴 계획, 남색이 물음, 회색이 나머지, 점선이 아직 빈 칸이다.
import {
  Block,
  Pill,
  Say,
  lay,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  COST,
  LOOKUP,
  ROWS,
  RUNS,
  SHOPS,
  TOTAL,
  describe,
  reused,
  scenarios,
  type FitState,
  type RunState,
  type WorthState,
} from "./frames";

const num = (n: number) => n.toLocaleString("en-US");

function drawFit(s: FitState, v: StageView, ko: boolean) {
  const room = v.pick(850, 372);
  const gap = 4;
  const big = (room - gap) * (SHOPS[0].real / ROWS);
  const left = v.cx - room / 2;
  const barY = v.pick(96, 60);
  const barH = v.pick(72, 54);
  const names = ko
    ? { big: "1번 가게", small: "777번 가게", any: v.pick("비워 둔 가게($1)", "비워 둠($1)") }
    : { big: "shop 1", small: "shop 777", any: v.pick("left blank ($1)", "blank ($1)") };
  const cols = lay(v.cx, v.pick([260, 180, 180, 188], [104, 82, 82, 92]), v.pick(14, 4));
  const h = v.pick(62, 50);
  const y = (i: number) => v.pick(256, 190) + i * (h + v.pick(20, 22));
  const box = { h, size: v.pick(22, 13.5), mono: false };
  const heads = ko ? ["물음", "어림", "실제", "계획"] : ["question", "guess", "real", "plan"];
  return (
    <>
      <Block
        key="sales-big"
        x={left + big / 2}
        y={barY}
        w={big}
        h={barH}
        size={v.pick(22, 14)}
        label="30%"
        sub={names.big}
        mono={false}
        tone="active"
        lift={s.shown === 1}
      />
      <Block
        key="sales-rest"
        x={left + big + gap + (room - gap - big) / 2}
        y={barY}
        w={room - gap - big}
        h={barH}
        size={v.pick(22, 14)}
        label="70%"
        sub={ko ? "나머지 가게 69,997곳" : "69,997 other shops"}
        mono={false}
        tone="idle"
      />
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
      {SHOPS.map((shop, i) => {
        const seen = i < s.shown;
        const now = i === s.shown - 1;
        const cell = (col: number, label: string, tone: Tone) => (
          <Block
            key={`${shop.id}-${col}`}
            {...cols[col]}
            {...box}
            y={y(i)}
            label={seen ? label : ""}
            tone={seen ? tone : "ghost"}
            lift={now && (col === 1 || col === 3)}
          />
        );
        return [
          cell(0, names[shop.id], "dark"),
          cell(1, num(shop.guess), "focus"),
          cell(2, "real" in shop ? num(shop.real) : "?", "real" in shop ? "active" : "idle"),
          cell(3, shop.plan, shop.id === "any" ? "idle" : "done"),
        ];
      })}
    </>
  );
}

function drawRuns(s: RunState, v: StageView, ko: boolean) {
  const w = v.pick(78, 38);
  const pitch = w + v.pick(24, 9);
  const base = v.pick(438, 396);
  const tall = v.pick(236, 208);
  const h = (ms: number) => (ms / Math.max(...RUNS)) * tall;
  const cost = lay(v.cx, v.pick([330, 330], [182, 182]), v.pick(30, 12));
  const costY = v.pick(92, 58);
  const costs = [
    { id: "custom", n: COST.custom, name: ko ? "새로 짠 계획의 비용" : "cost of the new plans" },
    { id: "generic", n: COST.generic, name: ko ? "비워 두고 짠 계획" : "cost of the blank one" },
  ];
  return (
    <>
      {costs.map(({ id, n, name }, i) => (
        <Block
          key={`cost-${id}`}
          {...cost[i]}
          y={costY}
          h={v.pick(78, 58)}
          size={v.pick(25, 17)}
          label={s.compared ? num(n) : ""}
          sub={s.compared ? name : undefined}
          mono={false}
          tone={s.compared ? "focus" : "ghost"}
          lift={s.compared && i === 1}
        />
      ))}
      {RUNS.map((ms, i) => {
        const x = spread(v.cx, RUNS.length, pitch, i);
        const seen = i < s.count;
        const old = reused(i + 1);
        return [
          <Block
            key={`run-${i}`}
            x={x}
            y={seen ? base - h(ms) / 2 : base - 14}
            w={w}
            h={seen ? h(ms) : 28}
            tone={seen ? (old ? "danger" : "done") : "ghost"}
            label=""
            from={{ x, y: base }}
          />,
          seen ? (
            <Say
              key={`ms-${i}`}
              x={x}
              y={base - h(ms) - v.pick(18, 13)}
              size={v.pick(19, 13)}
              text={String(ms)}
              tone={old ? "danger" : "done"}
            />
          ) : null,
          <Say
            key={`no-${i}`}
            x={x}
            y={base + v.pick(24, 18)}
            size={v.pick(18, 13)}
            text={ko ? `${i + 1}번째` : String(i + 1)}
            dim
          />,
        ];
      })}
    </>
  );
}

function drawWorth(s: WorthState, v: StageView, ko: boolean) {
  const step = ["new", "reuse", "total", "forced"].indexOf(s.at);
  const w = v.pick(468, 146);
  const left = v.pick(60, 16);
  const x0 = v.pick(260, 112);
  const h = v.pick(46, 32);
  const parts = [
    { id: "lookup", top: v.pick(92, 60), data: LOOKUP, seen: step >= 0, second: step >= 1 },
    { id: "total", top: v.pick(312, 262), data: TOTAL, seen: step >= 2, second: step >= 2 },
  ] as const;
  const title = ko
    ? { lookup: "번호로 한 줄 찾기", total: "1번 가게의 합계" }
    : { lookup: "finding one row by number", total: "the total for shop 1" };
  const kinds = ko
    ? { custom: "새로 짬", generic: "돌려 씀" }
    : { custom: "planned anew", generic: "plan reused" };
  return (
    <>
      {parts.map(({ id, top, data, seen, second }) => {
        const most = Math.max(...Object.values(data).map((d) => d.plan + d.run));
        const wide = (ms: number) => (ms / most) * w;
        const rows = (["custom", "generic"] as const).map((kind, i) => ({
          kind,
          ...data[kind],
          y: top + v.pick(56, 44) + i * v.pick(68, 54),
          shown: i ? second : seen,
        }));
        return [
          <Say
            key={`title-${id}`}
            x={left}
            y={top}
            size={v.pick(22, 15)}
            text={title[id]}
            anchor="start"
            dim={!seen}
          />,
          ...rows.flatMap(({ kind, plan, run, y, shown }) => {
            const better = kind === (id === "lookup" ? "generic" : "custom");
            const picked = shown && better && (id === "lookup" ? step === 1 : step === 3);
            const planW = wide(plan) > 3 ? wide(plan) : 0;
            const runX = x0 + (planW ? planW + 3 : 0);
            const runW = Math.max(wide(run), 8);
            const tone: Tone = id === "total" ? (better ? "done" : "danger") : "active";
            return [
              <Say
                key={`kind-${id}-${kind}`}
                x={left}
                y={y}
                size={v.pick(19, 13)}
                text={kinds[kind]}
                anchor="start"
                dim={!shown}
              />,
              shown && planW ? (
                <Block
                  key={`plan-${id}-${kind}`}
                  x={x0 + planW / 2}
                  y={y}
                  w={planW}
                  h={h}
                  tone="focus"
                  lift={picked}
                />
              ) : null,
              shown ? (
                <Block
                  key={`run-${id}-${kind}`}
                  x={runX + runW / 2}
                  y={y}
                  w={runW}
                  h={h}
                  tone={tone}
                  lift={picked}
                  dim={step === 3 && id === "total" && !better}
                />
              ) : (
                <Block
                  key={`none-${id}-${kind}`}
                  x={x0 + w / 2}
                  y={y}
                  w={w}
                  h={h}
                  tone="ghost"
                  label=""
                />
              ),
              shown ? (
                <Say
                  key={`sum-${id}-${kind}`}
                  x={runX + runW + 12}
                  y={y}
                  size={v.pick(18, 12.5)}
                  text={`${id === "lookup" ? `${plan} + ${run}` : run}${ko ? "ms" : " ms"}`}
                  anchor="start"
                />
              ) : null,
            ];
          }),
        ];
      })}
      {step === 3 ? (
        <Pill
          key="forced"
          x={v.pick(ko ? 330 : 400, ko ? 208 : 268)}
          y={v.pick(312, 262)}
          size={v.pick(19, 13)}
          text={ko ? "늘 새로 짜기" : "always plan anew"}
          tone="done"
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "같은 문장, 다른 값", en: "Same statement, different values" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "fit"
      ? drawFit(s, v, ko)
      : s.kind === "runs"
        ? drawRuns(s, v, ko)
        : drawWorth(s, v, ko),
);
