// 배열과 연결 리스트 장면의 엔진 (DSA-010). OpenJDK 21 의 ArrayList, LinkedList, ArrayDeque 를 그대로 옮긴 작은 모형이다.
// 연산은 제너레이터라서 원소 하나를 옮기거나 노드 하나를 건너갈 때마다 멈춘다. 장면(frames.ts)은 멈출 때마다 상태를 찍고,
// 시험과 다른 코드는 run() 으로 끝까지 돌린다. 자바로 치면 Iterator 를 돌려주는 메서드이고, yield 는 next() 한 번이 멈추는 자리다.
// 자바의 System.arraycopy 는 여러 원소를 한 번에 옮기지만, 여기서는 한 원소씩 옮기며 센다.

/** 제너레이터를 끝까지 돌리고 돌려준 값을 받는다 */
export function run<T>(op: Generator<unknown, T>): T {
  for (;;) {
    const r = op.next();
    if (r.done) return r.value;
  }
}

export type Cell = string | null;

/** ArraysSupport.newLength: 꼭 필요한 만큼과 원하는 만큼 가운데 큰 쪽을 더한다 (길이 한도는 다루지 않는다) */
export const newLength = (oldLength: number, minGrowth: number, prefGrowth: number) =>
  oldLength + Math.max(minGrowth, prefGrowth);

export type ArrayEvent =
  | { kind: "grow"; from: number; to: number }
  | { kind: "copy"; count: number }
  | { kind: "move"; from: number; to: number }
  | { kind: "write"; at: number }
  | { kind: "clear"; at: number };

/** java.util.ArrayList 의 배열과 크기 */
export class ArrayListModel {
  data: Cell[];
  size = 0;
  /** 같은 배열 안에서 한 칸씩 옮긴 원소 수 */
  moves = 0;
  /** 늘리며 새 배열로 복사한 원소 수 */
  copies = 0;
  /** 새 배열로 옮기는 동안의 옛 배열 */
  old: Cell[] | null = null;
  private lazy: boolean;

  /** 용량을 주지 않으면 new ArrayList<>() 처럼 길이 0 에서 시작해 첫 add 에서 10 이 된다 */
  constructor(capacity?: number) {
    this.lazy = capacity === undefined;
    this.data = new Array<Cell>(capacity ?? 0).fill(null);
  }

  get capacity() {
    return this.data.length;
  }

  private *grow(min: number): Generator<ArrayEvent, void> {
    const from = this.data.length;
    const to = from > 0 || !this.lazy ? newLength(from, min - from, from >> 1) : Math.max(10, min);
    this.old = this.data;
    this.data = new Array<Cell>(to).fill(null);
    yield { kind: "grow", from, to };
    for (let i = 0; i < from; i++) this.data[i] = this.old[i];
    if (from > 0) {
      this.copies += from;
      yield { kind: "copy", count: from };
    }
    this.old = null;
  }

  *add(e: string): Generator<ArrayEvent, void> {
    if (this.size === this.data.length) yield* this.grow(this.size + 1);
    this.data[this.size] = e;
    yield { kind: "write", at: this.size++ };
  }

  *addAt(index: number, e: string): Generator<ArrayEvent, void> {
    if (this.size === this.data.length) yield* this.grow(this.size + 1);
    for (let i = this.size - 1; i >= index; i--) {
      this.data[i + 1] = this.data[i];
      this.moves++;
      yield { kind: "move", from: i, to: i + 1 };
    }
    this.data[index] = e;
    this.size++;
    yield { kind: "write", at: index };
  }

  *removeAt(index: number): Generator<ArrayEvent, Cell> {
    const out = this.data[index];
    for (let i = index + 1; i < this.size; i++) {
      this.data[i - 1] = this.data[i];
      this.moves++;
      yield { kind: "move", from: i, to: i - 1 };
    }
    this.data[--this.size] = null;
    yield { kind: "clear", at: this.size };
    return out;
  }
}

export interface LNode {
  id: number;
  item: Cell;
  prev: LNode | null;
  next: LNode | null;
}

export type ListEvent =
  | { kind: "enter"; at: LNode; from: "first" | "last" }
  | { kind: "hop"; at: LNode }
  | { kind: "create"; node: LNode }
  | { kind: "link"; node: LNode }
  | { kind: "bypass"; node: LNode; pred: LNode | null; succ: LNode | null }
  | { kind: "detach"; node: LNode };

/** java.util.LinkedList: 이중 연결 노드와 양 끝 참조 */
export class LinkedListModel {
  first: LNode | null = null;
  last: LNode | null = null;
  size = 0;
  /** next 나 prev 를 따라 다음 노드로 건너간 수 */
  hops = 0;
  /** 새 값을 적은 next, prev 의 수 (떼어 낸 노드의 링크를 비우는 것은 세지 않는다) */
  links = 0;
  private ids = 0;

  constructor(items: readonly string[] = []) {
    for (const e of items) run(this.addAt(this.size, e));
    this.links = 0;
  }

  nodes(): LNode[] {
    const out: LNode[] = [];
    for (let x = this.first; x; x = x.next) out.push(x);
    return out;
  }

  /** LinkedList.node(index): index < (size >> 1) 이면 first 에서, 아니면 last 에서 걷는다 */
  *node(index: number): Generator<ListEvent, LNode> {
    if (index < this.size >> 1) {
      let x = this.first as LNode;
      yield { kind: "enter", at: x, from: "first" };
      for (let i = 0; i < index; i++) {
        x = x.next as LNode;
        this.hops++;
        yield { kind: "hop", at: x };
      }
      return x;
    }
    let x = this.last as LNode;
    yield { kind: "enter", at: x, from: "last" };
    for (let i = this.size - 1; i > index; i--) {
      x = x.prev as LNode;
      this.hops++;
      yield { kind: "hop", at: x };
    }
    return x;
  }

