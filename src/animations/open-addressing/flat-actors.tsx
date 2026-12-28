// 열린 주소법 장면들이 함께 쓰는 그리기 (DSA-006). 들여다본 칸의 오른쪽에 몇 번째로 보았는지 적는다.
import { Block, Pill, Say, type StageView, type Tone } from "@/components/stage";
import type { Entry } from "../hash-table-slots/hash";
import { cellAt, type TableShape } from "../hash-table-slots/hash-actors";
import { GONE, isEntry, type Flat } from "./flat";

export interface FlatLook {
  tone: (e: Entry, slot: number) => Tone;
  lift?: (e: Entry, slot: number) => boolean;
  number?: (slot: number) => Exclude<Tone, "ghost" | "dark"> | null;
  /** 칸의 오른쪽에 적을 글 */
  note?: (slot: number) => { text: string; tone: Tone } | null;
}

export const noteX = (v: StageView, s: TableShape) => s.x + s.w / 2 + v.pick(74, 58);

export function flatActors(v: StageView, ko: boolean, flat: Flat, s: TableShape, look: FlatLook) {
  return [
    ...flat.map((_, i) => {
      const p = cellAt(s, i);
      const tone = look.number?.(i) ?? null;
      return tone ? (
        <Pill
          key={`no${i}`}
          x={p.x - s.number}
          y={p.y}
          size={v.pick(17, 12)}
          mono
          text={String(i)}
          tone={tone}
        />
      ) : (
        <Say
          key={`no${i}`}
          x={p.x - s.number}
          y={p.y}
          size={v.pick(17, 13)}
          mono
          text={String(i)}
          dim
        />
      );
    }),
    ...flat.map((c, i) => {
      const p = cellAt(s, i);
      return c === GONE ? (
        <Block
          key={`slot${i}`}
          x={p.x}
          y={p.y}
          w={s.w}
          h={s.h}
          depth={0}
          tone="dark"
          size={v.pick(18, 13)}
          mono={false}
          label={ko ? "지움" : "deleted"}
        />
      ) : (
        <Block key={`slot${i}`} x={p.x} y={p.y} w={s.w} h={s.h} depth={0} tone="ghost" />
      );
    }),
    ...flat.flatMap((c, i) => {
      if (!isEntry(c)) return [];
      const p = cellAt(s, i);
      return [
        <Block
          key={`e${c.id}`}
          x={p.x}
          y={p.y}
          w={s.w}
          h={s.h}
          depth={v.pick(6, 4)}
          size={v.pick(21, 14)}
          label={c.key}
          tone={look.tone(c, i)}
          lift={look.lift?.(c, i) ?? false}
        />,
      ];
    }),
    ...flat.flatMap((_, i) => {
      const note = look.note?.(i) ?? null;
      const p = cellAt(s, i);
      return note
        ? [
            <Pill
              key={`note${i}`}
              x={noteX(v, s)}
              y={p.y}
              size={v.pick(16, 12)}
              text={note.text}
              tone={note.tone}
            />,
          ]
        : [];
    }),
  ];
}
