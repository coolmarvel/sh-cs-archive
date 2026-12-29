// 바이너리 로그가 건너간다, 적었다는 답을 기다린다, 답이 오지 않아 비동기로 돌아간다 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Table } from "@/animations/logical-replication/row-changes";
import { BinlogPair, type Entry } from "./binlog";

export interface MysqlState {
  source: Table;
  replica: Table;
  /** 저장 엔진의 리두 로그에 적힌 것: 어느 페이지의 변경인가 */
  redo: number | null;
  binlog: readonly Entry[];
  relay: readonly Entry[];
  /** 기록이 지금 건너간다 */
  crossing: boolean;
  /** 적었다는 답이 지금 돌아온다 */
  answering: boolean;
  /** 확정을 부탁한 앱 */
  app: "asks" | "waits" | "told" | null;
  /** 기다린 시간(초) */
  waited: number | null;
  /** 반동기인가 비동기인가. 말하지 않을 때는 null */
  mode: "semi" | "async" | null;
  replicaOn: boolean;
  /** 앱에 확정했다고 답했는데 받는 쪽에는 없는 기록이 있다 */
  risk: boolean;
  /** 여기에만 있다고 짚어 준다 */
  only: boolean;
}

export function scenarios(locale: Locale): Scenario<MysqlState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: MysqlState[], captions: string[]): Scenario<MysqlState> => ({
    label,
    frames: captions.map((caption, i): Frame<MysqlState> => ({ state: states[i], caption })),
  });
  const START = [
    [1, 100],
    [2, 500],
  ] as const;
  const lower: Entry = { kind: "update", id: 1, balance: 70 };
  const spend: Entry = { kind: "update", id: 2, balance: 400 };
  const see = (p: BinlogPair, look: Partial<MysqlState> = {}): MysqlState => ({
    source: p.source,
    replica: p.replica,
    redo: null,
    binlog: p.binlog,
    relay: p.relay,
    crossing: false,
    answering: false,
    app: null,
    waited: null,
    mode: null,
    replicaOn: p.replicaOn,
    risk: false,
    only: false,
    ...look,
  });

  const plain = new BinlogPair(START, false);
  const redo = 4;
  const crossing = [see(plain), see(plain, { redo })];
  crossing.push(see(plain.commit(lower), { redo }));
  crossing.push(see(plain.receive(), { redo, crossing: true }));
  crossing.push(see(plain.replay(), { redo }));
  crossing.push(see(plain.commit({ kind: "note" }), { redo }));
  crossing.push(see(plain.receive().replay(), { redo, crossing: true }));

  const semi = new BinlogPair(START, true);
  const mode = "semi" as const;
  const waits = [see(semi, { mode, app: "asks" })];
  waits.push(see(semi.commit(lower), { mode, app: "waits" }));
  waits.push(see(semi.receive(), { mode, app: "waits", crossing: true }));
  waits.push(see(semi.answer(), { mode, app: "told", answering: true }));
  waits.push(see(semi.replay(), { mode, app: "told" }));

  const alone = new BinlogPair(START, true).leave();
  const silent = [see(alone, { mode, app: "asks" })];
  silent.push(see(alone.commit(lower).pass(5), { mode, app: "waits", waited: 5 }));
  alone.pass(5);
  const lonely = () => ({ mode: "async", app: "told", risk: alone.onlyHere > 0 }) as const;
  silent.push(see(alone, { ...lonely(), waited: 10 }));
  silent.push(see(alone.commit(spend), lonely()));
  silent.push(see(alone, { ...lonely(), only: true }));
  silent.push(see(alone.rejoin(), { mode, app: "told", crossing: true }));

  return [
    make(ko ? "바이너리 로그가 건너간다" : "The binary log crosses", crossing, [
      ko
        ? "두 서버의 계좌 표가 같습니다. 표의 값은 지금 읽으면 나오는 값입니다."
        : "The table of accounts is the same on both servers. It shows what a read gets right now.",
      ko
        ? "계좌 1을 70으로 고치는 중입니다. 저장 엔진이 리두 로그에 페이지의 변경을 적습니다."
        : "Account 1 is being set to 70. The storage engine notes the change to the page in its redo log.",
      ko
        ? "확정할 때 바이너리 로그에도 적습니다. 어느 줄이 어떻게 바뀌었는지가 담깁니다."
        : "On commit it also goes to the binary log, which says which row changed, and how.",
      ko
        ? "건너가는 것은 바이너리 로그입니다. 받는 쪽은 이것을 릴레이 로그에 적어 둡니다."
        : "It is the binary log that crosses. The replica writes it to its relay log.",
      ko
        ? "받는 쪽이 릴레이 로그를 읽어, 자기 표의 계좌 1을 고칩니다."
        : "The replica reads its relay log and updates account 1 in its own table.",
      ko
        ? "표에 메모 열을 더합니다. 이 명령도 바이너리 로그에 적힙니다."
        : "A note column is added to the table. That command goes to the binary log too.",
      ko
        ? "명령이 건너가, 받는 쪽 표에도 메모 열이 생깁니다. 두 표가 다시 같습니다."
        : "The command crosses, and the replica's table gets the column too. The two tables match again.",
    ]),
    make(ko ? "답을 기다리면" : "Waiting for an answer", waits, [
      ko
        ? "반동기를 켰습니다. 앱이 계좌 1을 70으로 고치고 확정을 부탁합니다."
        : "Semisynchronous replication is on. An app sets account 1 to 70 and asks for a commit.",
      ko
        ? "바이너리 로그에 적고 답을 기다립니다. 다른 접속이 읽으면 아직 100입니다."
        : "It is written to the binary log, and the wait begins. Another connection still reads 100.",
      ko
        ? "기록이 건너가고, 받는 쪽이 릴레이 로그에 적습니다."
        : "The record crosses, and the replica writes it to its relay log.",
      ko
        ? "적었다는 답이 돌아왔습니다. 이제 확정을 마치고 앱에 답합니다."
        : "The answer comes back: it is written. Now the commit finishes, and the app is told.",
      ko
        ? "받는 쪽 표는 그 뒤에 바뀝니다. 기다린 것은 적었다는 답까지입니다."
        : "The replica's table changes only after that. The wait was just for the record to be written.",
    ]),
    make(ko ? "답이 오지 않으면" : "No answer comes", silent, [
      ko
        ? "받는 쪽이 꺼져 있습니다. 앱이 계좌 1을 70으로 고치고 확정을 부탁합니다."
        : "The replica is off. An app sets account 1 to 70 and asks for a commit.",
      ko
        ? "5초째 답이 없습니다. 앱은 기다리고, 다른 접속이 읽으면 아직 100입니다."
        : "Five seconds without an answer. The app is waiting, and another connection still reads 100.",
      ko
        ? "10초가 되자 비동기로 바꾸고 확정했다고 답합니다. 받는 쪽에는 아직 없는 기록입니다."
        : "At ten seconds it switches to asynchronous and tells the app it is committed. The replica lacks the record.",
      ko
        ? "이제부터는 기다리지 않습니다. 계좌 2를 400으로 고치자 바로 답합니다."
        : "From now on it does not wait. When account 2 is set to 400, the app is told at once.",
      ko
        ? "받는 쪽은 이 둘을 모릅니다. 지금 보내는 쪽을 잃으면 답한 확정이 사라집니다."
        : "The replica knows neither of them. If the source is lost now, commits the app was told of are gone.",
      ko
        ? "받는 쪽이 돌아와 밀린 것을 다 받았습니다. 이제 다시 답을 기다립니다."
        : "The replica is back and has received what it missed. From here on, commits wait again.",
    ]),
  ];
}