  /** linkBefore(e, succ). succ 가 null 이면 linkLast(e) */
  *linkBefore(e: string, succ: LNode | null): Generator<ListEvent, LNode> {
    const pred = succ ? succ.prev : this.last;
    const node: LNode = { id: this.ids++, item: e, prev: pred, next: succ };
    this.links += Number(pred !== null) + Number(succ !== null);
    yield { kind: "create", node };
    if (succ) {
      succ.prev = node;
      this.links++;
    } else this.last = node;
    if (pred) {
      pred.next = node;
      this.links++;
    } else this.first = node;
    this.size++;
    yield { kind: "link", node };
    return node;
  }

  *addAt(index: number, e: string): Generator<ListEvent, void> {
    if (index === this.size) yield* this.linkBefore(e, null);
    else yield* this.linkBefore(e, yield* this.node(index));
  }

  *removeAt(index: number): Generator<ListEvent, Cell> {
    return yield* this.unlink(yield* this.node(index));
  }

  *unlink(x: LNode): Generator<ListEvent, Cell> {
    const { item, next, prev } = x;
    if (prev) {
      prev.next = next;
      this.links += Number(next !== null);
    } else this.first = next;
    if (next) {
      next.prev = prev;
      this.links += Number(prev !== null);
    } else this.last = prev;
    x.prev = x.next = null;
    yield { kind: "bypass", node: x, pred: prev, succ: next };
    x.item = null;
    this.size--;
    yield { kind: "detach", node: x };
    return item;
  }
}

/** LinkedList.ListItr: 커서는 원소 사이에 있고, 다음 노드를 쥐고 있다 */
export class ListItrModel {
  next: LNode | null = null;
  nextIndex = 0;
  constructor(private readonly list: LinkedListModel) {}

  static *at(list: LinkedListModel, index: number): Generator<ListEvent, ListItrModel> {
    const it = new ListItrModel(list);
    it.next = index === list.size ? null : yield* list.node(index);
    it.nextIndex = index;
    return it;
  }

  /** next(): 다음 노드로 한 번 건너간다 */
  step(): Cell {
    const x = this.next as LNode;
    this.next = x.next;
    this.nextIndex++;
    this.list.hops++;
    return x.item;
  }

  *add(e: string): Generator<ListEvent, void> {
    yield* this.list.linkBefore(e, this.next);
    this.nextIndex++;
  }
}

export type DequeEvent =
  | { kind: "write"; at: number }
  | { kind: "take"; at: number }
  | { kind: "grow"; from: number; to: number }
  | { kind: "slide"; count: number };

/** java.util.ArrayDeque: 원형으로 쓰는 배열. tail 칸은 늘 비어 있다 */
export class ArrayDequeModel {
  elements: Cell[];
  head = 0;
  tail = 0;
  /** 늘리며 새 배열로 옮긴 원소 수와, 앞쪽 토막을 끝으로 민 원소 수 */
  copies = 0;

  /** new ArrayDeque<>(n) 은 n + 1 칸, new ArrayDeque<>() 는 17칸 */
  constructor(numElements = 16) {
    this.elements = new Array<Cell>(numElements < 1 ? 1 : numElements + 1).fill(null);
  }

  get size() {
    const n = this.tail - this.head;
    return n < 0 ? n + this.elements.length : n;
  }

  static inc(i: number, modulus: number) {
    return i + 1 >= modulus ? 0 : i + 1;
  }
  static dec(i: number, modulus: number) {
    return i - 1 < 0 ? modulus - 1 : i - 1;
  }

  private *grow(): Generator<DequeEvent, void> {
    const from = this.elements.length;
    const to = from + (from < 64 ? from + 2 : from >> 1);
    const es = (this.elements = [...this.elements, ...new Array<Cell>(to - from).fill(null)]);
    this.copies += from;
    yield { kind: "grow", from, to };
    if (this.tail < this.head || (this.tail === this.head && es[this.head] !== null)) {
      const space = to - from;
      const count = from - this.head;
      for (let i = from - 1; i >= this.head; i--) es[i + space] = es[i];
      for (let i = this.head; i < this.head + space; i++) es[i] = null;
      this.head += space;
      this.copies += count;
      yield { kind: "slide", count };
    }
  }

  *addLast(e: string): Generator<DequeEvent, void> {
    const at = this.tail;
    this.elements[at] = e;
    this.tail = ArrayDequeModel.inc(at, this.elements.length);
    yield { kind: "write", at };
    if (this.head === this.tail) yield* this.grow();
  }

  *addFirst(e: string): Generator<DequeEvent, void> {
    const at = ArrayDequeModel.dec(this.head, this.elements.length);
    this.elements[at] = e;
    this.head = at;
    yield { kind: "write", at };
    if (this.head === this.tail) yield* this.grow();
  }

  *pollFirst(): Generator<DequeEvent, Cell> {
    const at = this.head;
    const e = this.elements[at];
    if (e !== null) {
      this.elements[at] = null;
      this.head = ArrayDequeModel.inc(at, this.elements.length);
      yield { kind: "take", at };
    }
    return e;
  }

  *pollLast(): Generator<DequeEvent, Cell> {
    const at = ArrayDequeModel.dec(this.tail, this.elements.length);
    const e = this.elements[at];
    if (e !== null) {
      this.elements[at] = null;
      this.tail = at;
      yield { kind: "take", at };
    }
    return e;
  }
}
