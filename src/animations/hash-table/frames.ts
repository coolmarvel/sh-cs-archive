// 해시 테이블과 충돌 처리 장면의 엔진 (DSA-006). OpenJDK 21 의 java.util.HashMap 이 하는 일을 작은 입력으로 그대로 돌린다.
// String.hashCode 와 Integer.hashCode 를 자바의 32비트 int 셈으로 계산하고, hash() 의 섞기 h ^ (h >>> 16),
// 칸 번호 (n - 1) & hash, putVal 의 사슬 걷기, resize 의 lo/hi 나누기, treeifyBin 의 "64칸 미만이면 늘리기",
// treeify 의 레드블랙 트리 넣기와 균형 맞추기, getNode 의 트리 찾기를 HashMap.java 의 순서대로 옮겼다.
// 자바로 치면 JHashMap 은 HashMap 의 축소 복제본이고, 사건(Ev) 마다 표를 찍어 두면 시나리오가 그 사진들로 프레임을 만든다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["put", "resize", "treeify"] as const;
export type HashScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<HashScenario, string>> = {
  ko: {
    put: "넣기와 사슬",
    resize: "16칸에서 32칸으로",
    treeify: "충돌과 트리",
  },
  en: {
    put: "Put and chaining",
    resize: "From 16 to 32 buckets",
    treeify: "Collisions and trees",
  },
};

// HashMap.java (jdk-21+35) 의 상수
export const DEFAULT_INITIAL_CAPACITY = 1 << 4;
export const MAXIMUM_CAPACITY = 1 << 30;
export const DEFAULT_LOAD_FACTOR = 0.75;
export const TREEIFY_THRESHOLD = 8;
export const UNTREEIFY_THRESHOLD = 6;
export const MIN_TREEIFY_CAPACITY = 64;

/** 자바 String.hashCode: s[0]*31^(n-1) + ... + s[n-1], int 셈 (넘치면 버린다) */
export function stringHashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return h;
}

/** HashMap.hash(): 위 16비트를 아래로 XOR 해 섞는다 */
export const spread = (h: number): number => (h ^ (h >>> 16)) | 0;

/** 칸 번호: 칸 수가 2의 거듭제곱이라 나머지 대신 아래 비트만 남긴다 */
export const indexFor = (hash: number, cap: number): number => (cap - 1) & hash;

