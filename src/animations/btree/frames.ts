// B+트리 인덱스 애니메이션의 프레임 생성기 (DB-003, CASE-053, CASE-054, CASE-055).
// 리프 노드는 키를 3개까지, 안쪽 노드도 키를 3개까지(자식 4개) 담는 작은 B+트리를 실제로 만들고,
// 찾기, 범위 읽기, 넣기와 쪼개기를 돌리며 단계마다 트리 전체를 복사해 기록한다.
// 자바로 치면 노드 배열을 가진 트리 객체를 한 단계씩 바꾸며 그때그때 깊은 복사본을 리스트에 add 하는 것과 같다.
// 코드 패널 줄 번호는 아래 코드 배열(1부터).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type BtScenario = "search" | "range" | "insert";

/** 노드 하나 = 디스크의 페이지 하나. id 는 nodes 배열 위치 */
export interface BtNode {
  id: number;
  leaf: boolean;
  keys: number[];
  /** 안쪽 노드의 자식 id (keys.length + 1 개), 리프는 빈 배열 */
  children: number[];
}

export interface BtTree {
  nodes: BtNode[];
  root: number;
  /** 뿌리를 쪼갠 직후, 새 뿌리가 생기기 전까지 뿌리 옆에 서는 오른쪽 반쪽 */
  sibling?: number;
}

/** 칸 수: 노드 하나에 키 3개까지 */
export const CAPACITY = 3;

/** 시작 트리: 뿌리 [12, 21, 30], 리프 [3, 7] [12, 18] [21, 25] [30, 34, 40] */
export function startTree(): BtTree {
  return {
    root: 0,
    nodes: [
      { id: 0, leaf: false, keys: [12, 21, 30], children: [1, 2, 3, 4] },
      { id: 1, leaf: true, keys: [3, 7], children: [] },
      { id: 2, leaf: true, keys: [12, 18], children: [] },
      { id: 3, leaf: true, keys: [21, 25], children: [] },
      { id: 4, leaf: true, keys: [30, 34, 40], children: [] },
    ],
  };
}

export const SEARCH_KEY = 25;
export const RANGE_LO = 18;
export const RANGE_HI = 30;
export const INSERT_KEYS = [27, 36] as const;

export const SEARCH_CODE: readonly string[] = [
  "Node n = root;",
  "while (!n.isLeaf()) {",
  "  int i = 0, m = n.size();",
  "  while (i < m && x >= n.key(i))",
  "    i++;",
  "  n = n.child(i);",
  "}",
  "return n.contains(x);",
];

export const RANGE_CODE: readonly string[] = [
  "Leaf leaf = findLeaf(lo);",
  "while (leaf != null) {",
  "  for (int k : leaf.keys()) {",
  "    if (k > hi) return;",
  "    if (k >= lo) emit(k);",
  "  }",
  "  leaf = leaf.next();",
  "}",
];

export const INSERT_CODE: readonly string[] = [
  "Leaf leaf = findLeaf(x);",
  "leaf.insertSorted(x);",
  "Node n = leaf;",
  "while (n.size() > 3) {",
  "  Node right = n.splitHalf();",
  "  int up = right.first();",
  "  if (!n.isLeaf())",
  "    right.removeFirst();",
  "  Node p = n.parentOrNewRoot();",
  "  p.insertKey(up, right);",
  "  n = p;",
  "}",
];

export const CODE: Record<BtScenario, readonly string[]> = {
  search: SEARCH_CODE,
  range: RANGE_CODE,
  insert: INSERT_CODE,
};

export type BtEvent =
  | "start"
  | "compare"
  | "read"
  | "found"
  | "skip"
  | "emit"
  | "next"
  | "stop"
  | "insert"
  | "fits"
  | "overflow"
  | "split"
  | "up"
  | "root"
  | "end";

