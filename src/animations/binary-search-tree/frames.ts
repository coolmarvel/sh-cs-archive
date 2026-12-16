// 이진 탐색 트리 장면의 프레임 (DSA-009). tree.ts 의 엔진을 실제로 돌리며 단계를 쌓는다. 견주기 한 번, 잇기 한 번,
// 레드블랙의 색 바꾸기와 회전 한 번이 각각 한 단계다. 자바로 치면 TreeMap 의 노드들을 단계마다 깊은 복사한 스냅숏 List 다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  heightOf,
  inorder,
  insertPlain,
  insertRedBlack,
  minOf,
  shapeOf,
  unlink,
  walk,
  type FixStep,
  type Tree,
  type TreeNode,
} from "./tree";

export const SCENARIOS = ["search", "remove", "sorted", "redblack"] as const;
export type BstScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<BstScenario, string>> = {
  ko: { search: "찾기와 넣기", remove: "지우기", sorted: "정렬된 입력", redblack: "레드블랙" },
  en: {
    search: "Find and insert",
    remove: "Delete",
    sorted: "Sorted input",
    redblack: "Red-black",
  },
};

/** 찾기와 넣기, 지우기 시나리오의 처음 나무를 만드는 차례 */
export const BASE: readonly number[] = [50, 30, 70, 20, 40, 60, 80];
export const SORTED: readonly number[] = [10, 20, 30, 40, 50, 60];
/** 같은 여섯 키를 가운데부터 넣는 차례 */
export const BALANCED: readonly number[] = [40, 20, 60, 10, 30, 50];
/** 회전 한 번, 색만 바꾸기, 회전 두 번이 모두 나오는 차례 */
export const REDBLACK: readonly number[] = [10, 20, 30, 40, 35, 50];

/** 시나리오마다 가로 자리(키의 차례). 자리는 키로 정해 회전해도 가로로는 움직이지 않는다 */
export const SLOTS: Record<BstScenario, readonly number[]> = {
  search: [20, 30, 40, 45, 50, 60, 65, 70, 80],
  remove: [20, 30, 40, 50, 60, 65, 70, 80],
  sorted: SORTED,
  redblack: [10, 20, 30, 35, 40, 50],
};

// 코드 패널은 한 줄 38자 안. search 와 sorted 는 레슨 Bst.java 의 add, remove 는 remove, redblack 은 TreeMap 의
// fixAfterInsertion 에서 부모가 조부모의 오른쪽 자식인 갈래다 (왼쪽 갈래는 left 와 right 를 바꾼 것)
export const ADD_CODE: readonly string[] = [
  "Node p = root, parent = null;",
  "int cmp = 0;",
  "while (p != null) {",
  "  cmp = key.compareTo(p.key);",
  "  if (cmp == 0) return p;",
  "  parent = p;",
  "  p = cmp < 0 ? p.left : p.right;",
  "}",
  "Node node = new Node(key, parent);",
  "if (parent == null) root = node;",
  "else if (cmp < 0) parent.left = node;",
  "else parent.right = node;",
];
export const REMOVE_CODE: readonly string[] = [
  "Node p = find(key);",
  "if (p.left != null",
  "    && p.right != null) {",
  "  Node s = p.right;",
  "  while (s.left != null) s = s.left;",
  "  p.key = s.key;",
  "  p = s;",
  "}",
  "Node child = p.left != null",
  "    ? p.left : p.right;",
  "if (child != null)",
  "  child.parent = p.parent;",
  "if (p.parent == null) root = child;",
  "else if (p == p.parent.left)",
  "  p.parent.left = child;",
  "else p.parent.right = child;",
];
export const FIX_CODE: readonly string[] = [
  "x.color = RED;",
  "while (x != root",
  "    && x.parent.color == RED) {",
  "  Node p = x.parent, g = p.parent;",
  "  Node y = g.left;",
  "  if (colorOf(y) == RED) {",
  "    p.color = BLACK;",
  "    y.color = BLACK;",
  "    g.color = RED;",
  "    x = g;",
  "  } else {",
  "    if (x == p.left) {",
  "      x = p;",
  "      rotateRight(x);",
  "      p = x.parent;",
  "    }",
  "    p.color = BLACK;",
  "    g.color = RED;",
  "    rotateLeft(g);",
  "  }",
  "}",
  "root.color = BLACK;",
];
export const CODE: Record<BstScenario, readonly string[]> = {
  search: ADD_CODE,
  remove: REMOVE_CODE,
  sorted: ADD_CODE,
  redblack: FIX_CODE,
};

