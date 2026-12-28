// 페이지 나누기 (DB-003). 잎이 꽉 차면 둘로 나누고 위에 칸을 하나 적는다. 맨 위까지 차면 그 위에 새 페이지가 생긴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  customerOf,
  heightOf,
  indexAfter,
  isLeaf,
  isOver,
  leavesOf,
  levelsOf,
  lowest,
  pathTo,
  put,
  sizeOf,
  splitOnce,
  type Page,
} from "../b-tree-levels/tree";

export interface SplitState {
  tree: Page;
  /** 넣을 주문. 아직 나무에 들어가지 않았으면 위에 떠 있다 */
  fresh: number;
  /** 내려오며 읽은 페이지 */
  read: readonly string[];
  /** 고치거나 새로 쓴 페이지 */
  wrote: readonly string[];
  /** 새로 생긴 페이지 */
  born: readonly string[];
  /** 위 페이지에 아직 칸을 적지 않은 새 페이지 */
  unwritten: string | null;
  /** 마지막 단계: 잎이 모두 같은 층인 것만 보인다 */
  leavesOnly: boolean;
  /** 이 시나리오에서 나무가 가장 높을 때의 층 수. 잎의 자리를 정하는 데 쓴다 */
  tallest: number;
}

const ids = (t: Page) => levelsOf(t).flat();
const shape = (p: Page) => (isLeaf(p) ? p.orders.join(" ") : p.kids.map((k) => k.id).join(" "));

/** 앞의 나무와 견주어 달라졌거나 새로 생긴 페이지 */
export const changedPages = (before: Page, after: Page) =>
  ids(after)
    .filter((p) => {
      const old = ids(before).find((x) => x.id === p.id);
      return !old || shape(old) !== shape(p);
    })
    .map((p) => p.id);
export const newPages = (before: Page, after: Page) =>
  ids(after)
    .filter((p) => !ids(before).some((x) => x.id === p.id))
    .map((p) => p.id);

/** 넣기 전, 넘친 채, 하나씩 나눈 뒤의 나무들 */
export function stagesOf(order: number) {
  const before = indexAfter(order - 1);
  const stages = [before, put(before, order)];
  while (ids(stages[stages.length - 1]).some(isOver))
    stages.push(splitOnce(stages[stages.length - 1]));
  return stages;
}