export interface BtState {
  scenario: BtScenario;
  event: BtEvent;
  tree: BtTree;
  /** 지금 읽은 노드 */
  current: number | null;
  /** 지금 비교하는 키: [노드 id, 키 위치] */
  cmp: readonly [number, number] | null;
  /** 지금까지 내려온 노드 id (뿌리부터) */
  path: number[];
  /** 읽은 노드 수 */
  reads: number;
  /** 찾았거나 결과에 넣은 키 */
  result: number[];
  /** 범위 읽기에서 본 키 수 */
  seen: number;
  /** 넘친 노드 */
  overflow: number | null;
  /** 방금 생긴 노드 */
  fresh: number[];
  /** 방금 넣은 키 */
  newKey: number | null;
  /** 위로 올라가는 키와 그 키를 표시할 노드. node 가 null 이면 어느 노드에도 없는 채로 옮기는 중(안쪽 노드 쪼개기) */
  up: { key: number; node: number | null } | null;
}

const cloneTree = (t: BtTree): BtTree => ({
  root: t.root,
  sibling: t.sibling,
  nodes: t.nodes.map((n) => ({ ...n, keys: [...n.keys], children: [...n.children] })),
});

/** 안쪽 노드에서 x 가 갈 자식 위치: key[i-1] <= x < key[i] (같으면 오른쪽) */
export function childIndex(keys: readonly number[], x: number): number {
  let i = 0;
  while (i < keys.length && x >= keys[i]) i++;
  return i;
}

export function parentOf(t: BtTree, id: number): number | null {
  const p = t.nodes.find((n) => n.children.includes(id));
  return p ? p.id : null;
}

/** 리프를 왼쪽부터 (리프 연결 순서) */
export function leavesInOrder(t: BtTree): number[] {
  const out: number[] = [];
  const walk = (id: number) => {
    const n = t.nodes[id];
    if (n.leaf) out.push(id);
    else n.children.forEach(walk);
  };
  walk(t.root);
  // 뿌리가 쪼개져 새 뿌리가 아직 없는 순간: 옆에 선 오른쪽 노드의 리프가 뒤를 잇는다
  if (t.sibling !== undefined) walk(t.sibling);
  return out;
}

export function height(t: BtTree): number {
  let h = 1;
  for (let n = t.nodes[t.root]; !n.leaf; n = t.nodes[n.children[0]]) h++;
  return h;
}

/** 단계별 깊이의 노드 (뿌리 0) */
export function levels(t: BtTree): number[][] {
  const out: number[][] = [];
  let row = t.sibling === undefined ? [t.root] : [t.root, t.sibling];
  while (row.length) {
    out.push(row);
    row = row.flatMap((id) => t.nodes[id].children);
  }
  return out;
}

/** 트리를 한 줄 글자로: "[12 21 30] / [3 7] [12 18] [21 25] [30 34 40]" */
export function treeText(t: BtTree): string {
  return levels(t)
    .map((row) => row.map((id) => `[${t.nodes[id].keys.join(" ")}]`).join(" "))
    .join(" / ");
}

/** 트리 모양 검사: 모든 리프 깊이가 같고, 노드마다 키가 정렬돼 있고, 안쪽 노드 자식 수 = 키 수 + 1 */
export function checkTree(t: BtTree): boolean {
  const depths = new Set<number>();
  const walk = (id: number, d: number, lo: number, hi: number): boolean => {
    const n = t.nodes[id];
    if (n.keys.some((k, i) => (i > 0 && k <= n.keys[i - 1]) || k < lo || k >= hi)) return false;
    if (n.leaf) {
      depths.add(d);
      return true;
    }
    if (n.children.length !== n.keys.length + 1) return false;
    return n.children.every((c, i) =>
      walk(c, d + 1, i === 0 ? lo : n.keys[i - 1], i === n.keys.length ? hi : n.keys[i]),
    );
  };
  return t.sibling === undefined && walk(t.root, 0, -Infinity, Infinity) && depths.size === 1;
}

const nth = {
  ko: ["첫째", "둘째", "셋째", "넷째", "다섯째"],
  en: ["first", "second", "third", "fourth", "fifth"],
};
const keysText = (keys: readonly number[]) => `[${keys.join(", ")}]`;