export interface NodeView {
  id: number;
  key: number;
  depth: number;
  /** 부모 노드의 id. 뿌리는 null */
  parent: number | null;
  red: boolean;
}

export type Mark = "p" | "s" | "x" | "g" | "y" | "floor" | "ceiling";

export interface BstState {
  scenario: BstScenario;
  phase: string;
  /** 맨 위 왼쪽에 쓰는 지금 연산 */
  call: string;
  /** 중위 순회 차례의 노드 */
  nodes: NodeView[];
  shape: string;
  height: number;
  /** 이 연산에서 견준 횟수. 연산이 없는 단계와, 고치기만 보이는 레드블랙 시나리오는 null */
  compares: number | null;
  /** 정렬된 입력 시나리오: 넣으며 견준 횟수의 합 */
  total: number | null;
  /** 이름표가 붙은 노드 (id) */
  marks: Partial<Record<Mark, number>>;
  /** 강조할 간선: 아래쪽 노드의 id */
  path: number[];
  /** 찾다가 멈춘 빈자리 */
  ghost: { key: number; depth: number; parent: number } | null;
  chip: Chip | null;
}

export type Chip =
  | "found"
  | "missing"
  | "added"
  | "leaf"
  | "one"
  | "two"
  | "copied"
  | "linked"
  | "cut"
  | "chain"
  | "bushy"
  | "recolor"
  | "outer"
  | "inner"
  | "uneven"
  | "up"
  | "ok";

type Text = Record<Locale, string>;

/** 숫자를 한국어로 읽을 때 받침이 있으면 첫째 조사, 없으면 둘째 조사 (0 은 십과 영, 1, 3, 6, 7, 8 이 받침) */
export function josa(n: number, withFinal: string, without: string): string {
  const d = Math.abs(n) % 10;
  return `${n} ${d === 0 || [1, 3, 6, 7, 8].includes(d) ? withFinal : without}`;
}

const viewOf = (tree: Tree): NodeView[] =>
  inorder(tree.root).map(({ node, depth }) => ({
    id: node.id,
    key: node.key,
    depth,
    parent: node.parent?.id ?? null,
    red: node.red,
  }));

/** 장면 요약 (스크린 리더, e2e): "attach add(65) | 50(30(20 40) 70) | p=60 | h=4 cmp=3 | added" */
export function stateLine(s: BstState): string {
  const marks = (Object.entries(s.marks) as [Mark, number][])
    .map(([k, id]) => `${k}=${s.nodes.find((n) => n.id === id)?.key ?? "?"}`)
    .join(" ");
  const cmp = s.compares === null ? "" : ` cmp=${s.compares}`;
  const total = s.total === null ? "" : ` total=${s.total}`;
  return `${s.phase} ${s.call} | ${s.shape} | ${marks || "-"} | h=${s.height}${cmp}${total} | ${s.chip ?? "-"}`;
}

class Recorder {
  readonly frames: Frame<BstState>[] = [];
  readonly tree: Tree = { root: null };
  call = "-";
  compares: number | null = null;
  total: number | null = null;
  constructor(
    readonly scenario: BstScenario,
    readonly locale: Locale,
  ) {}

  push(
    phase: string,
    line: number | undefined,
    text: Text,
    extra: Partial<Pick<BstState, "marks" | "path" | "ghost" | "chip">> = {},
  ): void {
    this.frames.push({
      line,
      caption: text[this.locale],
      state: {
        scenario: this.scenario,
        phase,
        call: this.call,
        nodes: viewOf(this.tree),
        shape: shapeOf(this.tree.root, this.scenario === "redblack"),
        height: heightOf(this.tree.root),
        compares: this.compares,
        total: this.total,
        marks: extra.marks ?? {},
        path: extra.path ?? [],
        ghost: extra.ghost ?? null,
        chip: extra.chip ?? null,
      },
    });
  }

