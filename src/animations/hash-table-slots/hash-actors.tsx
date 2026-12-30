// 해시 테이블 장면들이 함께 쓰는 그리기 (DSA-006). 칸은 위에서 아래로 여덟씩 놓고, 사슬은 오른쪽으로 잇는다.
// 칸이 열여섯이면 8번부터 옆 줄에 놓는다. 그래서 j 번과 j + 8 번이 나란하다.
import { Block, Pill, Say, Wire, type StageView, type Tone } from "@/components/stage";
import { lettersOf, slotOf, type Entry, type Table } from "./hash";

export const ROWS = 8;

export interface TableShape {
  /** 넓은 화면에서 계산을 적는 자리의 가운데 */
  calcX: number;
  /** 0번 칸의 가운데 */
  x: number;
  top: number;
  row: number;
  w: number;
  h: number;
  /** 사슬에서 다음 키까지의 거리 */
  step: number;
  /** 8번 칸이 시작하는 옆 줄까지의 거리 */
  column: number;
  /** 칸 번호가 놓이는 자리. 칸의 가운데에서 왼쪽으로 */
  number: number;
}

/** 넓은 화면에서 계산을 적는 자리의 폭과 표까지의 사이 */
const CALC = { w: 300, gap: 64 } as const;

/** 알약의 폭을 어림한다. 선이 알약 위에서 시작하지 않게 */
const pillHalf = (text: string, size: number) =>
  ([...text].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 1.5) * size) / 2;

/** links 는 한 칸에서 오른쪽으로 더 이을 키의 수, side 는 계산을 적을 자리를 두는가 */
export function shapeOf(
  v: StageView,
  {
    links = 0,
    columns = 1,
    side = true,
    head = 0,
    max = v.pick(150, 104),
    row = v.pick(54, 42),
  } = {},
): TableShape {
  const calc = side && !v.narrow ? CALC.w + CALC.gap : 0;
  const lane = side && v.narrow ? 12 : 0;
  const room = v.w - 2 * v.pick(40, 12) - calc - lane;
  const no = v.pick(44, 30);
  const gap = v.pick(26, 12);
  const between = columns > 1 ? v.pick(30, 10) : 0;
  const each = (room - between * (columns - 1)) / columns;
  const step = Math.min(max + gap, (each - no + gap) / (links + 1));
  const w = step - gap;
  const used = no + step * (links + 1) - gap;
  const total = calc + used * columns + between * (columns - 1);
  const start = v.cx + lane / 2 - total / 2;
  const above = head + (side ? v.pick(0, 84) : 0);
  return {
    calcX: start + CALC.w / 2,
    x: start + calc + no + w / 2,
    top: above + (v.h - above - ROWS * row) / 2 + row / 2,
    row,
    w,
    h: v.pick(42, 32),
    step,
    column: used + between,
    number: w / 2 + no / 2 + v.pick(4, 1),
  };
}

export const cellAt = (s: TableShape, i: number, k = 0) => ({
  x: s.x + Math.floor(i / ROWS) * s.column + k * s.step,
  y: s.top + (i % ROWS) * s.row,
});

export interface TableLook {
  tone: (e: Entry, slot: number, k: number) => Tone;
  lift?: (e: Entry, slot: number, k: number) => boolean;
  dim?: (e: Entry, slot: number, k: number) => boolean;
  /** 칸 번호의 강조색. 없으면 보통 글자 */
  number?: (slot: number) => Exclude<Tone, "ghost" | "dark"> | null;
  /** 사슬에서 k 번째 키로 오는 선의 색 */
  wire?: (slot: number, k: number) => Tone | null;
  size?: number;
  /** 표를 둘 그릴 때 번호와 빈 칸을 가르는 이름. 키는 표를 옮겨 다니니 붙이지 않는다 */
  name?: string;
}

/** 칸 번호와 빈 칸, 든 키와 사슬 */
export function tableActors(v: StageView, table: Table, s: TableShape, look: TableLook) {
  const size = look.size ?? v.pick(21, 14);
  const name = look.name ?? "";
  return [
    ...table.map((_, i) => {
      const p = cellAt(s, i);
      const tone = look.number?.(i) ?? null;
      return tone ? (
        <Pill
          key={`${name}no${i}`}
          x={p.x - s.number}
          y={p.y}
          size={v.pick(18, 12.5)}
          mono
          text={String(i)}
          tone={tone}
        />
      ) : (
        <Say
          key={`${name}no${i}`}
          x={p.x - s.number}
          y={p.y}
          size={v.pick(17, 13)}
          mono
          text={String(i)}
          dim
        />
      );
    }),
    ...table.map((_, i) => {
      const p = cellAt(s, i);
      return <Block key={`${name}slot${i}`} x={p.x} y={p.y} w={s.w} h={s.h} tone="ghost" />;
    }),
    ...table.flatMap((chain, i) =>
      chain.slice(1).map((e, j) => {
        const a = cellAt(s, i, j);
        const b = cellAt(s, i, j + 1);
        const tone = look.wire?.(i, j + 1) ?? null;
        return (
          <Wire
            key={`${name}w${e.id}`}
            from={{ x: a.x + s.w / 2 + v.pick(6, 3), y: a.y }}
            to={{ x: b.x - s.w / 2, y: b.y }}
            tone={tone ?? "idle"}
            active={tone !== null}
          />
        );
      }),
    ),
    ...table.flatMap((chain, i) =>
      chain.map((e, k) => {
        const p = cellAt(s, i, k);
        return (
          <Block
            key={`e${e.id}`}
            x={p.x}
            y={p.y}
            w={s.w}
            h={s.h}
            size={size}
            label={e.key}
            tone={look.tone(e, i, k)}
            lift={look.lift?.(e, i, k) ?? false}
            dim={look.dim?.(e, i, k) ?? false}
          />
        );
      }),
    ),
  ];
}

