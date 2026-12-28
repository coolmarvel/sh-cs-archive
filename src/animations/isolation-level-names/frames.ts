// 격리 수준의 이름 (DB-004): 표준의 표, PostgreSQL 이 실제로 막는 것, 표에 없는 두 현상.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Level = "RU" | "RC" | "RR" | "S" | "PG_RC" | "MY_RR" | "PG_RR";
/** 표준의 세 현상과, 표준의 표에 없는 두 현상 */
export type Problem = "dirty" | "nonrepeatable" | "phantom" | "lost" | "skew";

export const STANDARD: readonly Problem[] = ["dirty", "nonrepeatable", "phantom"];
export const MISSING: readonly Problem[] = ["lost", "skew"];

/** 표준이 수준마다 막으라고 한 현상. 적어도 이만큼이라는 뜻이다 */
export const MINIMUM: Readonly<Record<"RU" | "RC" | "RR" | "S", readonly Problem[]>> = {
  RU: [],
  RC: ["dirty"],
  RR: ["dirty", "nonrepeatable"],
  S: ["dirty", "nonrepeatable", "phantom"],
};

/** PostgreSQL 이 실제로 막는 현상 */
export const POSTGRES: typeof MINIMUM = {
  RU: ["dirty"],
  RC: ["dirty"],
  RR: ["dirty", "nonrepeatable", "phantom"],
  S: ["dirty", "nonrepeatable", "phantom"],
};

/** 읽고 셈해서 쓰는 갱신 손실과 쓰기 스큐. 실험에서 본 것 */
export const BEYOND: Readonly<Record<"PG_RC" | "MY_RR" | "PG_RR" | "S", readonly Problem[]>> = {
  PG_RC: [],
  MY_RR: [],
  PG_RR: ["lost"],
  S: ["lost", "skew"],
};

export interface NamesState {
  columns: readonly Problem[];
  rows: readonly {
    level: Level;
    /** 막는 현상. 아직 보지 않은 줄이면 null */
    stops: readonly Problem[] | null;
    /** 표준이 시킨 것보다 더 막는 현상의 수 */
    extra: number;
    /** 막지 않는 현상이 실제로 생기는 것을 본 줄인가. 표준의 표에서는 막으라고 하지 않았을 뿐이다 */
    happens: boolean;
  }[];
  /** 이번에 보는 줄 */
  now: Level | null;
}

export function standard(): NamesState[] {
  const levels = ["RU", "RC", "RR", "S"] as const;
  return Array.from({ length: levels.length + 1 }, (_, n) => ({
    columns: STANDARD,
    rows: levels.map((level, i) => ({
      level,
      stops: i < n ? MINIMUM[level] : null,
      extra: 0,
      happens: false,
    })),
    now: n === 0 ? null : levels[n - 1],
  }));
}

export function postgres(): NamesState[] {
  const levels = ["RU", "RC", "RR", "S"] as const;
  return Array.from({ length: levels.length + 1 }, (_, n) => ({
    columns: STANDARD,
    rows: levels.map((level, i) => ({
      level,
      stops: i < n ? POSTGRES[level] : MINIMUM[level],
      extra: i < n ? POSTGRES[level].length - MINIMUM[level].length : 0,
      happens: i < n,
    })),
    now: n === 0 ? null : levels[n - 1],
  }));
}

export function beyond(): NamesState[] {
  const levels = ["PG_RC", "MY_RR", "PG_RR", "S"] as const;
  return Array.from({ length: levels.length + 1 }, (_, n) => ({
    columns: MISSING,
    rows: levels.map((level, i) => ({
      level,
      stops: i < n ? BEYOND[level] : null,
      extra: 0,
      happens: i < n,
    })),
    now: n === 0 ? null : levels[n - 1],
  }));
}