export function describe(s: MysqlState): string {
  const table = (t: Table) =>
    t.rows
      .map(
        (r) =>
          `${r.id}=${r.balance}${{ same: "", local: "(직접 씀)", applied: "(반영됨)" }[r.look]}`,
      )
      .join(", ") + (t.note ? " [메모 열 있음]" : "");
  const log = (entries: readonly Entry[]) =>
    entries.length === 0
      ? "비어 있음"
      : entries
          .map((e) => (e.kind === "note" ? "메모 열 더하기" : `계좌 ${e.id} 고치기 ${e.balance}`))
          .join(", ");
  return [
    `보내는 쪽${s.mode ? `(${s.mode === "semi" ? "반동기" : "비동기"})` : ""} ${table(s.source)}`,
    s.redo === null ? null : `리두 로그: 페이지 ${s.redo}의 변경`,
    `바이너리 로그: ${log(s.binlog)}${s.risk ? " (답했지만 받는 쪽에 없음)" : ""}`,
    `받는 쪽${s.replicaOn ? "" : "(꺼짐)"} ${table(s.replica)}`,
    `릴레이 로그: ${log(s.relay)}`,
    s.app ? `앱: ${{ asks: "확정 부탁", waits: "기다림", told: "확정했다" }[s.app]}` : null,
    s.waited === null ? null : `기다린 시간 ${s.waited}초`,
    s.only ? "보내는 쪽에만 있음" : null,
    s.crossing ? "기록이 건너감" : null,
    s.answering ? "적었다는 답이 돌아옴" : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
