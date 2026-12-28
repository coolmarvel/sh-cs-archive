// 확정 전 값을 읽거나 덮어쓰기 (DB-004). A 는 100, T1 이 999 로 고쳤다가 되돌린다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Store, type Sight } from "../transaction-all-or-nothing/store";

export const START = 100;
/** T1 이 잘못 적은 값 */
export const WRONG = 999;
/** T2 가 내줄지 정하는 돈 */
export const ASKED = 500;
/** 셋째 시나리오에서 T2 가 쓰려는 값 */
export const OTHER = 130;

export type Event =
  "start" | "draft" | "read" | "decide" | "rollback" | "wait" | "write" | "commit";

export interface DirtyState {
  /** T2 가 하는 일: 확정 전까지 읽기, 확정된 것만 읽기, 고치기 */
  job: "dirty" | "statement" | "write";
  event: Event;
  /** 확정된 A */
  a: number;
  /** 확정 전 값 */
  drafts: { T1: number | null; T2: number | null };
  /** T2 가 읽어 간 값 */
  got: number | null;
  /** 읽어 간 값으로 정한 것: 500 을 내준다, 내주지 않는다 */
  pay: boolean | null;
}

export function run(job: DirtyState["job"], events: readonly Event[]): DirtyState[] {
  const db = new Store({ A: START });
  const sight: Sight = job === "dirty" ? "dirty" : "statement";
  db.begin("T1");
  db.begin("T2", sight);
  let got: number | null = null;
  let pay: boolean | null = null;
  return events.map((event) => {
    if (event === "draft") db.write("T1", "A", WRONG);
    if (event === "read") got = db.see("T2").A;
    if (event === "decide") pay = got !== null && got >= ASKED;
    if (event === "rollback") db.rollback("T1");
    const waits = event === "wait" && db.write("T2", "A", OTHER) !== "wait";
    if (waits) throw new Error("기다려야 하는데 써졌다");
    if (event === "write" && db.write("T2", "A", OTHER) !== "ok") throw new Error("못 썼다");
    const drafts: DirtyState["drafts"] = {
      T1: db.draft("T1").A ?? null,
      T2: db.draft("T2").A ?? null,
    };
    if (event === "commit") {
      db.commit("T2");
      drafts.T2 = null;
    }
    return { job, event, a: db.committed.A, drafts, got, pay };
  });
}

const READING: readonly Event[] = ["start", "draft", "read", "decide", "rollback"];
const WRITING: readonly Event[] = ["start", "draft", "wait", "rollback", "write", "commit"];

export function scenarios(locale: Locale): Scenario<DirtyState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: DirtyState[], captions: string[]): Scenario<DirtyState> => ({
    label,
    frames: states.map((state, i): Frame<DirtyState> => ({ state, caption: captions[i] })),
  });
  return [
    make(ko ? "확정 전을 읽으면" : "Reading a draft", run("dirty", READING), [
      ko
        ? "계좌 A 에 100 이 있습니다. T1 은 A 를 고치고, T2 는 A 를 보고 500 을 내줄지 정합니다."
        : "Account A holds 100. T1 changes A; T2 looks at A to decide whether to pay out 500.",
      ko
        ? "T1 이 A 를 999 로 고칩니다. 아직 확정하지 않은 값입니다."
        : "T1 changes A to 999. The value is not committed yet.",
      ko
        ? "T2 가 A 를 읽습니다. 확정 전 값까지 보는 수준이라 999 를 받습니다."
        : "T2 reads A. Its level lets it see uncommitted values, so it gets 999.",
      ko
        ? "999 면 넉넉합니다. T2 는 500 을 내주기로 합니다."
        : "999 is plenty. T2 decides to pay out the 500.",
      ko
        ? "T1 이 잘못 적은 것을 알고 되돌립니다. 999 는 한 번도 확정된 적이 없는 값이었습니다."
        : "T1 notices its mistake and rolls back. 999 was never committed at any moment.",
    ]),
    make(ko ? "확정된 것만 읽으면" : "Committed only", run("statement", READING), [
      ko
        ? "같은 순서를 확정된 값만 보는 수준에서 다시 해 봅니다."
        : "The same order again, at a level that sees committed values only.",
      ko
        ? "T1 이 A 를 999 로 고칩니다. 확정된 100 도 데이터베이스에 그대로 남아 있습니다."
        : "T1 changes A to 999. The committed 100 also stays in the database.",
      ko
        ? "T2 는 확정된 100 을 받습니다. T1 이 끝나기를 기다리지도 않았습니다."
        : "T2 gets the committed 100. It did not even wait for T1 to finish.",
      ko
        ? "100 으로는 모자랍니다. T2 는 500 을 내주지 않습니다."
        : "100 is not enough. T2 does not pay out the 500.",
      ko
        ? "T1 이 되돌립니다. T2 가 믿은 100 은 진짜 값이었으니 정한 것도 맞습니다."
        : "T1 rolls back. The 100 that T2 trusted was real, so its decision stands.",
    ]),
    make(ko ? "겹쳐 쓰려 하면" : "Writing over it", run("write", WRITING), [
      ko ? "이번에는 T2 도 A 를 고치려고 합니다." : "This time T2 wants to change A as well.",
      ko
        ? "T1 이 A 를 999 로 고칩니다. 끝날 때까지 A 의 줄은 T1 이 붙들고 있습니다."
        : "T1 changes A to 999. Until it finishes, T1 holds on to the row of A.",
      ko
        ? "T2 가 A 를 130 으로 고치려 하자 기다리게 합니다. 가장 약한 수준에서도 그렇습니다."
        : "T2 tries to set A to 130 and is made to wait. Even the weakest level does this.",
      ko
        ? "T1 이 되돌립니다. 999 는 버려지고 붙들고 있던 줄이 풀립니다."
        : "T1 rolls back. The 999 is thrown away and the row is released.",
      ko
        ? "기다리던 T2 의 쓰기가 이어집니다. 130 은 이제 T2 의 확정 전 값입니다."
        : "The waiting write of T2 goes on. 130 is now T2's uncommitted value.",
      ko
        ? "T2 가 확정해 A 는 130 입니다. 두 변경이 서로 섞이지 않았습니다."
        : "T2 commits and A is 130. The two changes never got mixed up.",
    ]),
  ];
}

export function describe(s: DirtyState): string {
  const draft = (n: number | null) => (n === null ? "없음" : String(n));
  const got = s.got === null ? "" : `, T2 가 읽은 값 ${s.got}`;
  const pay = s.pay === null ? "" : s.pay ? ", 500 을 내준다" : ", 500 을 내주지 않는다";
  return `${s.event}: 확정된 A ${s.a}, 확정 전 T1 ${draft(s.drafts.T1)}, T2 ${draft(s.drafts.T2)}${got}${pay}`;
}
