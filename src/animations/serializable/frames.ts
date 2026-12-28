// SERIALIZABLE (DB-004): 하나씩 돌린 끝과 견주기, PostgreSQL 의 지켜보기, MySQL 의 붙들기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  NAMES,
  WANTS,
  describeCall,
  run,
  type CallState,
  type Move,
  type Name,
  type Who,
} from "../write-skew/oncall";

/** 트랜잭션 하나가 센 수와, 빠졌는지 */
export interface Turn {
  who: Who;
  count: number;
  leaves: boolean;
}

export type LaneId = "T1T2" | "T2T1" | "overlap";

export interface Lane {
  id: LaneId;
  turns: readonly Turn[];
  /** 끝난 뒤에 남은 당직. 아직이면 null */
  left: readonly Name[] | null;
}

export interface OrdersState {
  lanes: readonly Lane[];
  /** 이번에 움직인 줄 */
  lane: LaneId | null;
  /** 겹친 끝을 하나씩 돌린 두 끝과 견주는 단계 */
  compare: boolean;
}

export type SerialState =
  { kind: "orders"; orders: OrdersState } | { kind: "call"; call: CallState };

/** 센 수가 2명 이상일 때만 빠지는 트랜잭션을 차례대로 돌린다 */
export function serial(order: readonly Who[]): { turns: Turn[]; left: Name[] } {
  const moves: Move[] = [];
  const turns: Turn[] = [];
  for (const who of order) {
    moves.push({ who, do: "count" });
    const count = run("none", moves).at(-1)!.sides[who].count!;
    const leaves = count >= 2;
    moves.push(
      ...(leaves
        ? ([
            { who, do: "write" },
            { who, do: "commit" },
          ] as const)
        : ([{ who, do: "stay" }] as const)),
    );
    turns.push({ who, count, leaves });
  }
  const { rows } = run("none", moves).at(-1)!;
  return { turns, left: NAMES.filter((n) => rows[n] === 1) };
}

const OVERLAP: readonly Move[] = [
  { who: "T1", do: "count" },
  { who: "T2", do: "count" },
  { who: "T1", do: "write" },
  { who: "T2", do: "write" },
  { who: "T1", do: "commit" },
  { who: "T2", do: "commit" },
];

export function overlapped(): { turns: Turn[]; left: Name[] } {
  const last = run("none", OVERLAP).at(-1)!;
  return {
    turns: (["T1", "T2"] as const).map((who) => ({
      who,
      count: last.sides[who].count!,
      leaves: last.sides[who].change,
    })),
    left: NAMES.filter((n) => last.rows[n] === 1),
  };
}

export function orders(): OrdersState[] {
  const a = serial(["T1", "T2"]);
  const b = serial(["T2", "T1"]);
  const c = overlapped();
  const lane = (id: LaneId, done: { turns: Turn[]; left: Name[] }, n: number): Lane => ({
    id,
    turns: done.turns.slice(0, n),
    left: n >= done.turns.length ? done.left : null,
  });
  const at = (x: number, y: number, z: number): Lane[] => [
    lane("T1T2", a, x),
    lane("T2T1", b, y),
    lane("overlap", c, z),
  ];
  return [
    { lanes: at(0, 0, 0), lane: null, compare: false },
    { lanes: at(1, 0, 0), lane: "T1T2", compare: false },
    { lanes: at(2, 0, 0), lane: "T1T2", compare: false },
    { lanes: at(2, 1, 0), lane: "T2T1", compare: false },
    { lanes: at(2, 2, 0), lane: "T2T1", compare: false },
    { lanes: at(2, 2, 2), lane: "overlap", compare: false },
    { lanes: at(2, 2, 2), lane: null, compare: true },
  ];
}

/** PostgreSQL: T1 이 먼저 확정하고 T2 의 확정이 실패한다 */
export const WATCHED = OVERLAP;

/** MySQL: 서로 붙든 줄을 고치려다 T2 가 실패하고 T1 이 이어 간다 */
export const SHARED: readonly Move[] = [
  { who: "T1", do: "count" },
  { who: "T2", do: "count" },
  { who: "T1", do: "write" },
  { who: "T2", do: "write" },
  { who: "T1", do: "write" },
  { who: "T1", do: "commit" },
];

