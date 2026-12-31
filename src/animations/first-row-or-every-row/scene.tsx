"use client";

// 첫 줄까지, 마지막 줄까지 (DB-011). 주황이 첫 줄까지의 비용과 어림한 자리, 파랑이 그 뒤로 마지막 줄까지의 비용과 읽은 줄, 초록이 고른 길과 찾은 줄, 빨강이 읽고 버린 줄, 회색이 나머지, 점선이 아직 모르는 칸이다.
import {
  Block,
  Cells,
  Pill,
  Say,
  cellSpots,
  scene,
  type Cell,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  CELLS,
  DEVICES,
  DIRECT_MS,
  INDEX,
  ROWS,
  SORT,
  SORT_TEN,
  describe,
  every,
  scenarios,
  upTo,
  walkCost,
  type CostState,
  type LimitState,
  type WalkState,
} from "./frames";

const num = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const plan = (first: number, last?: number) =>
  `cost=${first.toFixed(2)}..${last === undefined ? "?" : last.toFixed(2)}`;

function drawCost(s: CostState, v: StageView, ko: boolean) {
  const nameW = v.pick(150, 108);
  const room = v.pick(640, 360);
  const left = v.cx - v.pick((nameW + 24 + room) / 2, room / 2);
  const barX = left + v.pick(nameW + 24, 0);
  const h = v.pick(76, 44);
  const y = (i: number) => v.pick(150 + i * 200, 108 + i * 196);
  const scale = room / SORT.last;
  const lanes = [
    { id: "sort", name: ko ? "정렬" : "Sort", way: SORT, at: s.sort },
    { id: "index", name: ko ? "금액의 색인" : "Index", way: INDEX, at: s.index },
  ];
  const over = s.index === 2;
  return (
    <>
      {lanes.map(({ id, name, way, at }, i) => {
        const first = Math.max(v.pick(10, 7), way.first * scale);
        const rest = Math.max(12, (way.last - way.first) * scale) - 4;
        const won = over && id === "index";
        return [
          <Block
            key={`${id}-name`}
            x={left + nameW / 2}
            y={v.pick(y(i), y(i) - h / 2 - 24)}
            w={nameW}
            h={v.pick(h, 34)}
            size={v.pick(22, 15)}
            label={name}
            mono={false}
            tone="dark"
          />,
          at === 0 ? (
            <Block
              key={`${id}-room`}
              x={barX + room / 2}
              y={y(i)}
              w={room}
              h={h}
              size={v.pick(24, 17)}
              tone="ghost"
              label="?"
            />
          ) : null,
          at >= 1 ? (
            <Block
              key={`${id}-first`}
              x={barX + first / 2}
              y={y(i)}
              w={first}
              h={h}
              tone="focus"
              size={v.pick(21, 14)}
              mono={false}
              label={first > 100 ? (ko ? "첫 줄이 나오기까지" : "until the first row") : undefined}
              lift={at === 1}
            />
          ) : null,
          at === 2 ? (
            <Block
              key={`${id}-rest`}
              x={barX + first + 4 + rest / 2}
              y={y(i)}
              w={rest}
              h={h}
              tone={won ? "done" : "active"}
              size={v.pick(21, 14)}
              mono={false}
              label={rest > 100 ? (ko ? "마지막 줄까지" : "to the last row") : undefined}
              lift={id === "index" || s.index === 0}
            />
          ) : null,
          at >= 1 ? (
            <Say
              key={`${id}-cost`}
              x={barX}
              y={y(i) + h / 2 + v.pick(28, 20)}
              size={v.pick(20, 14)}
              anchor="start"
              text={plan(way.first, at === 2 ? way.last : undefined)}
              tone={won ? "done" : undefined}
              mono
            />
          ) : null,
        ];
      })}
    </>
  );
}

