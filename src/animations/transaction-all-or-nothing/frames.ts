// 계좌 X 에서 Y 로 40 을 옮긴다. 문장 둘을 묶었을 때와 묶지 않았을 때 (DB-004).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Store, type Rows } from "./store";

export const START: Rows = { X: 50, Y: 50 };
export const AMOUNT = 40;

/** 이체에 드는 네 줄. 묶지 않으면 앞뒤의 두 줄이 없다 */
export const LINES = ["begin", "take", "give", "commit"] as const;
export type Line = (typeof LINES)[number];

export interface TransferState {
  grouped: boolean;
  /** 여기까지 돌렸다 (-1 이면 아직 아무것도) */
  done: number;
  /** 이번 단계에 돌린 줄 */
  now: Line | null;
  /** 끊긴 순간(cut)과, 다시 접속해 살펴본 때(after) */
  phase: "run" | "cut" | "after";
  /** 옮기는 쪽이 보는 값. 접속이 끊긴 뒤에는 null */
  mine: Rows | null;
  /** 다른 접속이 보는 값 = 확정된 값 */
  others: Rows;
}

export const total = (r: Rows): number => Object.values(r).reduce((a, b) => a + b, 0);

/** 줄을 차례로 돌리며 단계마다 두 눈에 보이는 값을 적는다. cutAfter 줄 뒤에 접속이 끊긴다 */
export function run(grouped: boolean, cutAfter: Line | null): TransferState[] {
  const db = new Store(START);
  const states: TransferState[] = [
    { grouped, done: -1, now: null, phase: "run", mine: START, others: START },
  ];
  const push = (done: number, now: Line | null, phase: TransferState["phase"]) =>
    states.push({
      grouped,
      done,
      now,
      phase,
      mine: phase === "run" ? { ...db.committed, ...db.draft("T1") } : null,
      others: db.committed,
    });
  for (const [i, line] of LINES.entries()) {
    const edge = line === "begin" || line === "commit";
    if (edge && !grouped) continue;
    if (line === "begin") db.begin("T1");
    if (!edge) {
      if (!grouped) db.begin("T1");
      const key = line === "take" ? "X" : "Y";
      db.write("T1", key, db.see("T1")[key] + (line === "take" ? -AMOUNT : AMOUNT));
      if (!grouped) db.commit("T1");
    }
    if (line === "commit") db.commit("T1");
    push(i, line, "run");
    if (line === cutAfter) {
      push(i, null, "cut");
      if (grouped) db.rollback("T1");
      push(i, null, "after");
      break;
    }
  }
  return states;
}

export function scenarios(locale: Locale): Scenario<TransferState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: TransferState[],
    captions: string[],
  ): Scenario<TransferState> => ({
    label,
    frames: captions.map((caption, i): Frame<TransferState> => ({ state: states[i], caption })),
  });
  const loose = run(false, "take");
  const cut = run(true, "take");
  const whole = run(true, null);
  return [
    make(ko ? "묶지 않으면" : "Not grouped", loose, [
      ko
        ? "X 에서 Y 로 40 을 옮깁니다. 문장은 둘이고, 두 계좌를 더하면 늘 100 이어야 합니다."
        : "We move 40 from X to Y. It takes two statements, and X plus Y must always make 100.",
      ko
        ? "첫 문장이 X 에서 40 을 뺍니다. 묶지 않은 문장은 그 자리에서 확정됩니다."
        : "The first statement takes 40 from X. Outside a group, it is committed on the spot.",
      ko
        ? "그런데 여기서 접속이 끊깁니다. 둘째 문장은 영영 오지 않습니다."
        : "But now the connection breaks. The second statement will never arrive.",
      ko
        ? "다시 접속해 더해 보면 60 입니다. 40 은 X 에서 나와 어디에도 들어가지 못했습니다."
        : "We reconnect and add them up: 60. The 40 left X and never got anywhere.",
    ]),
    make(ko ? "묶었는데 끊기면" : "Grouped, then cut", cut, [
      ko
        ? "같은 이체를 이번에는 BEGIN 과 COMMIT 사이에 묶습니다."
        : "The same transfer, this time placed between BEGIN and COMMIT.",
      ko
        ? "BEGIN 을 보냅니다. 여기서부터 COMMIT 까지가 한 덩어리입니다."
        : "BEGIN is sent. Everything from here to COMMIT is a single unit.",
      ko
        ? "X 에서 40 을 뺐지만 확정 전입니다. 다른 접속에는 X 가 여전히 50 입니다."
        : "40 is taken from X but not committed. Other connections still see 50 in X.",
      ko
        ? "같은 자리에서 접속이 끊깁니다. COMMIT 은 오지 않았습니다."
        : "The connection breaks at the same point. No COMMIT has arrived.",
      ko
        ? "데이터베이스는 확정하지 않은 변경을 버립니다. 합은 100, 옮기기 전 그대로입니다."
        : "The database throws the uncommitted change away. The total is 100, just as before the move.",
    ]),
    make(ko ? "끝까지 가면" : "To the end", whole, [
      ko
        ? "이번에는 끊기지 않고 네 줄을 끝까지 보냅니다."
        : "This time nothing breaks, and all four lines are sent.",
      ko
        ? "BEGIN 뒤에는 옮기는 쪽이 보는 값과 다른 접속이 보는 값이 갈라질 수 있습니다."
        : "After BEGIN, what the mover sees and what other connections see may part ways.",
      ko
        ? "X 에서 40 을 뺐습니다. 옮기는 쪽에만 10 으로 보입니다."
        : "40 is taken from X. Only the mover sees 10.",
      ko
        ? "Y 에 40 을 더했습니다. 옮기는 쪽은 이미 끝났지만 다른 접속은 아직 50 과 50 입니다."
        : "40 is added to Y. The mover sees it all done, while others still see 50 and 50.",
      ko
        ? "COMMIT 하는 순간 두 변경이 함께 보입니다. 다른 접속은 반만 옮긴 모습을 못 봤습니다."
        : "At COMMIT both changes appear at once. Other connections never saw a half-finished transfer.",
    ]),
  ];
}

export function describe(s: TransferState): string {
  const show = (r: Rows) => `X ${r.X}, Y ${r.Y}`;
  const mine = s.mine ? show(s.mine) : s.phase === "cut" ? "접속 끊김" : "없음";
  return `${s.grouped ? "묶음" : "묶지 않음"}, 돌린 줄 ${s.now ?? "없음"}, 옮기는 쪽 ${mine}, 다른 접속 ${show(s.others)}`;
}