const TEXT = {
  ko: {
    searchStart: (x: number) => `찾는 키: ${x}. 뿌리 노드를 읽는다(노드 1개)`,
    goRight: (x: number, k: number) => `${x} >= ${k}: 오른쪽으로`,
    stopAt: (x: number, k: number, i: number) =>
      `${x} < ${k}: 여기서 멈춘다. ${nth.ko[i]} 자식으로 내려간다`,
    lastChild: (i: number) => `키를 다 지났다. 맨 오른쪽(${nth.ko[i]}) 자식으로 내려간다`,
    readLeaf: (keys: readonly number[], reads: number) =>
      `리프 노드 읽기: ${keysText(keys)}. 지금까지 읽은 노드 ${reads}개`,
    found: (x: number) => `리프 안에서 찾음: ${x}. 실제 행은 키 옆에 적힌 행 위치로 읽는다`,
    searchEnd: (reads: number, keys: number) =>
      `끝. 키 ${keys}개 가운데 노드 ${reads}개만 읽었다. 높이가 h 인 트리는 노드 h 개를 읽는다`,
    rangeStart: (lo: number, hi: number) =>
      `범위: ${lo} 이상 ${hi} 이하. 먼저 시작 값이 들어 있을 리프를 찾는다. 뿌리를 읽는다(노드 1개)`,
    rangeDescend: (lo: number, a: number, b: number, i: number) =>
      `${a} <= ${lo} < ${b}: ${nth.ko[i]} 자식으로 내려간다`,
    skip: (k: number, lo: number) => `${k} < ${lo}: 범위 밖이라 건너뛴다`,
    emit: (k: number) => `${k}: 범위 안. 결과에 넣는다`,
    next: (keys: readonly number[], reads: number) =>
      `리프 끝. 옆 리프 연결을 따라 읽기: ${keysText(keys)}(노드 ${reads}개). 뿌리로 돌아가지 않는다`,
    stop: (k: number, hi: number) =>
      `${k} > ${hi}: 더 볼 필요 없다. 리프가 정렬돼 있어 뒤는 모두 ${hi} 보다 크다`,
    rangeEnd: (result: readonly number[], reads: number, seen: number, total: number) =>
      `끝. 결과 ${result.join(", ")}. 노드 ${reads}개를 읽고 키 ${seen}개를 봤다. 인덱스 없이 훑으면 키 ${total}개를 모두 본다`,
    insertStart: (x: number, i: number) => `넣을 키: ${x}. 들어갈 리프는 ${nth.ko[i]} 리프`,
    insert: (x: number, keys: readonly number[]) => `정렬된 자리에 넣기(${x}): ${keysText(keys)}`,
    fits: (n: number) => `키 ${n}개: 칸 3개 안이라 쪼갤 필요 없다`,
    overflow: (keys: readonly number[]) =>
      `${keysText(keys)}: 키 ${keys.length}개로 칸 3개를 넘친다`,
    splitLeaf: (l: readonly number[], r: readonly number[]) =>
      `리프를 반으로 쪼갠다. 왼쪽 ${keysText(l)}, 새 리프 ${keysText(r)}. 리프 연결도 이어 준다`,
    upLeaf: (k: number) => `부모로 올릴 키: 새 리프의 첫 키 ${k}. 리프에도 그대로 남는다(복사)`,
    parentInsert: (k: number, keys: readonly number[], over: boolean) =>
      `부모에 넣기(${k}): ${keysText(keys)}.${over ? " 이번에는 부모가 넘친다" : ""}`,
    splitInner: (l: readonly number[], r: readonly number[]) =>
      `안쪽 노드를 쪼갠다. 왼쪽 ${keysText(l)}, 오른쪽 ${keysText(r)}`,
    upInner: (k: number, r: readonly number[]) =>
      `오른쪽 첫 키 ${k}: 위로 옮긴다(안쪽 노드는 복사가 아니라 이동). 남은 오른쪽 ${keysText(r)}`,
    newRoot: (k: number, h: number) =>
      `쪼갠 노드가 뿌리였다. 새 뿌리 [${k}] 생성. 높이 ${h - 1} 에서 ${h}`,
    insertEnd: (h: number) =>
      `끝. 높이 ${h}. 트리는 뿌리에서만 자란다. 그래서 모든 리프가 늘 같은 깊이다`,
  },
  en: {
    searchStart: (x: number) => `Find ${x}. Read the root node (1 node)`,
    goRight: (x: number, k: number) => `${x} >= ${k}: go right`,
    stopAt: (x: number, k: number, i: number) =>
      `${x} < ${k}: stop here. Go down to the ${nth.en[i]} child`,
    lastChild: (i: number) => `Past every key. Go down to the rightmost (${nth.en[i]}) child`,
    readLeaf: (keys: readonly number[], reads: number) =>
      `Read the leaf node ${keysText(keys)}. Nodes read so far: ${reads}`,
    found: (x: number) =>
      `Found ${x} in the leaf. The row itself is read through the row location stored next to the key`,
    searchEnd: (reads: number, keys: number) =>
      `Done. Only ${reads} nodes read for ${keys} keys. A tree of height h needs h node reads`,
    rangeStart: (lo: number, hi: number) =>
      `From ${lo} to ${hi}, inclusive. First find the leaf where ${lo} would be. Read the root (1 node)`,
    rangeDescend: (lo: number, a: number, b: number, i: number) =>
      `${a} <= ${lo} < ${b}: go down to the ${nth.en[i]} child`,
    skip: (k: number, lo: number) => `${k} < ${lo}: outside the range, skip it`,
    emit: (k: number) => `${k}: inside the range. Add it to the result`,
    next: (keys: readonly number[], reads: number) =>
      `End of the leaf. Follow the link to the next leaf ${keysText(keys)} (${reads} nodes). No trip back to the root`,
    stop: (k: number, hi: number) =>
      `${k} > ${hi}: no need to look further. Leaves are sorted, so everything after is above ${hi}`,
    rangeEnd: (result: readonly number[], reads: number, seen: number, total: number) =>
      `Done. Result ${result.join(", ")}. ${reads} nodes read and ${seen} keys looked at. Without the index a scan looks at all ${total} keys`,
    insertStart: (x: number, i: number) =>
      `Insert ${x}. Find the leaf it belongs in: the ${nth.en[i]} leaf`,
    insert: (x: number, keys: readonly number[]) =>
      `Put ${x} in its sorted place: ${keysText(keys)}`,
    fits: (n: number) => `${n} keys: fits in 3 slots, no split needed`,
    overflow: (keys: readonly number[]) =>
      `${keysText(keys)}: ${keys.length} keys overflow 3 slots`,
    splitLeaf: (l: readonly number[], r: readonly number[]) =>
      `Split the leaf in half: ${keysText(l)} and a new leaf ${keysText(r)}. The leaf link is updated too`,
    upLeaf: (k: number) =>
      `Copy the new leaf's first key ${k} up to the parent. It also stays in the leaf`,
    parentInsert: (k: number, keys: readonly number[], over: boolean) =>
      `Insert ${k} into the parent: ${keysText(keys)}.${over ? " Now the parent overflows" : ""}`,
    splitInner: (l: readonly number[], r: readonly number[]) =>
      `Split the inner node: ${keysText(l)} and ${keysText(r)}`,
    upInner: (k: number, r: readonly number[]) =>
      `The right half's first key ${k} moves up (an inner node moves it rather than copying it). The right half is ${keysText(r)}`,
    newRoot: (k: number, h: number) =>
      `The node that split was the root. Make a new root [${k}]. Height ${h - 1} becomes ${h}`,
    insertEnd: (h: number) =>
      `Done. Height ${h}. The tree grows only at the root, so every leaf stays at the same depth`,
  },
} as const;