function drawLimit(s: LimitState, v: StageView, ko: boolean) {
  const boxes = 10;
  const w = v.pick(78, 33);
  const near = v.pick(8, 4);
  const h = v.pick(76, 50);
  const y = v.pick({ ask: 92, bar: 196, sort: 372 }, { ask: 62, bar: 144, sort: 286 });
  const whole = boxes * w + (boxes - 1) * near;
  const left = v.cx - whole / 2;
  const share = s.rows / ROWS;
  const few = s.rows < ROWS / boxes;
  const cells: Cell[] = Array.from({ length: boxes }, (_, i) => ({
    tone: i / boxes < share && !few ? "active" : "idle",
    dim: i / boxes >= share || few,
  }));
  return (
    <>
      <Pill
        key="ask"
        x={v.cx}
        y={y.ask}
        size={v.pick(22, 15)}
        text={s.rows === ROWS ? (ko ? "100만 줄 모두" : "all 1,000,000 rows") : `LIMIT ${s.rows}`}
        mono={s.rows !== ROWS}
        tone="focus"
      />
      <Cells
        key="bar"
        id="bar"
        x={v.cx}
        y={y.bar}
        w={w}
        near={near}
        h={h}
        size={18}
        cells={cells}
      />
      {few ? (
        <Block
          key="sliver"
          x={left + v.pick(5, 3.5)}
          y={y.bar}
          w={v.pick(10, 7)}
          h={h}
          tone={s.sort ? "done" : "active"}
        />
      ) : null}
      <Say
        key="bar-cost"
        x={left}
        y={y.bar + h / 2 + v.pick(30, 22)}
        size={v.pick(20, 14)}
        anchor="start"
        text={`${ko ? "색인" : "index"} ${plan(INDEX.first, upTo(INDEX, s.rows))}`}
        tone={s.sort ? "done" : undefined}
        mono
      />
      {s.sort
        ? [
            <Block
              key="sort"
              x={left + (whole * SORT_TEN.last) / INDEX.last / 2}
              y={y.sort}
              w={(whole * SORT_TEN.last) / INDEX.last}
              h={h}
              size={v.pick(21, 14)}
              label={
                ko
                  ? "표를 끝까지 읽어 열 줄만 고르기"
                  : v.pick("read it all to keep ten rows", "read it all, keep ten")
              }
              mono={false}
              tone="idle"
            />,
            <Say
              key="sort-cost"
              x={left}
              y={y.sort + h / 2 + v.pick(30, 22)}
              size={v.pick(20, 14)}
              anchor="start"
              text={`${ko ? "정렬" : "sort"} ${plan(SORT_TEN.first, SORT_TEN.last)}`}
              mono
            />,
          ]
        : null}
    </>
  );
}

function drawWalk(s: WalkState, v: StageView, ko: boolean) {
  const w = v.pick(37, 16);
  const near = v.pick(5, 2.6);
  const h = v.pick(76, 54);
  const y = v.pick({ ask: 104, row: 256, note: 408 }, { ask: 74, row: 214, note: 352 });
  const late = s.device === "late";
  const ran = s.at !== "guess";
  /** 찾는 줄이 든 칸 */
  const goal = late ? CELLS - 1 : 0;
  const wasted = late && s.at === "walk";
  const tone = (i: number): Tone => (ran && i === goal ? "done" : wasted ? "danger" : "idle");
  const cells: Cell[] = Array.from({ length: CELLS }, (_, i) => ({
    tone: tone(i),
    dim: tone(i) === "idle" && ran,
  }));
  const spots = cellSpots({ x: v.cx, w, near, cells });
  const direct = s.at === "direct";
  const dropped = direct ? 0 : DEVICES[s.device].removed;
  const time = direct ? DIRECT_MS : DEVICES[s.device].ms;
  const dot = v.pick(13, 7);
  return (
    <>
      <Pill
        key="who"
        x={v.cx}
        y={y.ask}
        size={v.pick(22, 15)}
        text={ko ? `${late ? 2 : 1}번 기기의 첫 기록` : `first record of device ${late ? 2 : 1}`}
        tone="focus"
      />
      {spots.map((spot, i) =>
        !late || !ran || i === goal ? (
          <Block
            key={`dot-${i}`}
            x={spot.x}
            y={y.row - h / 2 - v.pick(20, 14)}
            w={dot}
            h={dot}
            tone={ran ? "active" : "focus"}
          />
        ) : null,
      )}
      <Cells
        key="rows"
        id="rows"
        x={v.cx}
        y={y.row}
        w={w}
        near={near}
        h={h}
        size={16}
        cells={cells}
      />
      <Say
        key="from"
        x={spots[0].x - w / 2}
        y={y.row + h / 2 + v.pick(24, 18)}
        size={v.pick(17, 13)}
        anchor="start"
        text={ko ? "1번 줄" : "row 1"}
        dim
      />
      <Say
        key="to"
        x={spots[CELLS - 1].x + w / 2}
        y={y.row + h / 2 + v.pick(24, 18)}
        size={v.pick(17, 13)}
        anchor="end"
        text={ko ? "100만 번 줄" : "row 1,000,000"}
        dim
      />
      <Pill
        key="note"
        x={v.cx}
        y={y.note}
        size={v.pick(21, 14)}
        text={
          ran
            ? ko
              ? `버린 줄 ${num(dropped)}, ${time}ms`
              : `dropped ${num(dropped)} rows, ${time} ms`
            : ko
              ? `${every(s.device)}줄마다 하나, 비용 ${num(walkCost(s.device), 2)}`
              : `one in ${every(s.device)} rows, cost ${num(walkCost(s.device), 2)}`
        }
        tone={wasted ? "danger" : ran ? "done" : "focus"}
      />
    </>
  );
}

export default scene(
  { ko: "첫 줄까지, 마지막 줄까지", en: "First row or every row" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "cost"
      ? drawCost(s, v, ko)
      : s.kind === "limit"
        ? drawLimit(s, v, ko)
        : drawWalk(s, v, ko),
);
