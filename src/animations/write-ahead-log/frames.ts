// 확정할 때 페이지를 내리는 것과 로그를 내리는 것, 그리고 페이지를 로그보다 먼저 내렸을 때 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { LogStore } from "./log-store";

export interface LogState {
  pages: ReturnType<LogStore["pages"]>;
  log: ReturnType<LogStore["log"]>;
  /** 로그를 쓰는 데이터베이스인가 */
  logged: boolean;
  writes: number;
  alive: boolean;
  /** 이번 단계에 디스크로 내려간 페이지 */
  wrote: readonly string[];
  /** 이번 단계에 로그를 내렸나 */
  flushed: boolean;
  /** 확정했다는 답을 받은 트랜잭션과 아직 못 받은 트랜잭션 */
  running: readonly string[];
  committed: readonly string[];
  /** 눈여겨볼 것 */
  look: "disk-pages" | "log" | "mismatch" | null;
}

class Run {
  private running: string[] = [];
  private committed: string[] = [];
  constructor(
    readonly db: LogStore,
    private logged: boolean,
  ) {}
  begin(tx: string) {
    this.running = [...this.running, tx];
    return this;
  }
  done(tx: string) {
    this.running = this.running.filter((t) => t !== tx);
    this.committed = [...this.committed, tx];
    return this;
  }
  view(part: Partial<LogState> = {}): LogState {
    return {
      pages: this.db.pages(),
      log: this.logged ? this.db.log() : [],
      logged: this.logged,
      writes: this.db.writeCount,
      alive: this.db.alive,
      wrote: [],
      flushed: false,
      running: this.db.alive ? this.running : [],
      committed: this.committed,
      look: null,
      ...part,
    };
  }
}

