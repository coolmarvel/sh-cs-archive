// 견주는 정렬의 아래 한계 (DSA-005). 물음 하나는 남은 차례를 둘로 가를 뿐이다. 셋을 세우는 나무와 필요한 물음의 수.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Name = "A" | "B" | "C";
/** 물음 하나. left 가 right 보다 작은가 */
export interface Ask {
  left: Name;
  right: Name;
  yes: Tree;
  no: Tree;
}
/** 잎은 작은 것부터 적은 차례다 */
export type Tree = Ask | string;

export const TREE: Ask = {
  left: "A",
  right: "B",
  yes: {
    left: "B",
    right: "C",
    yes: "ABC",
    no: { left: "A", right: "C", yes: "ACB", no: "CAB" },
  },
  no: {
    left: "A",
    right: "C",
    yes: "BAC",
    no: { left: "B", right: "C", yes: "BCA", no: "CBA" },
  },
};

/** 나무의 마디를 주소로 펼친다. 주소는 예면 Y, 아니면 N 을 이어 적는다 */
export interface Spot {
  path: string;
  depth: number;
  /** 물음의 글이나 잎의 차례 */
  text: string;
  leaf: boolean;
  /** 이 마디 아래의 잎들 */
  leaves: string[];
}
export function spotsOf(tree: Tree, path = ""): Spot[] {
  if (typeof tree === "string")
    return [{ path, depth: path.length, text: tree, leaf: true, leaves: [tree] }];
  const yes = spotsOf(tree.yes, `${path}Y`);
  const no = spotsOf(tree.no, `${path}N`);
  const leaves = [...yes, ...no].filter((s) => s.leaf).map((s) => s.text);
  return [
    { path, depth: path.length, text: `${tree.left} < ${tree.right}`, leaf: false, leaves },
    ...yes,
    ...no,
  ];
}
export const SPOTS = spotsOf(TREE);
export const LEAVES = SPOTS.filter((s) => s.leaf).map((s) => s.text);

/** 값을 넣고 나무를 따라간 길 */
export function walk(values: Record<Name, number>): string {
  let at: Tree = TREE;
  let path = "";
  while (typeof at !== "string") {
    const yes: boolean = values[at.left] < values[at.right];
    path += yes ? "Y" : "N";
    at = yes ? at.yes : at.no;
  }
  return path;
}

/** n 장을 세우는 차례의 수와, 그것을 다 가르는 데 필요한 가장 적은 물음의 수 */
export function ordersOf(n: number): number {
  let orders = 1;
  for (let i = 2; i <= n; i++) orders *= i;
  return orders;
}
export function questionsFor(n: number): number {
  let k = 0;
  while (2 ** k < ordersOf(n)) k++;
  return k;
}

export const VALUES: Record<Name, number> = { A: 30, B: 10, C: 20 };

export type BoundState =
  | {
      view: "tree";
      /** 보이는 물음의 층 수 */
      asked: number;
      /** 지금까지 따라온 길. 따라가는 중이 아니면 null */
      path: string | null;
      /** 강조할 잎 */
      leaves: readonly string[];
    }
  | { view: "table"; rows: readonly number[] };