/** int 를 16진 8자리로 (음수는 2의 보수 그대로) */
export const hex8 = (n: number): string =>
  `0x${(n >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;
/** 16진 4자리 (h >>> 16 처럼 위 16비트) */
export const hex4 = (n: number): string =>
  `0x${(n >>> 0).toString(16).toUpperCase().padStart(4, "0")}`;
/** 아래 k 비트를 0 과 1 로 */
export const lowBits = (n: number, k: number): string =>
  (n >>> 0).toString(2).padStart(32, "0").slice(-k);

/** HashMap.tableSizeFor: cap 이상인 가장 작은 2의 거듭제곱 */
export function tableSizeFor(cap: number): number {
  let n = 1;
  while (n < cap) n <<= 1;
  return Math.min(n, MAXIMUM_CAPACITY);
}

export interface Key {
  /** 화면에 쓰는 글자. 문자열 키는 따옴표 없이 */
  label: string;
  kind: "string" | "int";
  hashCode: number;
}

export const strKey = (s: string): Key => ({
  label: s,
  kind: "string",
  hashCode: stringHashCode(s),
});
/** Integer.hashCode 는 값 그대로 */
export const intKey = (n: number): Key => ({ label: String(n), kind: "int", hashCode: n | 0 });

const keyEquals = (a: Key, b: Key) => a.kind === b.kind && a.label === b.label;

/** String.compareTo, Integer.compare 와 같은 부호 */
export function compareKeys(a: Key, b: Key): number {
  if (a.kind !== b.kind) return 0; // compareComparables: 클래스가 다르면 0
  if (a.kind === "int") return Math.sign(Number(a.label) - Number(b.label));
  const x = a.label;
  const y = b.label;
  const lim = Math.min(x.length, y.length);
  for (let i = 0; i < lim; i++) {
    const d = x.charCodeAt(i) - y.charCodeAt(i);
    if (d !== 0) return d;
  }
  return x.length - y.length;
}

interface JNode {
  key: Key;
  hash: number;
  value: string;
  next: JNode | null;
  // TreeNode 일 때만 쓴다
  tree: boolean;
  parent: JNode | null;
  left: JNode | null;
  right: JNode | null;
  prev: JNode | null;
  red: boolean;
}

const newNode = (hash: number, key: Key, value: string, next: JNode | null): JNode => ({
  key,
  hash,
  value,
  next,
  tree: false,
  parent: null,
  left: null,
  right: null,
  prev: null,
  red: false,
});

/** 화면용 노드. tree 의 left, right 는 같은 칸 nodes 배열의 위치 */
export interface NodeView {
  key: string;
  hash: number;
  value: string;
  /** resize 가 이 노드를 나눌 때: hash & oldCap 이 0 이면 lo, 아니면 hi */
  tag: "lo" | "hi" | null;
  tree: {
    left: number | null;
    right: number | null;
    red: boolean;
    /** 뿌리 0 부터 */
    depth: number;
    /** 중위 순서 (왼쪽 0 부터). 그릴 때 가로 위치 */
    order: number;
  } | null;
}

export interface BinView {
  index: number;
  /** TreeNode 칸이면 true */
  tree: boolean;
  /** 트리 뿌리의 nodes 위치. HashMap 은 뿌리를 칸 맨 앞에 두므로 보통 0 */
  root: number | null;
  /** next 를 따라간 순서 */
  nodes: NodeView[];
}

export interface TableView {
  cap: number;
  bins: BinView[];
}

function binView(index: number, first: JNode): BinView {
  const list: JNode[] = [];
  for (let e: JNode | null = first; e; e = e.next) list.push(e);
  const pos = new Map(list.map((n, i) => [n, i] as const));
  const isTree = first.tree;
  let root: JNode | null = null;
  const depth = new Map<JNode, number>();
  const order = new Map<JNode, number>();
  if (isTree) {
    root = first;
    while (root.parent) root = root.parent;
    let k = 0;
    const walk = (n: JNode | null, d: number) => {
      if (!n) return;
      walk(n.left, d + 1);
      depth.set(n, d);
      order.set(n, k++);
      walk(n.right, d + 1);
    };
    walk(root, 0);
  }
  return {
    index,
    tree: isTree,
    root: root ? pos.get(root)! : null,
    nodes: list.map((n) => ({
      key: n.key.label,
      hash: n.hash,
      value: n.value,
      tag: null,
      tree: isTree
        ? {
            left: n.left ? pos.get(n.left)! : null,
            right: n.right ? pos.get(n.right)! : null,
            red: n.red,
            depth: depth.get(n)!,
            order: order.get(n)!,
          }
        : null,
    })),
  };
}

function tableView(tab: (JNode | null)[] | null): TableView {
  if (!tab) return { cap: 0, bins: [] };
  const bins: BinView[] = [];
  tab.forEach((e, i) => {
    if (e) bins.push(binView(i, e));
  });
  return { cap: tab.length, bins };
}

/** 엔진이 남기는 사건. 표 사진은 사건 직후의 모습 */
export type Ev =
  | { t: "hash"; key: Key; hashCode: number; hash: number }
  | { t: "alloc"; cap: number; threshold: number }
  | { t: "index"; index: number; cap: number }
  | { t: "empty"; index: number }
  | {
      t: "visit";
      index: number;
      pos: number;
      hashEq: boolean;
      equalsCalled: boolean;
      same: boolean;
    }
  | { t: "insert"; index: number; pos: number; binCount: number }
  | { t: "replace"; index: number; pos: number; old: string }
  | { t: "treeifyBin"; index: number; cap: number; resize: boolean }
  | { t: "resize"; oldCap: number; newCap: number; threshold: number }
  | { t: "move"; j: number; to: number }
  | { t: "classify"; j: number; lo: number[]; hi: number[] }
  | { t: "split"; j: number; lo: number[]; hi: number[]; tree: boolean }
  | { t: "resized"; cap: number }
  | { t: "treeify"; index: number }
  | { t: "treeVisit"; index: number; pos: number; equalsCalled: boolean; dir: number }
  | { t: "found"; index: number; pos: number; value: string }
  | { t: "miss" }
  | { t: "size"; size: number; threshold: number };

export interface Shot {
  ev: Ev;
  table: TableView;
  /** resize 하는 동안 옛 배열 (옮긴 칸은 비어 간다) */
  old: TableView | null;
  size: number;
  threshold: number;
  equalsCalls: number;
  compareCalls: number;
}

/**
 * java.util.HashMap 의 축소 복제본. 키는 문자열 또는 정수, 키 객체는 모두 서로 다른 객체로 본다
 * (그래서 같은 키면 == 가 아니라 equals 에서 같다고 판정한다).
 */
export class JHashMap {
  table: (JNode | null)[] | null = null;
  size = 0;
  threshold: number;
  readonly loadFactor = DEFAULT_LOAD_FACTOR;
  shots: Shot[] = [];
  equalsCalls = 0;
  compareCalls = 0;
  private oldTab: (JNode | null)[] | null = null;
  /** false 면 사진을 찍지 않는다 (미리 채우기) */
  recording = true;

  constructor(initialCapacity?: number) {
    this.threshold = initialCapacity === undefined ? 0 : tableSizeFor(initialCapacity);
  }

  private shot(ev: Ev) {
    if (!this.recording) return;
    this.shots.push({
      ev,
      table: tableView(this.table),
      old: this.oldTab ? tableView(this.oldTab) : null,
      size: this.size,
      threshold: this.threshold,
      equalsCalls: this.equalsCalls,
      compareCalls: this.compareCalls,
    });
  }

  private equals(a: Key, b: Key): boolean {
    this.equalsCalls++;
    return keyEquals(a, b);
  }

  private compare(a: Key, b: Key): number {
    this.compareCalls++;
    return compareKeys(a, b);
  }

  /** 지금 표 (사진을 찍지 않을 때 테스트가 쓴다) */
  view(): TableView {
    return tableView(this.table);
  }

  hash(key: Key): number {
    const h = spread(key.hashCode);
    this.shot({ t: "hash", key, hashCode: key.hashCode, hash: h });
    return h;
  }

  put(key: Key, value: string): string | null {
    this.equalsCalls = 0;
    this.compareCalls = 0;
    return this.putVal(this.hash(key), key, value);
  }

  private putVal(hash: number, key: Key, value: string): string | null {
    let tab = this.table;
    let n: number;
    if (tab === null || tab.length === 0) {
      tab = this.resize();
      n = tab.length;
    } else n = tab.length;
    const i = indexFor(hash, n);
    this.shot({ t: "index", index: i, cap: n });
    let p = tab[i];
    if (p === null) {
      tab[i] = newNode(hash, key, value, null);
      this.shot({ t: "empty", index: i });
    } else {
      let e: JNode | null = null;
      const firstSame = p.hash === hash && this.equals(key, p.key);
      this.shot({
        t: "visit",
        index: i,
        pos: 0,
        hashEq: p.hash === hash,
        equalsCalled: p.hash === hash,
        same: firstSame,
      });
      if (firstSame) e = p;
      else if (p.tree) e = this.putTreeVal(tab, hash, key, value);
      else {
        for (let binCount = 0; ; ++binCount) {
          if ((e = p!.next) === null) {
            p!.next = newNode(hash, key, value, null);
            this.shot({ t: "insert", index: i, pos: binCount + 1, binCount });
            if (binCount >= TREEIFY_THRESHOLD - 1) this.treeifyBin(tab, hash);
            break;
          }
          const same = e.hash === hash && this.equals(key, e.key);
          this.shot({
            t: "visit",
            index: i,
            pos: binCount + 1,
            hashEq: e.hash === hash,
            equalsCalled: e.hash === hash,
            same,
          });
          if (same) break;
          p = e;
        }
      }
      if (e !== null) {
        const old = e.value;
        e.value = value;
        if (this.recording) {
          const at = this.positionOf(e);
          this.shot({ t: "replace", index: at.index, pos: at.pos, old });
        }
        return old;
      }
    }
    ++this.size;
    const grow = this.size > this.threshold;
    this.shot({ t: "size", size: this.size, threshold: this.threshold });
    if (grow) this.resize();
    return null;
  }

  private positionOf(target: JNode): { index: number; pos: number } {
    const tab = this.table!;
    for (let i = 0; i < tab.length; i++) {
      let k = 0;
      for (let e = tab[i]; e; e = e.next, k++) if (e === target) return { index: i, pos: k };
    }
    throw new Error("node not in table");
  }

  /** HashMap.resize(): 처음이면 배열을 만들고, 아니면 두 배로 늘리며 칸마다 lo/hi 로 나눈다 */
  resize(): (JNode | null)[] {
    const oldTab = this.table;
    const oldCap = oldTab === null ? 0 : oldTab.length;
    const oldThr = this.threshold;
    let newCap = 0;
    let newThr = 0;
    if (oldCap > 0) {
      if (oldCap >= MAXIMUM_CAPACITY) {
        this.threshold = 2147483647;
        return oldTab!;
      } else if ((newCap = oldCap << 1) < MAXIMUM_CAPACITY && oldCap >= DEFAULT_INITIAL_CAPACITY)
        newThr = oldThr << 1;
    } else if (oldThr > 0) newCap = oldThr;
    else {
      newCap = DEFAULT_INITIAL_CAPACITY;
      newThr = Math.trunc(DEFAULT_LOAD_FACTOR * DEFAULT_INITIAL_CAPACITY);
    }
    if (newThr === 0) {
      const ft = newCap * this.loadFactor;
      newThr = newCap < MAXIMUM_CAPACITY && ft < MAXIMUM_CAPACITY ? Math.trunc(ft) : 2147483647;
    }
    this.threshold = newThr;
    const newTab: (JNode | null)[] = new Array(newCap).fill(null);
    this.table = newTab;
    if (oldTab === null) {
      this.shot({ t: "alloc", cap: newCap, threshold: newThr });
      return newTab;
    }
    this.oldTab = oldTab;
    this.shot({ t: "resize", oldCap, newCap, threshold: newThr });
    for (let j = 0; j < oldCap; ++j) {
      let e = oldTab[j];
      if (e === null) continue;
      if (e.next === null) {
        oldTab[j] = null;
        const to = indexFor(e.hash, newCap);
        newTab[to] = e;
        this.shot({ t: "move", j, to });
      } else if (e.tree) {
        oldTab[j] = null;
        this.splitTree(e, newTab, j, oldCap);
      } else {
        // 나누기 전에 노드마다 lo/hi 를 정해 보여 준다 (원본은 한 번의 do-while 로 정하며 바로 잇는다)
        const lo: number[] = [];
        const hi: number[] = [];
        let k = 0;
        for (let x: JNode | null = e; x; x = x.next, k++)
          ((x.hash & oldCap) === 0 ? lo : hi).push(k);
        this.shot({ t: "classify", j, lo, hi });
        oldTab[j] = null;
        let loHead: JNode | null = null;
        let loTail: JNode | null = null;
        let hiHead: JNode | null = null;
        let hiTail: JNode | null = null;
        let next: JNode | null;
        do {
          next = e!.next;
          if ((e!.hash & oldCap) === 0) {
            if (loTail === null) loHead = e;
            else loTail.next = e;
            loTail = e;
          } else {
            if (hiTail === null) hiHead = e;
            else hiTail.next = e;
            hiTail = e;
          }
        } while ((e = next) !== null);
        if (loTail !== null) {
          loTail.next = null;
          newTab[j] = loHead;
        }
        if (hiTail !== null) {
          hiTail.next = null;
          newTab[j + oldCap] = hiHead;
        }
        this.shot({ t: "split", j, lo, hi, tree: false });
      }
    }
    this.oldTab = null;
    this.shot({ t: "resized", cap: newCap });
    return newTab;
  }

  /** TreeNode.split: 트리 칸을 lo/hi 로 나누고, 6개 이하가 된 쪽은 보통 사슬로 되돌린다 */
  private splitTree(b: JNode, tab: (JNode | null)[], index: number, bit: number) {
    let loHead: JNode | null = null;
    let loTail: JNode | null = null;
    let hiHead: JNode | null = null;
    let hiTail: JNode | null = null;
    let lc = 0;
    let hc = 0;
    const lo: number[] = [];
    const hi: number[] = [];
    let k = 0;
    for (let e: JNode | null = b, next: JNode | null; e !== null; e = next, k++) {
      next = e.next;
      e.next = null;
      if ((e.hash & bit) === 0) {
        if ((e.prev = loTail) === null) loHead = e;
        else loTail!.next = e;
        loTail = e;
        ++lc;
        lo.push(k);
      } else {
        if ((e.prev = hiTail) === null) hiHead = e;
        else hiTail!.next = e;
        hiTail = e;
        ++hc;
        hi.push(k);
      }
    }
    if (loHead !== null) {
      if (lc <= UNTREEIFY_THRESHOLD) tab[index] = this.untreeify(loHead);
      else {
        tab[index] = loHead;
        if (hiHead !== null) this.treeify(loHead, tab);
      }
    }
    if (hiHead !== null) {
      if (hc <= UNTREEIFY_THRESHOLD) tab[index + bit] = this.untreeify(hiHead);
      else {
        tab[index + bit] = hiHead;
        if (loHead !== null) this.treeify(hiHead, tab);
      }
    }
    this.shot({ t: "split", j: index, lo, hi, tree: true });
  }

  private untreeify(head: JNode): JNode {
    let hd: JNode | null = null;
    let tl: JNode | null = null;
    for (let q: JNode | null = head; q; q = q.next) {
      const p = newNode(q.hash, q.key, q.value, null);
      if (tl === null) hd = p;
      else tl.next = p;
      tl = p;
    }
    return hd!;
  }

  /** treeifyBin: 칸 수가 64 보다 작으면 트리 대신 resize */
  private treeifyBin(tab: (JNode | null)[], hash: number) {
    const n = tab.length;
    const index = indexFor(hash, n);
    if (n < MIN_TREEIFY_CAPACITY) {
      this.shot({ t: "treeifyBin", index, cap: n, resize: true });
      this.resize();
      return;
    }
    this.shot({ t: "treeifyBin", index, cap: n, resize: false });
    let e = tab[index];
    if (e === null) return;
    let hd: JNode | null = null;
    let tl: JNode | null = null;
    do {
      const p: JNode = { ...newNode(e.hash, e.key, e.value, null), tree: true };
      if (tl === null) hd = p;
      else {
        p.prev = tl;
        tl.next = p;
      }
      tl = p;
    } while ((e = e.next) !== null);
    if ((tab[index] = hd) !== null) this.treeify(hd!, tab);
    this.shot({ t: "treeify", index });
  }

  /** TreeNode.treeify: next 순서대로 레드블랙 트리에 넣고, 뿌리를 칸 맨 앞으로 */
  private treeify(head: JNode, tab: (JNode | null)[]) {
    let root: JNode | null = null;
    for (let x: JNode | null = head, next: JNode | null; x !== null; x = next) {
      next = x.next;
      x.left = x.right = null;
      if (root === null) {
        x.parent = null;
        x.red = false;
        root = x;
      } else {
        const h = x.hash;
        for (let p: JNode | null = root; ;) {
          let dir: number;
          const ph = p!.hash;
          if (ph > h) dir = -1;
          else if (ph < h) dir = 1;
          else if ((dir = this.compareOrTie(x.key, p!.key)) === 0) dir = -1;
          const xp: JNode = p!;
          if ((p = dir <= 0 ? p!.left : p!.right) === null) {
            x.parent = xp;
            if (dir <= 0) xp.left = x;
            else xp.right = x;
            root = balanceInsertion(root, x);
            break;
          }
        }
      }
    }
    moveRootToFront(tab, root!);
  }

  /** compareComparables 가 0 이면 원본은 tieBreakOrder(클래스 이름, identityHashCode) 로 정한다. 장면의 키는 서로 달라 여기에 오지 않는다 */
  private compareOrTie(a: Key, b: Key): number {
    const d = this.compare(a, b);
    if (d === 0) throw new Error("tieBreakOrder 는 identityHashCode 에 기대므로 흉내 내지 않는다");
    return d;
  }

  /** TreeNode.putTreeVal (서로 다른 Comparable 키만) */
  private putTreeVal(tab: (JNode | null)[], h: number, k: Key, v: string): JNode | null {
    let root: JNode = tab[indexFor(h, tab.length)]!;
    while (root.parent) root = root.parent;
    for (let p: JNode | null = root; ;) {
      let dir: number;
      const ph = p!.hash;
      if (ph > h) dir = -1;
      else if (ph < h) dir = 1;
      else if (this.equals(k, p!.key)) return p;
      else dir = this.compareOrTie(k, p!.key);
      const xp: JNode = p!;
      if ((p = dir <= 0 ? p!.left : p!.right) === null) {
        const xpn = xp.next;
        const x: JNode = { ...newNode(h, k, v, xpn), tree: true };
        if (dir <= 0) xp.left = x;
        else xp.right = x;
        xp.next = x;
        x.parent = x.prev = xp;
        if (xpn !== null) xpn.prev = x;
        moveRootToFront(tab, balanceInsertion(root, x));
        if (this.recording) {
          const at = this.positionOf(x);
          this.shot({ t: "insert", index: at.index, pos: at.pos, binCount: -1 });
        }
        return null;
      }
    }
  }

  get(key: Key): string | null {
    this.equalsCalls = 0;
    this.compareCalls = 0;
    const hash = this.hash(key);
    const tab = this.table;
    if (tab === null || tab.length === 0) {
      this.shot({ t: "miss" });
      return null;
    }
    const n = tab.length;
    const index = indexFor(hash, n);
    this.shot({ t: "index", index, cap: n });
    const first = tab[index];
    if (first === null) {
      this.shot({ t: "empty", index });
      this.shot({ t: "miss" });
      return null;
    }
    const firstSame = first.hash === hash && this.equals(key, first.key);
    this.shot({
      t: "visit",
      index,
      pos: 0,
      hashEq: first.hash === hash,
      equalsCalled: first.hash === hash,
      same: firstSame,
    });
    if (firstSame) {
      this.shot({ t: "found", index, pos: 0, value: first.value });
      return first.value;
    }
    let e = first.next;
    if (e !== null) {
      if (first.tree) {
        let root: JNode = first;
        while (root.parent) root = root.parent;
        const r = this.find(root, hash, key, index);
        if (r) {
          if (this.recording)
            this.shot({ t: "found", index, pos: this.positionOf(r).pos, value: r.value });
          return r.value;
        }
        this.shot({ t: "miss" });
        return null;
      }
      let k = 1;
      do {
        const same = e.hash === hash && this.equals(key, e.key);
        this.shot({
          t: "visit",
          index,
          pos: k,
          hashEq: e.hash === hash,
          equalsCalled: e.hash === hash,
          same,
        });
        if (same) {
          this.shot({ t: "found", index, pos: k, value: e.value });
          return e.value;
        }
        k++;
      } while ((e = e.next) !== null);
    }
    this.shot({ t: "miss" });
    return null;
  }

  /** TreeNode.find (Comparable 키). 같은 hash 끼리는 compareTo 로 방향을 정한다 */
  private find(start: JNode, h: number, k: Key, index: number): JNode | null {
    let p: JNode | null = start;
    do {
      const node: JNode = p!;
      const pl = node.left;
      const pr = node.right;
      const ph = node.hash;
      const pos = this.recording ? this.positionOf(node).pos : -1;
      if (ph > h) {
        this.shot({ t: "treeVisit", index, pos, equalsCalled: false, dir: -1 });
        p = pl;
      } else if (ph < h) {
        this.shot({ t: "treeVisit", index, pos, equalsCalled: false, dir: 1 });
        p = pr;
      } else if (this.equals(k, node.key)) {
        this.shot({ t: "treeVisit", index, pos, equalsCalled: true, dir: 0 });
        return node;
      } else if (pl === null) {
        this.shot({ t: "treeVisit", index, pos, equalsCalled: true, dir: 1 });
        p = pr;
      } else if (pr === null) {
        this.shot({ t: "treeVisit", index, pos, equalsCalled: true, dir: -1 });
        p = pl;
      } else {
        const dir = this.compare(k, node.key);
        if (dir !== 0) {
          this.shot({ t: "treeVisit", index, pos, equalsCalled: true, dir: Math.sign(dir) });
          p = dir < 0 ? pl : pr;
        } else {
          // Comparable 이 아니거나 compareTo 가 0: 오른쪽을 통째로 찾고 없으면 왼쪽 (장면에는 나오지 않는다)
          const q = this.find(pr, h, k, index);
          if (q) return q;
          p = pl;
        }
      }
    } while (p !== null);
    return null;
  }
}

function rotateLeft(root: JNode, p: JNode | null): JNode {
  let r: JNode | null;
  let pp: JNode | null;
  let rl: JNode | null;
  if (p !== null && (r = p.right) !== null) {
    if ((rl = p.right = r.left) !== null) rl.parent = p;
    if ((pp = r.parent = p.parent) === null) (root = r).red = false;
    else if (pp.left === p) pp.left = r;
    else pp.right = r;
    r.left = p;
    p.parent = r;
  }
  return root;
}

function rotateRight(root: JNode, p: JNode | null): JNode {
  let l: JNode | null;
  let pp: JNode | null;
  let lr: JNode | null;
  if (p !== null && (l = p.left) !== null) {
    if ((lr = p.left = l.right) !== null) lr.parent = p;
    if ((pp = l.parent = p.parent) === null) (root = l).red = false;
    else if (pp.right === p) pp.right = l;
    else pp.left = l;
    l.right = p;
    p.parent = l;
  }
  return root;
}

function balanceInsertion(root: JNode, x: JNode): JNode {
  x.red = true;
  for (let xp: JNode | null, xpp: JNode | null, xppl: JNode | null, xppr: JNode | null; ;) {
    if ((xp = x.parent) === null) {
      x.red = false;
      return x;
    } else if (!xp.red || (xpp = xp.parent) === null) return root;
    if (xp === (xppl = xpp.left)) {
      if ((xppr = xpp.right) !== null && xppr.red) {
        xppr.red = false;
        xp.red = false;
        xpp.red = true;
        x = xpp;
      } else {
        if (x === xp.right) {
          root = rotateLeft(root, (x = xp));
          xpp = (xp = x.parent) === null ? null : xp.parent;
        }
        if (xp !== null) {
          xp.red = false;
          if (xpp !== null) {
            xpp.red = true;
            root = rotateRight(root, xpp);
          }
        }
      }
    } else {
      if (xppl !== null && xppl.red) {
        xppl.red = false;
        xp.red = false;
        xpp.red = true;
        x = xpp;
      } else {
        if (x === xp.left) {
          root = rotateRight(root, (x = xp));
          xpp = (xp = x.parent) === null ? null : xp.parent;
        }
        if (xp !== null) {
          xp.red = false;
          if (xpp !== null) {
            xpp.red = true;
            root = rotateLeft(root, xpp);
          }
        }
      }
    }
  }
}

function moveRootToFront(tab: (JNode | null)[], root: JNode) {
  const n = tab.length;
  const index = indexFor(root.hash, n);
  const first = tab[index];
  if (root !== first) {
    tab[index] = root;
    const rp = root.prev;
    const rn = root.next;
    if (rn !== null) rn.prev = rp;
    if (rp !== null) rp.next = rn;
    if (first !== null) first.prev = root;
    root.next = first;
    root.prev = null;
  }
}

// ---------------------------------------------------------------- 장면 상태

export interface Calc {
  key: string;
  hashCode: number;
  /** h >>> 16 */
  high: number;
  hash: number;
  /** 칸 수. 아직 배열이 없으면 0 */
  cap: number;
  index: number | null;
  /** 어디까지 셈했나: 1 hashCode, 2 섞기, 3 칸 번호 */
  stage: 1 | 2 | 3;
}

export interface HashState {
  scenario: HashScenario;
  table: TableView;
  /** resize 하는 동안의 옛 배열 */
  old: TableView | null;
  size: number;
  threshold: number;
  op: { kind: "put" | "get"; key: string; value: string | null } | null;
  calc: Calc | null;
  /** 지금 보는 칸과 노드 (노드는 nodes 위치) */
  focus: { table: "new" | "old"; index: number; node: number | null } | null;
  /** 이번 연산에서 들른 노드 (focus 칸의 nodes 위치) */
  path: number[];
  /** put 이 돌려준 옛 값, get 이 찾은 값. 아직 없으면 null, 돌려준 값이 null 이면 "null" */
  result: string | null;
  calls: { equals: number; compareTo: number };
  /** 이번 단계에 바뀐 것: calc, size, threshold, cap, old, result, b<칸>, b<칸>:<키> */
  changed: string[];
}

type Captions = Record<Locale, string>;
const q = (s: string) => `"${s}"`;

interface BuildCtx {
  scenario: HashScenario;
  locale: Locale;
  frames: Frame<HashState>[];
  op: HashState["op"];
  calc: Calc | null;
  path: number[];
  result: string | null;
}

function push(
  ctx: BuildCtx,
  shot: Shot,
  caption: Captions,
  extra: Partial<HashState> & { changed?: string[] },
) {
  const state: HashState = {
    scenario: ctx.scenario,
    table: shot.table,
    old: shot.old,
    size: shot.size,
    threshold: shot.threshold,
    op: ctx.op,
    calc: ctx.calc,
    focus: null,
    path: [...ctx.path],
    result: ctx.result,
    calls: { equals: shot.equalsCalls, compareTo: shot.compareCalls },
    changed: [],
    ...extra,
  };
  ctx.frames.push({ state: structuredClone(state), caption: caption[ctx.locale] });
}

const binKey = (i: number) => `b${i}`;
const nodeKey = (i: number, key: string) => `b${i}:${key}`;

function nodeAt(t: TableView, index: number, pos: number): NodeView {
  const b = t.bins.find((x) => x.index === index);
  if (!b) throw new Error(`bin ${index} empty`);
  return b.nodes[pos];
}

const keysOf = (t: TableView, index: number) =>
  t.bins.find((b) => b.index === index)?.nodes.map((n) => n.key) ?? [];

/** 미리 채운 map 의 시작 프레임 */
function startShot(m: JHashMap): Shot {
  return {
    ev: { t: "miss" },
    table: tableView(m.table),
    old: null,
    size: m.size,
    threshold: m.threshold,
    equalsCalls: 0,
    compareCalls: 0,
  };
}

function takeShots(m: JHashMap, run: () => void): Shot[] {
  const from = m.shots.length;
  run();
  return m.shots.slice(from);
}

function find<T extends Ev["t"]>(
  shots: Shot[],
  t: T,
  from = 0,
): Shot & { ev: Extract<Ev, { t: T }> } {
  for (let i = from; i < shots.length; i++)
    if (shots[i].ev.t === t) return shots[i] as Shot & { ev: Extract<Ev, { t: T }> };
  throw new Error(`no ${t}`);
}

function calcOf(key: Key, cap: number, index: number | null, stage: Calc["stage"]): Calc {
  return {
    key: key.label,
    hashCode: key.hashCode,
    high: key.hashCode >>> 16,
    hash: spread(key.hashCode),
    cap,
    index,
    stage,
  };
}

/**
 * 숫자로 끝나는 말 뒤의 조사. 끝 숫자를 한국어로 읽어 받침이 있으면 앞 것을 쓴다
 * (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔 은 받침, 2 이, 4 사, 5 오, 9 구 는 받침 없음. 10, 100 처럼 0 으로 끝나면 십, 백 이라 받침).
 * 로와 으로는 ㄹ 받침(1, 7, 8)이면 로.
 */
export function josa(
  word: string,
  pair: "은/는" | "이/가" | "을/를" | "과/와" | "으로/로",
): string {
  const c = word[word.length - 1];
  if (!/[0-9]/.test(c)) throw new Error(`josa: ${word}`);
  const [withFinal, without] = pair.split("/");
  if (pair === "으로/로") return `${word} ${"036".includes(c) ? withFinal : without}`;
  return `${word} ${"013678".includes(c) ? withFinal : without}`;
}

/** put 이나 get 의 셈 한 줄 (hashCode, 섞기, 칸 번호) */
function calcCaption(
  kind: "put" | "get",
  key: Key,
  value: string | null,
  cap: number,
  index: number,
): Captions {
  const call = kind === "put" ? `put(${q(key.label)}, ${value})` : `get(${q(key.label)})`;
  const h = key.hashCode;
  return {
    ko: `${call}: hashCode ${hex8(h)} 에 위 16비트를 XOR 하면 hash ${hex8(spread(h))}, hash & ${cap - 1} = ${index} 이므로 ${index}번 칸입니다.`,
    en: `${call}: hashCode ${hex8(h)} XOR its top 16 bits gives hash ${hex8(spread(h))}, and hash & ${cap - 1} = ${index}, so bucket ${index}.`,
  };
}

// ---------------------------------------------------------------- 시나리오 1: 넣기와 사슬

export const PUT_OPS: readonly { kind: "put" | "get"; key: string; value?: string }[] = [
  { kind: "put", key: "kiwi", value: "1" },
  { kind: "put", key: "plum", value: "2" },
  { kind: "put", key: "lemon", value: "3" },
  { kind: "put", key: "fig", value: "4" },
  { kind: "put", key: "kiwi", value: "5" },
  { kind: "get", key: "lemon" },
];

function putScenario(ctx: BuildCtx) {
  const m = new JHashMap();
  push(
    ctx,
    startShot(m),
    {
      ko: "new HashMap<>() 은 배열을 아직 만들지 않습니다. 칸 수 0, 크기 0. 첫 put 에서 만듭니다.",
      en: "new HashMap<>() does not create the array yet. 0 buckets, size 0. The first put creates it.",
    },
    {},
  );

  PUT_OPS.forEach((op, k) => {
    const key = strKey(op.key);
    ctx.op = { kind: op.kind, key: op.key, value: op.value ?? null };
    ctx.path = [];
    ctx.result = null;
    const shots = takeShots(m, () => (op.kind === "put" ? m.put(key, op.value!) : m.get(key)));
    const idx = find(shots, "index");
    const cap = idx.ev.cap;
    const index = idx.ev.index;

    if (k === 0) {
      // 첫 키는 셈을 나누어 보여 준다. put() 은 hash(key) 를 먼저 셈하고 putVal 안에서 배열을 만든다
      const h = key.hashCode;
      ctx.calc = calcOf(key, 0, null, 1);
      push(
        ctx,
        find(shots, "hash"),
        {
          ko: `put(${q(op.key)}, ${op.value}) 은 먼저 키의 hashCode() 를 부릅니다. 키 ${q(op.key)} 의 hashCode 는 ${h}, 16진수로 ${hex8(h)} 입니다.`,
          en: `put(${q(op.key)}, ${op.value}) first calls the key's hashCode(). For ${q(op.key)} it is ${h}, ${hex8(h)} in hex.`,
        },
        { changed: ["calc"] },
      );
      ctx.calc = calcOf(key, 0, null, 2);
      push(
        ctx,
        find(shots, "hash"),
        {
          ko: `hash() 는 위 16비트를 아래로 내려 XOR 합니다. ${hex8(h)} ^ ${hex8(h >>> 16)} = ${hex8(spread(h))} 입니다.`,
          en: `hash() XORs the top 16 bits down into the bottom. ${hex8(h)} ^ ${hex8(h >>> 16)} = ${hex8(spread(h))}.`,
        },
        { changed: ["calc"] },
      );
      const alloc = find(shots, "alloc");
      ctx.calc = calcOf(key, alloc.ev.cap, null, 2);
      push(
        ctx,
        alloc,
        {
          ko: `배열이 아직 없어 resize() 가 ${alloc.ev.cap}칸 배열을 만들고, 문턱을 ${alloc.ev.cap} x 0.75 = ${josa(String(alloc.ev.threshold), "으로/로")} 둡니다.`,
          en: `There is no array yet, so resize() creates ${alloc.ev.cap} buckets and sets the threshold to ${alloc.ev.cap} x 0.75 = ${alloc.ev.threshold}.`,
        },
        { changed: ["cap", "threshold"] },
      );
      ctx.calc = calcOf(key, cap, index, 3);
      push(
        ctx,
        idx,
        {
          ko: `칸 번호는 hash & (${cap} - 1), 곧 아래 4비트입니다. ${lowBits(spread(h), 4)} 이므로 ${index}번 칸입니다. 섞지 않았다면 ${lowBits(h, 4)} 이라 ${indexFor(h, cap)}번이었습니다.`,
          en: `The bucket is hash & (${cap} - 1), the low 4 bits: ${lowBits(spread(h), 4)}, so bucket ${index}. Without spreading it would be ${lowBits(h, 4)}, bucket ${indexFor(h, cap)}.`,
        },
        { focus: { table: "new", index, node: null }, changed: ["calc", binKey(index)] },
      );
    } else {
      ctx.calc = calcOf(key, cap, index, 3);
      const emptyShot = shots.find((s) => s.ev.t === "empty");
      if (emptyShot && op.kind === "put") {
        // 빈 칸이면 셈과 놓기를 한 프레임으로
        const sizeShot = find(shots, "size");
        const c = calcCaption("put", key, op.value!, cap, index);
        ctx.result = "null";
        push(
          ctx,
          sizeShot,
          {
            ko: `${c.ko} 비어 있어 새 노드를 놓고 null 을 돌려줍니다. 크기는 ${josa(String(sizeShot.size), "이/가")} 됩니다.`,
            en: `${c.en} It is empty, so a new node goes there and null is returned. Size ${sizeShot.size}.`,
          },
          {
            focus: { table: "new", index, node: 0 },
            changed: ["calc", binKey(index), nodeKey(index, op.key), "size", "result"],
          },
        );
        return;
      }
      push(ctx, idx, calcCaption(op.kind, key, op.value ?? null, cap, index), {
        focus: { table: "new", index, node: null },
        changed: ["calc", binKey(index)],
      });
    }

    for (const s of shots) {
      const ev = s.ev;
      if (ev.t === "empty" && k === 0) {
        const sizeShot = find(shots, "size");
        ctx.result = "null";
        push(
          ctx,
          sizeShot,
          {
            ko: `${index}번 칸이 비어 있어 새 노드를 그대로 놓습니다. 옛 값이 없으므로 put 은 null 을 돌려줍니다. 크기는 ${josa(String(sizeShot.size), "이/가")} 됩니다.`,
            en: `Bucket ${index} is empty, so the new node goes straight in. There was no old value, so put returns null. Size ${sizeShot.size}.`,
          },
          {
            focus: { table: "new", index, node: 0 },
            changed: [nodeKey(index, op.key), "size", "result"],
          },
        );
      } else if (ev.t === "visit") {
        const n = nodeAt(s.table, ev.index, ev.pos);
        ctx.path.push(ev.pos);
        const where = {
          ko: ev.pos === 0 ? "첫 노드" : `${ev.pos + 1}번째 노드`,
          en: ev.pos === 0 ? "The first node" : `Node ${ev.pos + 1}`,
        };
        if (!ev.hashEq) {
          push(
            ctx,
            s,
            {
              ko: `${where.ko} ${q(n.key)} 의 hash 는 ${hex8(n.hash)}, 찾는 키와 달라 equals 를 부르지 않고 다음으로 갑니다.`,
              en: `${where.en}, ${q(n.key)}, has hash ${hex8(n.hash)}, which differs, so equals is not called and the walk moves on.`,
            },
            {
              focus: { table: "new", index: ev.index, node: ev.pos },
              changed: [nodeKey(ev.index, n.key)],
            },
          );
        } else if (ev.same && op.kind === "put") {
          const rep = find(shots, "replace");
          ctx.result = rep.ev.old;
          push(
            ctx,
            rep,
            {
              ko: `${where.ko} ${q(n.key)} 의 hash 가 같고 equals 도 true 라 같은 키입니다. 값을 ${rep.ev.old} 에서 ${josa(op.value!, "으로/로")} 바꾸고 옛 값 ${josa(rep.ev.old, "을/를")} 돌려줍니다. 크기는 그대로 ${rep.size} 입니다.`,
              en: `${where.en}, ${q(n.key)}, has the same hash and equals returns true, so it is the same key. The value changes from ${rep.ev.old} to ${op.value}, the old value ${rep.ev.old} is returned, and the size stays ${rep.size}.`,
            },
            {
              focus: { table: "new", index: ev.index, node: ev.pos },
              changed: [nodeKey(ev.index, n.key), "result"],
            },
          );
        } else if (ev.same) {
          const found = find(shots, "found");
          ctx.result = found.ev.value;
          push(
            ctx,
            found,
            {
              ko: `${where.ko} ${q(n.key)} 의 hash 가 같고 equals 도 true 라 찾았습니다. get 은 ${josa(found.ev.value, "을/를")} 돌려줍니다. equals 는 ${found.equalsCalls}번만 불렀습니다.`,
              en: `${where.en}, ${q(n.key)}, has the same hash and equals returns true: found. get returns ${found.ev.value}. equals ran only ${found.equalsCalls === 1 ? "once" : `${found.equalsCalls} times`}.`,
            },
            {
              focus: { table: "new", index: ev.index, node: ev.pos },
              changed: [nodeKey(ev.index, n.key), "result"],
            },
          );
        }
      } else if (ev.t === "insert") {
        const sizeShot = find(shots, "size");
        const prevKey = keysOf(s.table, ev.index)[ev.pos - 1];
        ctx.result = "null";
        push(
          ctx,
          sizeShot,
          {
            ko: `next 가 null 인 끝에 닿아 ${q(prevKey)} 뒤에 ${q(op.key)} 노드를 붙이고 null 을 돌려줍니다. 한 칸에 노드 ${ev.pos + 1}개가 사슬로 이어지고, 크기는 ${josa(String(sizeShot.size), "이/가")} 됩니다.`,
            en: `The walk reaches the end (next is null), so ${q(op.key)} is linked after ${q(prevKey)} and null is returned. The bucket now chains ${ev.pos + 1} nodes. Size ${sizeShot.size}.`,
          },
          {
            focus: { table: "new", index: ev.index, node: ev.pos },
            changed: [nodeKey(ev.index, op.key), "size", "result"],
          },
        );
      }
    }
  });
  const last = m.shots[m.shots.length - 1];
  const chained = last.table.bins.filter((b) => b.nodes.length > 1);
  const keyCount = last.table.bins.reduce((a, b) => a + b.nodes.length, 0);
  ctx.op = null;
  ctx.calc = null;
  ctx.path = [];
  push(
    ctx,
    last,
    {
      ko: `끝: 크기 ${last.size}, 문턱 ${last.threshold}. ${last.table.cap}칸 가운데 ${last.table.bins.length}칸에 키 ${keyCount}개가 있고, ${chained[0].index}번 칸에는 ${chained[0].nodes.map((n) => q(n.key)).join(", ")} 두 노드가 사슬로 이어져 있습니다.`,
      en: `End: ${keyCount} keys in ${last.table.bins.length} of the ${last.table.cap} buckets, with ${chained[0].nodes.map((n) => q(n.key)).join(" and ")} chained in bucket ${chained[0].index}. Size ${last.size}, threshold ${last.threshold}.`,
    },
    {},
  );
}

