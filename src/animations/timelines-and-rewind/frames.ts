// 승격할 때 갈라지는 타임라인, 갈라진 곳 앞에 있는 서버, 지나친 서버를 되감기 (DB-008).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { common, follow, rewind, type Entry, type Log } from "./split";

export type NodeName =
  "primary" | "standby" | "oldPrimary" | "newPrimary" | "otherStandby" | "newStandby";
export interface NodeView {
  name: NodeName;
  on: boolean;
  log: Log;
}
export interface SplitState {
  top: NodeView;
  bottom: NodeView;
  /** 갈라진 곳: 앞에서 몇째 기록 뒤인가. 아직 갈라지지 않았으면 null */
  split: number | null;
  /** 지금 올라가거나 비교하는 것 */
  act:
    | { kind: "none" }
    | { kind: "compare"; slot: number }
    | { kind: "files" }
    | { kind: "history" }
    | { kind: "crossing"; slot: number }
    | { kind: "refused" }
    | { kind: "copy"; slots: readonly number[] };
  /** 되감기에서만: 페이지 줄과 체크포인트의 자리, 바꿔야 할 페이지 */
  pages: { checkpoint: number | null; changed: readonly number[] } | null;
}

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: SplitState[], captions: string[]): Scenario<SplitState> => ({
    label,
    frames: captions.map((caption, i): Frame<SplitState> => ({ state: states[i], caption })),
  });
  const one = (...orders: number[]): Entry[] => orders.map((order) => ({ order, line: 1 }));
  const two = (order: number): Entry => ({ order, line: 2 });
  const node = (name: NodeName, log: Log, on = true): NodeView => ({ name, on, log });
  const none = { kind: "none" } as const;

  const old = one(1, 2, 3);
  const fresh = [...one(1, 2), two(4)];
  const at = common(old, fresh);

  const forks: SplitState[] = [
    {
      top: node("primary", old),
      bottom: node("standby", one(1, 2)),
      split: null,
      act: none,
      pages: null,
    },
    {
      top: node("oldPrimary", old, false),
      bottom: node("newPrimary", one(1, 2)),
      split: at,
      act: none,
      pages: null,
    },
    {
      top: node("oldPrimary", old, false),
      bottom: node("newPrimary", fresh),
      split: at,
      act: none,
      pages: null,
    },
    {
      top: node("oldPrimary", old, false),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "compare", slot: at },
      pages: null,
    },
    {
      top: node("oldPrimary", old, false),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "files" },
      pages: null,
    },
  ];

  const behind = one(1);
  const upto = follow(behind, fresh, at);
  const joins: SplitState[] = [
    {
      top: node("otherStandby", behind),
      bottom: node("newPrimary", fresh),
      split: at,
      act: none,
      pages: null,
    },
    {
      top: node("otherStandby", behind),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "history" },
      pages: null,
    },
    {
      top: node("otherStandby", upto),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "crossing", slot: 1 },
      pages: null,
    },
    {
      top: node("otherStandby", follow(upto, fresh)),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "crossing", slot: 2 },
      pages: null,
    },
  ];

  const back = rewind(old, fresh, 1);
  const rewinds: SplitState[] = [
    {
      top: node("oldPrimary", old),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "refused" },
      pages: { checkpoint: null, changed: [] },
    },
    {
      top: node("oldPrimary", old, false),
      bottom: node("newPrimary", fresh),
      split: at,
      act: none,
      pages: { checkpoint: 1, changed: [] },
    },
    {
      top: node("oldPrimary", old, false),
      bottom: node("newPrimary", fresh),
      split: at,
      act: none,
      pages: { checkpoint: 1, changed: back.pages },
    },
    {
      top: node("oldPrimary", back.log, false),
      bottom: node("newPrimary", fresh),
      split: at,
      act: { kind: "copy", slots: back.pages },
      pages: { checkpoint: 1, changed: back.pages },
    },
    {
      top: node("newStandby", back.log),
      bottom: node("newPrimary", fresh),
      split: at,
      act: none,
      pages: { checkpoint: 1, changed: [] },
    },
  ];

  return [
    make(ko ? "갈라지는 곳" : "Where it splits", forks, [
      ko
        ? "두 서버의 로그는 모두 타임라인 1입니다. 주문 3은 아직 건너가지 않았습니다."
        : "The log of both servers is on timeline 1. Order 3 has not crossed yet.",
      ko
        ? "주 서버를 잃어 대기 서버를 승격합니다. 받은 곳인 주문 2 뒤에서 타임라인 2가 시작됩니다."
        : "The primary is lost and the standby promoted. Timeline 2 starts where it had got to, after order 2.",
      ko
        ? "새 주 서버가 받은 주문 4는 타임라인 2에 적힙니다."
        : "Order 4, taken by the new primary, is written on timeline 2.",
      ko
        ? "이제 로그의 같은 자리에 서로 다른 주문이 있습니다. 위치만으로는 구분되지 않습니다."
        : "Now the same place in the log holds different orders. The position alone cannot tell them apart.",
      ko
        ? "타임라인 번호는 로그 파일 이름의 맨 앞에 들어갑니다. 그래서 서로 덮어쓰지 않습니다."
        : "The timeline number comes first in the name of a log file, so neither overwrites the other.",
    ]),
    make(ko ? "갈라진 곳 앞에 있으면" : "Before the split", joins, [
      ko
        ? "주문 1까지만 받은 다른 대기 서버가 있습니다. 이제 새 주 서버에 붙입니다."
        : "Another standby has received only order 1. Now it is pointed at the new primary.",
      ko
        ? "먼저 이력 파일을 받습니다. 타임라인 2가 어디서 갈라졌는지 적혀 있습니다."
        : "First it gets the history file, which says where timeline 2 split off.",
      ko
        ? "갈라진 곳까지는 타임라인 1의 로그로 이어 받습니다. 주문 2가 들어옵니다."
        : "Up to the split it goes on with the log of timeline 1, and receives order 2.",
      ko
        ? "거기서 타임라인 2로 옮겨 탑니다. 사본을 새로 뜨지 않고도 새 주 서버를 따라갑니다."
        : "There it switches to timeline 2. It follows the new primary without a new copy.",
    ]),
    make(ko ? "지나쳤으면 되감기" : "Rewinding", rewinds, [
      ko
        ? "옛 주 서버는 갈라진 곳을 지나 주문 3까지 갔습니다. 그대로 붙이면 이을 수 없습니다."
        : "The old primary went past the split, to order 3. Just pointing it at the new one does not work.",
      ko
        ? "끄고 pg_rewind 를 돌립니다. 갈라지기 전의 마지막 체크포인트부터 찾습니다."
        : "It is shut down, and pg_rewind first finds the last checkpoint before the split.",
      ko
        ? "그 뒤로 옛 주 서버의 로그에 적힌 페이지를 모읍니다. 페이지 2와 3입니다."
        : "Then it collects the pages named in the old primary's log since then: pages 2 and 3.",
      ko
        ? "그 두 페이지와 새 로그를 새 주 서버에서 베껴 옵니다. 주문 3은 여기서 사라집니다."
        : "Those two pages and the new log are copied from the new primary. Order 3 disappears here.",
      ko
        ? "켜면 체크포인트부터 새 로그를 다시 합니다. 이제 새 주 서버를 따라가는 대기 서버입니다."
        : "Once started, it replays the new log from the checkpoint. Now it is a standby of the new primary.",
    ]),
  ];
}

