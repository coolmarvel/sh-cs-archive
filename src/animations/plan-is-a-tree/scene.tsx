"use client";

// 실행 계획은 나무다 (DB-011). 파랑이 표에서 읽어 위로 올라가는 줄, 주황이 지금 옮기는 일과 위에서 내려오는 부탁, 초록이 결과로 나온 줄, 회색이 나머지, 점선이 아직 빈 자리다.
import {
  Block,
  Cells,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  spread,
  type Cell,
  type StageView,
} from "@/components/stage";
import {
  AMOUNTS,
  LINES,
  OVER,
  SORTED,
  WANTED,
  describe,
  indent,
  parentOf,
  scenarios,
  written,
  type PullState,
  type SortState,
  type TextState,
} from "./frames";
import { PlanTree } from "./tree";

function drawText(s: TextState, v: StageView) {
  const size = v.pick(15, 12);
  const step = v.pick(46, 19);
  const top = v.pick(v.cy - 2.5 * 46, 30);
  const left = v.pick(56, 34);
  const tree = {
    x: v.pick(720, v.cx),
    side: v.pick(101, 84),
    y: (row: number) => (v.narrow ? 184 + row * 62 : v.cy + (row - 2) * 92),
  };
  const lineY = (i: number) => top + i * step;
  const lineX = (i: number) => left + indent(LINES[i].depth) * size * 0.6;
  const now = (i: number) => !s.flow && i === s.read - 1;
  return (
    <>
      <Zone
        key="paper"
        x={v.pick(258, v.cx)}
        y={top + 2.5 * step}
        w={v.pick(436, 372)}
        h={5 * step + v.pick(60, 34)}
      />
      {LINES.map(({ id }, i) => (
        <Say
          key={`line-${id}`}
          x={lineX(i)}
          y={lineY(i)}
          size={size}
          text={written(i)}
          mono
          anchor="start"
          tone={now(i) ? "focus" : undefined}
          dim={i >= s.read}
        />
      ))}
      <PlanTree
        w={v.pick(190, 158)}
        h={v.pick(58, 40)}
        size={v.pick(18, 14)}
        nodes={LINES.slice(0, s.read).map(({ id, depth, text }, i) => {
          const up = parentOf(i);
          return {
            id,
            to: up === undefined ? undefined : LINES[up].id,
            x: tree.x + (id === "orders" ? -1 : depth > 2 ? 1 : 0) * tree.side,
            y: tree.y(depth),
            label: text,
            tone: s.flow ? (i ? "active" : "done") : now(i) ? "focus" : "idle",
            lift: now(i),
            flow: s.flow ? "active" : undefined,
            from: { x: v.pick(lineX(i) + 60, v.cx), y: lineY(i) },
          };
        })}
      />
    </>
  );
}

/** 위에서 아래로: 결과, 할 일 둘, 표의 줄 */
const floors = (v: StageView) =>
  v.pick({ top: 92, low: 268, table: 432 }, { top: 74, low: 224, table: 372 });