export interface Calc {
  key: string;
  hash: number;
  slots: number;
  /** 0 은 키만, 1 은 해시까지, 2 는 칸 번호까지 */
  step: 0 | 1 | 2;
  shape: TableShape;
  tone?: Tone;
  /** 해시를 구하는 식. 없으면 글자 번호를 더한 식 */
  sum?: string;
  /** 해시와 칸 번호 사이에 더 적을 줄 */
  more?: string;
  /** 칸 번호를 구하는 식. 없으면 칸 수로 나눈 나머지 */
  rest?: string;
  slot?: number;
}

/** 키에서 칸 번호까지의 계산 */
export function calcActors(v: StageView, ko: boolean, c: Calc) {
  const slot = c.slot ?? slotOf(c.hash, c.slots);
  const up = c.more ? v.pick(20, 0) : 0;
  const key = { x: v.pick(c.shape.calcX, 78), y: v.pick(188 - up, 44) };
  const keyW = v.pick(140, 84);
  const line = { x: v.pick(c.shape.calcX, 262), y: v.pick(262 - up, c.more ? 18 : 27) };
  const more = { x: line.x, y: v.pick(298 - up, 40) };
  const rest = { x: line.x, y: v.pick(c.more ? 350 - up : 318, c.more ? 68 : 62) };
  const cell = cellAt(c.shape, slot);
  const to = { x: cell.x - c.shape.number - v.pick(20, 14), y: cell.y };
  const divided =
    c.rest ??
    (ko
      ? `${c.hash} 나누기 ${c.slots}, 나머지 ${slot}`
      : `${c.hash} divided by ${c.slots} leaves ${slot}`);
  const side = rest.x + pillHalf(divided, 19) + 6;
  const lane = v.pick(c.shape.calcX + CALC.w / 2 + 26, 12);
  const text = v.pick(20, 14);
  return [
    <Block
      key="calc-key"
      x={key.x}
      y={key.y}
      w={keyW}
      h={v.pick(52, 38)}
      size={v.pick(24, 16)}
      label={c.key}
      tone={c.tone ?? "violet"}
      lift
    />,
    ...(c.step >= 1
      ? [
          <Say
            key="calc-sum"
            x={line.x}
            y={line.y}
            size={text}
            mono
            text={c.sum ?? `${lettersOf(c.key).join(" + ")} = ${c.hash}`}
          />,
          ...(c.more
            ? [<Say key="calc-more" x={more.x} y={more.y} size={text} text={c.more} />]
            : []),
        ]
      : []),
    ...(c.step >= 2
      ? [
          <Pill
            key="calc-rest"
            x={rest.x}
            y={rest.y}
            size={v.pick(19, 13)}
            text={divided}
            tone="focus"
          />,
          <Wire
            key="calc-wire"
            from={v.pick({ x: side, y: rest.y }, { x: key.x - keyW / 2, y: key.y })}
            // 거의 같은 높이면 꺾지 않는다. 짧게 꺾은 선은 구불거려 보인다
            bend={
              Math.abs(v.pick(rest.y, key.y) - to.y) < 26
                ? undefined
                : [
                    { x: lane, y: v.pick(rest.y, key.y) },
                    { x: lane, y: to.y },
                  ]
            }
            to={to}
            tone="focus"
            active
            arrow
          />,
        ]
      : []),
  ];
}

/** 아직 표 밖에 있는 키들. 계산을 적는 자리에 놓는다 */
export function waitingActors(v: StageView, shape: TableShape, entries: readonly Entry[]) {
  const n = entries.length;
  return entries.map((e, i) => (
    <Block
      key={`e${e.id}`}
      x={v.pick(shape.calcX, v.cx + (i - (n - 1) / 2) * Math.min(84, 372 / n))}
      y={v.pick(v.cy + (i - (n - 1) / 2) * 62, 44)}
      w={v.pick(120, Math.min(74, 372 / n - 10))}
      h={v.pick(44, 34)}
      size={v.pick(21, 14)}
      label={e.key}
      tone="violet"
    />
  ));
}
