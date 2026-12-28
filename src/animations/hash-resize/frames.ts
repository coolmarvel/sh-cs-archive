// 늘리기 (DSA-006). 칸을 두 배로 늘려 모두 다시 놓는 방법과, 옛 표와 새 표를 함께 두고 조금씩 옮기는 방법.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  emptyTable,
  entryOf,
  put,
  slotOf,
  sumOf,
  tableOf,
  type Table,
} from "../hash-table-slots/hash";

export const SIX = ["pear", "lemon", "kiwi", "fig", "plum", "lime"] as const;
export const SEVENTH = "peach";
/** 네 칸에 셋까지만 채운다 */
export const FILL = 0.75;
export const FOUR = ["kiwi", "cherry", "fig", "lemon"] as const;

export interface ResizeState {
  kind: "all" | "bit";
  /** all 이면 하나뿐인 표, bit 이면 옛 표 */
  table: Table;
  /** bit 의 새 표 */
  next: Table | null;
  /** 이 단계에서 옮긴 키 */
  moved: readonly string[];
  /** 새로 넣거나 찾는 키 */
  key: string | null;
  found: "old" | "new" | null;
  /** 옛 표에서 앞의 몇 칸을 옮겼나 */
  done: number;
}

/** 칸을 두 배로 늘린 표. placed 에 든 키만 새 자리로 갔고 나머지는 아직 옛 자리에 있다 */
export function halfway(keys: readonly string[], placed: readonly string[], slots: number): Table {
  return keys.reduce<Table>(
    (table, key) => {
      const at = slotOf(sumOf(key), placed.includes(key) ? slots * 2 : slots);
      return table.map((chain, i) => (i === at ? [...chain, entryOf(key)] : chain));
    },
    emptyTable(slots * 2),
  );
}

/** 옛 표의 앞 done 칸을 새 표로 옮긴 모습 */
export function split(
  keys: readonly string[],
  fresh: readonly string[],
  slots: number,
  done: number,
) {
  const old = tableOf(
    keys.map((k) => entryOf(k)),
    slots,
  );
  const gone = old.slice(0, done).flat();
  return {
    old: old.map((chain, i) => (i < done ? [] : chain)) as Table,
    next: [...fresh.map((k) => entryOf(k)), ...gone].reduce(put, emptyTable(slots * 2)),
  };
}

export function scenarios(locale: Locale): Scenario<ResizeState>[] {
  const ko = locale === "ko";
  const f = (
    kind: ResizeState["kind"],
    table: Table,
    s: Partial<ResizeState>,
    caption: string,
  ): Frame<ResizeState> => ({
    state: { kind, table, next: null, moved: [], key: null, found: null, done: 0, ...s },
    caption,
  });
  const before = tableOf(
    SIX.map((k) => entryOf(k)),
    8,
  );
  const all = (placed: readonly string[], moved: readonly string[], caption: string) =>
    f("all", halfway(SIX, placed, 8), { moved, key: SEVENTH }, caption);
  const full = tableOf(
    [...SIX, SEVENTH].map((k) => entryOf(k)),
    16,
  );
  const bit = (
    done: number,
    fresh: readonly string[],
    s: Partial<ResizeState>,
    caption: string,
  ) => {
    const t = split(FOUR, fresh, 4, done);
    return f("bit", t.old, { next: t.next, done, ...s }, caption);
  };
  return [
    {
      label: ko ? "두 배로 늘리기" : "Twice the cells",
      frames: [
        f(
          "all",
          before,
          {},
          ko
            ? "칸 여덟에 키가 여섯 들었습니다. 이 표는 네 칸에 셋까지만 채우기로 했습니다."
            : "Eight cells hold six keys. This table may be filled only up to three out of four.",
        ),
        all(
          [],
          [],
          ko
            ? "일곱째 peach 를 넣으면 그 선을 넘습니다. 칸을 두 배인 열여섯으로 늘립니다."
            : "A seventh key, peach, would cross that line. So the cells double to sixteen.",
        ),
        all(
          ["pear"],
          ["pear"],
          ko
            ? "이제 16 으로 나눕니다. 40 인 pear 는 나머지가 8 이라 8번 칸으로 갑니다."
            : "Now we divide by 16. pear is 40, which leaves 8, so it moves to cell 8.",
        ),
        all(
          ["pear", "lemon", "kiwi"],
          ["lemon"],
          ko
            ? "59 인 lemon 은 11번으로 가고, 52 인 kiwi 는 4번 그대로입니다."
            : "lemon is 59 and moves to cell 11. kiwi is 52 and stays in cell 4.",
        ),
        all(
          ["pear", "lemon", "kiwi", "fig", "plum"],
          ["plum"],
          ko
            ? "6번 칸의 사슬이 갈라집니다. 22 인 fig 는 남고 62 인 plum 은 14번으로 갑니다."
            : "The chain in cell 6 splits. fig, at 22, stays, and plum, at 62, moves to cell 14.",
        ),
        f(
          "all",
          full,
          { key: SEVENTH, moved: [SEVENTH] },
          ko
            ? "peach 도 1번에 넣었습니다. 옮긴 키는 모두 바로 여덟 칸 뒤로만 갔습니다."
            : "peach goes into cell 1. Every key that moved went exactly eight cells further.",
        ),
      ],
    },
    {
      label: ko ? "조금씩 옮기기" : "Bit by bit",
      frames: [
        bit(
          0,
          [],
          {},
          ko
            ? "칸 넷이 다 찼습니다. 여덟 칸짜리 새 표를 만들되 한꺼번에 옮기지는 않습니다."
            : "Four cells are full. We make a new table of eight, but do not move all at once.",
        ),
        bit(
          1,
          ["pear"],
          { key: "pear", moved: ["kiwi"], found: "new" },
          ko
            ? "pear 를 새 표에 넣습니다. 하는 김에 옛 0번 칸의 kiwi 를 옮겨 둡니다."
            : "pear goes into the new table. While at it, we also move old cell 0, which is kiwi.",
        ),
        bit(
          2,
          ["pear"],
          { key: "lemon", moved: ["cherry"], found: "old" },
          ko
            ? "lemon 을 찾는 김에 옛 1번 칸을 옮깁니다. lemon 은 아직 옛 3번 칸에 있습니다."
            : "While looking for lemon, we move old cell 1. lemon itself is still in old cell 3.",
        ),
        bit(
          3,
          ["pear"],
          { key: "kiwi", moved: ["fig"], found: "new" },
          ko
            ? "kiwi 를 찾습니다. 옛 0번 칸은 이미 옮겼으니 새 표에서 봅니다. 옛 2번도 옮깁니다."
            : "Now kiwi. Old cell 0 was moved already, so we look in the new table. Old cell 2 moves.",
        ),
        bit(
          4,
          ["pear"],
          { moved: ["lemon"] },
          ko
            ? "마지막 칸까지 옮기면 옛 표를 버립니다. 한 번에 오래 멈춘 일은 없었습니다."
            : "Once the last cell has moved, the old table goes. At no point was there a long stop.",
        ),
      ],
    },
  ];
}

export function describe(s: ResizeState): string {
  const cells = (t: Table) =>
    t
      .map((c, i) => (c.length ? `${i} ${c.map((e) => e.key).join("-")}` : null))
      .filter(Boolean)
      .join(", ") || "empty";
  const next = s.next ? `, new table of ${s.next.length}: ${cells(s.next)}` : "";
  return `table of ${s.table.length}: ${cells(s.table)}${next}${s.key ? `, key ${s.key}` : ""}${s.found ? ` in the ${s.found} table` : ""}`;
}