  /** 뿌리에서 내려가며 견주기 한 번에 한 단계. 찾은 노드나 마지막으로 들른 노드를 돌려준다 */
  descend(key: number, foundText: (n: number) => Text): TreeNode {
    const visits = walk(this.tree, key);
    let count = 0;
    const path: number[] = [];
    visits.forEach(({ node, cmp }, i) => {
      this.compares = ++count;
      if (i > 0) path.push(node.id);
      if (cmp === 0) {
        this.push("hit", 5, foundText(count), {
          marks: { p: node.id },
          path: [...path],
          chip: "found",
        });
        return;
      }
      const next = cmp < 0 ? node.left : node.right;
      const ghost = next ? null : { key, depth: i + 1, parent: node.id };
      const end: Text = next
        ? { ko: "", en: "" }
        : {
            ko: ` 그 자리가 비어 있어 여기서 멈춥니다.`,
            en: ` That spot is empty, so the walk stops here.`,
          };
      const dir: Text =
        cmp < 0
          ? {
              ko: `${josa(key, "은", "는")} ${node.key} 보다 작습니다. 왼쪽으로 갑니다.`,
              en: `${key} is smaller than ${node.key}, so go left.`,
            }
          : {
              ko: `${josa(key, "은", "는")} ${node.key} 보다 큽니다. 오른쪽으로 갑니다.`,
              en: `${key} is larger than ${node.key}, so go right.`,
            };
      this.push(
        cmp < 0 ? "left" : "right",
        7,
        { ko: dir.ko + end.ko, en: dir.en + end.en },
        {
          marks: { p: node.id },
          path: [...path],
          ghost,
        },
      );
    });
    return (visits.at(-1) as { node: TreeNode }).node;
  }
}

function searchScenario(r: Recorder): void {
  for (const k of BASE) insertPlain(r.tree, k);
  r.call = "-";
  r.push("start", 1, {
    ko: "키 일곱 개의 이진 탐색 트리입니다. 어느 노드를 골라도 왼쪽 아래의 키는 모두 그보다 작고 오른쪽 아래의 키는 모두 큽니다. 찾기는 뿌리에서 시작합니다.",
    en: "A binary search tree of seven keys. Pick any node: every key below it on the left is smaller and every key below it on the right is larger. A search starts at the root.",
  });

  r.call = "find(60)";
  r.descend(60, (n) => ({
    ko: `60 을 찾았습니다. 키 일곱 개 가운데 ${n}개와만 견주었습니다. 한 번 견줄 때마다 한쪽 아래가 통째로 빠집니다.`,
    en: `Found 60 after comparing with only ${n} of the seven keys. Each comparison rules out one whole side.`,
  }));

  r.call = "add(65)";
  const last = r.descend(65, () => ({ ko: "", en: "" }));
  const added = insertPlain(r.tree, 65) as TreeNode;
  r.push(
    "attach",
    12,
    {
      ko: `멈춘 빈자리가 곧 넣을 자리입니다. 65 를 ${last.key} 의 오른쪽 자식으로 잇습니다. 다른 노드는 하나도 움직이지 않았고 높이는 4 가 되었습니다.`,
      en: `The empty spot where the walk stopped is where the key goes. Link 65 as the right child of ${last.key}. No other node moved, and the height is now 4.`,
    },
    { marks: { p: added.id }, path: [70, 60, 65], chip: "added" },
  );

  r.call = "find(45)";
  r.descend(45, () => ({ ko: "", en: "" }));
  r.push(
    "miss",
    8,
    {
      ko: "45 는 없습니다. 그런데 지나온 길에 이웃이 있습니다. 마지막으로 오른쪽으로 꺾은 40 이 45 이하에서 가장 큰 키(floorKey), 마지막으로 왼쪽으로 꺾은 50 이 45 이상에서 가장 작은 키(ceilingKey)입니다.",
      en: "45 is not there, but its neighbors are on the path. The last node where we turned right, 40, is the largest key at most 45 (floorKey), and the last node where we turned left, 50, is the smallest key at least 45 (ceilingKey).",
    },
    { marks: { floor: 40, ceiling: 50 }, path: [30, 40], chip: "missing" },
  );
}