export function scenarios(locale: Locale): Scenario<LogState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: LogState[], captions: string[]): Scenario<LogState> => ({
    label,
    frames: captions.map((caption, i): Frame<LogState> => ({ state: states[i], caption })),
  });
  const money = { A: "100", B: "100", C: "100" };

  // 로그가 없다고 치고, 확정할 때마다 바뀐 페이지를 모두 내린다
  const p = new Run(new LogStore(money), false);
  const byPages: LogState[] = [p.view()];
  p.begin("T1").db.change("T1", "A", "70");
  p.db.change("T1", "B", "130");
  byPages.push(p.view());
  for (const page of ["A", "B"]) p.db.writePage(page);
  byPages.push(p.done("T1").view({ wrote: ["A", "B"] }));
  p.begin("T2").db.change("T2", "A", "50");
  p.db.change("T2", "C", "120");
  for (const page of ["A", "C"]) p.db.writePage(page);
  byPages.push(p.done("T2").view({ wrote: ["A", "C"] }));

  const l = new Run(new LogStore(money), true);
  const byLog: LogState[] = [l.view()];
  l.begin("T1").db.change("T1", "A", "70");
  l.db.change("T1", "B", "130");
  byLog.push(l.view());
  l.db.commit("T1");
  l.db.flushLog();
  byLog.push(l.done("T1").view({ flushed: true }));
  l.begin("T2").db.change("T2", "A", "50");
  l.db.change("T2", "C", "120");
  l.db.commit("T2");
  l.db.flushLog();
  byLog.push(l.done("T2").view({ flushed: true }));
  byLog.push(l.view({ look: "disk-pages" }));

  const empty = ko ? "비었음" : "empty";
  const book = ko ? "책 7" : "book 7";
  const [table, index] = ko ? ["표", "색인"] : ["table", "index"];
  const w = new Run(new LogStore({ [table]: empty, [index]: empty }), true);
  w.begin("T1").db.change("T1", table, book);
  w.db.change("T1", index, book);
  const wrong: LogState[] = [w.view()];
  w.db.writePage(index);
  wrong.push(w.view({ wrote: [index] }));
  w.db.powerOff();
  wrong.push(w.view());
  wrong.push(w.view({ look: "mismatch" }));

  return [
    make(ko ? "페이지를 내리면" : "Flush the pages", byPages, [
      ko
        ? "계좌 A, B, C 에 100씩 있습니다. 메모리와 디스크의 페이지가 똑같습니다."
        : "Accounts A, B and C hold 100 each. The pages in memory match the pages on disk.",
      ko
        ? "T1 이 A 에서 30을 빼 B 에 더합니다. 메모리의 두 페이지만 바뀌었습니다."
        : "T1 takes 30 from A and adds it to B. Only the two pages in memory have changed.",
      ko
        ? "확정하려고 A 와 B 를 내립니다. 떨어진 두 자리에 한 번씩, 두 번 썼습니다."
        : "To commit, it flushes A and B: two places far apart, so two writes.",
      ko
        ? "T2 는 A 에서 20을 빼 C 에 더하고 확정합니다. 방금 내린 A 를 또 내려, 모두 네 번입니다."
        : "T2 takes 20 from A, adds it to C and commits. A goes down a second time. Four writes in all.",
    ]),
    make(ko ? "로그를 내리면" : "Flush the log", byLog, [
      ko
        ? "같은 세 페이지입니다. 이번에는 무엇을 바꿨는지 로그에 차례로 적습니다."
        : "The same three pages. This time every change is also noted in a log, one after another.",
      ko
        ? "T1 이 A 와 B 를 고치면서 로그에 기록 둘을 붙입니다. 모두 아직 메모리에 있습니다."
        : "T1 changes A and B and adds two records to the log. All of it is still in memory.",
      ko
        ? "T1 이 확정합니다. 확정 기록을 붙여 로그만 내립니다. 이어진 자리에 한 번 썼습니다."
        : "T1 commits. It adds a commit record and flushes only the log: one write, all in one place.",
      ko
        ? "T2 도 고치고 확정합니다. 로그 끝에 이어 한 번 더 썼습니다. 모두 두 번입니다."
        : "T2 makes its changes and commits. One more write at the end of the log. Two in all.",
      ko
        ? "디스크의 페이지는 아직 100입니다. 지금 꺼져도, 로그를 보고 다시 고치면 됩니다."
        : "The pages on disk still say 100. If the power went now, the log could redo the changes.",
    ]),
    make(ko ? "순서를 어기면" : "Out of order", wrong, [
      ko
        ? "T1 이 책 한 권을 넣어 표와 색인이 바뀌었습니다. 로그의 기록 둘은 아직 메모리에 있습니다."
        : "T1 adds a book, which changes the table and the index. Both log records are still in memory.",
      ko
        ? "로그를 내리지 않았는데 색인 페이지를 먼저 내려 버렸습니다."
        : "The index page is written to disk first, although the log has not been flushed.",
      ko
        ? "이때 전원이 나갑니다. T1 은 끊기고, 메모리에 있던 페이지와 로그가 사라집니다."
        : "Then the power goes out. T1 is cut off, and the pages and log records in memory are gone.",
      ko
        ? "색인에는 책이 있는데 표에는 없습니다. 로그에도 없으니 무엇이 맞는지 알 수 없습니다."
        : "The index has the book, the table does not. The log is empty, so nobody knows which is right.",
    ]),
  ];
}

export function describe(s: LogState): string {
  const pages = s.pages
    .map((p) => `${p.name} 메모리 ${p.memory ?? "없음"} 디스크 ${p.disk}`)
    .join(", ");
  const log = s.log
    .map(
      (r) =>
        `${r.kind === "commit" ? `${r.tx} 확정` : `${r.page}=${r.value}`}${r.onDisk ? "" : "(메모리)"}`,
    )
    .join(" ");
  const tx = [...s.committed.map((t) => `${t} 확정`), ...s.running.map((t) => `${t} 하는 중`)].join(
    ", ",
  );
  return [
    pages,
    s.logged ? `로그 ${log || "비었음"}` : null,
    tx || null,
    `디스크에 ${s.writes}번 씀`,
    s.alive ? null : "꺼짐",
  ]
    .filter(Boolean)
    .join(" / ");
}
