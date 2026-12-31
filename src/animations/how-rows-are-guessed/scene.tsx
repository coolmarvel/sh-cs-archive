"use client";

// 몇 줄이 나올지 어떻게 어림할까 (DB-011). 보라가 통계, 주황이 물은 것과 어림한 줄 수, 파랑이 실제 줄 수, 남색이 표와 뽑은 줄, 회색이 나머지, 점선이 아직 빈 칸이다.
import {
  Block,
  Board,
  Cells,
  Pill,
  Say,
  Wire,
  cellSpots,
  scene,
  type Cell,
  type StageView,
} from "@/components/stage";
import {
  BINS,
  BOUNDS,
  COMMON,
  KINDS,
  LISTED,
  LONG,
  OTHER_REAL,
  ROWS,
  SAMPLE,
  SHORT,
  binsBelow,
  describe,
  homeGuess,
  otherGuess,
  scenarios,
  type BinState,
  type CommonState,
  type OtherState,
} from "./frames";

const num = (n: number) => n.toLocaleString("en-US");
const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/** 어림한 줄 수와 실제 줄 수를 나란히 */
function Pair({
  v,
  ko,
  y,
  guess,
  real,
}: {
  v: StageView;
  ko: boolean;
  y: number;
  guess?: number;
  real?: number;
}) {
  const w = v.pick(250, 170);
  const h = v.pick(82, 58);
  const x = (i: number) => v.cx + (i - 0.5) * (w + v.pick(40, 20));
  return (
    <>
      {(
        [
          ["guess", ko ? "어림한 줄 수" : "guessed rows", guess, "focus"],
          ["real", ko ? "실제 줄 수" : "real rows", real, "active"],
        ] as const
      ).map(([id, name, n, tone], i) => (
        <Block
          key={`pair-${id}`}
          x={x(i)}
          y={y}
          w={w}
          h={h}
          size={v.pick(27, 19)}
          label={n === undefined ? "" : num(n)}
          sub={n === undefined ? undefined : name}
          mono={false}
          tone={n === undefined ? "ghost" : tone}
        />
      ))}
    </>
  );
}

function drawCommon(s: CommonState, v: StageView, ko: boolean) {
  const step = ["sample", "list", "ask", "guess", "real"].indexOf(s.at);
  const table = v.pick({ x: 144, y: 196, w: 196, h: 92 }, { x: 96, y: 56, w: 168, h: 58 });
  const drawn = v.pick({ x: 398, y: 196, w: 196, h: 92 }, { x: 304, y: 56, w: 168, h: 58 });
  const list = v.pick({ x: 736, y: 184 }, { x: v.cx, y: 208 });
  const cols = v.pick([184, 184], [150, 150]);
  return (
    <>
      <Wire
        key="draw"
        from={{ x: table.x, y: table.y }}
        to={{ x: drawn.x, y: drawn.y }}
        tone="violet"
        active
        arrow
      />
      {step >= 1 ? (
        <Wire
          key="note"
          from={{ x: drawn.x, y: drawn.y }}
          to={v.pick({ x: list.x - cols[0], y: drawn.y }, { x: drawn.x, y: 176 })}
          tone="violet"
          active
          arrow
        />
      ) : null}
      <Block
        key="table"
        {...table}
        size={v.pick(24, 16)}
        label={ko ? "100만 줄" : v.pick("1,000,000 rows", "1M rows")}
        sub={ko ? "방문 표" : "visits"}
        mono={false}
        tone="dark"
      />
      <Block
        key="drawn"
        {...drawn}
        size={v.pick(24, 16)}
        label={ko ? `${num(SAMPLE)}줄` : `${num(SAMPLE)} rows`}
        sub={ko ? "뽑은 줄" : "drawn"}
        mono={false}
        tone="dark"
        lift={step === 0}
      />
      <Board
        key="list"
        x={list.x}
        y={list.y}
        size={v.pick(21, 14)}
        cols={[
          { label: ko ? "흔한 값" : "common value", w: cols[0] },
          { label: ko ? "몫" : "share", w: cols[1] },
        ]}
        slots={3}
        rows={
          step >= 1
            ? COMMON.map((c, i) => ({
                key: c.value,
                cells: [c.value, c.share.toFixed(4)],
                tone: "violet" as const,
                lift: i === 0 && step === 2,
                dim: i > 0 && step >= 2,
              }))
            : []
        }
      />
      {step >= 2 ? (
        <Pill
          key="ask"
          x={v.cx}
          y={v.pick(388, 326)}
          size={v.pick(20, 14)}
          text={step === 2 ? "page = 'home'" : `${COMMON[0].share.toFixed(4)} x ${num(ROWS)}`}
          tone="focus"
          mono
        />
      ) : null}
      <Pair
        v={v}
        ko={ko}
        y={v.pick(462, 392)}
        guess={step >= 3 ? homeGuess : undefined}
        real={step >= 4 ? COMMON[0].real : undefined}
      />
    </>
  );
}

