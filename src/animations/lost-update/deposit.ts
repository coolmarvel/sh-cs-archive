// 같은 계좌에 T1 은 50, T2 는 30 을 넣는다 (DB-004). 둘 다 읽고, 셈하고, 쓴다. 갱신 손실과 그것을 막는 방법의 장면이 함께 쓴다.
import { Store } from "../transaction-all-or-nothing/store";

export const START = 100;
export const PUTS = { T1: 50, T2: 30 } as const;
export type Who = keyof typeof PUTS;
export const BOTH = START + PUTS.T1 + PUTS.T2;

/**
 * read 는 값을 읽어 와 쓸 값을 셈하고, write 는 그 값을 보낸다. 남이 붙든 줄이면 기다리고,
 * 상대가 끝난 뒤의 go 가 이어진다. again 은 처음부터 다시 하기 (되돌리고 새로 읽기)
 */
export type Move = { who: Who; do: "read" | "write" | "go" | "commit" | "again" };

export interface Side {
  read: number | null;
  /** 쓰려는 값, 읽은 값 + 넣을 돈 */
  plan: number | null;
  phase: "idle" | "plan" | "wait" | "draft" | "failed" | "done";
}

export interface DepositState {
  /** 스냅숏을 처음 한 장만 찍는 수준인가 */
  first: boolean;
  actor: Who | null;
  did: Move["do"] | "start";
  a: number;
  sides: Readonly<Record<Who, Side>>;
  /** A 의 줄을 붙든 쪽 */
  holder: Who | null;
  /** 둘 다 끝났으면 사라진 돈, 아니면 null */
  lost: number | null;
}

const NOTHING: Side = { read: null, plan: null, phase: "idle" };

export function run(first: boolean, moves: readonly Move[]): DepositState[] {
  const db = new Store({ A: START });
  const sides: Record<Who, Side> = { T1: NOTHING, T2: NOTHING };
  const sight = first ? "first" : "statement";
  db.begin("T1", sight);
  db.begin("T2", sight);
  const snap = (actor: Who | null, did: DepositState["did"]): DepositState => ({
    first,
    actor,
    did,
    a: db.committed.A,
    sides: { ...sides },
    holder: sides.T1.phase === "draft" ? "T1" : sides.T2.phase === "draft" ? "T2" : null,
    lost: sides.T1.phase === "done" && sides.T2.phase === "done" ? BOTH - db.committed.A : null,
  });
  const states = [snap(null, "start")];
  for (const m of moves) {
    const side = sides[m.who];
    if (m.do === "again") {
      if (side.phase !== "failed") throw new Error("실패하지 않았는데 다시 한다");
      db.rollback(m.who);
      db.begin(m.who, sight);
    }
    if (m.do === "read" || m.do === "again") {
      const read = db.see(m.who).A;
      sides[m.who] = { read, plan: read + PUTS[m.who], phase: "plan" };
    } else if (m.do === "write" || m.do === "go") {
      const got = db.write(m.who, "A", side.plan!);
      if ((m.do === "go") !== (side.phase === "wait")) throw new Error("기다린 뒤에만 이어진다");
      sides[m.who] = {
        ...side,
        phase: got === "ok" ? "draft" : got === "wait" ? "wait" : "failed",
      };
    } else {
      db.commit(m.who);
      sides[m.who] = { ...side, phase: "done" };
    }
    states.push(snap(m.who, m.do));
  }
  return states;
}

/** 둘 다 읽은 뒤 T1, T2 차례로 쓰고 T1 이 먼저 확정하는 순서 */
export const OVERLAP: readonly Move[] = [
  { who: "T1", do: "read" },
  { who: "T2", do: "read" },
  { who: "T1", do: "write" },
  { who: "T2", do: "write" },
  { who: "T1", do: "commit" },
  { who: "T2", do: "go" },
];

export function describeDeposit(s: DepositState): string {
  const side = (w: Who) => {
    const { read, plan, phase } = s.sides[w];
    return `${w} ${phase} 읽은 값 ${read ?? "없음"}, 쓸 값 ${plan ?? "없음"}`;
  };
  return `${s.actor ?? ""} ${s.did}: 확정된 A ${s.a}, ${side("T1")}, ${side("T2")}${s.holder ? `, ${s.holder} ${s.holder === "T1" ? "이" : "가"} 줄을 붙듦` : ""}${s.lost === null ? "" : `, 사라진 돈 ${s.lost}`}`;
}
