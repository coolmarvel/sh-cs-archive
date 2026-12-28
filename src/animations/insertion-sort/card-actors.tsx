// 정렬 장면들이 함께 쓰는 그리기 (DSA-005). 카드 한 줄과 받침판이다. 같은 카드는 같은 key 라서 자리를 옮기면 이어서 움직인다.
import { Block, Shelf, type StageView, type Tone } from "@/components/stage";
import { nameOf, type Card } from "./cards";

export interface RowLook {
  /** 줄의 가운데 */
  x: number;
  y: number;
  /** 칸 사이 간격과 카드의 크기 */
  step: number;
  w: number;
  h: number;
  size?: number;
}

/** i 번째 칸의 가로 자리 */
export const slotX = (look: RowLook, n: number, i: number) =>
  look.x + (i - (n - 1) / 2) * look.step;

/** 받침판과 카드 한 줄. 빈칸은 점선으로 남긴다 */
export function rowActors(
  v: StageView,
  name: string,
  slots: readonly (Card | null)[],
  look: RowLook,
  opts: {
    tone: (card: Card, i: number) => Tone;
    lift?: (card: Card, i: number) => boolean;
    dim?: (card: Card, i: number) => boolean;
    from?: (card: Card, i: number) => { x: number; y: number } | undefined;
    sub?: (card: Card, i: number) => string | undefined;
    mono?: boolean;
    shelf?: boolean;
    /** 카드의 key 앞에 붙일 말. 같은 카드를 여러 줄에 그릴 때 */
    prefix?: string;
  },
) {
  const n = slots.length;
  const size = look.size ?? v.pick(30, 21);
  return [
    ...(opts.shelf === false
      ? []
      : [
          <Shelf
            key={`${name}Shelf`}
            x={look.x}
            y={look.y + look.h / 2 + v.pick(11, 9)}
            w={n * look.step + v.pick(18, 8)}
          />,
        ]),
    ...slots.map((c, i) =>
      c ? null : (
        <Block
          key={`${name}Gap${i}`}
          x={slotX(look, n, i)}
          y={look.y}
          w={look.w}
          h={look.h}
          depth={0}
          tone="ghost"
        />
      ),
    ),
    ...slots.map((c, i) =>
      c ? (
        <Block
          key={`${opts.prefix ?? ""}${c.id}`}
          x={slotX(look, n, i)}
          y={look.y}
          w={look.w}
          h={look.h}
          depth={v.pick(9, 5)}
          size={size}
          mono={opts.mono ?? true}
          label={nameOf(c)}
          sub={opts.sub?.(c, i)}
          tone={opts.tone(c, i)}
          lift={opts.lift?.(c, i) ?? false}
          dim={opts.dim?.(c, i) ?? false}
          from={opts.from?.(c, i)}
        />
      ) : null,
    ),
  ];
}