function removeScenario(r: Recorder): void {
  for (const k of [...BASE, 65]) insertPlain(r.tree, k);
  const at = (key: number) => walk(r.tree, key).at(-1)!.node;
  r.push("start", 1, {
    ko: "앞 시나리오에서 65 까지 넣은 나무입니다. 자식이 없는 20, 하나인 30, 둘인 50 을 차례로 지웁니다.",
    en: "The tree from the first scenario, with 65 added. We delete 20 (no child), then 30 (one child), then 50 (two children).",
  });

  const simple = (key: number, chip: Chip, before: Text, after: Text) => {
    r.call = `remove(${key})`;
    r.compares = walk(r.tree, key).length;
    const p = at(key);
    const child = p.left ?? p.right;
    r.push("pick", 9, before, {
      marks: { p: p.id },
      path: child ? [p.id, child.id] : [p.id],
      chip,
    });
    unlink(r.tree, p);
    r.push("unlink", 15, after, {
      path: child ? [child.id] : [],
      chip: child ? "linked" : "cut",
    });
  };
  simple(
    20,
    "leaf",
    {
      ko: "20 은 자식이 없습니다. 그래서 대신 이을 child 는 null 입니다.",
      en: "20 has no child, so the child to link in its place is null.",
    },
    {
      ko: "부모 30 의 왼쪽을 null 로 바꾸면 끝입니다.",
      en: "Set the left link of its parent 30 to null, and it is gone.",
    },
  );
  simple(
    30,
    "one",
    {
      ko: "이제 30 은 오른쪽 자식 40 하나뿐입니다. 40 이 이끄는 하위 트리는 통째로 50 보다 작으므로 30 의 자리에 그대로 올 수 있습니다.",
      en: "30 now has a single child, 40. Everything under 40 is smaller than 50, so that subtree can take the place of 30 as it is.",
    },
    {
      ko: "부모 50 의 왼쪽을 40 으로 잇습니다. 40 은 한 층 올라왔고 가로 차례는 그대로입니다.",
      en: "Link the left side of its parent 50 to 40. 40 moves up one level and the left-to-right order stays the same.",
    },
  );

  r.call = "remove(50)";
  r.compares = 1;
  const p = at(50);
  r.push(
    "two",
    2,
    {
      ko: "50 은 자식이 둘입니다. 떼어 내면 하위 트리가 둘 남는데 부모 쪽 자리는 하나뿐입니다. 대신 다음으로 큰 키를 찾아 자리를 채웁니다.",
      en: "50 has two children. Cutting it out would leave two subtrees for one spot, so fill the spot with the next larger key instead.",
    },
    { marks: { p: p.id }, chip: "two" },
  );
  r.push(
    "succ",
    4,
    {
      ko: "오른쪽 하위 트리로 한 번 내려갑니다. 여기 있는 키는 모두 50 보다 큽니다.",
      en: "Step once into the right subtree. Every key here is larger than 50.",
    },
    { marks: { p: p.id, s: 70 }, path: [70] },
  );
  const s = minOf(p.right as TreeNode);
  r.push(
    "succ",
    5,
    {
      ko: "왼쪽이 없을 때까지 왼쪽으로만 갑니다. 60 이 오른쪽에서 가장 작은 키, 곧 50 의 후속자입니다.",
      en: "Keep going left until there is no left child. 60 is the smallest key on the right, the successor of 50.",
    },
    { marks: { p: p.id, s: s.id }, path: [70, 60] },
  );
  p.key = s.key;
  r.push(
    "copy",
    6,
    {
      ko: "후속자의 키를 지울 자리에 베낍니다. 50 과 60 사이에는 키가 없으니 차례가 깨지지 않습니다. 잠깐 60 이 둘입니다.",
      en: "Copy the key of the successor into the spot. There is no key between 50 and 60, so the order holds. For a moment there are two 60s.",
    },
    { marks: { p: p.id, s: s.id }, path: [70, 60], chip: "copied" },
  );
  r.push(
    "switch",
    7,
    {
      ko: "이제 지울 노드는 원래 60 이 있던 노드입니다. 후속자는 왼쪽 자식이 없으므로 자식이 많아야 하나이고, 앞의 쉬운 경우로 바뀌었습니다.",
      en: "Now the node to remove is the one that held 60. A successor has no left child, so it has at most one child, and we are back to the easy case.",
    },
    { marks: { p: s.id }, path: [60, 65], chip: "one" },
  );
  unlink(r.tree, s);
  r.push(
    "unlink",
    15,
    {
      ko: "하나뿐인 자식 65 를 70 의 왼쪽에 잇습니다. 지우기가 끝났습니다.",
      en: "Link its only child 65 as the left child of 70. The deletion is complete.",
    },
    { path: [65], chip: "linked" },
  );
  r.call = "-";
  r.compares = null;
  r.push("end", undefined, {
    ko: "중위 순회는 40, 60, 65, 70, 80 으로 여전히 정렬되어 있습니다. 세 경우 모두 고친 링크와 키는 뿌리에서 내려간 길 하나 위에만 있습니다.",
    en: "An in-order walk gives 40, 60, 65, 70, 80, still sorted. In all three cases every changed link and key was on one path down from the root.",
  });
}

