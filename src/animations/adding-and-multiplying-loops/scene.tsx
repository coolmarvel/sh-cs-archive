"use client";

// 반복이 이어지면 더하고 겹치면 곱한다 (DSA-011). 칸 하나가 한 걸음이다. 주황은 방금 본 칸, 파랑은 앞서 본 칸, 초록은 정리다.
// 셋째 시나리오의 흐린 회색은 자기 자신과 만나거나 뒤집으면 같은 짝이라 견주지 않는 칸이다.
import { Block, Pill, Say, scene, type StageView, type Tone } from "@/components/stage";
import {
  BIG,
  LINE,
  SIDE,
  formula,
  input,
  scenarios,
  type AfterState,
  type LoopState,
  type NestState,
  type OwnState,
} from "./frames";

interface Look {
  tone: Tone;
  dim?: boolean;
}
interface GridProps {
  id: string;
  /** 왼쪽 위 귀퉁이 */
  x: number;
  y: number;
  rows: number;
  cols: number;
  /** 칸과 틈을 더한 길이 */
  pitch: number;
  gap: number;
  /** 그 칸의 모양. null 이면 그리지 않는다 */
  look: (row: number, col: number) => Look | null;
}

function Grid({ id, x, y, rows, cols, pitch, gap, look }: GridProps) {
  return Array.from({ length: rows * cols }, (_, i) => {
    const [row, col] = [Math.floor(i / cols), i % cols];
    const cell = look(row, col);
    return cell ? (
      <Block
        key={`${id}-${row}-${col}`}
        x={x + (col + 0.5) * pitch}
        y={y + (row + 0.5) * pitch}
        w={pitch - gap}
        h={pitch - gap}
        {...cell}
      />
    ) : null;
  });
}

const sum = (s: LoopState, v: StageView, y: number) => (
  <Pill
    key="sum"
    x={v.cx}
    y={y}
    text={formula(s)}
    size={v.pick(24, 16)}
    tone={s.done ? "done" : "focus"}
  />
);

function drawAfter(s: AfterState, v: StageView, ko: boolean) {
  const pitch = v.pick(43, 20);
  const gap = v.pick(4, 2.5);
  const names = v.pick(116, 48);
  const left = v.cx - (names + LINE * 2 * pitch) / 2 + names;
  const size = v.pick(19, 12);
  const blocks = [
    { n: LINE, y: v.pick(98, 88), open: true, tag: "small" },
    { n: LINE * 2, y: v.pick(268, 222), open: s.big, tag: "large" },
  ];
  return (
    <>
      {blocks.map(({ n, y, open, tag }) => [
        <Say
          key={`${tag}-n`}
          x={left + v.pick(2, 1)}
          y={y - v.pick(24, 16)}
          text={`n = ${n}`}
          size={size}
          anchor="start"
          dim={!open}
        />,
        [0, 1].map((loop) => [
          <Say
            key={`${tag}-loop${loop}`}
            x={left - v.pick(14, 6)}
            y={y + (loop + 0.5) * pitch + loop * v.pick(8, 5)}
            text={ko ? `반복 ${loop + 1}` : `loop ${loop + 1}`}
            size={size}
            anchor="end"
            dim={!open || loop >= s.loops}
          />,
          <Grid
            key={`${tag}-grid${loop}`}
            id={`${tag}${loop}`}
            x={left}
            y={y + loop * (pitch + v.pick(8, 5))}
            rows={1}
            cols={n}
            pitch={pitch}
            gap={gap}
            look={() => {
              if (!open || loop >= s.loops) return { tone: "ghost" };
              if (s.done) return { tone: "done" };
              const now = s.big ? tag === "large" : loop === s.loops - 1;
              return { tone: now ? "focus" : "active" };
            }}
          />,
        ]),
      ])}
      {sum(s, v, v.pick(444, 356))}
    </>
  );
}

const letter = (i: number) => String.fromCharCode(65 + i);

