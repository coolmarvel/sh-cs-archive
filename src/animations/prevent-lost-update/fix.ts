// 갱신 손실을 막는 세 방법 (DB-004). T1 은 50, T2 는 30 을 넣는다. 셈을 문장에 맡기거나, 읽을 때부터 줄을 붙들거나, 쓸 때 버전을 맞춰 본다.
import { BOTH, PUTS, START, type Who } from "../lost-update/deposit";
import { Store } from "../transaction-all-or-nothing/store";

export type Way = "one" | "hold" | "version";

/**
 * read 는 읽어 와 쓸 값을 셈하고, write 는 그 값(또는 더하라는 문장)을 보낸다. 남이 붙든 줄이면 기다리고,
 * 상대가 끝난 뒤 같은 일을 다시 적으면 이어진다
 */
export interface Move {
  who: Who;
  do: "read" | "write" | "commit";
}

export interface Side {
  /** 읽어 온 값과 버전 */
  read: { a: number; version: number } | null;
  /** 쓰려는 값. 문장에 맡기면 데이터베이스가 셈하는 때에 정해진다 */
  plan: number | null;
  phase: "idle" | "plan" | "wait" | "draft" | "missed" | "done";
}

export interface FixState {
  way: Way;
  actor: Who | null;
  did: Move["do"] | "start";
  /** 확정된 값 */
  a: number;
  version: number;
  sides: Readonly<Record<Who, Side>>;
  /** A 의 줄을 붙든 쪽 */
  holder: Who | null;
  /** 둘 다 끝났으면 A 의 값, 아니면 null */
  result: number | null;
}

const NOTHING: Side = { read: null, plan: null, phase: "idle" };

export function run(way: Way, moves: readonly Move[]): FixState[] {
  const db = new Store({ A: START, version: 1 });
  const sides: Record<Who, Side> = { T1: NOTHING, T2: NOTHING };
  db.begin("T1");
  db.begin("T2");
  let holder: Who | null = null;
  const snap = (actor: Who | null, did: FixState["did"]): FixState => ({
    way,
    actor,
    did,
    a: db.committed.A,
    version: db.committed.version,
    sides: { ...sides },
    holder,
    result: sides.T1.phase === "done" && sides.T2.phase === "done" ? db.committed.A : null,
  });
  const states = [snap(null, "start")];
  for (const { who, do: act } of moves) {
    const side = sides[who];
    if (act === "read") {
      if (way === "hold" && db.hold(who, "A") === "wait") sides[who] = { ...side, phase: "wait" };
      else {
        const seen = db.see(who);
        if (way === "hold") holder = who;
        const read = { a: seen.A, version: seen.version };
        sides[who] = { read, plan: read.a + PUTS[who], phase: "plan" };
      }
    } else if (act === "write") {
      const now = db.see(who);
      if (db.hold(who, "A") === "wait") sides[who] = { ...side, phase: "wait" };
      else if (way === "version" && now.version !== side.read!.version)
        sides[who] = { ...side, phase: "missed" };
      else {
        const plan = way === "one" ? now.A + PUTS[who] : side.plan!;
        db.write(who, "A", plan);
        if (way === "version") db.write(who, "version", now.version + 1);
        holder = who;
        sides[who] = { ...side, plan, phase: "draft" };
      }
    } else {
      db.commit(who);
      holder = null;
      sides[who] = { ...side, phase: "done" };
    }
    states.push(snap(who, act));
  }
  return states;
}

export const MOVES: Readonly<Record<Way, readonly Move[]>> = {
  one: [
    { who: "T1", do: "write" },
    { who: "T2", do: "write" },
    { who: "T1", do: "commit" },
    { who: "T2", do: "write" },
    { who: "T2", do: "commit" },
  ],
  hold: [
    { who: "T1", do: "read" },
    { who: "T2", do: "read" },
    { who: "T1", do: "write" },
    { who: "T1", do: "commit" },
    { who: "T2", do: "read" },
    { who: "T2", do: "write" },
    { who: "T2", do: "commit" },
  ],
  version: [
    { who: "T1", do: "read" },
    { who: "T2", do: "read" },
    { who: "T1", do: "write" },
    { who: "T1", do: "commit" },
    { who: "T2", do: "write" },
    { who: "T2", do: "read" },
    { who: "T2", do: "write" },
    { who: "T2", do: "commit" },
  ],
};

export function describeFix(s: FixState): string {
  const side = (w: Who) => {
    const { read, plan, phase } = s.sides[w];
    const seen =
      read === null ? "없음" : `${read.a}${s.way === "version" ? `(버전 ${read.version})` : ""}`;
    return `${w} ${phase} 읽은 값 ${seen}, 쓸 값 ${plan ?? "없음"}`;
  };
  return `${s.actor ?? ""} ${s.did}: 확정된 A ${s.a}${s.way === "version" ? ` 버전 ${s.version}` : ""}, ${side("T1")}, ${side("T2")}${s.holder ? `, 줄을 붙든 쪽 ${s.holder}` : ""}${s.result === null ? "" : `, 끝 ${s.result}${s.result === BOTH ? " 둘 다 들어감" : ""}`}`;
}