class Recorder {
  frames: Frame<BtState>[] = [];
  state: BtState;
  constructor(scenario: BtScenario, tree: BtTree) {
    this.state = {
      scenario,
      event: "start",
      tree,
      current: null,
      cmp: null,
      path: [],
      reads: 0,
      result: [],
      seen: 0,
      overflow: null,
      fresh: [],
      newKey: null,
      up: null,
    };
  }
  push(patch: Partial<BtState>, caption: string, line?: number) {
    this.state = {
      ...this.state,
      cmp: null,
      overflow: null,
      fresh: [],
      newKey: null,
      up: null,
      ...patch,
    };
    const s = this.state;
    this.frames.push({
      state: {
        ...s,
        tree: cloneTree(s.tree),
        path: [...s.path],
        result: [...s.result],
        fresh: [...s.fresh],
      },
      caption,
      line,
    });
  }
}

const totalKeys = (t: BtTree) => leavesInOrder(t).reduce((n, id) => n + t.nodes[id].keys.length, 0);

function searchFrames(locale: Locale): Frame<BtState>[] {
  const t = TEXT[locale];
  const x = SEARCH_KEY;
  const tree = startTree();
  const r = new Recorder("search", tree);
  let n = tree.nodes[tree.root];
  r.push({ event: "start", current: n.id, path: [n.id], reads: 1 }, t.searchStart(x), 1);
  while (!n.leaf) {
    let i = 0;
    while (i < n.keys.length && x >= n.keys[i]) {
      r.push({ event: "compare", cmp: [n.id, i] }, t.goRight(x, n.keys[i]), 4);
      i++;
    }
    r.push(
      { event: "compare", cmp: i < n.keys.length ? [n.id, i] : null },
      i < n.keys.length ? t.stopAt(x, n.keys[i], i) : t.lastChild(i),
      4,
    );
    n = tree.nodes[n.children[i]];
    r.push(
      { event: "read", current: n.id, path: [...r.state.path, n.id], reads: r.state.reads + 1 },
      t.readLeaf(n.keys, r.state.reads + 1),
      6,
    );
  }
  r.push({ event: "found", result: n.keys.includes(x) ? [x] : [] }, t.found(x), 8);
  r.push({ event: "end", current: null }, t.searchEnd(r.state.reads, totalKeys(tree)), 8);
  return r.frames;
}