export const EASY = 12;
export const FULL = 8;
export const DEEP = 13;

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const ko = locale === "ko";
  const make = (order: number) => {
    const stages = stagesOf(order);
    const before = stages[0];
    const tallest = Math.max(...stages.map(heightOf));
    const path = pathTo(before, customerOf(order)).map((p) => p.id);
    return (
      caption: string,
      part: { stage: number; steps?: number; unwritten?: boolean; leavesOnly?: boolean },
    ): Frame<SplitState> => {
      const tree = stages[part.stage];
      const born = newPages(before, tree);
      const unwritten = part.unwritten ? born[0] : null;
      const wrote = part.stage === 0 ? [] : changedPages(before, tree);
      return {
        state: {
          tree,
          fresh: order,
          read: path.slice(0, part.steps ?? path.length),
          // 새 페이지의 칸을 아직 적지 않았으면 위 페이지는 그대로다
          wrote: unwritten ? wrote.filter((id) => id !== path[0]) : wrote,
          born,
          unwritten,
          leavesOnly: part.leavesOnly ?? false,
          tallest,
        },
        caption,
      };
    };
  };
  const easy = make(EASY);
  const full = make(FULL);
  const deep = make(DEEP);
  return [
    {
      label: ko ? "자리가 있으면" : "Room to spare",
      frames: [
        easy(
          ko
            ? "주문 열한 건의 색인에 36번 손님의 주문을 넣습니다."
            : "Into an index of eleven orders goes an order from customer 36.",
          { stage: 0, steps: 0 },
        ),
        easy(
          ko
            ? "찾을 때처럼 내려갑니다. 34부터인 넷째 칸입니다."
            : "We go down as if searching. It is the fourth slot, from 34.",
          { stage: 0, steps: 1 },
        ),
        easy(
          ko
            ? "잎에 빈칸이 하나 있습니다. 제자리는 34와 40 사이입니다."
            : "The leaf has one free slot. The right place is between 34 and 40.",
          { stage: 0 },
        ),
        easy(
          ko
            ? "40을 한 칸 밀고 36을 적었습니다. 고친 페이지는 하나입니다."
            : "40 moves over by one and 36 goes in. Only one page was changed.",
          { stage: 1 },
        ),
      ],
    },
    {
      label: ko ? "잎이 꽉 차면" : "A full leaf",
      frames: [
        full(
          ko
            ? "일곱 건이던 때로 돌아가 여덟째 주문, 30번 손님을 넣습니다."
            : "Back to seven orders. The eighth comes from customer 30.",
          { stage: 0, steps: 0 },
        ),
        full(
          ko
            ? "25부터인 잎으로 내려왔는데 세 칸이 모두 찼습니다."
            : "We reach the leaf from 25, and its three slots are all taken.",
          { stage: 0 },
        ),
        full(
          ko
            ? "30까지 네 항목이 되어 한 페이지에 다 담지 못합니다."
            : "With 30 there are four entries, too many for one page.",
          { stage: 1 },
        ),
        full(
          ko
            ? "반으로 나눕니다. 뒤의 둘은 새 페이지로 옮깁니다."
            : "The page is split in half. The last two move to a new page.",
          { stage: 2, unwritten: true },
        ),
        full(
          ko
            ? "위 페이지에 '34부터' 칸을 적습니다. 세 페이지를 썼습니다."
            : "The page above gets a slot, from 34. Three pages were written.",
          { stage: 2 },
        ),
      ],
    },
    {
      label: ko ? "맨 위까지 차면" : "Full to the top",
      frames: [
        deep(
          ko
            ? "열두 건이 되자 모든 페이지가 꽉 찼습니다. 28번 손님이 옵니다."
            : "With twelve orders every page is full. Now comes customer 28.",
          { stage: 0, steps: 0 },
        ),
        deep(
          ko
            ? "25부터인 잎이 넘칩니다. 여기까지는 앞과 같습니다."
            : "The leaf from 25 overflows. So far it is the same as before.",
          { stage: 1 },
        ),
        deep(
          ko
            ? "잎을 나누니 위에 칸이 하나 더 필요합니다. 맨 위도 넘칩니다."
            : "Splitting the leaf needs one more slot above, and the top page overflows too.",
          { stage: 2 },
        ),
        deep(
          ko
            ? "맨 위도 둘로 나누고, 둘을 가리킬 새 페이지를 그 위에 둡니다."
            : "The top page is split as well, and a new page above it points to the two halves.",
          { stage: 3 },
        ),
        deep(
          ko
            ? "세 층이 되었습니다. 위로 자라니 잎은 늘 모두 같은 층입니다."
            : "Now there are three levels. Growing upward keeps every leaf on the same level.",
          { stage: 3, steps: 0, leavesOnly: true },
        ),
      ],
    },
  ];
}

export function describe(s: SplitState): string {
  const text = levelsOf(s.tree)
    .map((level) =>
      level
        .map(
          (p) =>
            `[${isLeaf(p) ? p.orders.map(customerOf).join(" ") : p.kids.map(lowest).join(" ")}]`,
        )
        .join(" "),
    )
    .join(" / ");
  const placed = leavesOf(s.tree).some((l) => l.orders.includes(s.fresh));
  const over = ids(s.tree).filter(isOver);
  return `${customerOf(s.fresh)}번 ${placed ? "들어감" : "넣기 전"}, ${text}, 읽은 페이지 ${s.read.length}, 쓴 페이지 ${s.wrote.length}${over.length ? `, 넘친 페이지 ${over.map(sizeOf).join(" ")}칸` : ""}${s.unwritten ? ", 위에 아직 적지 않음" : ""}${s.leavesOnly ? ", 잎이 모두 같은 층" : ""}`;
}
