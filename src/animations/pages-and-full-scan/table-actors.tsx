"use client";

// 표의 페이지 하나를 그린다: 이름표가 붙은 구역과 그 안의 줄들 (DB-003). 색인 묶음의 장면들이 함께 쓴다.
import { Block, Say, Zone } from "@/components/stage";
import type { Tone } from "@/components/stage";
import { ROWS_PER_PAGE, type Order } from "./orders";

/** 페이지 그림의 치수 */
export interface PageSize {
  w: number;
  head: number;
  rowH: number;
  gap: number;
  foot: number;
  /** 줄의 글자 */
  text: number;
  /** 페이지 이름의 글자 */
  name: number;
  /** 페이지 이름을 줄 왼쪽에 둘 때 그 칸의 폭. 없으면 줄 위에 둔다 */
  side?: number;
}

export const pageHeight = (m: PageSize, rows = ROWS_PER_PAGE) =>
  m.head + rows * m.rowH + (rows - 1) * m.gap + m.foot;

/** 그 페이지의 row 째 줄(1부터)의 가운데 y */
export const rowAt = (m: PageSize, top: number, row: number) =>
  top + m.head + (row - 0.5) * m.rowH + (row - 1) * m.gap;

export const pageName = (n: number, ko: boolean) => (ko ? `${n}페이지` : `page ${n}`);
export const rowText = (o: Order, ko: boolean) =>
  ko ? `#${o.id} 손님 ${o.customer}` : `#${o.id} cust. ${o.customer}`;

export function tablePage(p: {
  n: number;
  orders: readonly Order[];
  x: number;
  top: number;
  size: PageSize;
  ko: boolean;
  /** 지금 읽는 페이지 */
  on?: boolean;
  tone?: (o: Order) => Tone;
  lift?: (o: Order) => boolean;
  dim?: (o: Order) => boolean;
  after?: number;
  /** 줄에 적을 글자. 없으면 주문 번호와 손님 번호 */
  text?: (o: Order) => string;
}) {
  const m = p.size;
  const side = m.side ?? 0;
  return [
    <Zone
      key={`page${p.n}`}
      x={p.x}
      y={p.top + pageHeight(m) / 2}
      w={m.w}
      h={pageHeight(m)}
      label={side ? undefined : pageName(p.n, p.ko)}
      size={m.name}
      on={p.on}
      tone="active"
      after={p.after}
    />,
    side ? (
      <Say
        key={`name${p.n}`}
        x={p.x - m.w / 2 + side / 2 + m.rowH * 0.2}
        y={p.top + pageHeight(m) / 2}
        size={m.name}
        text={pageName(p.n, p.ko)}
        dim={!p.on}
      />
    ) : null,
    ...Array.from({ length: ROWS_PER_PAGE }, (_, i) => {
      const o = p.orders[i];
      return (
        <Block
          key={o ? `row${o.id}` : `free${p.n}-${i}`}
          x={p.x + side / 2 - m.rowH * 0.07}
          y={rowAt(m, p.top, i + 1)}
          w={m.w - side - m.rowH * 0.62}
          h={m.rowH}
          depth={m.rowH * 0.16}
          size={m.text}
          mono={false}
          label={o ? (p.text?.(o) ?? rowText(o, p.ko)) : undefined}
          tone={o ? (p.tone?.(o) ?? "idle") : "ghost"}
          lift={o ? p.lift?.(o) : false}
          dim={o ? p.dim?.(o) : false}
          after={p.after}
        />
      );
    }),
  ];
}
