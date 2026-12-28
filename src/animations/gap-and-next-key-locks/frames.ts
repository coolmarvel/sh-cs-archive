// InnoDB 가 색인의 항목과 그 앞의 틈을 잠그는 모습 (DB-006). MySQL 의 기본 수준(REPEATABLE READ)이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 예약의 시각. 시각의 색인은 이 차례로 놓인다 */
export const HOURS = [9, 11, 14] as const;
/** 예약 번호의 차례로 놓인 표. 14시 예약이 1번, 9시가 2번, 11시가 3번이다 */
export const TABLE: readonly number[] = [14, 9, 11];
export const numberOf = (hour: number) => TABLE.indexOf(hour) + 1;

/** 고르는 조건. 두 끝을 넣은 범위이고, 시각 하나면 둘이 같다 */
export interface Span {
  from: number;
  to: number;
}

export interface Locks {
  /** 잠근 줄의 시각 */
  rows: readonly number[];
  /** 잠근 틈. i 번째 틈은 놓인 차례로 i 번째 줄의 바로 앞이고, 마지막은 끝 너머다 */
  gaps: readonly number[];
}

const NONE: Locks = { rows: [], gaps: [] };

/**
 * 색인이 있으면 조건에 맞는 줄과, 거기를 지나 처음 만나는 줄까지 살핀다.
 * 살핀 줄은 앞의 틈과 함께 잠근다. 시각 하나를 물었다면 지나서 만난 줄은 두고 틈만 잠근다.
 * 색인이 없으면 표를 다 읽으며 모두 잠근다.
 */
export function locksFor(span: Span, indexed: boolean): Locks {
  if (!indexed) return { rows: [...HOURS], gaps: [...HOURS.map((_, i) => i), HOURS.length] };
  const rows: number[] = [];
  const gaps: number[] = [];
  for (const [i, h] of HOURS.entries()) {
    if (h < span.from) continue;
    gaps.push(i);
    if (h > span.to) {
      if (span.from !== span.to) rows.push(h);
      return { rows, gaps };
    }
    rows.push(h);
  }
  gaps.push(HOURS.length);
  return { rows, gaps };
}

/** 새 예약이 들어갈 틈. 색인에서는 시각의 자리(같은 시각이 있으면 그 뒤), 표에서는 새 번호이니 맨 끝이다 */
export const gapOf = (hour: number, indexed = true): number =>
  indexed ? HOURS.filter((h) => h <= hour).length : HOURS.length;

export interface Try {
  who: string;
  do: "insert" | "update" | "read";
  hour: number;
}

export const isBlocked = (t: Try, locks: Locks, indexed = true): boolean =>
  t.do === "insert"
    ? locks.gaps.includes(gapOf(t.hour, indexed))
    : t.do === "update" && locks.rows.includes(t.hour);

export interface GapState {
  /** T1 이 물은 조건 */
  span: Span | null;
  /** T1 이 하는 일 */
  ask: "read" | "update";
  indexed: boolean;
  locks: Locks;
  tries: readonly (Try & { blocked: boolean })[];
  /** 이번 단계에 새로 나온 것 */
  fresh: "T1" | "locks" | readonly string[] | null;
  ended: boolean;
}