export function scenarios(locale: Locale): Scenario<BoundState>[] {
  const ko = locale === "ko";
  const tree = (
    asked: number,
    caption: string,
    leaves: readonly string[] = [],
    path: string | null = null,
  ): Frame<BoundState> => ({ state: { view: "tree", asked, path, leaves }, caption });
  const table = (rows: readonly number[], caption: string): Frame<BoundState> => ({
    state: { view: "table", rows },
    caption,
  });
  const path = walk(VALUES);
  const under = (p: string) => SPOTS.find((s) => s.path === p)!.leaves;
  return [
    {
      label: ko ? "물음의 나무" : "A tree of questions",
      frames: [
        tree(
          0,
          ko
            ? "세 장 A, B, C 를 작은 것부터 놓는 차례는 여섯 가지입니다. 어느 것이 답일까요?"
            : "Three cards, A, B and C, can be put in order in six ways. Which one is the answer?",
          LEAVES,
        ),
        tree(
          1,
          ko
            ? "'A 가 B 보다 작은가?' 를 묻습니다. 예면 왼쪽 셋, 아니면 오른쪽 셋이 남습니다."
            : "We ask: is A smaller than B? If yes, the three on the left remain; if no, those on the right.",
        ),
        tree(
          2,
          ko
            ? "한 번 더 물으면 셋이 하나와 둘로 갈립니다. 운이 좋으면 두 번에 끝납니다."
            : "One more question splits three into one and two. With luck, we are done after two.",
          ["ABC", "BAC"],
        ),
        tree(
          3,
          ko
            ? "둘이 남은 곳은 한 번 더 물어야 합니다. 그래서 많을 때는 세 번입니다."
            : "Where two are left, we have to ask once more. So the most it can take is three.",
          LEAVES,
        ),
      ],
    },
    {
      label: ko ? "따라가 보기" : "Following one path",
      frames: [
        tree(
          3,
          ko
            ? "A 는 30, B 는 10, C 는 20 이라고 하고 맨 위의 물음부터 따라가 봅니다."
            : "Say A is 30, B is 10 and C is 20. We start at the question on top.",
          [],
          "",
        ),
        tree(
          3,
          ko
            ? "30 은 10 보다 작지 않습니다. '아니오' 쪽으로 가고 왼쪽 셋은 버립니다."
            : "30 is not smaller than 10. We take the 'no' branch and drop the three on the left.",
          under(path.slice(0, 1)),
          path.slice(0, 1),
        ),
        tree(
          3,
          ko
            ? "A 의 30 은 C 의 20 보다 작지 않습니다. 또 '아니오' 쪽으로 가서 둘이 남습니다."
            : "A, 30, is not smaller than C, 20. Another 'no', and two orders are left.",
          under(path.slice(0, 2)),
          path.slice(0, 2),
        ),
        tree(
          3,
          ko
            ? "B 의 10 은 C 의 20 보다 작습니다. 답은 B, C, A 이고 세 번 물었습니다."
            : "B, 10, is smaller than C, 20. The answer is B, C, A, after three questions.",
          under(path),
          path,
        ),
      ],
    },
    {
      label: ko ? "장수가 늘면" : "With more cards",
      frames: [
        table(
          [2],
          ko
            ? "두 장은 차례가 두 가지입니다. 한 번 물으면 갈립니다."
            : "Two cards have two orders. One question tells them apart.",
        ),
        table(
          [2, 3],
          ko
            ? "세 장은 여섯 가지입니다. 두 번 물으면 넷까지만 갈리니 세 번이 필요합니다."
            : "Three cards have six. Two questions tell only four apart, so we need three.",
        ),
        table(
          [2, 3, 4],
          ko
            ? "네 장은 스물네 가지입니다. 네 번이면 열여섯까지라서 다섯 번이 필요합니다."
            : "Four cards have 24. Four questions tell only 16 apart, so we need five.",
        ),
        table(
          [2, 3, 4, 8],
          ko
            ? "여덟 장이면 4만 가지가 넘고 열여섯 번이 필요합니다. 차례의 수는 아주 빨리 늡니다."
            : "Eight cards have over 40,000, and need 16 questions. The number of orders grows very fast.",
        ),
      ],
    },
  ];
}

export function describe(s: BoundState): string {
  if (s.view === "table")
    return s.rows
      .map((n) => `${n} cards, ${ordersOf(n)} orders, at least ${questionsFor(n)} questions`)
      .join("; ");
  const spots = SPOTS.filter((x) => x.leaf || x.depth < s.asked);
  const path = s.path === null ? "" : `, path ${s.path || "at the top"}`;
  return `${spots.map((x) => x.text).join(", ")}${path}, marked: ${s.leaves.join(" ") || "none"}`;
}