function rangeFrames(locale: Locale): Frame<BtState>[] {
  const t = TEXT[locale];
  const lo = RANGE_LO;
  const hi = RANGE_HI;
  const tree = startTree();
  const r = new Recorder("range", tree);
  const root = tree.nodes[tree.root];
  r.push({ event: "start", current: root.id, path: [root.id], reads: 1 }, t.rangeStart(lo, hi), 1);
  const i = childIndex(root.keys, lo);
  r.push(
    { event: "compare", cmp: [root.id, Math.min(i, root.keys.length - 1)] },
    t.rangeDescend(lo, root.keys[i - 1], root.keys[i], i),
    1,
  );
  const order = leavesInOrder(tree);
  let li = order.indexOf(root.children[i]);
  let leaf = tree.nodes[order[li]];
  r.push(
    { event: "read", current: leaf.id, path: [root.id, leaf.id], reads: 2 },
    t.readLeaf(leaf.keys, 2),
    1,
  );
  for (;;) {
    for (let k = 0; k < leaf.keys.length; k++) {
      const key = leaf.keys[k];
      const seen = r.state.seen + 1;
      if (key > hi) {
        r.push({ event: "stop", cmp: [leaf.id, k], seen }, t.stop(key, hi), 4);
        r.push(
          { event: "end", current: null },
          t.rangeEnd(r.state.result, r.state.reads, seen, totalKeys(tree)),
          4,
        );
        return r.frames;
      }
      if (key >= lo)
        r.push(
          { event: "emit", cmp: [leaf.id, k], seen, result: [...r.state.result, key] },
          t.emit(key),
          5,
        );
      else r.push({ event: "skip", cmp: [leaf.id, k], seen }, t.skip(key, lo), 5);
    }
    li++;
    if (li >= order.length) break;
    leaf = tree.nodes[order[li]];
    r.push(
      {
        event: "next",
        current: leaf.id,
        path: [...r.state.path, leaf.id],
        reads: r.state.reads + 1,
      },
      t.next(leaf.keys, r.state.reads + 1),
      7,
    );
  }
  r.push(
    { event: "end", current: null },
    t.rangeEnd(r.state.result, r.state.reads, r.state.seen, totalKeys(tree)),
    8,
  );
  return r.frames;
}

