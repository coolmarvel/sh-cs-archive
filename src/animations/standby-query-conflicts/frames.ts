// 대기 서버의 오래 걸리는 질의가 다시 하기를 막을 때: 한도 뒤의 취소, 미리 알려 주기, 표의 모양을 바꾸는 잠금 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { Pair, type Entry, type Table } from "./replay";

/** 대기 서버의 로그에서 기록 하나의 지금: 다시 했다, 질의 때문에 멈췄다, 그 뒤에서 기다린다 */
export type Turn = "replayed" | "held" | "behind";
export interface ConflictState {
  primary: Table;
  standby: Table;
  log: readonly Entry[];
  turns: readonly Turn[];
  query: { look: "running" | "canceled" | "done"; reading: number | null; text: string };
  /** 질의가 있다는 소식을 주 서버가 들었다 */
  known: boolean;
  /** 지금 그 소식이 올라간다 */
  telling: boolean;
  /** 지금 건너가는 기록 */
  crossing: number | null;
}

type Look = Partial<Pick<ConflictState, "known" | "telling" | "crossing">> & {
  canceled?: boolean;
  done?: boolean;
};

export function see(p: Pair, look: Look = {}): ConflictState {
  const table = p.standby();
  return {
    primary: p.primary(),
    standby: table,
    log: [...p.log],
    turns: p.log
      .slice(0, p.received)
      .map((_, i) =>
        i < p.replayed ? "replayed" : i === p.replayed && p.conflict() ? "held" : "behind",
      ),
    query: {
      look: look.canceled ? "canceled" : look.done ? "done" : "running",
      reading: p.reading,
      text: p.reading === null ? "" : table[p.reading].text,
    },
    known: look.known ?? false,
    telling: look.telling ?? false,
    crossing: look.crossing ?? null,
  };
}