function sortedScenario(r: Recorder): void {
  r.total = 0;
  const add = (key: number): TreeNode => {
    const visits = walk(r.tree, key);
    r.compares = visits.length;
    r.total = (r.total as number) + visits.length;
    return insertPlain(r.tree, key) as TreeNode;
  };
  const pathTo = (key: number) =>
    walk(r.tree, key)
      .slice(1)
      .map((v) => v.node.id);
  SORTED.forEach((k, i) => {
    r.call = `add(${k})`;
    const node = add(k);
    const text: Text =
      i === 0
        ? {
            ko: "정렬된 차례로 10, 20, 30, 40, 50, 60 을 넣습니다. 첫 키 10 이 뿌리가 됩니다.",
            en: "Insert 10, 20, 30, 40, 50, 60 in sorted order. The first key, 10, becomes the root.",
          }
        : i === 1
          ? {
              ko: "20 은 10 보다 크니 오른쪽에 붙습니다.",
              en: "20 is larger than 10, so it goes on the right.",
            }
          : {
              ko: `${josa(k, "은", "는")} 앞의 모든 키보다 큽니다. ${i}번 견주며 끝까지 내려가 또 오른쪽에 붙습니다. 높이는 ${josa(i + 1, "이", "가")} 되었습니다.`,
              en: `${k} is larger than every key so far. It takes ${i} comparisons to reach the bottom, and it goes on the right again. The height is now ${i + 1}.`,
            };
    if (i === SORTED.length - 1) {
      text.ko += ` 여섯 키를 넣으며 모두 ${r.total}번 견주었습니다.`;
      text.en += ` Inserting the six keys took ${r.total} comparisons in all.`;
    }
    r.push("attach", i === 0 ? 10 : 12, text, {
      marks: { p: node.id },
      path: pathTo(k),
      ...(i === SORTED.length - 1 ? { chip: "chain" as const } : {}),
    });
  });
  r.call = "find(60)";
  r.compares = walk(r.tree, 60).length;
  r.push(
    "hit",
    5,
    {
      ko: "60 을 찾으려면 여섯 개와 모두 견주어야 합니다. 왼쪽 자식이 하나도 없는 나무는 연결 리스트와 같습니다.",
      en: "Finding 60 takes a comparison with all six keys. A tree without a single left child is just a linked list.",
    },
    { marks: { p: 60 }, path: pathTo(60), chip: "chain" },
  );

  r.tree.root = null;
  r.total = 0;
  for (const k of BALANCED) add(k);
  r.call = `add(${BALANCED.join(", ")})`;
  r.compares = 2;
  r.push(
    "rebuilt",
    12,
    {
      ko: "같은 여섯 키를 40, 20, 60, 10, 30, 50 차례로 넣으면 높이가 3 이고 견준 횟수도 모두 8번입니다. 가로 차례는 앞과 똑같고 세로만 다릅니다. 나무의 모양은 키가 아니라 넣은 차례가 정합니다.",
      en: "Insert the same six keys in the order 40, 20, 60, 10, 30, 50 and the height is 3, with 8 comparisons in all. The left-to-right order is the same as before and only the levels differ. The shape depends on the insertion order, not on the keys.",
    },
    { chip: "bushy" },
  );
  r.call = "find(60)";
  r.compares = walk(r.tree, 60).length;
  r.push(
    "hit",
    5,
    {
      ko: "이번에는 두 번 만에 60 을 찾습니다. 찾기와 넣기, 지우기의 비용은 모두 높이를 따라갑니다.",
      en: "This time 60 is found in two comparisons. The cost of searching, inserting and deleting all follows the height.",
    },
    { marks: { p: 60 }, path: pathTo(60), chip: "bushy" },
  );
}