// ---------------------------------------------------------------- 시나리오 2: 16칸에서 32칸으로

/** 들어간 순서. 1번 칸에 1, 17, 33, 49 / 4번 칸에 4, 20 / 7번 칸에 7, 23, 39 / 10, 29, 15 는 혼자 */
export const RESIZE_PREFILL: readonly number[] = [1, 17, 33, 49, 4, 20, 7, 23, 39, 10, 29, 15];
export const RESIZE_KEY = 26;

function resizeScenario(ctx: BuildCtx) {
  const m = new JHashMap();
  m.recording = false;
  RESIZE_PREFILL.forEach((k) => m.put(intKey(k), `v${k}`));
  m.recording = true;
  push(
    ctx,
    startShot(m),
    {
      ko: `Integer 키 12개가 16칸에 들어 있습니다. Integer 의 hashCode 는 값 그대로이고 작은 수는 섞어도 그대로라, 칸 번호는 값을 16 으로 나눈 나머지입니다. 크기와 문턱은 모두 12 입니다.`,
      en: `Twelve Integer keys sit in 16 buckets. An Integer's hashCode is its value and spreading leaves small values unchanged, so the bucket is the value mod 16. Size 12, threshold 12.`,
    },
    {},
  );

  const key = intKey(RESIZE_KEY);
  const k = String(RESIZE_KEY);
  ctx.op = { kind: "put", key: k, value: `v${k}` };
  const shots = takeShots(m, () => m.put(key, `v${k}`));
  const idx = find(shots, "index");
  const first = keysOf(find(shots, "visit").table, idx.ev.index)[0];
  ctx.calc = calcOf(key, idx.ev.cap, idx.ev.index, 3);
  ctx.path = [0];
  push(
    ctx,
    find(shots, "visit"),
    {
      ko: `put(${k}, v${k}): hash ${k}, ${k} & 15 = ${idx.ev.index} 이므로 ${idx.ev.index}번 칸입니다. 첫 노드 ${josa(first, "은/는")} hash 가 달라 지나갑니다.`,
      en: `put(${k}, v${k}): hash ${k}, ${k} & 15 = ${idx.ev.index}, so bucket ${idx.ev.index}. The first node, ${first}, has a different hash and is passed over.`,
    },
    {
      focus: { table: "new", index: idx.ev.index, node: 0 },
      changed: ["calc", binKey(idx.ev.index), nodeKey(idx.ev.index, first)],
    },
  );
  const size = find(shots, "size");
  ctx.path = [0, 1];
  push(
    ctx,
    size,
    {
      ko: `${first} 뒤에 ${k} 노드를 붙입니다. ++size 가 ${josa(String(size.size), "이/가")} 되어 문턱 ${josa(String(size.threshold), "을/를")} 넘습니다.`,
      en: `${k} is linked after ${first}. ++size makes ${size.size}, which exceeds the threshold of ${size.threshold}.`,
    },
    {
      focus: { table: "new", index: idx.ev.index, node: 1 },
      changed: [nodeKey(idx.ev.index, k), "size"],
    },
  );
  ctx.path = [];

  const rs = find(shots, "resize");
  push(
    ctx,
    rs,
    {
      ko: `resize(): ${rs.ev.newCap}칸 새 배열을 만들고 문턱도 두 배인 ${josa(String(rs.ev.threshold), "으로/로")} 올립니다. 옛 배열을 0번 칸부터 차례로 옮깁니다.`,
      en: `resize(): a new ${rs.ev.newCap}-bucket array, and the threshold doubles to ${rs.ev.threshold}. The old array is moved over bucket by bucket from 0.`,
    },
    { changed: ["cap", "threshold", "old"] },
  );

  const oldCap = rs.ev.oldCap;
  let firstChain = true;
  for (let i = shots.indexOf(rs) + 1; i < shots.length; i++) {
    const s = shots[i];
    const ev = s.ev;
    if (ev.t === "classify") {
      const keys = keysOf(s.old!, ev.j);
      const lo = ev.lo.map((p) => keys[p]);
      const hi = ev.hi.map((p) => keys[p]);
      const sp = shots[i + 1] as Shot & { ev: Extract<Ev, { t: "split" }> };
      if (firstChain) {
        const tagged: TableView = {
          cap: s.old!.cap,
          bins: s.old!.bins.map((b) =>
            b.index === ev.j
              ? {
                  ...b,
                  nodes: b.nodes.map((n, p) => ({
                    ...n,
                    tag: ev.lo.includes(p) ? ("lo" as const) : ("hi" as const),
                  })),
                }
              : b,
          ),
        };
        push(
          ctx,
          { ...s, old: tagged },
          {
            ko: `${ev.j}번 칸 사슬 ${keys.join(", ")}: 노드마다 hash & ${josa(String(oldCap), "을/를")} 봅니다(${josa(String(oldCap), "은/는")} 옛 칸 수). 0 이면 lo 로 ${ev.j}번에 남고, 아니면 hi 로 ${ev.j} + ${oldCap} = ${ev.j + oldCap}번에 갑니다. lo 는 ${lo.join(", ")}, hi 는 ${hi.join(", ")}. hash 를 다시 셈하지 않습니다.`,
            en: `The chain in bucket ${ev.j} (${keys.join(", ")}): each node checks hash & ${oldCap} (the old capacity). 0 means lo, staying at ${ev.j}; otherwise hi, going to ${ev.j} + ${oldCap} = ${ev.j + oldCap}. lo is ${lo.join(", ")}; hi is ${hi.join(", ")}. No hash is recomputed.`,
          },
          { focus: { table: "old", index: ev.j, node: null }, changed: [binKey(ev.j)] },
        );
        push(
          ctx,
          sp,
          {
            ko: `새 ${ev.j}번 칸에는 lo 사슬 ${lo.join(", ")}, 새 ${ev.j + oldCap}번 칸에는 hi 사슬 ${josa(hi.join(", "), "이/가")} 놓입니다. 사슬 안의 순서는 그대로입니다.`,
            en: `The lo chain ${lo.join(", ")} goes to new bucket ${ev.j} and the hi chain ${hi.join(", ")} to new bucket ${ev.j + oldCap}. Order inside each chain is kept.`,
          },
          {
            focus: { table: "new", index: ev.j, node: null },
            changed: [binKey(ev.j), binKey(ev.j + oldCap)],
          },
        );
        firstChain = false;
      } else {
        const parts = [
          lo.length ? `새 ${ev.j}번 칸에 ${lo.join(", ")}` : null,
          hi.length ? `새 ${ev.j + oldCap}번 칸에 ${hi.join(", ")}` : null,
        ].filter((x): x is string => x !== null);
        const ko = josa(parts.join(", "), "을/를");
        const en = [
          lo.length ? `${lo.join(", ")} to ${ev.j}` : null,
          hi.length ? `${hi.join(", ")} to ${ev.j + oldCap}` : null,
        ]
          .filter(Boolean)
          .join("; ");
        push(
          ctx,
          sp,
          {
            ko: `${ev.j}번 칸 사슬 ${josa(keys.join(", "), "을/를")} hash & ${oldCap} 으로 나누어 ${ko} 놓습니다.`,
            en: `The chain in bucket ${ev.j} (${keys.join(", ")}) splits on hash & ${oldCap}: ${en}.`,
          },
          {
            focus: { table: "new", index: ev.j, node: null },
            changed: [binKey(ev.j), binKey(ev.j + oldCap)],
          },
        );
      }
      i++;
    } else if (ev.t === "move") {
      const label = keysOf(s.table, ev.to)[0];
      push(
        ctx,
        s,
        {
          ko: `${ev.j}번 칸은 노드 ${label} 하나뿐이라 나누지 않고 hash & ${ev.to === ev.j ? oldCap * 2 - 1 : oldCap * 2 - 1} = ${ev.to}, ${ev.to}번 칸에 바로 놓습니다.${ev.to === ev.j ? " 자리가 그대로입니다." : ` ${ev.j} + ${oldCap} 입니다.`}`,
          en: `Bucket ${ev.j} holds a single node, ${label}, so it goes straight to hash & ${oldCap * 2 - 1} = ${ev.to}.${ev.to === ev.j ? " Same place." : ` That is ${ev.j} + ${oldCap}.`}`,
        },
        { focus: { table: "new", index: ev.to, node: 0 }, changed: [binKey(ev.j), binKey(ev.to)] },
      );
    } else if (ev.t === "resized") {
      ctx.op = null;
      ctx.calc = null;
      ctx.result = "null";
      const keyCount = s.table.bins.reduce((a, b) => a + b.nodes.length, 0);
      push(
        ctx,
        s,
        {
          ko: `끝: ${s.table.cap}칸에 키 ${keyCount}개, 크기 ${s.size}, 문턱 ${s.threshold}. 어느 키든 옛 칸 j 아니면 j + ${oldCap} 에 있고, ${keyCount}번째 put 은 null 을 돌려줍니다.`,
          en: `End: ${keyCount} keys in ${s.table.cap} buckets, size ${s.size}, threshold ${s.threshold}. Every key is at its old bucket j or at j + ${oldCap}, and put number ${keyCount} returns null.`,
        },
        { changed: ["old", "result"] },
      );
    }
  }
}

