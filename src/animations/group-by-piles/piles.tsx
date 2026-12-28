"use client";

// 주문 상자가 윗줄에 있다가 저마다의 무리로 내려가는 그림 (DB-002). GROUP BY 묶음의 장면들이 함께 쓴다.
import { Block, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";

/** 주문 한 줄. 무리에 담기 전에는 윗줄에 있다 */
export interface Item {
  id: string;
  label: string;
  sub: string;
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
}

/** 무리 하나와, 그 무리에서 나온 결과 */
export interface Pile {
  key: string;
  label: string;
  items: readonly string[];
  tone?: Tone;
  on?: boolean;
  foot?: { label: string; sub?: string; tone: Tone; lift?: boolean; dim?: boolean };
}

/** dy 는 위에 다른 것을 얹을 때 그림을 내리는 값이다 */
export function pileLayout(v: StageView, count: number, room: number, foot: boolean, dy = 0) {
  const itemH = v.pick(60, 44);
  const gapY = v.pick(12, 8);
  const head = v.pick(54, 36);
  const footH = foot ? v.pick(62, 44) + v.pick(14, 10) : 0;
  const pileH = head + room * (itemH + gapY) + footH + v.pick(6, 4);
  const between = v.pick(34, 22);
  const top = v.cy + dy - (itemH + between + pileH) / 2;
  const gapX = count <= 3 ? v.pick(24, 8) : v.pick(20, 6);
  const pileW = count <= 3 ? v.pick(236, 118) : v.pick(200, 88);
  return {
    itemH,
    pileH,
    pileW,
    itemW: count <= 3 ? v.pick(176, 90) : v.pick(172, 80),
    rowY: top + itemH / 2,
    pileY: top + itemH + between + pileH / 2,
    x: (i: number) => spread(v.cx, count, pileW + gapX, i),
    itemY: (k: number) => top + itemH + between + head + k * (itemH + gapY) + itemH / 2,
    footY: top + itemH + between + pileH - v.pick(12, 8) - v.pick(62, 44) / 2,
    footH: v.pick(62, 44),
  };
}

/** 윗줄의 상자와 아래의 무리. room 은 한 무리에 담을 자리의 수다 */
export function drawPiles({
  v,
  items,
  piles,
  room = 2,
  foot = true,
  slots = 0,
  dy = 0,
  rowTone = "idle",
}: {
  v: StageView;
  items: readonly Item[];
  piles: readonly Pile[];
  room?: number;
  foot?: boolean;
  /** 아직 없는 무리까지 넣은 자리의 수. 빈 자리는 점선으로 보인다 */
  slots?: number;
  dy?: number;
  rowTone?: Tone;
}) {
  const n = Math.max(piles.length, slots, 1);
  const box = pileLayout(v, n, room, foot, dy);
  const topW = v.pick(176, 84);
  const topX = (i: number) => spread(v.cx, items.length, topW + v.pick(24, 10), i);
  const size = v.pick(24, 16);
  return (
    <>
      {piles.map((p, i) => (
        <Zone
          key={`pile-${p.key}`}
          x={box.x(i)}
          y={box.pileY}
          w={box.pileW}
          h={box.pileH}
          label={p.label}
          size={v.pick(20, 13)}
          tone={p.tone ?? "teal"}
          on={p.on}
        />
      ))}
      {Array.from({ length: n - piles.length }, (_, k) => (
        <Block
          key={`pile-slot-${piles.length + k}`}
          x={box.x(piles.length + k)}
          y={box.pileY}
          w={box.pileW}
          h={box.pileH}
          tone="ghost"
        />
      ))}
      {items.map((it, i) => (
        <Block key={`slot-${it.id}`} x={topX(i)} y={box.rowY} w={topW} h={box.itemH} tone="ghost" />
      ))}
      {items.map((it, i) => {
        const at = piles.findIndex((p) => p.items.includes(it.id));
        const k = at < 0 ? 0 : piles[at].items.indexOf(it.id);
        return (
          <Block
            key={`item-${it.id}`}
            x={at < 0 ? topX(i) : box.x(at)}
            y={at < 0 ? box.rowY : box.itemY(k)}
            w={at < 0 ? topW : box.itemW}
            h={box.itemH}
            size={size}
            mono={false}
            depth={8}
            label={it.label}
            sub={it.sub}
            tone={it.tone ?? rowTone}
            lift={it.lift}
            dim={it.dim}
          />
        );
      })}
      {foot
        ? piles.map((p, i) =>
            p.foot ? (
              <Block
                key={`foot-${p.key}`}
                x={box.x(i)}
                y={box.footY}
                w={box.itemW}
                h={box.footH}
                size={v.pick(22, 15)}
                mono={false}
                depth={8}
                label={p.foot.label}
                sub={p.foot.sub}
                tone={p.foot.tone}
                lift={p.foot.lift}
                dim={p.foot.dim}
              />
            ) : (
              <Block
                key={`foot-slot-${p.key}`}
                x={box.x(i)}
                y={box.footY}
                w={box.itemW}
                h={box.footH}
                tone="ghost"
              />
            ),
          )
        : null}
    </>
  );
}