export function scenarios(locale: Locale): Scenario<GapState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: GapState[], captions: string[]): Scenario<GapState> => ({
    label,
    frames: captions.map((caption, i): Frame<GapState> => ({ state: states[i], caption })),
  });
  const base: GapState = {
    span: null,
    ask: "read",
    indexed: true,
    locks: NONE,
    tries: [],
    fresh: null,
    ended: false,
  };
  const lock = (s: GapState): GapState => ({
    ...s,
    fresh: "locks",
    locks: locksFor(s.span!, s.indexed),
  });
  const add = (s: GapState, ...tries: Try[]): GapState => ({
    ...s,
    fresh: tries.map((t) => t.who),
    tries: [...s.tries, ...tries.map((t) => ({ ...t, blocked: isBlocked(t, s.locks, s.indexed) }))],
  });
  /** 잠금이 달라진 뒤 하던 일을 다시 본다 */
  const again = (s: GapState): GapState => ({
    ...s,
    tries: s.tries.map((t) => ({ ...t, blocked: isBlocked(t, s.locks, s.indexed) })),
  });

  const one: GapState = { ...base, span: { from: 10, to: 10 }, fresh: "T1" };
  const held = lock(one);
  const tenWaits = add(held, { who: "T2", do: "insert", hour: 10 });
  const noonGoes = add(tenWaits, { who: "T3", do: "insert", hour: 12 });
  const missing = [
    base,
    one,
    held,
    tenWaits,
    noonGoes,
    again({ ...noonGoes, locks: NONE, ended: true, fresh: ["T2"] }),
  ];

  const some: GapState = { ...base, span: { from: 10, to: 12 }, fresh: "T1" };
  const wide = lock(some);
  const oneWaits = add(wide, { who: "T2", do: "insert", hour: 13 });
  const bothWait = add(oneWaits, { who: "T3", do: "update", hour: 14 });
  const range = [
    base,
    some,
    wide,
    oneWaits,
    bothWait,
    add(bothWait, { who: "T4", do: "update", hour: 9 }, { who: "T5", do: "insert", hour: 15 }),
  ];

  const bare: GapState = { ...base, indexed: false, ask: "update" };
  const scan: GapState = { ...bare, span: { from: 11, to: 11 }, fresh: "T1" };
  const all = lock(scan);
  const nine = add(all, { who: "T2", do: "update", hour: 9 });
  const twenty = add(nine, { who: "T3", do: "insert", hour: 20 });
  const reads = add(twenty, { who: "T4", do: "read", hour: 0 });
  const plain = [bare, scan, all, nine, twenty, reads, again(lock({ ...reads, indexed: true }))];

  return [
    make(ko ? "없는 시각을 잠그면" : "Locking an empty hour", missing, [
      ko
        ? "회의실 예약이 9시, 11시, 14시에 있습니다. 색인에는 시각의 차례로 놓여 있습니다."
        : "A room is booked at 9, 11 and 14. The index keeps the bookings in order of the hour.",
      ko
        ? "T1 이 10시 예약을 FOR UPDATE 로 찾습니다. 그런 줄은 없습니다."
        : "T1 looks for a booking at 10 with FOR UPDATE. There is no such row.",
      ko
        ? "잠글 줄이 없으니, 10시가 들어갈 자리인 9시와 11시 사이의 틈을 잠급니다."
        : "With no row to lock, it locks the gap where 10 would go: the one between 9 and 11.",
      ko
        ? "T2 가 10시 예약을 넣으려 합니다. 잠긴 틈에 들어가야 해서 기다립니다."
        : "T2 wants to add a booking at 10. It has to go into the locked gap, so T2 waits.",
      ko
        ? "T3 이 넣는 12시는 다른 틈이라 바로 들어갑니다."
        : "T3 adds one at 12. That is a different gap, so it goes in at once.",
      ko
        ? "T1 이 끝나면 틈이 풀리고 T2 의 10시도 들어갑니다. T1 이 도는 동안만 막아 준 것입니다."
        : "When T1 ends, the gap opens and T2's 10 goes in. It was kept out only while T1 ran.",
    ]),
    make(ko ? "범위를 잠그면" : "Locking a range", range, [
      ko
        ? "같은 예약 세 건입니다. 이번에는 시각 하나가 아니라 범위를 묻습니다."
        : "The same three bookings. This time we ask for a range, not a single hour.",
      ko
        ? "T1 이 10시부터 12시까지의 예약을 FOR UPDATE 로 읽습니다. 11시 한 건이 나옵니다."
        : "T1 reads the bookings from 10 to 12 with FOR UPDATE. There is one, at 11.",
      ko
        ? "11시와 그 앞의 틈을 잠급니다. 범위가 끝났는지 보려고 다음 줄까지 가서, 14시도 틈과 함께 잠급니다."
        : "It locks 11 and the gap before it. To see the range end it goes on to 14, and locks that and its gap too.",
      ko
        ? "T2 는 13시를 넣지 못합니다. 범위 밖인데도 잠긴 틈입니다."
        : "T2 cannot add 13. It lies outside the range, but in a locked gap.",
      ko
        ? "T3 은 14시 예약을 시각으로 찾아 고치려다 기다립니다. 역시 범위 밖인데 잠겼습니다."
        : "T3 looks up 14 to change it, and has to wait. That is outside the range as well, and locked.",
      ko
        ? "T4 가 9시를 고치고 T5 가 15시를 넣는 일은 바로 됩니다. 살피지 않은 곳은 잠그지 않습니다."
        : "T4 changing 9 and T5 adding 15 both work at once. What was not looked at is not locked.",
    ]),
    make(ko ? "색인이 없으면" : "Without an index", plain, [
      ko
        ? "이번에는 시각에 색인이 없습니다. 줄은 예약 번호의 차례로 놓여 있습니다."
        : "This time there is no index on the hour. The rows lie in order of the booking number.",
      ko
        ? "T1 이 11시 예약 하나를 고칩니다. 어디 있는지 몰라 표를 처음부터 끝까지 읽습니다."
        : "T1 changes the one booking at 11. Not knowing where it is, it reads the whole table.",
      ko
        ? "읽은 줄과 틈을 모두 잠급니다. 한 건을 고쳤을 뿐인데 표 전체가 잠겼습니다."
        : "It locks every row and every gap it reads. One booking changes, and the whole table is locked.",
      ko
        ? "T2 는 상관없는 9시 예약도 고치지 못합니다."
        : "T2 cannot change even the booking at 9, which has nothing to do with it.",
      ko
        ? "T3 은 20시 예약을 넣지 못합니다. 새 번호가 들어갈 끝의 틈도 잠겼습니다."
        : "T3 cannot add a booking at 20. The gap at the end, where new numbers go, is locked too.",
      ko
        ? "T4 의 보통 읽기만 지나갑니다. 보통 읽기는 잠금을 기다리지 않습니다."
        : "Only the plain read of T4 goes through. Plain reads do not wait for locks.",
      ko
        ? "시각에 색인이 있었다면 11시와 양옆의 틈만 잠급니다. T2 와 T3 도 기다리지 않습니다."
        : "With an index on the hour, only 11 and the gaps beside it are locked. T2 and T3 do not wait.",
    ]),
  ];
}

