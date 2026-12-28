// 그래프 장면들이 함께 쓰는 그리기 (DSA-001). 점은 입체 상자, 선은 두 상자를 잇는 줄이다. 선을 먼저 그려 상자 뒤에 둔다.
import { Block, Wire, type Point, type StageView, type Tone } from "@/components/stage";
import { lineId, type Id } from "./graph";

export interface LineLook {
  tone?: Tone;
  /** 빛이 흐른다 */
  on?: boolean;
  dim?: boolean;
  /** 아직 없거나 쓰지 않는 선 */
  broken?: boolean;
  /** 화살표가 b 쪽에 붙는다 */
  arrow?: boolean;
}

export interface GraphLook {
  at: (id: Id) => Point;
  w: number;
  h: number;
  size?: number;
  tone: (id: Id) => Tone;
  sub?: (id: Id) => string | undefined;
  lift?: (id: Id) => boolean;
  dim?: (id: Id) => boolean;
  line?: (a: Id, b: Id) => LineLook;
}

/** 상자 to 로 들어가는 선이 상자 가장자리에 닿는 자리. 입체 옆면만큼 조금 떨어뜨린다 */
export function rim(from: Point, to: Point, w: number, h: number, gap: number): Point {
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  const k = Math.min(
    (w / 2 + gap) / Math.max(1, Math.abs(dx)),
    (h / 2 + gap) / Math.max(1, Math.abs(dy)),
    1,
  );
  return { x: to.x + dx * k, y: to.y + dy * k };
}

/** 두 상자를 잇는 선 하나 */
export function lineActor(
  v: StageView,
  look: GraphLook,
  a: Id,
  b: Id,
  style: LineLook = {},
  key = `l${lineId(a, b)}`,
) {
  const p = look.at(a);
  const q = look.at(b);
  return (
    <Wire
      key={key}
      from={p}
      to={style.arrow ? rim(p, q, look.w, look.h, v.pick(12, 7)) : q}
      tone={style.tone ?? "idle"}
      active={style.on ?? false}
      dim={style.dim ?? false}
      broken={style.broken ?? false}
      arrow={style.arrow ?? false}
    />
  );
}

export function graphActors(
  v: StageView,
  dots: readonly Id[],
  lines: readonly (readonly [Id, Id])[],
  look: GraphLook,
) {
  return [
    ...lines.map(([a, b]) => lineActor(v, look, a, b, look.line?.(a, b))),
    ...dots.map((id) => {
      const p = look.at(id);
      return (
        <Block
          key={id}
          x={p.x}
          y={p.y}
          w={look.w}
          h={look.h}
          depth={v.pick(9, 5)}
          size={look.size ?? v.pick(26, 18)}
          label={id}
          sub={look.sub?.(id)}
          tone={look.tone(id)}
          lift={look.lift?.(id) ?? false}
          dim={look.dim?.(id) ?? false}
        />
      );
    }),
  ];
}

/** 길 지도의 점이 놓이는 자리: 가로는 겹, 세로는 그 겹 안의 차례 */
export const MAP_SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  A: [0, 1],
  B: [1, 0.4],
  C: [1, 1.6],
  D: [2, 0],
  E: [2, 1],
  F: [2, 2],
  G: [3, 1.5],
};

/** 길 지도를 (cx, cy) 가 가운데 오게 놓는다. col, row 는 칸 사이 간격 */
export const mapPlace = (cx: number, cy: number, col: number, row: number) => (id: Id) => ({
  x: cx + (MAP_SPOT[id][0] - 1.5) * col,
  y: cy + (MAP_SPOT[id][1] - 1) * row,
});
