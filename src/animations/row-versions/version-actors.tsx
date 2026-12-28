"use client";

// 표의 한 페이지에 놓인 버전들과, 트랜잭션마다의 상태를 적은 줄 (DB-005). MVCC 묶음의 장면들이 함께 쓴다.
// 한 줄이 버전 하나: 값, 넣은 번호, 셋째 칸(대개 지운 번호). 페이지의 왼쪽은 고치는 쪽, 오른쪽은 읽는 쪽이 서는 자리다.
import { Block, Say, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";
import type { Fate, Version } from "./version-store";

export interface PageShape {
  /** 자리의 수 */
  slots: number;
  /** 자리들의 가운데. 없으면 무대 가운데 */
  x?: number;
  y?: number;
  /** 좁은 화면에서 줄 사이를 좁힌다 */
  tight?: boolean;
  /** 셋째 칸의 이름. 없으면 지운 번호, null 이면 셋째 칸을 두지 않는다 */
  third?: string | null;
}

/** 페이지의 한 줄. 셋째 칸이 비어 있으면 점선이다 */
export interface PageRow {
  slot: number;
  value: string;
  born: string;
  third?: string | null;
}
export const asRow = (x: Version): PageRow => ({
  slot: x.slot,
  value: `${x.row} ${x.value}`,
  born: String(x.born),
  third: x.died === null ? null : String(x.died),
});

/** 페이지 안의 자리들. 넓은 화면과 좁은 화면이 같은 배치다 */
export function pageLayout(v: StageView, shape: PageShape) {
  const pitch = v.pick(80, shape.tight ? 47 : 62);
  const h = v.pick(60, shape.tight ? 37 : 48);
  const gap = v.pick(12, 8);
  const cell = v.pick(118, 62);
  const two = shape.third === null;
  const w = { value: v.pick(176, 92) + (two ? cell + gap : 0), born: cell, died: cell };
  const row = v.pick(176, 92) + cell * 2 + gap * 2;
  const x = shape.x ?? v.cx;
  const mid = shape.y ?? v.cy;
  const left = x - row / 2;
  return {
    h,
    w,
    row,
    x: {
      value: left + w.value / 2,
      born: left + w.value + gap + w.born / 2,
      died: left + w.value + gap + w.born + gap + w.died / 2,
      /** 고치는 쪽과 읽는 쪽이 서는 자리 */
      writer: left - v.pick(138, 44),
      reader: left + row + v.pick(138, 44),
    },
    y: (slot: number) => mid + (slot - (shape.slots - 1) / 2) * pitch,
    head: mid - ((shape.slots - 1) / 2) * pitch - h / 2 - v.pick(24, 18),
    zone: {
      x,
      y: mid - v.pick(26, 19),
      w: row + v.pick(48, 18),
      h: shape.slots * pitch + v.pick(80, shape.tight ? 58 : 62),
    },
  };
}

export interface VersionLook {
  /** 값 칸의 색 */
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
  /** 넣은 번호 칸과 셋째 칸의 색. 없으면 회색 */
  born?: { tone: Tone; lift?: boolean };
  third?: { tone: Tone; lift?: boolean };
}

/** 페이지 하나를 그린다. look 은 자리마다의 색과 강조다 */
export function drawPage(
  v: StageView,
  shape: PageShape,
  rows: readonly PageRow[],
  look: (slot: number) => VersionLook,
  ko: boolean,
) {
  const L = pageLayout(v, shape);
  const small = v.pick(17, 12);
  const depth = v.pick(9, 5);
  const heads = [
    { x: L.x.value, text: ko ? "값" : "value" },
    { x: L.x.born, text: ko ? "넣은 번호" : v.pick("added by", "added") },
    ...(shape.third === null
      ? []
      : [
          {
            x: L.x.died,
            text: shape.third ?? (ko ? "지운 번호" : v.pick("deleted by", "deleted")),
          },
        ]),
  ];
  return [
    <Zone
      key="page"
      {...L.zone}
      size={small}
      label={ko ? "표의 한 페이지" : "one page of the table"}
    />,
    heads.map((t) => <Say key={`h-${t.x}`} x={t.x} y={L.head} size={small} dim text={t.text} />),
    Array.from({ length: shape.slots }, (_, i) => i)
      .filter((i) => !rows.some((x) => x.slot === i))
      .map((i) => (
        <Block key={`empty-${i}`} x={L.zone.x} y={L.y(i)} w={L.row} h={L.h} tone="ghost" />
      )),
    rows.map((x) => {
      const how = look(x.slot);
      const y = L.y(x.slot);
      const cell = (
        key: string,
        at: number,
        w: number,
        text: string | null | undefined,
        c?: { tone: Tone; lift?: boolean },
      ) => (
        <Block
          key={`${key}-${x.slot}`}
          x={at}
          y={y}
          w={w}
          h={L.h}
          depth={depth}
          size={v.pick(22, 16)}
          mono={false}
          tone={text ? (c?.tone ?? "idle") : "ghost"}
          label={text ?? undefined}
          lift={Boolean(text) && c?.lift}
          dim={how.dim}
        />
      );
      return [
        <Block
          key={`value-${x.slot}`}
          x={L.x.value}
          y={y}
          w={L.w.value}
          h={L.h}
          depth={depth}
          size={v.pick(24, 17)}
          mono={false}
          tone={how.tone ?? "idle"}
          label={x.value}
          lift={how.lift}
          dim={how.dim}
        />,
        cell("born", L.x.born, L.w.born, x.born, how.born),
        shape.third === null ? null : cell("third", L.x.died, L.w.died, x.third, how.third),
      ];
    }),
  ];
}

export const FATE_TONE: Readonly<Record<Fate, Tone>> = {
  running: "focus",
  committed: "done",
  aborted: "danger",
};
export const fateText = (f: Fate, ko: boolean) =>
  ({
    running: ko ? "하는 중" : "running",
    committed: ko ? "확정" : "committed",
    aborted: ko ? "되돌림" : "rolled back",
  })[f];

export interface Tile {
  key: string;
  label: string;
  sub: string;
  tone: Tone;
  lift?: boolean;
}

/** 번호마다의 상태를 한 줄로 적은 상자. on 이면 테두리가 켜진다 */
export function drawTiles(
  v: StageView,
  key: string,
  box: { x: number; y: number; w: number; h: number },
  title: string,
  tiles: readonly Tile[],
  tile: { w: number; h: number; gap: number },
  on?: Tone,
) {
  return [
    <Zone key={key} {...box} size={v.pick(17, 12)} label={title} on={on !== undefined} tone={on} />,
    tiles.map((t, i) => (
      <Block
        key={`${key}-${t.key}`}
        x={spread(box.x, tiles.length, tile.w + tile.gap, i)}
        y={box.y + v.pick(16, 12)}
        w={tile.w}
        h={tile.h}
        depth={v.pick(8, 5)}
        mono={false}
        size={v.pick(20, 15)}
        tone={t.tone}
        label={t.label}
        sub={t.sub}
        lift={t.lift}
      />
    )),
  ];
}