function drawPull(s: PullState, v: StageView, ko: boolean) {
  const y = floors(v);
  const job = { w: v.pick(230, 146), h: v.pick(70, 50), size: v.pick(23, 16) };
  const x = v.pick(330, 96);
  const slot = (i: number) => ({
    x: v.pick(628, 252) + i * v.pick(156, 92),
    y: y.top,
    w: v.pick(136, 80),
    h: v.pick(58, 42),
  });
  const cell = v.pick(104, 48);
  const near = v.pick(12, 5);
  const cellX = (i: number) => spread(v.cx, AMOUNTS.length, cell + near, i);
  const giving = !s.asking && !s.stopped && s.read > 0;
  const fresh = s.asking ? -1 : s.sent.length - 1;
  const cells: Cell[] = AMOUNTS.map((n, i) => ({
    label: String(n),
    tone: s.sent.includes(i) ? "active" : "idle",
    dim: i >= s.read,
    lift: i === s.sent[fresh] && !s.stopped,
    foot: i < s.read && !s.sent.includes(i) ? (ko ? "버림" : "drop") : undefined,
  }));
  return (
    <>
      <Wire
        key="ask"
        from={{ x: x - v.pick(40, 30), y: y.top }}
        to={{ x: x - v.pick(40, 30), y: y.low }}
        tone="focus"
        active={s.asking}
        arrow={s.asking}
      />
      <Wire
        key="give"
        from={{ x: x + v.pick(40, 30), y: y.low }}
        to={{ x: x + v.pick(40, 30), y: y.top }}
        tone="active"
        active={giving}
        arrow={giving}
      />
      <Block
        key="limit"
        x={x}
        y={y.top}
        {...job}
        label={`Limit ${WANTED}`}
        mono={false}
        tone={s.stopped ? "done" : s.asking ? "focus" : "idle"}
        lift={s.asking}
      />
      <Block
        key="scan"
        x={x}
        y={y.low}
        {...job}
        label="Seq Scan"
        sub={`amount > ${OVER}`}
        mono={false}
        tone={giving ? "active" : "idle"}
      />
      {s.asking ? (
        <Pill
          key="next"
          x={v.pick(500, 268)}
          y={(y.top + y.low) / 2 + v.pick(0, 6)}
          size={v.pick(20, 14)}
          text={ko ? "다음 줄 주세요" : "next row, please"}
          tone="focus"
        />
      ) : null}
      {Array.from({ length: WANTED }, (_, i) => (
        <Block
          key={`slot-${i}`}
          {...slot(i)}
          tone={s.sent[i] === undefined ? "ghost" : "done"}
          label={s.sent[i] === undefined ? "" : String(AMOUNTS[s.sent[i]])}
          size={v.pick(23, 16)}
          lift={i === fresh && giving}
        />
      ))}
      <Cells
        key="rows"
        id="row"
        x={v.cx}
        y={y.table}
        w={cell}
        near={near}
        h={v.pick(62, 44)}
        size={v.pick(21, 13)}
        footSize={v.pick(16, 12)}
        cells={cells}
      />
      <Say
        key="table"
        x={cellX(0) - cell / 2}
        y={y.table - v.pick(52, 38)}
        size={v.pick(17, 13)}
        anchor="start"
        text={ko ? "주문 표의 앞부분 (amount)" : "The start of orders (amount)"}
        dim
      />
    </>
  );
}

function drawSort(s: SortState, v: StageView, ko: boolean) {
  const y = v.pick({ out: 112, tray: 288, table: 458 }, { out: 72, tray: 226, table: 378 });
  const cell = { w: v.pick(108, 54), h: v.pick(62, 44), size: v.pick(22, 14) };
  const near = v.pick(14, 7);
  const x = (i: number) => spread(v.cx, SORTED.length, cell.w + near, i);
  const name = { size: v.pick(18, 13), up: v.pick(54, 38) };
  const left = x(0) - cell.w / 2;
  const seen = (n: number) => s.held.includes(n);
  return (
    <>
      <Zone
        key="tray"
        x={v.cx}
        y={y.tray}
        w={x(5) - x(0) + cell.w + v.pick(36, 14)}
        h={cell.h + v.pick(36, 18)}
        tone={s.sorted ? "active" : "focus"}
        on={s.held.length > 0}
      />
      {(
        [
          ["out", ko ? "위로 올린 줄" : "Rows passed up"],
          ["tray", ko ? "Sort 가 모은 줄" : "Rows held by Sort"],
          ["table", ko ? "아래에서 오는 줄" : "Rows from below"],
        ] as const
      ).map(([row, text]) => (
        <Say
          key={`name-${row}`}
          x={left}
          y={y[row] - name.up - (row === "tray" ? v.pick(14, 6) : 0)}
          size={name.size}
          anchor="start"
          text={text}
        />
      ))}
      {SORTED.map((n, i) => (
        <Block
          key={`from-${n}`}
          x={x(i)}
          y={y.table}
          {...cell}
          label={String(n)}
          tone="idle"
          dim={seen(n)}
        />
      ))}
      {SORTED.map((_, i) => (
        <Block key={`hole-${i}`} x={x(i)} y={y.tray} {...cell} tone="ghost" label="" />
      ))}
      {[0, 1, 2].map((i) => (
        <Block key={`result-${i}`} x={x(i)} y={y.out} {...cell} tone="ghost" label="" />
      ))}
      {s.held.map((n, i) => (
        <Block
          key={`held-${n}`}
          x={x(i)}
          y={i < s.out ? y.out : y.tray}
          {...cell}
          label={String(n)}
          tone={i < s.out ? "done" : "active"}
          lift={i < s.out && (s.out === 1 || i > 0)}
          from={{ x: x(SORTED.indexOf(n)), y: y.table }}
        />
      ))}
    </>
  );
}

export default scene(
  { ko: "실행 계획은 나무다", en: "A plan is a tree" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "text"
      ? drawText(s, v)
      : s.kind === "pull"
        ? drawPull(s, v, ko)
        : drawSort(s, v, ko),
);