export function scenarios(locale: Locale): Scenario<NamesState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: readonly NamesState[],
    captions: string[],
  ): Scenario<NamesState> => ({
    label,
    frames: states.map((state, i): Frame<NamesState> => ({ state, caption: captions[i] })),
  });
  return [
    make(ko ? "표준의 표" : "The standard's table", standard(), [
      ko
        ? "SQL 표준은 네 수준을 이름 붙이고, 수준마다 일어나면 안 되는 현상을 적어 두었습니다."
        : "The SQL standard names four levels and lists what must not happen at each of them.",
      ko
        ? "READ UNCOMMITTED 는 셋 가운데 아무것도 막으라고 하지 않습니다."
        : "READ UNCOMMITTED is not required to stop any of the three.",
      ko
        ? "READ COMMITTED 는 더티 읽기를 막아야 합니다."
        : "READ COMMITTED has to stop dirty reads.",
      ko
        ? "REPEATABLE READ 는 다시 읽은 줄이 달라지는 것까지 막아야 합니다. 팬텀은 남습니다."
        : "REPEATABLE READ also has to stop a row from changing when read again. Phantoms may remain.",
      ko
        ? "SERIALIZABLE 은 셋을 모두 막습니다. 하나씩 돌린 것과 같은 결과여야 하기 때문입니다."
        : "SERIALIZABLE stops all three, because the result has to match a one-at-a-time run.",
    ]),
    make(ko ? "PostgreSQL 이 막는 것" : "What PostgreSQL stops", postgres(), [
      ko
        ? "표는 '적어도 이만큼은 막으라'는 뜻입니다. PostgreSQL 은 실제로 얼마나 막는지 봅니다."
        : "The table is a minimum: stop at least this much. Now see how much PostgreSQL really stops.",
      ko
        ? "READ UNCOMMITTED 를 청해도 더티 읽기를 막습니다. READ COMMITTED 처럼 움직입니다."
        : "Ask for READ UNCOMMITTED and dirty reads are still stopped. It behaves like READ COMMITTED.",
      ko
        ? "READ COMMITTED 는 표준이 시킨 만큼만 막습니다."
        : "READ COMMITTED stops as much as the standard asks for, and no more.",
      ko
        ? "REPEATABLE READ 는 팬텀까지 막습니다. 스냅숏을 끝까지 쓰기 때문입니다."
        : "REPEATABLE READ stops phantoms too, because it keeps one snapshot to the end.",
      ko
        ? "SERIALIZABLE 도 셋을 모두 막습니다. 이 표만 보면 앞의 수준과 다를 것이 없어 보입니다."
        : "SERIALIZABLE stops all three as well. By this table alone, it looks no better than the last one.",
    ]),
    make(ko ? "표에 없는 두 현상" : "Two that are not in the table", beyond(), [
      ko
        ? "표에 없는 두 현상으로 다시 봅니다. 하나는 갱신 손실, 하나는 쓰기 스큐입니다."
        : "Now look at two problems that the table leaves out: the lost update and write skew.",
      ko
        ? "PostgreSQL 의 기본인 READ COMMITTED 는 둘 다 막지 않습니다."
        : "READ COMMITTED, the default in PostgreSQL, stops neither of them.",
      ko
        ? "MySQL 의 기본인 REPEATABLE READ 도 둘 다 막지 않습니다."
        : "REPEATABLE READ, the default in MySQL, stops neither of them either.",
      ko
        ? "이름이 같은 PostgreSQL 의 REPEATABLE READ 는 갱신 손실을 40001 로 막습니다."
        : "The level with the same name in PostgreSQL stops the lost update, with error 40001.",
      ko
        ? "쓰기 스큐까지 막는 것은 SERIALIZABLE 뿐입니다. 두 데이터베이스가 같습니다."
        : "Only SERIALIZABLE stops write skew as well, and that holds for both databases.",
    ]),
  ];
}

const LEVEL: Readonly<Record<Level, string>> = {
  RU: "READ UNCOMMITTED",
  RC: "READ COMMITTED",
  RR: "REPEATABLE READ",
  S: "SERIALIZABLE",
  PG_RC: "PostgreSQL READ COMMITTED",
  MY_RR: "MySQL REPEATABLE READ",
  PG_RR: "PostgreSQL REPEATABLE READ",
};
const PROBLEM: Readonly<Record<Problem, string>> = {
  dirty: "더티 읽기",
  nonrepeatable: "반복 불가능한 읽기",
  phantom: "팬텀",
  lost: "갱신 손실",
  skew: "쓰기 스큐",
};

export const describe = (s: NamesState): string =>
  `${s.now ? `보는 수준 ${LEVEL[s.now]}: ` : ""}${s.rows
    .map(
      (r) =>
        `${LEVEL[r.level]} ${r.stops === null ? "아직" : r.stops.length ? `${r.stops.map((p) => PROBLEM[p]).join(", ")} 막음` : "막는 것 없음"}`,
    )
    .join(" / ")}`;