// ---------------------------------------------------------------- 시나리오 3: 충돌과 트리

/** Aa, BB, C# 셋은 hashCode 가 모두 2112. 셋을 세 번 이어 붙인 27개는 hashCode 가 모두 같다 */
export const COLLIDE_BLOCKS = ["Aa", "BB", "C#"] as const;
export function collidingKeys(): string[] {
  const out: string[] = [];
  for (const a of COLLIDE_BLOCKS)
    for (const b of COLLIDE_BLOCKS) for (const c of COLLIDE_BLOCKS) out.push(a + b + c);
  return out;
}
/** 미리 넣는 8개와 그 뒤에 넣는 셋, 마지막에 찾는 키 (가장 나중에 넣은 키) */
export const TREE_PREFILL = 8;
export const TREE_PUTS = 3;
export const TREE_GET = "BBAaBB";

function treeifyScenario(ctx: BuildCtx) {
  const keys = collidingKeys();
  const m = new JHashMap();
  m.recording = false;
  for (let i = 0; i < TREE_PREFILL; i++) m.put(strKey(keys[i]), String(i + 1));
  m.recording = true;
  const start = startShot(m);
  const h = stringHashCode(keys[0]);
  const hash = spread(h);
  const b0 = start.table.bins[0].index;
  push(
    ctx,
    start,
    {
      ko: `${keys.slice(0, TREE_PREFILL).map(q).join(", ")} 8개는 hashCode 가 모두 ${h} 이라 hash 도 모두 ${hex8(hash)}, ${b0}번 칸 한 사슬에 모였습니다. 크기 8, 문턱 12 입니다.`,
      en: `The 8 keys ${keys.slice(0, TREE_PREFILL).map(q).join(", ")} all have hashCode ${h}, so the same hash ${hex8(hash)}, and they share one chain in bucket ${b0}. Size 8, threshold 12.`,
    },
    { focus: { table: "new", index: b0, node: null } },
  );

  for (let k = TREE_PREFILL; k < TREE_PREFILL + TREE_PUTS; k++) {
    const key = strKey(keys[k]);
    const value = String(k + 1);
    ctx.op = { kind: "put", key: key.label, value };
    ctx.result = null;
    const shots = takeShots(m, () => m.put(key, value));
    const idx = find(shots, "index");
    const ins = find(shots, "insert");
    const tb = find(shots, "treeifyBin");
    const after = find(shots, "size");
    ctx.calc = calcOf(key, idx.ev.cap, idx.ev.index, 3);
    ctx.path = Array.from({ length: ins.ev.pos }, (_, i) => i);
    push(
      ctx,
      tb,
      {
        ko: `put(${q(key.label)}, ${value}): 같은 hash 라 ${idx.ev.index}번 칸입니다. 노드 ${ins.ev.pos}개 모두 hash 가 같아 equals 를 ${ins.equalsCalls}번 불렀지만 다른 키라 끝에 붙입니다. 칸에 이미 노드가 ${ins.ev.pos}개, TREEIFY_THRESHOLD 8 이상이었으므로 treeifyBin 을 부릅니다.`,
        en: `put(${q(key.label)}, ${value}): the same hash, so bucket ${idx.ev.index}. All ${ins.ev.pos} nodes share the hash, so equals ran ${ins.equalsCalls} times, all different keys, and the node is appended. The bucket already held ${ins.ev.pos} nodes, at least TREEIFY_THRESHOLD 8, so treeifyBin is called.`,
      },
      {
        focus: { table: "new", index: idx.ev.index, node: ins.ev.pos },
        changed: ["calc", nodeKey(idx.ev.index, key.label)],
      },
    );
    ctx.path = [];
    ctx.result = "null";
    if (tb.ev.resize) {
      const done = find(shots, "resized");
      const newIndex = done.table.bins[0].index;
      const allLo = newIndex === tb.ev.index;
      const n = keysOf(done.table, newIndex).length;
      const cap = String(tb.ev.cap);
      push(
        ctx,
        after,
        {
          ko: `칸 수 ${josa(cap, "이/가")} MIN_TREEIFY_CAPACITY 64 보다 작아 트리 대신 resize() 로 ${done.ev.cap}칸이 됩니다. hash & ${cap} = ${allLo ? "0 이므로 모두 lo" : `${cap} 이므로 모두 hi`}, 사슬 ${n}개가 통째로 ${newIndex}번 칸${allLo ? "에 남습니다" : "으로 갑니다"}. hash 가 같으면 늘려도 갈라지지 않습니다. 크기는 ${josa(String(after.size), "이/가")} 됩니다.`,
          en: `${cap} buckets is fewer than MIN_TREEIFY_CAPACITY 64, so instead of a tree, resize() makes ${done.ev.cap}. hash & ${cap} is ${allLo ? "0 for every node, all lo" : `${cap} for every node, all hi`}, and the whole chain of ${n} ${allLo ? "stays in" : "moves to"} bucket ${newIndex}. Equal hashes never separate by growing. Size ${after.size}.`,
        },
        {
          focus: { table: "new", index: newIndex, node: null },
          changed: ["cap", "threshold", binKey(newIndex), "size", "result"],
        },
      );
    } else {
      const tf = find(shots, "treeify");
      const bin = after.table.bins.find((b) => b.index === tf.ev.index)!;
      const depth = Math.max(...bin.nodes.map((n) => n.tree!.depth));
      push(
        ctx,
        after,
        {
          ko: `이제 칸이 ${tb.ev.cap}개라 트리로 바꿉니다. 노드 ${bin.nodes.length}개를 next 순서대로 레드블랙 트리에 넣는데, hash 가 모두 같아 String 의 compareTo 로 방향을 정합니다. 뿌리인 ${q(bin.nodes[bin.root!].key)} 노드가 칸 맨 앞에 오고, 가장 깊은 노드는 뿌리에서 ${depth}단계 아래입니다. 크기는 ${josa(String(after.size), "이/가")} 됩니다.`,
          en: `Now there are ${tb.ev.cap} buckets, so the bin becomes a tree. The ${bin.nodes.length} nodes go into a red-black tree in next order; all hashes are equal, so String's compareTo picks the direction. The root ${q(bin.nodes[bin.root!].key)} moves to the front of the bucket, and the deepest node is ${depth} levels below it. Size ${after.size}.`,
        },
        {
          focus: { table: "new", index: tf.ev.index, node: bin.root },
          changed: [binKey(tf.ev.index), "size", "result"],
        },
      );
    }
  }

  // 트리에서 찾기
  const key = strKey(TREE_GET);
  ctx.op = { kind: "get", key: key.label, value: null };
  ctx.result = null;
  const shots = takeShots(m, () => m.get(key));
  const idx = find(shots, "index");
  ctx.calc = calcOf(key, idx.ev.cap, idx.ev.index, 3);
  ctx.path = [];
  let rootPos = -1;
  for (const s of shots) {
    const ev = s.ev;
    if (ev.t === "visit") {
      const n = nodeAt(s.table, ev.index, ev.pos);
      rootPos = ev.pos;
      ctx.path.push(ev.pos);
      push(
        ctx,
        s,
        {
          ko: `get(${q(key.label)}): ${ev.index}번 칸 첫 노드는 트리의 뿌리 ${q(n.key)} 입니다. getNode 는 첫 노드부터 봅니다. hash 는 같지만 equals 가 false 라 트리 찾기 find 로 들어갑니다.`,
          en: `get(${q(key.label)}): the first node of bucket ${ev.index} is the tree root ${q(n.key)}. getNode always checks the first node: the hash matches but equals is false, so the tree search, find, begins.`,
        },
        {
          focus: { table: "new", index: ev.index, node: ev.pos },
          changed: ["calc", nodeKey(ev.index, n.key)],
        },
      );
    } else if (ev.t === "treeVisit" && ev.dir !== 0) {
      const n = nodeAt(s.table, ev.index, ev.pos);
      if (ctx.path[ctx.path.length - 1] !== ev.pos) ctx.path.push(ev.pos);
      const side = ev.dir < 0 ? { ko: "왼쪽", en: "left" } : { ko: "오른쪽", en: "right" };
      const again = ev.pos === rootPos && s.compareCalls <= 1;
      const viaCompare = s.compareCalls > (ctx.frames.at(-1)?.state.calls.compareTo ?? 0);
      const why = viaCompare
        ? {
            ko: `compareTo 결과 찾는 키가 더 ${ev.dir < 0 ? "작아" : "커"}`,
            en: `compareTo says the key is ${ev.dir < 0 ? "smaller" : "larger"}, so`,
          }
        : { ko: `${side.ko} 자식만 있어`, en: `only the ${side.en} child exists, so` };
      push(
        ctx,
        s,
        {
          ko: `${again ? "find 는 뿌리부터 시작해 뿌리 노드와 다시 equals 를 부릅니다(false). " : `${q(n.key)}: hash 가 같고 equals 는 false. `}${why.ko} ${side.ko} 자식으로 내려갑니다.`,
          en: `${again ? `find starts at the root and calls equals on ${q(n.key)} again (false). ` : `${q(n.key)}: same hash, equals is false; `}${why.en} the search goes to the ${side.en} child.`,
        },
        {
          focus: { table: "new", index: ev.index, node: ev.pos },
          changed: [nodeKey(ev.index, n.key)],
        },
      );
    } else if (ev.t === "treeVisit") {
      const n = nodeAt(s.table, ev.index, ev.pos);
      if (ctx.path[ctx.path.length - 1] !== ev.pos) ctx.path.push(ev.pos);
      const found = find(shots, "found");
      ctx.result = found.ev.value;
      // 트리가 되기 전 사슬은 넣은 순서였다: 그 자리까지 노드마다 equals 한 번
      const chainCalls = keys.indexOf(TREE_GET) + 1;
      push(
        ctx,
        found,
        {
          ko: `${q(n.key)}: equals 가 true 라 찾았습니다. get 은 ${josa(found.ev.value, "을/를")} 돌려줍니다. 넣은 순서의 사슬이었다면 맨 끝이라 equals 를 ${chainCalls}번 불렀을 텐데, 트리에서는 equals ${found.equalsCalls}번, compareTo ${found.compareCalls}번입니다.`,
          en: `${q(n.key)}: equals is true, found. get returns ${found.ev.value}. At the end of the chain in insertion order it would have taken ${chainCalls} equals calls; the tree used ${found.equalsCalls} equals and ${found.compareCalls} compareTo calls.`,
        },
        {
          focus: { table: "new", index: ev.index, node: ev.pos },
          changed: [nodeKey(ev.index, n.key), "result"],
        },
      );
    }
  }
}