export function scenarios(locale: Locale): Scenario<SerialState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: readonly SerialState[],
    captions: string[],
  ): Scenario<SerialState> => ({
    label,
    frames: states.map((state, i): Frame<SerialState> => ({ state, caption: captions[i] })),
  });
  const call = (guard: "watch" | "share", moves: readonly Move[]) =>
    run(guard, moves).map((c): SerialState => ({ kind: "call", call: c }));
  return [
    make(
      ko ? "하나씩 돌리면" : "One at a time",
      orders().map((o): SerialState => ({ kind: "orders", orders: o })),
      [
        ko
          ? "kim 과 lee 가 당직이고 한 명은 남아야 합니다. 하나씩 돌리면 어떻게 끝나는지 봅니다."
          : "kim and lee are on call and one has to stay. First, see how it ends one at a time.",
        ko
          ? "T1 을 먼저 끝까지 돌립니다. 2명을 세었으니 kim 이 빠집니다."
          : "T1 runs first, from start to end. It counts 2, so kim leaves.",
        ko
          ? "그다음 T2 는 1명을 셉니다. lee 는 빠지지 않고, 당직은 lee 한 명으로 끝납니다."
          : "Then T2 counts 1, so lee does not leave. It ends with lee on call.",
        ko
          ? "이번에는 T2 를 먼저 돌립니다. 2명을 세었으니 lee 가 빠집니다."
          : "Now T2 runs first. It counts 2, so lee leaves.",
        ko
          ? "그다음 T1 은 1명을 세어 kim 이 남습니다. 당직은 kim 한 명으로 끝납니다."
          : "Then T1 counts 1, so kim stays. It ends with kim on call.",
        ko
          ? "더 약한 수준에서 겹쳐 돌리면 둘 다 2명을 세고 둘 다 빠집니다. 0명으로 끝납니다."
          : "When they overlap at a weaker level, both count 2 and both leave. It ends with nobody on call.",
        ko
          ? "0명은 하나씩 돌린 두 끝 어디에도 없습니다. SERIALIZABLE 은 이런 끝을 내지 않습니다."
          : "Neither of the one-at-a-time runs ends with 0. SERIALIZABLE never lets this ending happen.",
      ],
    ),
    make(ko ? "지켜보다가 되돌리면" : "Watch, then undo one", call("watch", WATCHED), [
      ko
        ? "PostgreSQL 의 SERIALIZABLE 입니다. 읽는 쪽을 막지 않고, 누가 읽었는지만 적어 둡니다."
        : "SERIALIZABLE in PostgreSQL. It stops nobody from reading; it only notes who has read what.",
      ko
        ? "T1 이 2명을 셉니다. 데이터베이스는 T1 이 당직표를 읽었다고 적어 둡니다."
        : "T1 counts 2. The database notes that T1 has read the on-call table.",
      ko
        ? "T2 도 2명을 셉니다. T2 가 읽었다는 것도 적어 둡니다."
        : "T2 counts 2 as well, and that is noted too.",
      ko
        ? "T1 이 kim 의 줄을 고칩니다. T2 는 고치기 전을 읽었으니, T2 가 먼저인 셈입니다."
        : "T1 changes kim's row. T2 has read it from before the change, so T2 would have to come first.",
      ko
        ? "T2 가 lee 의 줄을 고칩니다. T1 도 고치기 전을 읽었으니, 이번에는 T1 이 먼저여야 합니다."
        : "T2 changes lee's row. T1 has read it from before the change, so now T1 would have to come first.",
      ko
        ? "T1 이 확정합니다. 아직은 괜찮습니다. T2 가 확정하지 않으면 T1 만 돈 것과 같습니다."
        : "T1 commits. That is still fine: as long as T2 does not commit, it is as if only T1 had run.",
      ko
        ? "서로 먼저일 수는 없습니다. T2 의 확정은 오류로 끝나고, lee 는 당직에 남습니다."
        : "They cannot both come first. T2's commit ends in an error, and lee stays on call.",
    ]),
    make(ko ? "읽은 줄도 붙들면" : "Hold what you read", call("share", SHARED), [
      ko
        ? "MySQL 의 SERIALIZABLE 입니다. 보통 SELECT 도 읽은 줄을 끝까지 붙듭니다."
        : "SERIALIZABLE in MySQL. Even a plain SELECT holds the rows it has read until the end.",
      ko
        ? "T1 이 2명을 셉니다. 읽은 두 줄을 T1 이 붙듭니다."
        : "T1 counts 2, and holds the two rows it has read.",
      ko
        ? "T2 도 2명을 셉니다. 읽는 것끼리는 같은 줄을 함께 붙들 수 있습니다."
        : "T2 counts 2 as well. Readers can hold the same row together.",
      ko
        ? "T1 이 kim 의 줄을 고치려 합니다. T2 도 붙든 줄이라 기다립니다."
        : "T1 wants to change kim's row. T2 is holding it as well, so T1 waits.",
      ko
        ? "T2 도 lee 의 줄을 고치려 합니다. 서로 기다리게 되니 데이터베이스가 T2 를 실패시킵니다."
        : "T2 wants to change lee's row. They would wait for each other, so the database fails T2.",
      ko
        ? "T2 가 되돌아가 줄이 풀리고, T1 이 kim 의 줄을 고칩니다."
        : "T2 is rolled back, its rows are free, and T1 changes kim's row.",
      ko ? "T1 이 확정합니다. lee 는 당직에 남습니다." : "T1 commits. lee stays on call.",
    ]),
  ];
}

export function describe(s: SerialState): string {
  if (s.kind === "call") return describeCall(s.call);
  const name = { T1T2: "T1 다음 T2", T2T1: "T2 다음 T1", overlap: "겹쳐서" };
  return `${s.orders.compare ? "세 끝을 견줌: " : ""}${s.orders.lanes
    .map((l) => {
      const turns = l.turns.map(
        (t) => `${t.who} ${t.count}명을 세고 ${WANTS[t.who]} ${t.leaves ? "빠짐" : "남음"}`,
      );
      const left = l.left === null ? "" : `, 끝 당직 ${l.left.join(", ") || "없음"}`;
      return `${name[l.id]}: ${turns.join(", ") || "아직"}${left}`;
    })
    .join(" / ")}`;
}