function drawOther(s: OtherState, v: StageView, ko: boolean) {
  const step = ["listed", "shared", "one", "none"].indexOf(s.at);
  const room = v.pick(860, 372);
  const h = v.pick(80, 56);
  const y = v.pick(
    { ask: 78, bar: 190, one: 322, pair: 440 },
    { ask: 48, bar: 134, one: 250, pair: 370 },
  );
  const gap = 4;
  const left = v.cx - room / 2;
  const listed = (room - gap) * LISTED.share;
  const rest = room - gap - listed;
  const parts = 24;
  const near = v.pick(4, 3);
  const slice = (rest - near * (parts - 1)) / parts;
  const restX = left + listed + gap;
  return (
    <>
      <Pill
        key="ask"
        x={v.cx}
        y={y.ask}
        size={v.pick(21, 14)}
        text={step === 3 ? "page = 'no-such-page'" : "page = 'item-500'"}
        tone="focus"
        mono
      />
      <Block
        key="listed"
        x={left + listed / 2}
        y={y.bar}
        w={listed}
        h={h}
        size={v.pick(23, 15)}
        label={percent(LISTED.share)}
        sub={
          ko
            ? `목록의 ${LISTED.count}가지`
            : v.pick(`${LISTED.count} values on the list`, `${LISTED.count} on the list`)
        }
        mono={false}
        tone="violet"
        dim={step > 0}
      />
      {step === 0 ? (
        <Block
          key="rest"
          x={restX + rest / 2}
          y={y.bar}
          w={rest}
          h={h}
          size={v.pick(23, 15)}
          label={percent(1 - LISTED.share)}
          sub={ko ? "나머지" : "all others"}
          mono={false}
          tone="idle"
        />
      ) : (
        <Cells
          key="slices"
          id="slice"
          x={restX + rest / 2}
          y={y.bar}
          w={slice}
          near={near}
          h={h}
          size={12}
          cells={Array.from({ length: parts }, (_, i): Cell => ({
            tone: i === 0 && step >= 2 ? "focus" : "idle",
          }))}
        />
      )}
      {step >= 1 ? (
        <Say
          key="kinds"
          x={restX + rest / 2}
          y={y.bar + h / 2 + v.pick(28, 21)}
          size={v.pick(19, 13)}
          text={
            ko
              ? `${KINDS - LISTED.count}가지가 똑같이`
              : `${KINDS - LISTED.count} values, equal shares`
          }
        />
      ) : null}
      {step >= 2 ? (
        <Pill
          key="sum"
          x={v.cx}
          y={y.one}
          size={v.pick(21, 14)}
          text={`${percent(1 - LISTED.share)} / ${KINDS - LISTED.count} = 0.0548%`}
          tone="focus"
          mono
        />
      ) : null}
      <Pair
        v={v}
        ko={ko}
        y={y.pair}
        guess={step >= 2 ? otherGuess : undefined}
        real={step === 2 ? OTHER_REAL : step === 3 ? 0 : undefined}
      />
    </>
  );
}

function drawBins(s: BinState, v: StageView, ko: boolean) {
  const step = ["split", "whole", "part", "guess", "tail"].indexOf(s.at);
  const w = v.pick(80, 31.5);
  const near = v.pick(6, 3.4);
  const h = v.pick(80, 56);
  const y = v.pick({ ask: 88, row: 214, pair: 420 }, { ask: 58, row: 168, pair: 346 });
  const ask = step === 4 ? LONG : SHORT;
  const below = binsBelow(ask.secs);
  const at = Math.floor(below);
  const inside = (i: number) => (step === 4 ? i > at : i < at);
  const cells: Cell[] = Array.from({ length: BINS }, (_, i) => ({
    tone: step >= 1 && inside(i) ? "focus" : "violet",
    dim: step >= 1 && !inside(i) && i !== at,
  }));
  const spots = cellSpots({ x: v.cx, w, near, cells });
  const part = step === 4 ? 1 - (below - at) : below - at;
  const partW = w * part;
  const spot = spots[at];
  const edge = (i: number) =>
    i === 0
      ? spots[0].x - w / 2
      : i === BINS
        ? spots[BINS - 1].x + w / 2
        : spots[i].x - w / 2 - near / 2;
  return (
    <>
      {step >= 1 ? (
        <Pill
          key="ask"
          x={v.cx}
          y={y.ask}
          size={v.pick(21, 14)}
          text={step === 4 ? `secs > ${LONG.secs}` : `secs < ${SHORT.secs}`}
          tone="focus"
          mono
        />
      ) : null}
      <Cells
        key="bins"
        id="bin"
        x={v.cx}
        y={y.row}
        w={w}
        near={near}
        h={h}
        size={16}
        cells={cells}
      />
      {step >= 2 ? (
        <Block
          key={step === 4 ? "part-tail" : "part"}
          x={step === 4 ? spot.x + w / 2 - partW / 2 : spot.x - w / 2 + partW / 2}
          y={y.row}
          w={partW}
          h={h}
          tone="focus"
        />
      ) : null}
      {BOUNDS.map((b, i) => (
        <Say
          key={`edge-${i}`}
          x={edge(i)}
          y={y.row + h / 2 + v.pick(22, 16)}
          size={v.pick(17, 12)}
          text={String(Math.round(b))}
          anchor={i === 0 ? "start" : "middle"}
          tone={step >= 2 && (i === at || i === at + 1) ? "focus" : undefined}
        />
      ))}
      <Say
        key="unit"
        x={v.cx}
        y={y.row + h / 2 + v.pick(58, 42)}
        size={v.pick(18, 13)}
        text={ko ? "한 칸에 10만 줄, 경계는 초" : "100,000 rows a box, edges in seconds"}
        dim
      />
      <Pair
        v={v}
        ko={ko}
        y={y.pair}
        guess={step >= 3 ? ask.guess : undefined}
        real={step >= 3 ? ask.real : undefined}
      />
    </>
  );
}

export default scene(
  { ko: "몇 줄이 나올지 어떻게 어림할까", en: "How the row count is guessed" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "common"
      ? drawCommon(s, v, ko)
      : s.kind === "other"
        ? drawOther(s, v, ko)
        : drawBins(s, v, ko),
);
