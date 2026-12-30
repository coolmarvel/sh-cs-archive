"use client";

// 한 줄 배치: 장비나 상자를 한 줄로 세우고 그 사이의 길과 오가는 조각을, 아래에 눈금과 카드와 결론을 놓는다.
// 자리와 크기, 길의 끝, 조각이 놓이는 곳은 여기서 셈한다. 장면은 무엇이 어디로 가나만 넘긴다.
//   <Lineup
//     items={[{ id: "a", kind: "pc", label: "A" }, { id: "r", kind: "router", label: "R1" }, ...]}
//     roads={[{ from: "a", to: "r", tone: "active", active: true }, { from: "r", to: "b" }]}
//     parcel={{ at: ["a", "r"], by: "a", label: "Echo Request", sub: "TTL 64" }}
//     cards={[{ id: "kernel", title: "커널", rows }]}
//     verdict="..." tone="done"
//   />
import type { ReactNode } from "react";
import { Block, Cross, Pill, Say, Wire } from "./actors";
import { minText } from "./canvas";
import { cardsPart, type FactCard } from "./cards";
import { Device, type DeviceKind } from "./devices";
import { levelPart, verdictPart, type Level } from "./ends";
import type { Tone } from "./tone";
import { WIDE_VIEW, type Point, type StageView } from "./view";

export interface Member {
  /** 단계가 바뀌어도 같은 이름. 길과 조각은 이 이름으로 자리를 찾는다 */
  id: string;
  /** 장비 그림. 없으면 상자로 그린다 */
  kind?: DeviceKind;
  label: string;
  sub?: string;
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
  /** 상자의 글을 고정폭으로. 기본은 고정폭 */
  mono?: boolean;
  /** 상자끼리의 폭의 비. 기본 1 */
  share?: number;
  /** 여기서 버려졌거나 꺼졌다: 가위표를 찍는다 */
  wrong?: boolean;
}

/** 둘을 잇는 길. 흐르는 쪽으로 from 과 to 를 적는다 */
export interface Road {
  from: string;
  to: string;
  tone?: Tone;
  /** 지금 무엇이 지나가나. 켜면 화살촉이 붙고 빛이 지나간다 */
  active?: boolean;
  /** 화살촉만. 늘 한쪽으로 이어지는 차례 */
  arrow?: boolean;
  /** 가운데에서 막혔다: 점선과 가위표 */
  blocked?: boolean;
  /** 점선만. 막힌 곳이 길이 아니라 장비일 때 */
  broken?: boolean;
  dim?: boolean;
  /** 길의 이름: MTU 1500 */
  sign?: { text: string; tone?: Exclude<Tone, "ghost" | "dark"> };
  /** 상자 사이의 길이 지금 실어 나르는 것. 없는 단계에는 빈 글을 넘긴다. 자리는 그대로 둔다 */
  load?: string;
  /** 사이의 장비를 위로 돌아서 간다 */
  over?: boolean;
}

/** 오가는 조각. at 은 한 자리, 또는 두 자리의 사이 */
export interface Parcel {
  label: string;
  sub?: string;
  tone?: Tone;
  at: string | readonly [string, string];
  /** 보낸 장비. 처음 나올 때 거기서 나온다 */
  by?: string;
}