export function hashFrames(scenario: HashScenario, locale: Locale): Frame<HashState>[] {
  const ctx: BuildCtx = {
    scenario,
    locale,
    frames: [],
    op: null,
    calc: null,
    path: [],
    result: null,
  };
  if (scenario === "put") putScenario(ctx);
  else if (scenario === "resize") resizeScenario(ctx);
  else treeifyScenario(ctx);
  return ctx.frames;
}

// ---------------------------------------------------------------- 한 줄 요약 (SVG aria-label, 테스트)

function binToken(b: BinView): string {
  const keys = b.nodes.map((n) => n.key + (n.tag ? `/${n.tag}` : "")).join(",");
  if (!b.tree) return `${b.index}:${keys}`;
  return `${b.index}:tree(${b.nodes[b.root!].key};${b.nodes.length})`;
}

function tableToken(t: TableView): string {
  if (t.cap === 0) return "table null";
  return `cap ${t.cap} ${t.bins.map(binToken).join(" ") || "empty"}`;
}

export function stateLine(s: HashState): string {
  const op = s.op
    ? `${s.op.kind} ${s.op.key}${s.op.value !== null ? `=${s.op.value}` : ""}`
    : "none";
  const calc = s.calc
    ? `; hashCode ${hex8(s.calc.hashCode)}${s.calc.stage >= 2 ? ` hash ${hex8(s.calc.hash)}` : ""}${s.calc.stage >= 3 && s.calc.index !== null ? ` index ${s.calc.index}` : ""}`
    : "";
  const focus = s.focus
    ? `; at ${s.focus.table === "old" ? "old " : ""}${s.focus.index}${s.focus.node !== null ? `.${s.focus.node}` : ""}`
    : "";
  const old = s.old ? `; old ${tableToken(s.old)}` : "";
  const result = s.result !== null ? `; returns ${s.result}` : "";
  return `${op}${calc}${focus}; ${tableToken(s.table)}${old}; size ${s.size} threshold ${s.threshold}${result}; equals ${s.calls.equals} compareTo ${s.calls.compareTo}`;
}