export function scenarios(locale: Locale): Scenario<ConflictState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: ConflictState[],
    captions: string[],
  ): Scenario<ConflictState> => ({
    label,
    frames: captions.map((caption, i): Frame<ConflictState> => ({ state: states[i], caption })),
  });
  const begin = () => new Pair([{ text: "A=100", look: "current" }]).query();

  const slow = begin();
  const long = [see(slow)];
  slow.write({ kind: "update", text: "A=70" }).follow();
  long.push(see(slow, { crossing: 0 }));
  slow.write({ kind: "cleanup" });
  long.push(see(slow));
  slow.follow();
  long.push(see(slow, { crossing: 1 }));
  slow.write({ kind: "other", text: "B=90" }).follow();
  long.push(see(slow, { crossing: 2 }));
  slow.endQuery().follow();
  long.push(see(slow, { canceled: true }));
  slow.query();
  long.push(see(slow));

  const told = begin();
  const early = [see(told, { known: true, telling: true })];
  told.write({ kind: "update", text: "A=70" }).follow();
  early.push(see(told, { known: true, crossing: 0 }));
  told.write({ kind: "other", text: "B=90" }).follow();
  early.push(see(told, { known: true, crossing: 1 }));
  told.endQuery();
  early.push(see(told, { done: true }));
  told.write({ kind: "cleanup" }).follow();
  early.push(see(told, { done: true, crossing: 2 }));

  const shape = begin();
  const altered = [see(shape, { known: true })];
  shape.write({ kind: "alter", text: ko ? "새 열" : "new column" });
  altered.push(see(shape, { known: true }));
  shape.follow();
  altered.push(see(shape, { known: true, crossing: 0 }));
  shape.endQuery().follow();
  altered.push(see(shape, { canceled: true }));

  return [
    make(ko ? "오래 걸리는 질의" : "A long query", long, [
      ko
        ? "대기 서버에서 긴 질의가 돕니다. 끝날 때까지 시작한 때의 값 A=100을 봐야 합니다."
        : "A long query runs on the standby. Until it ends, it must see A=100, the value it started with.",
      ko
        ? "주 서버가 A 를 70으로 고칩니다. 두 서버 모두 옛 버전을 남겨 두니 질의는 괜찮습니다."
        : "The primary changes A to 70. Both servers keep the old version, so the query is fine.",
      ko
        ? "주 서버의 VACUUM 이 옛 버전을 치웁니다. 주 서버에는 이것을 볼 질의가 없습니다."
        : "VACUUM on the primary clears the old version. No query on the primary needs it.",
      ko
        ? "그 청소 기록이 건너왔습니다. 다시 하면 질의가 보던 것이 사라져, 일단 멈춥니다."
        : "The cleanup record arrives. Replaying it would remove what the query sees, so replay stops.",
      ko
        ? "로그는 차례대로 다시 해야 합니다. 뒤에 온 B=90까지 함께 밀립니다."
        : "The log has to be replayed in order. B=90, which came after it, is held up as well.",
      ko
        ? "기다릴 한도(기본 30초)가 지났습니다. 질의를 취소하고, 밀린 로그를 마저 다시 합니다."
        : "The limit (30 seconds by default) is up. The query is canceled and replay catches up.",
      ko
        ? "질의를 처음부터 다시 합니다. 이제 A=70을 보니, 걸리는 것이 없습니다."
        : "The query is run again from the start. It sees A=70 now, and nothing stands in the way.",
    ]),
    make(ko ? "미리 알려 주면" : "Telling the primary", early, [
      ko
        ? "이번에는 대기 서버가 도는 질의가 있다고 주 서버에 알리게 했습니다."
        : "This time the standby is set to tell the primary that it has a query running.",
      ko
        ? "A 를 70으로 고칩니다. 들은 말이 있으니, VACUUM 을 돌려도 옛 버전은 남습니다."
        : "A becomes 70. Because the primary has been told, even VACUUM leaves the old version alone.",
      ko
        ? "치우지 않았으니 청소 기록도 없습니다. B=90이 막힘없이 이어집니다."
        : "Nothing was cleared, so there is no cleanup record. B=90 goes straight through.",
      ko
        ? "질의가 제 값을 보고 끝났습니다. 이제 주 서버가 옛 버전을 남겨 둘 까닭이 없습니다."
        : "The query ends with the values it needed. The primary has no reason to keep the old version.",
      ko
        ? "다음 VACUUM 이 치웁니다. 그때까지 옛 버전이 표에 쌓이는 것이 이 방법의 값입니다."
        : "The next VACUUM clears it. The price is the old versions that pile up in the table until then.",
    ]),
    make(ko ? "표의 모양을 바꾸면" : "Changing the table", altered, [
      ko
        ? "미리 알려 주게 한 채로, 대기 서버에서 긴 질의가 돕니다."
        : "The standby tells the primary about its queries, and a long query is running.",
      ko
        ? "주 서버에서 ALTER TABLE 로 열을 더합니다. 표를 통째로 잠그고 하는 일입니다."
        : "On the primary, ALTER TABLE adds a column. That takes a lock on the whole table.",
      ko
        ? "그 잠금도 로그에 실려 옵니다. 질의가 읽는 중인 표라, 대기 서버는 기다립니다."
        : "The lock comes over in the log too. The query is reading that table, so the standby waits.",
      ko
        ? "한도가 지나면 질의를 취소합니다. 미리 알린 것은 남길 버전일 뿐, 잠금에는 소용없습니다."
        : "At the limit the query is canceled. Telling the primary saves old versions; it can't stop a lock.",
    ]),
  ];
}

export function describe(s: ConflictState): string {
  const looks = { current: "지금 값", old: "옛 버전", cleaned: "치움", added: "더함" } as const;
  const turns = { replayed: "다시 함", held: "질의 때문에 멈춤", behind: "뒤에서 기다림" } as const;
  const table = (t: Table) => t.map((v) => `${v.text} ${looks[v.look]}`).join(", ");
  const name = (e: Entry) =>
    e.kind === "cleanup" ? "청소" : e.kind === "alter" ? "ALTER TABLE" : e.text;
  const query = { running: `${s.query.text} 읽는 중`, canceled: "취소됨", done: "끝남" }[
    s.query.look
  ];
  return [
    `주 서버 ${table(s.primary)}${s.known ? ", 대기 서버의 질의를 들음" : ""}`,
    `대기 서버 ${table(s.standby)}, 긴 질의 ${query}`,
    s.log.length
      ? `로그 ${s.log.map((e, i) => `${name(e)} ${s.turns[i] ? turns[s.turns[i]] : "주 서버에만"}`).join(" | ")}`
      : "로그 비어 있음",
  ].join(" / ");
}
