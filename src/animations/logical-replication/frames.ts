// 줄의 변경만 건너간다, 받는 쪽에 쓴 줄과 부딪친다, 표의 모양이 달라 멈춘다 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { RowChanges, type Change, type Table } from "./row-changes";

export interface LogicalState {
  sender: Table;
  receiver: Table;
  /** 보내는 쪽 로그에 적힌 기록: 어느 페이지의 몇째 자리 */
  log: { page: number; slot: number } | null;
  /** 보내는 쪽에 줄 서 있는 변경. 첫째가 먼저 간다 */
  queue: readonly Change[];
  /** 맨 앞의 변경이 받는 쪽에서 막혔다 */
  stuck: boolean;
  /** 건너온 변경 */
  arrived: readonly Change[];
  /** 지금 건너간다 */
  crossing: boolean;
}

export function scenarios(locale: Locale): Scenario<LogicalState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: LogicalState[],
    captions: string[],
  ): Scenario<LogicalState> => ({
    label,
    frames: captions.map((caption, i): Frame<LogicalState> => ({ state: states[i], caption })),
  });
  const see = (r: RowChanges, look: Partial<LogicalState> = {}): LogicalState => ({
    sender: r.sender,
    receiver: r.receiver,
    log: null,
    queue: r.queue,
    stuck: false,
    arrived: [],
    crossing: false,
    ...look,
  });
  const START = [
    [1, 100],
    [2, 500],
  ] as const;

  const only = new RowChanges(START);
  const lower: Change = { kind: "update", id: 1, balance: 70 };
  const log = { page: 0, slot: 3 };
  const rows = [see(only)];
  only.write(lower);
  rows.push(see(only, { log, queue: [] }), see(only, { log }));
  rows.push(see(only, { log, queue: [], arrived: [lower], crossing: true }));
  only.send();
  rows.push(see(only, { log, arrived: [lower] }));

  const clash = new RowChanges(START).writeThere(3, 10);
  const add: Change = { kind: "insert", id: 3, balance: 90 };
  const conflict = [see(clash)];
  clash.write(add);
  conflict.push(see(clash));
  const refused = clash.send() === "exists";
  conflict.push(see(clash, { stuck: refused }));
  clash.write(lower);
  conflict.push(see(clash, { stuck: refused }));
  clash.removeThere(3);
  conflict.push(see(clash));
  clash.send();
  clash.send();
  conflict.push(see(clash, { arrived: [add, lower], crossing: true }));

  const shape = new RowChanges(START);
  const noted: Change = { ...add, note: ko ? "급여" : "pay" };
  const columns = [see(shape)];
  shape.addNote("sender");
  columns.push(see(shape));
  shape.write(noted);
  columns.push(see(shape, { stuck: shape.send() === "column" }));
  shape.addNote("receiver");
  columns.push(see(shape));
  shape.send();
  columns.push(see(shape, { arrived: [noted], crossing: true }));

  return [
    make(ko ? "줄의 변경만" : "Row changes only", rows, [
      ko
        ? "계좌 표를 복제합니다. 두 서버의 표가 지금은 같습니다."
        : "A table of accounts is being replicated. Right now it is the same on both servers.",
      ko
        ? "계좌 1을 70으로 고칩니다. 로그에는 몇째 페이지의 어느 자리를 고쳤는지가 적힙니다."
        : "Account 1 is set to 70. The log says which slot of which page was changed.",
      ko
        ? "확정되면 그 기록을 풀어, 어느 줄이 어떻게 바뀌었는지로 옮깁니다."
        : "Once it commits, that record is decoded into which row changed, and how.",
      ko
        ? "이 변경만 건너갑니다. 페이지 번호와 자리는 보내지 않습니다."
        : "Only this change crosses. The page number and the slot are not sent.",
      ko
        ? "받는 쪽은 자기 표에서 계좌 1을 찾아 고칩니다. 어느 페이지에 있든 상관없습니다."
        : "The subscriber finds account 1 in its own table and updates it, whatever page it is on.",
    ]),
    make(ko ? "받는 쪽에도 썼다면" : "Writes on both sides", conflict, [
      ko
        ? "받는 쪽도 쓰기를 받는 서버입니다. 누군가 여기에 계좌 3을 직접 넣었습니다."
        : "The subscriber takes writes as well. Someone has added account 3 directly on it.",
      ko
        ? "보내는 쪽에도 계좌 3이 생겼습니다. 이 변경을 건너보내야 합니다."
        : "Account 3 is now added on the publisher too. That change has to cross.",
      ko
        ? "받는 쪽에는 계좌 3이 이미 있어 넣지 못합니다. 복제가 여기서 멈춥니다."
        : "The subscriber already has an account 3, so it cannot be added. Replication stops here.",
      ko
        ? "다음 변경도 뒤에서 기다립니다. 받는 쪽의 계좌 1은 여전히 100입니다."
        : "The next change waits behind it. Account 1 is still 100 on the subscriber.",
      ko
        ? "받는 쪽에 직접 넣었던 계좌 3을 지웁니다."
        : "The account 3 that was added directly on the subscriber is deleted.",
      ko
        ? "멈췄던 변경부터 차례로 이어집니다. 두 표가 다시 같아졌습니다."
        : "Replication picks up from the change that was stuck. The two tables are the same again.",
    ]),
    make(ko ? "표의 모양이 다르면" : "A new column", columns, [
      ko
        ? "이번에는 표의 모양을 바꿉니다. 두 표에는 계좌와 잔액 열이 있습니다."
        : "This time the shape of the table changes. Both tables have an account and a balance column.",
      ko
        ? "보내는 쪽에 메모 열을 더했습니다. 열을 더하는 명령은 건너가지 않습니다."
        : "A note column is added on the publisher. The command that adds it does not cross.",
      ko
        ? "메모가 든 계좌 3을 넣습니다. 받는 쪽에는 메모 열이 없어 복제가 멈춥니다."
        : "Account 3 goes in with a note. The subscriber has no note column, so replication stops.",
      ko ? "받는 쪽에도 메모 열을 더합니다." : "The note column is added on the subscriber too.",
      ko
        ? "멈췄던 변경이 이어집니다. 받는 쪽에 먼저 더했다면 멈추지 않았을 것입니다."
        : "The stuck change goes through. Adding it on the subscriber first would have avoided the stop.",
    ]),
  ];
}

export function describe(s: LogicalState): string {
  const table = (t: Table) =>
    t.rows
      .map((r) => {
        const look = { same: "", local: "(직접 씀)", applied: "(반영됨)" }[r.look];
        return `${r.id}=${r.balance}${r.note ? ` ${r.note}` : ""}${look}`;
      })
      .join(", ") + (t.note ? " [메모 열 있음]" : "");
  const change = (c: Change) =>
    `계좌 ${c.id} ${c.kind === "insert" ? "넣기" : "고치기"} ${c.balance}`;
  return [
    `보내는 쪽 ${table(s.sender)}`,
    `받는 쪽 ${table(s.receiver)}`,
    s.log ? `로그: 페이지 ${s.log.page} 자리 ${s.log.slot}` : null,
    s.queue.length > 0 ? `보낼 변경: ${s.queue.map(change).join(", ")}` : null,
    s.arrived.length > 0 ? `건너온 변경: ${s.arrived.map(change).join(", ")}` : null,
    s.stuck ? "맨 앞 변경이 막힘" : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