export function describe(s: GapState): string {
  const parts: string[] = [];
  const asked = s.span
    ? s.span.from === s.span.to
      ? `${s.span.from}시`
      : `${s.span.from}시부터 ${s.span.to}시까지`
    : "";
  if (s.span)
    parts.push(
      s.ended ? "T1 끝남" : `T1 ${asked} ${s.ask === "read" ? "FOR UPDATE 로 읽기" : "고치기"}`,
    );
  parts.push(s.indexed ? "시각의 색인" : "예약 번호의 차례로 놓인 표");
  const order = s.indexed ? HOURS : TABLE;
  const name = (i: number) =>
    i === 0
      ? `${order[0]}시 앞`
      : i === order.length
        ? `${order[i - 1]}시 뒤`
        : `${order[i - 1]}시와 ${order[i]}시 사이`;
  parts.push(
    `잠긴 줄 ${s.locks.rows.map((h) => `${h}시`).join(" ") || "없음"}`,
    `잠긴 틈 ${s.locks.gaps.map(name).join(", ") || "없음"}`,
  );
  for (const t of s.tries)
    parts.push(
      `${t.who} ${t.do === "read" ? "보통 읽기" : `${t.hour}시 ${t.do === "insert" ? "넣기" : "고치기"}`} ${t.blocked ? "기다림" : "됨"}`,
    );
  return parts.join(" / ");
}
