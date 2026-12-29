// 로그가 건너가 다시 되는 차례, 베낀 사본에서 시작하는 법, 읽기는 받고 쓰기는 거절하는 대기 서버 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Pair, reachOf } from "./pair";
import type { Cell, ServerView, TapeRecord } from "./two-servers";

export interface LogState {
  kind: "log";
  records: readonly TapeRecord[];
  /** 지금 건너가는 기록, 지금 다시 하는 기록 */
  crossing: readonly number[];
  redoing: readonly number[];
  primary: ServerView;
  standby: ServerView;
  /** 지금 베끼는 페이지의 자리 */
  copying: number | null;
}
export interface AskState {
  kind: "ask";
  primary: number;
  standby: number;
  /** 앱이 보낸 일. 답이 없으면 null */
  asks: readonly {
    to: "primary" | "standby";
    text: string;
    answer: string | null;
    result: "write" | "read" | "refused";
  }[];
  /** 로그가 건너가는 중인가 */
  shipping: boolean;
}
export type StreamingState = LogState | AskState;

export function scenarios(locale: Locale): Scenario<StreamingState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: StreamingState[],
    captions: string[],
  ): Scenario<StreamingState> => ({
    label,
    frames: captions.map((caption, i): Frame<StreamingState> => ({ state: states[i], caption })),
  });
  const commit = ko ? "확정" : "commit";
  const records = (pair: Pair): TapeRecord[] =>
    pair.log.map((r) => ({
      id: r.id,
      text: r.page ? `${r.page}=${r.value}` : commit,
      reach: reachOf(pair, r.id),
    }));

  const pair = new Pair({ A: 100 }).change("A", 100).commit().receive().replay();
  const side = (
    s: ReturnType<Pair["primary"]>,
    note: ServerView["note"] = null,
    lift = false,
  ): ServerView => ({
    note,
    cells: [
      {
        name: "A",
        label: `A=${s.pages.A}`,
        sub: ko ? "페이지" : "page",
        tone: s.open ? "violet" : "done",
        lift,
      },
      { name: "reads", label: String(s.reads.A), sub: ko ? "읽으면" : "a read gets", tone: "idle" },
    ],
  });
  const see = (
    note: ServerView["note"],
    part: Partial<LogState> = {},
    lift: "primary" | "standby" | null = null,
  ): LogState => ({
    kind: "log",
    records: records(pair),
    crossing: [],
    redoing: [],
    primary: side(pair.primary(), note, lift === "primary"),
    standby: side(pair.standby(), null, lift === "standby"),
    copying: null,
    ...part,
  });
  const open = { text: ko ? "T1 고치는 중" : "T1 running", tone: "violet" as Tone };
  const done = { text: ko ? "T1 확정" : "T1 committed", tone: "done" as Tone };
  const log: LogState[] = [see(null)];
  pair.change("A", 70);
  log.push(see(open, {}, "primary"));
  pair.commit();
  log.push(see(done));
  pair.receive();
  log.push(see(done, { crossing: [2, 3] }));
  pair.replay(3);
  log.push(see(done, { redoing: [2] }, "standby"));
  pair.replay(4);
  log.push(see(done, { redoing: [3] }));

  // 베끼는 사이에 A 에서 B 로 30을 옮긴다
  const copy = new Pair({ A: 100, B: 50 }, {});
  const sumOf = (pages: Record<string, number>, danger = false) => ({
    text: `A + B = ${pages.A + pages.B}`,
    tone: (danger ? "danger" : "done") as Tone,
  });
  const cells = (pages: Record<string, number>, look: string | null): Cell[] =>
    ["A", "B"].map((name) =>
      pages[name] === undefined
        ? { name: `empty-${name}`, label: ko ? "비었음" : "empty", tone: "ghost" }
        : { name, label: `${name}=${pages[name]}`, tone: "idle", lift: look === name },
    );
  const base = (
    look: { primary?: string; standby?: string; broken?: boolean } = {},
    part: Partial<LogState> = {},
  ): LogState => {
    const [p, s] = [copy.primary().pages, copy.standby().pages];
    return {
      kind: "log",
      records: records(copy),
      crossing: [],
      redoing: [],
      primary: { cells: cells(p, look.primary ?? null), note: sumOf(p) },
      standby: {
        cells: cells(s, look.standby ?? null),
        note: s.A === undefined || s.B === undefined ? null : sumOf(s, look.broken),
      },
      copying: null,
      ...part,
    };
  };
  const start: LogState[] = [base()];
  copy.copied.A = copy.primary().pages.A;
  start.push(base({ standby: "A" }, { copying: 0 }));
  copy.change("A", 70).change("B", 80).commit();
  start.push(base());
  copy.copied.B = copy.primary().pages.B;
  start.push(base({ standby: "B", broken: true }, { copying: 1 }));
  copy.receive();
  start.push(base({ broken: true }, { crossing: [0, 1, 2] }));
  copy.replay();
  start.push(base({ standby: "A" }, { redoing: [0, 1, 2] }));
  copy.change("A", 60).commit().receive().replay();
  start.push(base({ standby: "A" }, { crossing: [3, 4], redoing: [3, 4] }));

  const write = (value: number, ok = true) => ({
    to: (ok ? "primary" : "standby") as "primary" | "standby",
    text: `A=${value}`,
    answer: ok ? (ko ? "확정" : "done") : ko ? "거절" : "refused",
    result: (ok ? "write" : "refused") as "write" | "refused",
  });
  const read = (to: "primary" | "standby", value: number) => ({
    to,
    text: "A?",
    answer: String(value),
    result: "read" as const,
  });
  const quiet: AskState = { kind: "ask", primary: 70, standby: 70, asks: [], shipping: false };
  const ask: AskState[] = [
    quiet,
    { ...quiet, primary: 50, asks: [write(50)] },
    { ...quiet, primary: 50, standby: 50, shipping: true },
    { ...quiet, primary: 50, standby: 50, asks: [read("primary", 50), read("standby", 50)] },
    { ...quiet, primary: 50, standby: 50, asks: [write(20, false)] },
    { ...quiet, primary: 20, standby: 20, asks: [write(20)], shipping: true },
  ];

  return [
    make(ko ? "로그가 건너간다" : "The log crosses", log, [
      ko
        ? "두 서버가 똑같습니다. 로그도 같고, A 는 둘 다 100입니다."
        : "The two servers match. Their logs are the same, and A is 100 on both.",
      ko
        ? "T1 이 주 서버에서 A 를 70으로 고칩니다. 기록 하나가 주 서버의 로그에 붙습니다."
        : "T1 changes A to 70 on the primary. One record is added to the primary's log.",
      ko
        ? "확정 기록까지 주 서버의 디스크에 내려가면, T1 은 확정했다는 답을 받습니다."
        : "Once the commit record is on the primary's disk, T1 is told that it has committed.",
      ko
        ? "두 기록이 대기 서버로 건너갑니다. 받아서 제 로그에 붙였을 뿐, A 는 아직 100입니다."
        : "Both records cross to the standby. It has only added them to its own log, so A is still 100.",
      ko
        ? "첫 기록을 다시 합니다. 페이지는 70이지만 확정 기록 전이라, 읽으면 아직 100입니다."
        : "It redoes the first record. The page says 70, but with no commit yet, a read still gets 100.",
      ko
        ? "확정 기록까지 다시 했습니다. 이제 대기 서버에서 읽어도 70입니다."
        : "It redoes the commit record too. Now a read on the standby gets 70 as well.",
    ]),
    make(ko ? "사본에서 시작한다" : "Starting from a copy", start, [
      ko
        ? "새 대기 서버는 비어 있습니다. 주 서버의 A 는 100, B 는 50입니다."
        : "A new standby starts out empty. On the primary, A is 100 and B is 50.",
      ko
        ? "주 서버의 파일을 통째로 베끼기 시작합니다. A 가 먼저 건너갑니다."
        : "We start copying all of the primary's files. A goes first.",
      ko
        ? "베끼는 사이에도 주 서버는 일합니다. T1 이 A 에서 B 로 30을 옮기고 확정했습니다."
        : "The primary keeps working meanwhile. T1 moves 30 from A to B and commits.",
      ko
        ? "이제 B 를 베낍니다. 옛 A 와 새 B 가 섞여 합이 180입니다. 아직 읽으면 안 됩니다."
        : "Now B is copied. An old A and a new B add up to 180, so nobody may read this yet.",
      ko
        ? "그래서 베끼기 시작한 때부터의 로그도 받습니다."
        : "So the standby also takes the log, from the moment the copying began.",
      ko
        ? "차례로 다시 하면 A 는 70이 되고, B 는 다시 해도 80입니다. 합이 맞습니다."
        : "Redone in order, A becomes 70, and B is 80 as before. The sum is right again.",
      ko
        ? "T2 가 A 에서 10을 빼자 그 기록도 건너와 다시 됩니다. 이 일은 끝나지 않습니다."
        : "T2 takes 10 out of A, and those records cross and are redone too. This never ends.",
    ]),
    make(ko ? "읽기와 쓰기" : "Reads and writes", ask, [
      ko
        ? "앱이 두 서버에 모두 붙어 있습니다. A 는 둘 다 70입니다."
        : "An app is connected to both servers. A is 70 on both.",
      ko
        ? "고치는 일은 주 서버로 보냅니다. 주 서버의 A 가 50이 되었습니다."
        : "A change goes to the primary, where A becomes 50.",
      ko
        ? "고친 내용은 로그로 건너가고, 대기 서버의 A 도 50이 됩니다."
        : "The change crosses over in the log, and A becomes 50 on the standby too.",
      ko
        ? "읽는 일은 어느 쪽으로 보내도 됩니다. 둘이 나누어 받을 수 있습니다."
        : "A read may go to either server, so the two can share the reads.",
      ko
        ? "대기 서버에 고쳐 달라고 하면 거절합니다. 제 손으로 고치면 주 서버와 달라집니다."
        : "Asked to change A, the standby refuses. Changing it here would part it from the primary.",
      ko
        ? "그래서 고치는 일은 늘 주 서버로 갑니다. 대기 서버는 로그로만 바뀝니다."
        : "So every change goes to the primary. Only the log changes the standby.",
    ]),
  ];
}

export function describe(s: StreamingState): string {
  if (s.kind === "ask") {
    const asks = s.asks.map((a) => `${a.to} 에 ${a.text}: ${a.answer ?? "대기"}`).join(", ");
    return `주 서버 A=${s.primary} / 대기 서버 A=${s.standby} / ${asks || "보낸 일 없음"}${s.shipping ? " / 로그가 건너감" : ""}`;
  }
  const side = (v: ServerView) =>
    `${v.cells.map((c) => `${c.sub ?? ""} ${c.label}`.trim()).join(", ")}${v.note ? ` (${v.note.text})` : ""}`;
  const log = s.records.map((r) => `${r.text} ${r.reach}`).join(", ");
  return `주 서버 ${side(s.primary)} / 대기 서버 ${side(s.standby)} / 로그 ${log || "비었음"}`;
}
