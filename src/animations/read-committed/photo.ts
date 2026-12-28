// 읽기만 하는 T1 과 그 사이에 고치고 확정하는 T2 (DB-004). 스냅숏을 문장마다 찍는지, 처음 한 번만 찍는지만 다르다.
import { Store, type Rows } from "../transaction-all-or-nothing/store";

/** 읽는 것: 계좌 하나, 두 계좌의 합, 작업 표의 건수와 시간 */
export type Kind = "one" | "two" | "tasks";

export type Move =
  | { who: "T1"; do: "begin" | "end" }
  | { who: "T1"; do: "read"; key?: string }
  | { who: "T2"; do: "draft"; change: Rows }
  | { who: "T2"; do: "commit" };

/** 문장 하나의 답: 본 줄 가운데 물은 것 */
export type Answer = Rows;

export interface PhotoState {
  kind: Kind;
  /** 이번에 움직인 쪽. 시작이면 null */
  actor: "T1" | "T2" | null;
  did: Move["do"] | "start";
  committed: Rows;
  /** T2 의 확정 전 변경 */
  draft: Rows | null;
  /** T1 이 들고 있는 스냅숏 */
  photo: Rows | null;
  /** 몇 번째 스냅숏인가 */
  shot: number;
  /** 이번 단계에 새로 찍었다 */
  fresh: boolean;
  answers: readonly Answer[];
  /** 한 트랜잭션에서 몇 번 묻나 */
  asks: number;
}

export const START: Readonly<Record<Kind, Rows>> = {
  one: { A: 100 },
  two: { X: 50, Y: 50 },
  tasks: { "1": 3, "2": 4 },
};

export function run(
  kind: Kind,
  sight: "statement" | "first",
  moves: readonly Move[],
): PhotoState[] {
  const db = new Store(START[kind]);
  db.begin("T1", sight);
  let photo: Rows | null = null;
  let shot = 0;
  let answers: Answer[] = [];
  // 트랜잭션을 끝낸 뒤의 읽기는 새 트랜잭션의 첫 답이다
  let ended = false;
  const end = moves.findIndex((m) => m.do === "end");
  const asks = moves.slice(0, end < 0 ? undefined : end).filter((m) => m.do === "read").length;
  const snap = (
    actor: PhotoState["actor"],
    did: PhotoState["did"],
    fresh: boolean,
  ): PhotoState => ({
    kind,
    actor,
    did,
    committed: db.committed,
    draft: Object.keys(db.draft("T2")).length ? db.draft("T2") : null,
    photo,
    shot,
    fresh,
    answers,
    asks,
  });
  const states = [snap(null, "start", false)];
  for (const m of moves) {
    let fresh = false;
    if (m.who === "T2") {
      if (m.do === "draft") {
        db.begin("T2");
        for (const [k, n] of Object.entries(m.change)) db.write("T2", k, n);
      } else db.commit("T2");
      // 문장이 끝난 스냅숏은 버린다. 처음 것을 쓰는 수준만 계속 들고 있다
      if (sight === "statement") photo = null;
    } else if (m.do === "read") {
      const seen = db.see("T1");
      fresh = sight === "statement" || photo === null;
      if (fresh) shot += 1;
      photo = seen;
      answers = [...(ended ? [] : answers), m.key === undefined ? seen : { [m.key]: seen[m.key] }];
      ended = false;
    } else if (m.do === "end") {
      db.commit("T1");
      db.begin("T1", sight);
      photo = null;
      ended = true;
    }
    states.push(snap(m.who, m.do, fresh));
  }
  return states;
}

export const sum = (r: Rows): number => Object.values(r).reduce((a, b) => a + b, 0);

/** 두 계좌를 따로 읽은 답의 합. 아직 다 읽지 않았으면 null */
export function added(s: PhotoState): number | null {
  if (s.kind !== "two" || s.answers.length < 2) return null;
  return s.answers.reduce((a, r) => a + sum(r), 0);
}

export function answerText(kind: Kind, a: Answer, ko: boolean): string {
  if (kind === "one") return String(a.A);
  if (kind === "two") return Object.entries(a).map(([k, n]) => `${k} ${n}`)[0];
  const n = Object.keys(a).length;
  return ko ? `${n}건 ${sum(a)}시간` : `${n} rows ${sum(a)} h`;
}

export function describePhoto(s: PhotoState): string {
  const rows = (r: Rows | null) =>
    r === null
      ? "없음"
      : Object.entries(r)
          .map(([k, n]) => (s.kind === "tasks" ? `작업 ${k} ${n}시간` : `${k} ${n}`))
          .join(", ");
  const total = added(s);
  return `${s.actor ?? ""} ${s.did}: 확정된 값 ${rows(s.committed)}, T2 의 확정 전 ${rows(s.draft)}, T1 의 스냅숏 ${rows(s.photo)}, T1 이 받은 답 ${s.answers.map((a) => answerText(s.kind, a, true)).join(" / ") || "없음"}${total === null ? "" : `, 합 ${total}`}`;
}