export const NODE_NAMES: Record<Locale, Record<NodeName, string>> = {
  ko: {
    primary: "주 서버",
    standby: "대기 서버",
    oldPrimary: "옛 주 서버",
    newPrimary: "새 주 서버",
    otherStandby: "다른 대기 서버",
    newStandby: "새 대기 서버",
  },
  en: {
    primary: "primary",
    standby: "standby",
    oldPrimary: "old primary",
    newPrimary: "new primary",
    otherStandby: "other standby",
    newStandby: "new standby",
  },
};

export function describe(s: SplitState): string {
  const node = (n: NodeView) =>
    `${NODE_NAMES.ko[n.name]}${n.on ? "" : "(꺼짐)"} ${n.log.map((e) => `주문 ${e.order}(타임라인 ${e.line})`).join(" ")}`;
  const act = {
    none: null,
    compare: "같은 자리에 다른 기록",
    files: "파일 이름 앞의 번호가 다름",
    history: "이력 파일을 받음",
    crossing: "로그가 올라감",
    refused: "거절당함",
    copy: "페이지와 로그를 베껴 옴",
  }[s.act.kind];
  return [
    node(s.top),
    node(s.bottom),
    s.split === null ? "갈라지지 않음" : `${s.split}번째 기록 뒤에서 갈라짐`,
    s.pages?.checkpoint ? `체크포인트는 ${s.pages.checkpoint}번째 기록 뒤` : null,
    s.pages?.changed.length ? `바꿀 페이지 ${s.pages.changed.map((p) => p + 1).join(", ")}` : null,
    act,
  ]
    .filter(Boolean)
    .join(" / ");
}