function insertFrames(locale: Locale): Frame<BtState>[] {
  const t = TEXT[locale];
  const tree = startTree();
  const r = new Recorder("insert", tree);
  for (const x of INSERT_KEYS) {
    // 들어갈 리프 찾기
    const path: number[] = [];
    let n = tree.nodes[tree.root];
    path.push(n.id);
    while (!n.leaf) {
      n = tree.nodes[n.children[childIndex(n.keys, x)]];
      path.push(n.id);
    }
    const leafNo = leavesInOrder(tree).indexOf(n.id);
    r.push(
      { event: "start", current: n.id, path, reads: path.length, result: [] },
      t.insertStart(x, leafNo),
      1,
    );
    n.keys.push(x);
    n.keys.sort((a, b) => a - b);
    r.push(
      { event: "insert", newKey: x, overflow: n.keys.length > CAPACITY ? n.id : null },
      t.insert(x, n.keys),
      2,
    );
    if (n.keys.length <= CAPACITY) {
      r.push({ event: "fits", newKey: x }, t.fits(n.keys.length), 4);
      continue;
    }
    r.push({ event: "overflow", overflow: n.id }, t.overflow(n.keys), 4);
    while (n.keys.length > CAPACITY) {
      const half = Math.ceil(n.keys.length / 2);
      const right: BtNode = {
        id: tree.nodes.length,
        leaf: n.leaf,
        keys: n.keys.splice(half),
        children: [],
      };
      // 안쪽 노드: 왼쪽에 남는 키 half 개는 자식 half + 1 개를 가진다. 오른쪽 첫 키는 다음 단계에 위로 옮긴다
      if (!n.leaf) right.children = n.children.splice(half + 1);
      tree.nodes.push(right);
      // 새 노드는 바로 부모 자식 목록의 n 오른쪽에 끼운다(키는 다음 단계에 올린다). 뿌리였으면 뿌리 옆에 세운다
      const p = parentOf(tree, n.id);
      if (p === null) tree.sibling = right.id;
      else tree.nodes[p].children.splice(tree.nodes[p].children.indexOf(n.id) + 1, 0, right.id);
      r.push(
        { event: "split", current: n.id, fresh: [right.id] },
        n.leaf ? t.splitLeaf(n.keys, right.keys) : t.splitInner(n.keys, right.keys),
        5,
      );
      let up: number;
      if (n.leaf) {
        up = right.keys[0];
        r.push(
          { event: "up", current: n.id, fresh: [right.id], up: { key: up, node: right.id } },
          t.upLeaf(up),
          6,
        );
      } else {
        up = right.keys.shift()!;
        r.push(
          { event: "up", current: n.id, fresh: [right.id], up: { key: up, node: null } },
          t.upInner(up, right.keys),
          8,
        );
      }
      if (p === null) {
        const root: BtNode = {
          id: tree.nodes.length,
          leaf: false,
          keys: [up],
          children: [n.id, right.id],
        };
        tree.nodes.push(root);
        tree.root = root.id;
        tree.sibling = undefined;
        r.push(
          { event: "root", current: root.id, fresh: [root.id], up: { key: up, node: root.id } },
          t.newRoot(up, height(tree)),
          9,
        );
        break;
      }
      const parent = tree.nodes[p];
      parent.keys.splice(parent.children.indexOf(n.id), 0, up);
      const over = parent.keys.length > CAPACITY;
      r.push(
        {
          event: "insert",
          current: parent.id,
          up: { key: up, node: parent.id },
          overflow: over ? parent.id : null,
        },
        t.parentInsert(up, parent.keys, over),
        10,
      );
      n = parent;
    }
  }
  r.push({ event: "end", current: null, path: [] }, t.insertEnd(height(tree)), 12);
  return r.frames;
}

export function btreeFrames(scenario: BtScenario, locale: Locale): Frame<BtState>[] {
  if (scenario === "search") return searchFrames(locale);
  if (scenario === "range") return rangeFrames(locale);
  return insertFrames(locale);
}
