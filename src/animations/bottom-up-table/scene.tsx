"use client";

// 작은 것부터 표 채우기 (DSA-008). 주황이 방금 채운 칸, 파랑이 그러려고 본 칸, 초록이 채워 둔 칸, 점선이 빈칸, 빨강이 틀린 답이다.
import { Block, Pill, Say, ScenePlayer, Wire, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { TOP, ways } from "../repeated-subproblems/stairs";
import { COLS, ROWS, describe, scenarios, type Spot, type TableState } from "./frames";
import { tableActors, tablePlace } from "./table-actors";

type Of<V extends TableState["view"]> = Extract<TableState, { view: V }>;

/** 앞의 칸에서 새 칸으로 넘어가는 활. 멀리서 오는 것일수록 높이 돈다 */
export function hop(
  v: StageView,
  key: string,
  from: { x: number; y: number },
  to: { x: number; y: number },
  high: number,
  after = 0,
) {
  const top = Math.min(from.y, to.y) - high;
  return (
    <Wire
      key={key}
      from={from}
      to={to}
      bend={[
        { x: from.x, y: top },
        { x: to.x, y: top },
      ]}
      tone="active"
      active
      arrow
      after={after}
    />
  );
}

function row(s: Of<"row"> | Of<"old">, v: StageView, ko: boolean) {
  const w = v.pick(108, 53);
  const h = v.pick(96, 68);
  const step = v.pick(128, 62);
  const pillGap = v.pick(66, 50);
  const y = v.cy - v.pick(10, 8);
  const x = (n: number) => spread(v.cx, TOP, step, n - 1);
  const filled = s.view === "row" ? s.filled : TOP;
  const read = s.view === "row" ? s.read : [4, 5];
  const wrote = s.view === "row" ? s.wrote : [6];
  const tone = (n: number): Tone =>
    n > filled ? "ghost" : wrote.includes(n) ? "focus" : read.includes(n) ? "active" : "done";
  const sum = read.length
    ? `${read.map(ways).join(" + ")} = ${ways(wrote[0])}`
    : filled
      ? ko
        ? "바로 아는 답"
        : "known at once"
      : ko
        ? "큰 숫자는 답, 작은 글자는 몇째 칸"
        : "large: the answer, small: the stair";
  return (
    <>
      {Array.from({ length: TOP }, (_, i) => i + 1).map((n) => (
        <Block
          key={`c${n}`}
          x={x(n)}
          y={y}
          w={w}
          h={h}
          depth={v.pick(9, 5)}
          size={v.pick(32, 21)}
          label={n > filled ? "?" : String(ways(n))}
          sub={ko ? `${n}칸` : `for ${n}`}
          tone={tone(n)}
          dim={s.view === "old" && s.unused.includes(n)}
        />
      ))}
      {read.map((n) =>
        hop(
          v,
          `h${wrote[0]}-${n}`,
          { x: x(n), y: y - h / 2 - v.pick(8, 5) },
          {
            x: x(wrote[0]) + (n === read[0] ? v.pick(18, 9) : -v.pick(18, 9)),
            y: y - h / 2 - v.pick(10, 6),
          },
          n === read[0] ? v.pick(56, 42) : v.pick(30, 22),
        ),
      )}
      <Pill
        key="say"
        x={v.cx}
        y={y + h / 2 + pillGap}
        size={v.pick(21, 14)}
        text={sum}
        tone={read.length ? "focus" : filled ? "done" : "idle"}
      />
    </>
  );
}

function pair(s: Of<"pair">, v: StageView, ko: boolean) {
  const w = v.pick(150, 94);
  const h = v.pick(120, 86);
  const step = v.pick(220, 124);
  const y = v.cy - v.pick(8, 6);
  const x = (slot: number) => spread(v.cx, 3, step, slot);
  const held = [s.hold - 1, s.hold, s.hold + 1];
  const names = ko ? ["앞의 답", "지금 답", "새 답"] : ["before", "now", "new"];
  return (
    <>
      {names.map((name, i) => (
        <Say
          key={`n${i}`}
          x={x(i)}
          y={y - h / 2 - v.pick(36, 28)}
          size={v.pick(20, 14)}
          text={name}
          dim
        />
      ))}
      {held.map((n, i) => {
        const empty = n === s.hold + 1 && s.fresh !== n;
        return (
          <Block
            key={`v${n}`}
            x={x(i)}
            y={y}
            w={w}
            h={h}
            depth={v.pick(11, 6)}
            size={v.pick(38, 25)}
            label={empty ? "?" : String(ways(n))}
            sub={ko ? `${n}칸` : `for ${n}`}
            tone={empty ? "ghost" : n === s.fresh ? "focus" : "active"}
            lift={n === s.fresh}
            from={n === s.fresh ? { x: x(1), y } : undefined}
          />
        );
      })}
      <Say key="plus" x={(x(0) + x(1)) / 2} y={y} size={v.pick(30, 20)} text="+" />
      <Say key="eq" x={(x(1) + x(2)) / 2} y={y} size={v.pick(30, 20)} text="=" />
      <Pill
        key="say"
        x={v.cx}
        y={y + h / 2 + v.pick(60, 46)}
        size={v.pick(20, 14)}
        text={
          s.fresh === TOP
            ? ko
              ? `${TOP}칸의 답 ${ways(TOP)}`
              : `the answer for ${TOP}: ${ways(TOP)}`
            : ko
              ? "다음에는 한 자리씩 왼쪽으로"
              : "next time, all shift left by one"
        }
        tone={s.fresh === TOP ? "focus" : "idle"}
      />
    </>
  );
}

function grid(s: Of<"grid">, v: StageView, ko: boolean) {
  const look = {
    x: v.cx,
    y: v.cy - v.pick(26, 20),
    rows: ROWS,
    cols: COLS,
    dx: v.pick(146, 88),
    dy: v.pick(104, 82),
    w: v.pick(124, 74),
    h: v.pick(84, 66),
  };
  const at = tablePlace(look);
  const has = (list: readonly Spot[], r: number, c: number) =>
    list.some((p) => p[0] === r && p[1] === c);
  const last = s.cells[ROWS - 1][COLS - 1];
  return (
    <>
      {tableActors(v, {
        ...look,
        size: v.pick(28, 20),
        cell: (r, c) => {
          const value = s.cells[r][c];
          const reading = has(s.read, r, c);
          return {
            text: value === null ? (r + c === 0 ? (ko ? "출발" : "start") : "?") : String(value),
            tone:
              value === null
                ? "ghost"
                : has(s.wrote, r, c)
                  ? s.wrong
                    ? "danger"
                    : "focus"
                  : reading
                    ? "active"
                    : "done",
          };
        },
        mono: false,
      })}
      {s.read.map(([r, c]) => {
        const [row, col] = s.wrote[0];
        const from = at(r, c);
        const to = at(row, col);
        const down = r < row;
        return (
          <Wire
            key={`r${r}-${c}-${row}-${col}`}
            from={
              down
                ? { x: from.x, y: from.y + look.h / 2 - 2 }
                : { x: from.x + look.w / 2 - 2, y: from.y }
            }
            to={down ? { x: to.x, y: to.y - look.h / 2 } : { x: to.x - look.w / 2, y: to.y }}
            tone={s.wrong && down ? "danger" : "active"}
            active
            arrow
          />
        );
      })}
      <Pill
        key="say"
        x={v.cx}
        y={at(ROWS - 1, 0).y + look.h / 2 + v.pick(50, 42)}
        size={v.pick(20, 14)}
        text={
          s.wrong
            ? ko
              ? "빈칸 0 + 왼쪽 1 = 1, 틀린 답"
              : "empty 0 + left 1 = 1, wrong"
            : last !== null
              ? ko
                ? "윗줄부터 채워 10"
                : "from the top row: 10"
              : ko
                ? "움직임은 오른쪽과 아래로만"
                : "moves: right and down only"
        }
        tone={s.wrong ? "danger" : last !== null ? "focus" : "idle"}
      />
    </>
  );
}

export function BottomUpTableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "작은 칸부터 채우는 표" : "A table filled from the small end"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) =>
        s.view === "grid" ? grid(s, v, ko) : s.view === "pair" ? pair(s, v, ko) : row(s, v, ko)
      }
    </ScenePlayer>
  );
}
