// 복제 묶음의 장면이 함께 쓰는 배치: 위가 주 서버, 아래가 대기 서버. 왼쪽에 페이지, 오른쪽에 로그 (DB-008).
import { Block, Pill, Shelf, Wire, Zone, type StageView, type Tone } from "@/components/stage";
import type { Reach } from "./pair";

export type Where = "primary" | "standby";
export const WHERES = ["primary", "standby"] as const;
export const serverName = (where: Where, ko: boolean) =>
  ko ? { primary: "주 서버", standby: "대기 서버" }[where] : where;

/** 기록의 색은 어디까지 갔는지를 말한다. 두 서버의 같은 기록은 같은 색이다 */
export const REACH_TONE: Record<Reach, Tone> = {
  here: "focus",
  received: "active",
  replayed: "done",
};

export interface TapeRecord {
  id: number;
  text: string;
  reach: Reach;
}
export interface Cell {
  name: string;
  label: string;
  sub?: string;
  tone: Tone;
  lift?: boolean;
}
export interface ServerView {
  cells: readonly Cell[];
  note?: { text: string; tone: Tone } | null;
  on?: boolean;
}

export function twoServers(v: StageView, slots: number) {
  const left = v.pick(278, 108);
  const right = v.pick(906, 380);
  const step = (right - left) / slots;
  const y = { primary: v.pick(140, 112), standby: v.pick(400, 348) };
  return {
    y,
    zone: { w: v.pick(880, 376), h: v.pick(200, 196) },
    cell: { x: v.pick(156, 58), w: v.pick(168, 78), h: v.pick(62, 56) },
    row: (where: Where, i: number) => y[where] + v.pick([-26, 54], [-26, 46])[i],
    tape: (where: Where) => y[where] + v.pick(16, 12),
    record: { w: step - v.pick(14, 8), h: v.pick(72, 58) },
    at: (i: number) => left + step * (i + 0.5),
    shelf: { x: (left + right) / 2, w: right - left },
    note: { x: v.pick(812, 326), y: (where: Where) => y[where] - v.pick(76, 80) },
  };
}
export type TwoServers = ReturnType<typeof twoServers>;

/** 두 서버의 바탕, 왼쪽의 페이지, 오른쪽의 로그 받침 */
export function drawServers(
  v: StageView,
  L: TwoServers,
  ko: boolean,
  servers: Record<Where, ServerView>,
) {
  return WHERES.flatMap((where) => {
    const { cells, note, on = true } = servers[where];
    const name = serverName(where, ko);
    return [
      <Zone
        key={`zone-${where}`}
        x={v.cx}
        y={L.y[where]}
        {...L.zone}
        size={v.pick(18, 13)}
        on={!on}
        tone={on ? undefined : "danger"}
        label={on ? name : `${name}${ko ? ": 꺼짐" : ": off"}`}
      />,
      <Shelf
        key={`shelf-${where}`}
        x={L.shelf.x}
        y={L.tape(where) + L.record.h / 2 + 5}
        w={L.shelf.w}
      />,
      ...cells.map((c, i) => (
        <Block
          key={`${where}-${c.name}`}
          x={L.cell.x}
          y={cells.length === 1 ? L.tape(where) : L.row(where, i)}
          w={L.cell.w}
          h={L.cell.h}
          depth={v.pick(10, 6)}
          size={v.pick(24, 16)}
          tone={c.tone}
          mono={c.tone !== "ghost"}
          lift={c.lift}
          label={c.label}
          sub={c.sub}
        />
      )),
      note ? (
        <Pill
          key={`note-${where}`}
          x={L.note.x}
          y={L.note.y(where)}
          size={v.pick(17, 12)}
          text={note.text}
          tone={note.tone}
        />
      ) : null,
    ];
  });
}

/** 두 서버의 로그. 대기 서버의 기록은 바로 위 주 서버의 같은 기록에서 내려온다 */
export function drawTapes(
  v: StageView,
  L: TwoServers,
  records: readonly TapeRecord[],
  look: { crossing?: readonly number[]; lift?: readonly number[] } = {},
) {
  const box = { ...L.record, depth: v.pick(9, 5), size: v.pick(22, 14) };
  return records.flatMap((r) => {
    const x = L.at(r.id);
    const mono = /^[A-Z]=/.test(r.text);
    const tone = REACH_TONE[r.reach];
    return [
      <Block
        key={`primary-log-${r.id}`}
        x={x}
        y={L.tape("primary")}
        {...box}
        mono={mono}
        tone={tone}
        label={r.text}
      />,
      r.reach === "here" ? null : (
        <Block
          key={`standby-log-${r.id}`}
          x={x}
          y={L.tape("standby")}
          {...box}
          from={{ x, y: L.tape("primary") }}
          mono={mono}
          tone={tone}
          lift={look.lift?.includes(r.id)}
          label={r.text}
        />
      ),
      look.crossing?.includes(r.id) ? (
        <Wire
          key={`cross-${r.id}`}
          from={{ x, y: L.y.primary + L.zone.h / 2 - v.pick(22, 22) }}
          to={{ x, y: L.y.standby - L.zone.h / 2 - 2 }}
          tone="active"
          active
          arrow
        />
      ) : null,
    ];
  });
}