export function Lineup(
  {
    items,
    roads = [],
    parcel,
    level,
    cards = [],
    verdict,
    tone,
  }: {
    /** 왼쪽부터 선 것들. 둘을 묶으면 한 칸에 위아래로 선다 */
    items: readonly (Member | readonly Member[])[];
    roads?: readonly Road[];
    /** 조각이 없는 단계는 null. 자리는 비워 둔다. 한 번에 둘이 오가면 배열로 */
    parcel?: Parcel | readonly Parcel[] | null;
    /** 눈금: 찬 정도, 남은 시간 */
    level?: Level;
    cards?: readonly FactCard[];
    /** 맨 아래 알약: 이 단계의 결론 한 줄 */
    verdict?: string;
    tone?: Tone;
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  const columns = items.map((item) => ("id" in item ? [item] : item));
  const members = columns.flat();
  const forked = columns.some((column) => column.length > 1);
  const devices = members.some(({ kind }) => kind);
  const boxes = members.some(({ kind }) => !kind);
  const parcels = !parcel ? [] : "label" in parcel ? [parcel] : parcel;
  const packed = columns.length > 3 || boxes;

  // 높이: 장비는 그림과 이름, 상자는 상자만. 둘이 섞이면 상자를 그림의 가운데에 맞춘다
  const size = forked ? v.pick(66, 40) : v.pick(88, packed ? 46 : 52);
  const letter = v.pick(18, 12.5);
  const boxH = forked ? v.pick(72, 46) : devices ? v.pick(84, 48) : v.pick(92, 62);
  const cell = devices ? size + letter * 1.7 : boxH;
  const down = cell + v.pick(8, 5);
  const rowH = forked ? down + cell : cell;
  // 좁은 화면에서는 길이 짧아 길 이름을 장비보다 위에 적는다
  const signs = v.narrow && roads.some(({ sign }) => sign) ? 14 : 0;
  const over = roads.some((road) => road.over) ? v.pick(34, 20) : signs;
  const slip = { w: v.pick(440, 344), h: v.pick(68, 47), gap: v.pick(28, 8) };
  if (parcels.length > 1) slip.w = (v.pick(708, 372) - slip.gap) / 2;
  const slot = parcel === undefined ? 0 : slip.h + v.pick(18, 12);

  const gauge = levelPart(v, level);
  const table = cardsPart(v, cards);
  const pill = verdictPart(v, verdict, tone);
  const lead = v.pick(devices ? 30 : 38, devices ? 15 : 18);
  const fixed =
    over +
    rowH +
    slot +
    (gauge.h && gauge.h + v.pick(20, 12)) +
    (cards.length && lead + table.gaps) +
    (pill.h && pill.h + v.pick(24, 15));
  const free = v.h - 2 * v.pick(42, 14) - fixed;
  const font = cards.length ? Math.min(v.pick(21, 14.5), free / table.deep) : 0;
  const start = (v.h - fixed - table.deep * font) / 2;
  const row = start + over;

  // 가로: 장비는 정해진 칸, 상자는 남은 폭을 비대로. 그래도 남으면 사이를 고르게 벌린다
  const wide = v.pick(872, 372);
  const cellW = v.pick(168, packed ? 68 : 88);
  const columnOf = (id: string) => columns.findIndex((column) => column.some((m) => m.id === id));
  const reach = roads.map((road) => {
    const [a, b] = [columnOf(road.from), columnOf(road.to)];
    return { ...road, first: Math.min(a, b), last: Math.max(a, b) };
  });
  const gaps = columns.slice(1).map((_, i) => {
    const road = reach.find(({ first, last }) => first === i && last === i + 1);
    if (road) return road.load === undefined ? v.pick(84, 30) : v.pick(320, 122);
    // 사이의 상자 뒤로 지나가는 길도 몸통과 촉이 보일 만큼 벌린다
    return reach.some((r) => !r.over && r.first <= i && i < r.last)
      ? v.pick(44, 26)
      : v.pick(26, 8);
  });
  const total = (list: readonly number[]) => list.reduce((sum, n) => sum + n, 0);
  const shares = columns.map(([{ kind, share = 1 }]) => (kind ? 0 : share));
  const left = wide - total(gaps) - cellW * shares.filter((share) => !share).length;
  const unit = Math.min(left / (total(shares) || 1), forked && devices ? v.pick(264, 124) : left);
  const widths = shares.map((share) => (share ? share * unit : cellW));
  const spread = gaps.length ? (wide - total(gaps) - total(widths)) / gaps.length : 0;

  const spots = new Map<string, Point & { half: number }>();
  let edge = v.cx - wide / 2;
  columns.forEach((column, i) => {
    const x = edge + widths[i] / 2;
    edge += widths[i] + (gaps[i] ?? 0) + spread;
    const y = row + (devices ? size : boxH) / 2 + (forked && column.length === 1 ? down / 2 : 0);
    column.forEach(({ id, kind }, k) =>
      spots.set(id, { x, y: y + k * down, half: (kind ? size : widths[i]) / 2 }),
    );
  });
  const spot = (id: string) => {
    const at = spots.get(id);
    if (!at) throw new Error(`없는 자리: ${id}`);
    return at;
  };
  /** 두 자리 사이의 빈 곳의 가운데 */
  const between = (one: string, other: string) => {
    const [a, b] = [spot(one), spot(other)].sort((p, q) => p.x - q.x);
    return { x: (a.x + a.half + b.x - b.half) / 2, y: (a.y + b.y) / 2 };
  };
  /** 길의 두 끝. 위아래로 갈라지는 길은 모이는 쪽에서 조금 벌린다 */
  const ends = ({ from, to }: Road) => {
    const lean = (id: string, other: string): Point => {
      const [me, far] = [spot(id), spot(other)];
      const alone = columns[columnOf(id)].length === 1;
      const lift = alone && me.y !== far.y ? Math.sign(far.y - me.y) * v.pick(12, 8) : 0;
      return { x: me.x, y: me.y + lift };
    };
    return { from: lean(from, to), to: lean(to, from) };
  };

  let next = row + rowH;
  const slipY = next + slot - slip.h / 2;
  next += slot;
  const gaugeTop = next + v.pick(20, 12);
  if (gauge.h) next = gaugeTop + gauge.h;
  const cardsTop = next + lead;
  if (cards.length) next = cardsTop + table.deep * font + table.gaps;

  return (
    <>
      {roads.map((road) => {
        const { from, to, tone: color = "idle", active = false, arrow, blocked, broken } = road;
        const line = ends(road);
        const high = row - over + 6;
        return (
          <Wire
            key={`${from}>${to}`}
            {...line}
            bend={road.over ? [line.from, line.to].map(({ x }) => ({ x, y: high })) : undefined}
            tone={color}
            active={active && !blocked}
            arrow={active || blocked || arrow}
            broken={blocked || broken}
            dim={road.dim}
          />
        );
      })}
      {roads.map(({ from, to, sign, load, tone: color = "idle" }) => {
        const { x, y } = between(from, to);
        const key = `sign-${[from, to].sort().join("-")}`;
        if (load)
          return (
            <Pill
              key={key}
              {...{ x, y: y - v.pick(32, 22) }}
              size={v.pick(18, 12)}
              text={load}
              tone={color}
              mono
            />
          );
        if (!sign) return null;
        return (
          <Say
            key={key}
            x={x}
            y={v.narrow ? row - 8 : y - 32}
            size={v.pick(17, 12)}
            text={sign.text}
            tone={sign.tone}
            dim={!sign.tone}
            mono
          />
        );
      })}
      {columns.map((column, i) =>
        column.map(({ id, kind, label, sub, tone: color, lift, dim, mono = true }) => {
          const { x, y } = spot(id);
          const look = { x, y, label, sub, tone: color, lift, dim };
          return kind ? (
            <Device key={id} kind={kind} {...look} size={size} labelSize={letter} />
          ) : (
            <Block
              key={id}
              {...look}
              w={widths[i]}
              h={boxH}
              size={forked ? v.pick(20, 13) : v.pick(23, 14)}
              mono={mono}
            />
          );
        }),
      )}
      {roads.map(({ from, to, blocked }) =>
        blocked ? (
          <Cross key={`x-${from}-${to}`} {...between(from, to)} r={v.pick(17, 11)} />
        ) : null,
      )}
      {members.map(({ id, wrong }) => {
        const { x, y, half } = spot(id);
        return wrong ? (
          <Cross key={`x-${id}`} x={x + half * 0.92} y={y - half * 0.74} r={v.pick(15, 10)} />
        ) : null;
      })}
      {parcels.map(({ at, by, label, sub, tone: color = "active" }, i) => {
        const { x } = typeof at === "string" ? spot(at) : between(at[0], at[1]);
        const side = v.pick(44, 14) + slip.w / 2;
        const apart = (i - (parcels.length - 1) / 2) * (slip.w + slip.gap);
        const home = by ? spot(by) : undefined;
        return (
          <Block
            key={`parcel-${i}`}
            x={parcels.length > 1 ? v.cx + apart : Math.max(side, Math.min(v.w - side, x))}
            y={slipY}
            w={slip.w}
            h={slip.h}
            from={home && { x: home.x, y: home.y }}
            size={Math.max(v.pick(20, 14.5), minText(v))}
            label={label}
            sub={sub}
            tone={color}
            mono
          />
        );
      })}
      {gauge.draw(gaugeTop)}
      {table.draw(cardsTop, font)}
      {pill.draw(next + v.pick(24, 15))}
    </>
  );
}
