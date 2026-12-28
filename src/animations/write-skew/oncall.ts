// 당직 두 명 (DB-004). T1 은 kim 을, T2 는 lee 를 당직에서 빼려 한다. 둘 다 먼저 당직을 세고, 2명 이상일 때만 제 줄을 고친다.
// 쓰기 스큐, SERIALIZABLE, 다시 하기 레슨의 장면이 함께 쓴다.
import { Store } from "../transaction-all-or-nothing/store";

export const WANTS = { T1: "kim", T2: "lee" } as const;
export type Who = keyof typeof WANTS;
export type Name = (typeof WANTS)[Who];
export const NAMES: readonly Name[] = ["kim", "lee"];

/**
 * none 은 REPEATABLE READ 의 보통 읽기, hold 는 FOR UPDATE 로 읽기,
 * watch 는 PostgreSQL 의 SERIALIZABLE(지켜보기), share 는 MySQL 의 SERIALIZABLE(읽은 줄을 함께 붙들기)
 */
export type Guard = "none" | "hold" | "watch" | "share";

/**
 * count 는 당직을 센다, write 는 제 줄을 쉼으로 고친다, stay 는 고치지 않고 끝낸다.
 * again 은 되돌리고 새 트랜잭션에서 다시 센다, resend 는 새 트랜잭션에서 세지 않고 고치기만 한다
 */
export interface Move {
  who: Who;
  do: "count" | "write" | "commit" | "stay" | "again" | "resend";
}

export interface Side {
  /** 센 당직의 수 */
  count: number | null;
  /** 제 줄을 고치기로 했나 */
  change: boolean;
  phase: "idle" | "counted" | "wait" | "draft" | "stays" | "failed" | "done";
}

export interface CallState {
  guard: Guard;
  actor: Who | null;
  did: Move["do"] | "start";
  /** 확정된 당직표. 1 이 당직, 0 이 쉼 */
  rows: Readonly<Record<Name, number>>;
  sides: Readonly<Record<Who, Side>>;
  /** 줄을 붙든 쪽과 그 줄 */
  held: readonly { who: Who; name: Name }[];
  /** 당직표를 읽은 쪽. 지켜보는 수준은 겹친 상대가 끝날 때까지 기억한다 */
  readers: readonly Who[];
  /** 하나씩 돌렸다면 먼저여야 하는 쪽 [먼저, 나중] */
  order: readonly (readonly [Who, Who])[];
  onCall: number;
  /** 둘 다 끝났나 */
  over: boolean;
}

const NOTHING: Side = { count: null, change: false, phase: "idle" };
const other = (w: Who): Who => (w === "T1" ? "T2" : "T1");

export function run(guard: Guard, moves: readonly Move[]): CallState[] {
  const db = new Store({ kim: 1, lee: 1 });
  const sight = guard === "hold" ? "statement" : "first";
  const sides: Record<Who, Side> = { T1: NOTHING, T2: NOTHING };
  let held: { who: Who; name: Name }[] = [];
  let order: (readonly [Who, Who])[] = [];
  /** 당직을 센 트랜잭션. 상대가 끝날 때까지 기억한다 */
  const readers = new Set<Who>();
  const committed = new Set<Who>();
  db.begin("T1", sight);
  db.begin("T2", sight);
  const list = (rows: Readonly<Record<string, number>>) => NAMES.filter((n) => rows[n] === 1);
  const snap = (actor: Who | null, did: CallState["did"]): CallState => {
    const rows = { kim: db.committed.kim, lee: db.committed.lee };
    const ended = (w: Who) => ["done", "stays", "failed"].includes(sides[w].phase);
    return {
      guard,
      actor,
      did,
      rows,
      sides: { ...sides },
      held: [...held],
      readers: [...readers],
      order: [...order],
      onCall: list(rows).length,
      over: ended("T1") && ended("T2"),
    };
  };
  const release = (w: Who) => {
    held = held.filter((h) => h.who !== w);
  };
  const fail = (w: Who) => {
    db.rollback(w);
    release(w);
    readers.delete(w);
    // 상대도 이미 끝났으면 겹친 트랜잭션이 없으니 적어 둔 것을 지운다
    if (committed.has(other(w))) readers.clear();
    order = [];
    sides[w] = { ...sides[w], phase: "failed" };
  };
  const count = (w: Who) => {
    if (guard === "hold")
      for (const name of list(db.see(w)))
        if (db.hold(w, name) === "wait") {
          sides[w] = { ...NOTHING, phase: "wait" };
          return;
        }
    const seen = list(db.see(w));
    if (guard === "hold" || guard === "share") held.push(...seen.map((name) => ({ who: w, name })));
    readers.add(w);
    sides[w] = { count: seen.length, change: false, phase: "counted" };
  };
  const write = (w: Who) => {
    const name = WANTS[w];
    const rival = other(w);
    if (guard === "share" && held.some((h) => h.who === rival && h.name === name)) {
      // 서로가 붙든 줄을 기다리게 되면 늦게 청한 쪽이 실패한다
      if (sides[rival].phase === "wait") fail(w);
      else sides[w] = { ...sides[w], change: true, phase: "wait" };
      if (sides[w].phase === "failed") sides[w] = { ...sides[w], change: true };
      return;
    }
    const got = db.write(w, name, 0);
    if (got !== "ok") throw new Error(`${w} 가 ${name} 의 줄을 고칠 수 없다: ${got}`);
    if (guard === "watch" && readers.has(rival)) order = [...order, [rival, w]];
    sides[w] = { ...sides[w], change: true, phase: "draft" };
  };
  const states = [snap(null, "start")];
  for (const { who, do: act } of moves) {
    if (act === "again" || act === "resend") {
      if (sides[who].phase !== "failed") throw new Error("실패하지 않았는데 다시 한다");
      db.begin(who, sight);
      sides[who] = act === "again" ? NOTHING : { ...sides[who], phase: "idle" };
    }
    if (act === "count" || act === "again") count(who);
    else if (act === "write" || act === "resend") write(who);
    else if (act === "stay") {
      db.commit(who);
      release(who);
      sides[who] = { ...sides[who], phase: "stays" };
    } else {
      // 상대가 먼저 확정했고 서로가 먼저여야 한다면 이쪽은 확정할 수 없다
      const both = order.some(([a]) => a === who) && order.some(([, b]) => b === who);
      if (both && committed.has(other(who))) fail(who);
      else {
        db.commit(who);
        release(who);
        committed.add(who);
        sides[who] = { ...sides[who], phase: "done" };
      }
    }
    states.push(snap(who, act));
  }
  return states;
}

export function describeCall(s: CallState): string {
  const side = (w: Who) => {
    const { count, change, phase } = s.sides[w];
    return `${w} ${phase} 센 수 ${count ?? "없음"}${change ? `, 쉼으로 고칠 줄 ${WANTS[w]}` : ""}`;
  };
  const held = s.held.map((h) => `${h.who} ${h.name}`).join(", ");
  const order = s.order.map(([a, b]) => `${a} 다음 ${b}`).join(", ");
  return `${s.actor ?? ""} ${s.did}: 당직표 ${NAMES.map((n) => `${n} ${s.rows[n] ? "당직" : "쉼"}`).join(", ")}, ${side("T1")}, ${side("T2")}${held ? `, 붙든 줄 ${held}` : ""}${order ? `, 차례 ${order}` : ""}${s.over ? `, 끝 당직 ${s.onCall}명` : ""}`;
}