function drawNest(s: NestState, v: StageView) {
  const pitch = v.pick(27, 16);
  const gap = v.pick(3, 2);
  const head = v.pick(30, 18);
  const between = v.pick(86, 26);
  const width = head * 2 + (SIDE + BIG) * pitch + between;
  const floor = v.pick(416, 312);
  const size = v.pick(16, 12);
  const grids = [
    { n: SIDE, x: v.cx - width / 2 + head, open: true, tag: "small" },
    { n: BIG, x: v.cx + width / 2 - BIG * pitch, open: s.big, tag: "large" },
  ];
  const name = (i: number) => (s.half ? letter(i) : String(i + 1));
  return (
    <>
      {grids.map(({ n, x, open, tag }) => {
        const top = floor - n * pitch;
        const passes = tag === "small" ? s.passes : n;
        const look = (row: number, col: number): Look | null => {
          const seen = s.half ? col > row : true;
          if (!seen) return s.mirror ? { tone: "idle", dim: true } : { tone: "ghost" };
          if (row >= passes) return { tone: "ghost" };
          if (s.done) return { tone: "done" };
          const now = s.big ? tag === "large" : !s.mirror && row === passes - 1;
          return { tone: now ? "focus" : "active" };
        };
        return [
          open ? (
            <Grid
              key={`${tag}-cells`}
              id={tag}
              x={x}
              y={top}
              rows={n}
              cols={n}
              pitch={pitch}
              gap={gap}
              look={look}
            />
          ) : (
            <Block
              key={`${tag}-room`}
              x={x + (n * pitch) / 2}
              y={floor - (n * pitch) / 2}
              w={n * pitch - gap}
              h={n * pitch - gap}
              tone="ghost"
            />
          ),
          open
            ? Array.from({ length: n }, (_, i) => [
                <Say
                  key={`${tag}-row${i}`}
                  x={x - v.pick(16, 9)}
                  y={top + (i + 0.5) * pitch}
                  text={name(i)}
                  size={size}
                  mono
                  dim={i >= passes}
                />,
                s.half ? (
                  <Say
                    key={`${tag}-col${i}`}
                    x={x + (i + 0.5) * pitch}
                    y={top - v.pick(14, 10)}
                    text={name(i)}
                    size={size}
                    mono
                  />
                ) : null,
              ])
            : null,
          <Say
            key={`${tag}-n`}
            x={x + (n * pitch) / 2}
            y={floor + v.pick(24, 17)}
            text={`n = ${n}`}
            size={v.pick(19, 13)}
            dim={!open}
          />,
        ];
      })}
      {sum(s, v, v.pick(488, 378))}
    </>
  );
}

function drawOwn(s: OwnState, v: StageView) {
  const pitch = v.pick(44, 30);
  const gap = v.pick(4, 3);
  // 줄 수에 따라 높이가 달라지니 셈까지 묶어 가운데에 놓는다
  const below = v.pick(56, 42);
  const top = v.cy - (s.rows * pitch + below) / 2;
  const left = v.cx - (s.cells * pitch - v.pick(32, 22)) / 2;
  return (
    <>
      <Grid
        id="own"
        x={left}
        y={top}
        rows={s.rows}
        cols={s.cells}
        pitch={pitch}
        gap={gap}
        look={(row) => {
          if (row >= s.passes) return { tone: "ghost" };
          return { tone: s.done ? "done" : row === s.passes - 1 ? "focus" : "active" };
        }}
      />
      {Array.from({ length: s.rows }, (_, i) => (
        <Say
          key={`own-row${i}`}
          x={left - v.pick(22, 15)}
          y={top + (i + 0.5) * pitch}
          text={String(i + 1)}
          size={v.pick(18, 12.5)}
          mono
          dim={i >= s.passes}
        />
      ))}
      {sum(s, v, top + s.rows * pitch + below)}
    </>
  );
}

const draw = (s: LoopState, v: StageView, ko: boolean) =>
  s.kind === "after" ? drawAfter(s, v, ko) : s.kind === "nest" ? drawNest(s, v) : drawOwn(s, v);

export default scene(
  { ko: "이어진 반복과 겹친 반복의 걸음", en: "Steps of loops in a row and loops inside loops" },
  { scenarios, input },
  draw,
);