function redblackScenario(r: Recorder): void {
  // 사건마다 문구와 코드 줄. key 는 지금 넣는 키
  const captions: Record<string, Text> = {
    "30 clash": {
      ko: "빨강 20 아래에 빨강 30 이 붙어 규칙이 깨졌습니다. 삼촌이 있을 10 의 왼쪽은 비어 있고, 빈자리는 검정으로 칩니다. 30 은 바깥쪽 손자라 한 번 돌리면 됩니다.",
      en: "Red 30 went under red 20, which breaks a rule. The uncle spot (left of 10) is empty, and empty spots count as black. 30 is an outer grandchild, so one rotation is enough.",
    },
    "30 paint": {
      ko: "부모 20 을 검정으로, 조부모 10 을 빨강으로 바꿉니다. 빨강 아래 빨강은 사라졌지만 10 의 왼쪽 길과 오른쪽 길의 검정 수가 달라졌습니다.",
      en: "Paint the parent 20 black and the grandparent 10 red. No red is under a red any more, but the left and right paths below 10 now pass different numbers of black nodes.",
    },
    "30 rotate": {
      ko: "10 을 왼쪽으로 돌립니다. 20 이 올라오고 10 이 그 왼쪽 아래로 내려가 검정 수가 다시 맞습니다. 가로 자리는 그대로이니 정렬 순서도 그대로입니다.",
      en: "Rotate 10 to the left. 20 moves up, 10 moves down to its left, and the black counts match again. Nothing moved sideways, so the sorted order is unchanged.",
    },
    "40 clash": {
      ko: "빨강 30 아래에 빨강 40 이 붙었습니다. 이번에는 삼촌 10 도 빨강입니다.",
      en: "Red 40 went under red 30. This time the uncle, 10, is red as well.",
    },
    "40 recolor": {
      ko: "삼촌이 빨강이면 돌리지 않습니다. 부모와 삼촌을 검정으로, 조부모 20 을 빨강으로 바꾸고 문제를 조부모로 올립니다.",
      en: "With a red uncle there is no rotation. Paint the parent and the uncle black, the grandparent 20 red, and move the question up to the grandparent.",
    },
    "40 done": {
      ko: "x 가 뿌리까지 올라왔으니 반복을 끝내고 뿌리를 검정으로 되돌립니다. 이때만 모든 길의 검정 수가 하나씩 늘어납니다.",
      en: "x has reached the root, so the loop ends and the root is painted black again. Only then does every path gain one black node.",
    },
    "35 clash": {
      ko: "35 는 40 의 왼쪽, 40 은 30 의 오른쪽입니다. 길이 꺾인 안쪽 손자라서 그대로 한 번만 돌리면 풀리지 않습니다.",
      en: "35 is to the left of 40, and 40 is to the right of 30. This is an inner grandchild with a bent path, so a single rotation would not fix it.",
    },
    "35 inner": {
      ko: "먼저 부모 40 을 오른쪽으로 돌려 꺾인 길을 폅니다. 이제 x 는 40 이고 바깥쪽 손자입니다. 빨강 아래 빨강은 아직 남아 있습니다.",
      en: "First rotate the parent 40 to the right to straighten the path. Now x is 40 and it is an outer grandchild. There is still a red under a red.",
    },
    "35 paint": {
      ko: "바깥쪽 경우와 같습니다. 35 를 검정으로, 조부모 30 을 빨강으로 바꿉니다.",
      en: "From here it is the outer case. Paint 35 black and the grandparent 30 red.",
    },
    "35 rotate": {
      ko: "30 을 왼쪽으로 돌립니다. 가운데 키 35 가 올라오고 30 과 40 이 양쪽 자식이 됩니다.",
      en: "Rotate 30 to the left. The middle key 35 moves up, with 30 and 40 as its two children.",
    },
    "50 clash": {
      ko: "빨강 40 아래에 빨강 50 이 붙었고 삼촌 30 도 빨강입니다. 다시 색만 바꾸는 경우입니다.",
      en: "Red 50 went under red 40, and the uncle 30 is red too. This is the recoloring case again.",
    },
    "50 recolor": {
      ko: "40 과 30 을 검정으로, 35 를 빨강으로 바꾸고 x 를 35 로 올립니다.",
      en: "Paint 40 and 30 black and 35 red, and move x up to 35.",
    },
    "50 done": {
      ko: "35 의 부모 20 은 검정이라 여기서 끝납니다. 높이는 4 이고, 뿌리에서 어느 빈자리로 가도 검정 노드는 2개입니다. 같은 차례를 보통 이진 탐색 트리에 넣으면 높이가 5 입니다.",
      en: "The parent of 35 is the black 20, so the loop ends here. The height is 4, and every path from the root to an empty spot passes 2 black nodes. A plain binary search tree given the same order has height 5.",
    },
  };
  const LINES: Record<string, number> = { recolor: 10, inner: 14, paint: 18, rotate: 19, done: 22 };

  for (const key of REDBLACK) {
    r.call = `put(${key})`;
    insertRedBlack(r.tree, key, (step, { x, p, g, y, inner }) => {
      const text = captions[`${key} ${step}`];
      // 30 과 35 의 done 은 회전 단계와 화면이 같아 따로 찍지 않는다
      if (!text) return;
      const marks: BstState["marks"] = { x: x.id };
      if (step === "clash" || step === "paint" || step === "inner") {
        if (p) marks.p = p.id;
        if (g) marks.g = g.id;
        if (y) marks.y = y.id;
      }
      const repair: Chip = y?.red ? "recolor" : inner ? "inner" : "outer";
      const chip: Record<FixStep, Chip | null> = {
        clash: repair,
        recolor: "up",
        inner: "outer",
        paint: "uneven",
        rotate: "ok",
        done: "ok",
      };
      r.push(step, step === "clash" ? 6 : LINES[step], text, {
        marks: step === "rotate" || step === "done" ? {} : marks,
        path: step === "clash" ? [x.id, (p as TreeNode).id] : [],
        chip: chip[step],
      });
    });
    if (key === 10)
      r.push(
        "root",
        22,
        {
          ko: "10, 20, 30, 40, 35, 50 을 TreeMap 과 같은 차례로 넣습니다. 새 노드는 빨강(점선)으로 들어가고, 빨강 아래에 빨강이 오면 색을 바꾸거나 돌려서 고칩니다. 첫 키 10 은 뿌리이므로 검정입니다.",
          en: "Insert 10, 20, 30, 40, 35, 50 in the same steps as TreeMap. Each new node goes in as red (dashed), and a red node under a red one is repaired by recoloring or rotating. The first key, 10, is the root, so it is black.",
        },
        { marks: { x: 10 }, chip: "ok" },
      );
    if (key === 20)
      r.push(
        "attach",
        3,
        {
          ko: "20 을 빨강으로 넣습니다. 부모 10 이 검정이라 고칠 것이 없습니다.",
          en: "Insert 20 as red. Its parent 10 is black, so there is nothing to repair.",
        },
        { marks: { x: 20, p: 10 }, path: [20], chip: "ok" },
      );
  }
}

const RUN: Record<BstScenario, (r: Recorder) => void> = {
  search: searchScenario,
  remove: removeScenario,
  sorted: sortedScenario,
  redblack: redblackScenario,
};

export function bstFrames(scenario: BstScenario, locale: Locale): Frame<BstState>[] {
  const r = new Recorder(scenario, locale);
  RUN[scenario](r);
  return r.frames;
}
