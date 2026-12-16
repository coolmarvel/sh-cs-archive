// 배열과 연결 리스트 장면의 단계 (DSA-010). 모형(model.ts)의 연산을 실제로 돌리며, 모형이 멈출 때마다 상태를 하나 찍는다.
// insert: 같은 add(2, X) 를 ArrayList 와 LinkedList 에. remove: 같은 remove(4) 를 둘에. walk: 가까운 끝에서 걷기와 ListIterator.
// grow: new ArrayList<>(4) 에 열 번 더하기. ring: new ArrayDeque<>(5) 가 끝을 돌아 쓰고, 가득 차면 늘어나기.
// 자바로 치면 모형은 JDK 클래스의 작은 복제본이고, Frame 은 단계마다 찍은 불변 스냅숏이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  ArrayDequeModel,
  ArrayListModel,
  LinkedListModel,
  ListItrModel,
  run,
  type Cell,
  type LNode,
} from "./model";

export const SCENARIOS = ["insert", "remove", "walk", "grow", "ring"] as const;
export type ListScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<ListScenario, string>> = {
  ko: {
    insert: "가운데 넣기",
    remove: "가운데 빼기",
    walk: "가까운 끝부터",
    grow: "배열 늘리기",
    ring: "원형 배열",
  },
  en: {
    insert: "Insert in middle",
    remove: "Remove in middle",
    walk: "From nearer end",
    grow: "Growing the array",
    ring: "Circular array",
  },
};

export interface ArrayView {
  cells: Cell[];
  size: number;
  moves: number;
  copies: number;
  /** 늘리는 동안의 옛 배열 */
  old: Cell[] | null;
  /** 이번 단계에 값을 적은 칸 */
  hot: number[];
  /** 옮긴 뒤 옛 값이 남은 칸 */
  stale: number | null;
  /** 배열 늘리기: 지금까지 add 마다 복사한 원소 수 */
  adds: { item: string; copied: number }[];
}

export interface NodeView {
  id: number;
  item: string;
  /** 놓인 자리. 처음 있던 노드는 0, 1, 2 ..., 새 노드는 두 노드 사이의 .5 */
  col: number;
  /** 새 노드는 한 줄 아래에 그린다 */
  low: boolean;
  /** 떼어 내는 중인 노드 */
  out: boolean;
  prev: number | null;
  next: number | null;
}

export interface LinkedView {
  nodes: NodeView[];
  first: number | null;
  last: number | null;
  size: number;
  /** 이번 호출이 걸은 수와 지금까지의 합 */
  hops: number;
  totalHops: number;
  links: number;
  /** 걷는 x 가 있는 노드 */
  at: number | null;
  /** 반복자가 쥔 다음 노드 */
  cursor: number | null;
  /** 이번 단계에 새로 적은 링크: "<노드>.next", "<노드>.prev" */
  fresh: string[];
}

export interface DequeView {
  cells: Cell[];
  head: number;
  tail: number;
  size: number;
  copies: number;
  hot: number[];
  /** 같은 일을 ArrayList 로 했을 때 remove(0) 이 민 원소 수의 합 */
  shifted: number;
}

export type Turn = "start" | "array" | "linked" | "deque" | "done";

export interface ListsState {
  scenario: ListScenario;
  /** 지금 부른 메서드 */
  op: string;
  turn: Turn;
  /** 이번 단계에 돌려준 값 */
  result: string | null;
  /** 넣거나 빼는 원소 */
  target: string | null;
  array: ArrayView | null;
  linked: LinkedView | null;
  deque: DequeView | null;
}

const LETTERS = "ABCDEFGHIJ".split("");
export const INSERT_N = 6;
export const INSERT_AT = 2;
export const REMOVE_N = 8;
export const REMOVE_AT = 4;
/** 넣기, 빼기 장면의 배열 용량: new ArrayList<>() 가 첫 add 에서 갖는 10 */
export const CAPACITY = 10;
export const GROW_FROM = 4;
export const DEQUE_ELEMENTS = 5;

type Text = Record<Locale, string>;

class Recorder {
  readonly out: { state: ListsState; caption: Text }[] = [];
  op = "";
  turn: Turn = "start";
  target: string | null = null;
  private opHops = 0;
  private cols = new Map<number, { col: number; low: boolean }>();
  readonly adds: { item: string; copied: number }[] = [];
  constructor(
    private readonly scenario: ListScenario,
    private readonly src: {
      array?: ArrayListModel;
      linked?: LinkedListModel;
      deque?: ArrayDequeModel;
      shadow?: ArrayListModel;
    },
  ) {
    src.linked?.nodes().forEach((x, i) => this.cols.set(x.id, { col: i, low: false }));
  }

  /** 새 호출을 시작한다: 걸음을 0 부터 센다 */
  call(op: string, turn: Turn) {
    this.op = op;
    this.turn = turn;
    this.opHops = this.src.linked?.hops ?? 0;
  }

  private linkedView(o: {
    at?: LNode | null;
    cursor?: LNode | null;
    fresh?: string[];
    extra?: LNode;
    out?: LNode;
  }): LinkedView | null {
    const l = this.src.linked;
    if (!l) return null;
    const nodes = l.nodes();
    for (const x of [o.extra, o.out]) if (x && !nodes.includes(x)) nodes.push(x);
    const col = (x: LNode) => this.cols.get(x.id)!.col;
    for (const x of nodes)
      if (!this.cols.has(x.id))
        this.cols.set(x.id, { col: (col(x.prev!) + col(x.next!)) / 2, low: true });
    return {
      nodes: nodes
        .filter((x) => x.item !== null)
        .map((x) => ({
          id: x.id,
          item: x.item as string,
          ...this.cols.get(x.id)!,
          out: x === o.out,
          prev: x.prev?.id ?? null,
          next: x.next?.id ?? null,
        }))
        .sort((a, b) => a.col - b.col),
      first: l.first?.id ?? null,
      last: l.last?.id ?? null,
      size: l.size,
      hops: l.hops - this.opHops,
      totalHops: l.hops,
      links: l.links,
      at: o.at?.id ?? null,
      cursor: o.cursor?.id ?? null,
      fresh: o.fresh ?? [],
    };
  }

  push(
    ko: string,
    en: string,
    o: {
      hot?: number[];
      stale?: number | null;
      result?: string | null;
      linked?: Parameters<Recorder["linkedView"]>[0];
    } = {},
  ) {
    const { array: a, deque: d, shadow } = this.src;
    this.out.push({
      caption: { ko, en },
      state: {
        scenario: this.scenario,
        op: this.op,
        turn: this.turn,
        result: o.result ?? null,
        target: this.target,
        array: a
          ? {
              cells: [...a.data],
              size: a.size,
              moves: a.moves,
              copies: a.copies,
              old: a.old ? [...a.old] : null,
              hot: o.hot ?? [],
              stale: o.stale ?? null,
              adds: this.adds.map((x) => ({ ...x })),
            }
          : null,
        linked: this.linkedView(o.linked ?? {}),
        deque: d
          ? {
              cells: [...d.elements],
              head: d.head,
              tail: d.tail,
              // 가득 차서 tail 이 head 에 닿은 순간의 size() 는 0 이다. 장면에는 든 원소 수를 보인다
              size: d.elements.filter((c) => c !== null).length,
              copies: d.copies,
              hot: o.hot ?? [],
              shifted: shadow?.moves ?? 0,
            }
          : null,
      },
    });
  }
}

const hopsKo = (n: number) => `지금까지 ${n}번 걸었습니다`;
const hopsEn = (n: number) => `That is ${n} ${n === 1 ? "hop" : "hops"} so far`;

/** 배열을 뒤에서부터 하나씩 채운 목록 둘 */
function pair(n: number) {
  const items = LETTERS.slice(0, n);
  const array = new ArrayListModel(CAPACITY);
  for (const e of items) run(array.add(e));
  return { items, array, linked: new LinkedListModel(items) };
}

function insertFrames() {
  const { array, linked } = pair(INSERT_N);
  const r = new Recorder("insert", { array, linked });
  const i = INSERT_AT;
  r.target = "X";
  r.call(`add(${i}, X)`, "start");
  r.push(
    `같은 여섯 원소가 든 두 목록의 인덱스 ${i}, 곧 C 앞에 X 를 넣습니다.`,
    `Both lists hold the same six elements. We insert X at index ${i}, in front of C.`,
  );
  r.call(`add(${i}, X)`, "array");
  for (const ev of array.addAt(i, "X")) {
    if (ev.kind === "move") {
      const e = array.data[ev.to];
      const left = ev.from - i;
      r.push(
        left > 0
          ? `ArrayList: 자리를 비우려고 ${e} 를 ${ev.from}번 칸에서 ${ev.to}번 칸으로 옮깁니다.`
          : `ArrayList: ${e} 까지 옮기면 ${i}번 칸을 써도 됩니다. 모두 ${array.moves}개를 옮겼습니다.`,
        left > 0
          ? `ArrayList: to make room, ${e} moves from slot ${ev.from} to slot ${ev.to}.`
          : `ArrayList: once ${e} has moved, slot ${i} is free to use. That took ${array.moves} moves.`,
        { hot: [ev.to], stale: ev.from },
      );
    } else
      r.push(
        `ArrayList: 비운 ${i}번 칸에 X 를 적으면 끝입니다.`,
        `ArrayList: write X into slot ${i}, and it is done.`,
        { hot: [i] },
      );
  }
  r.call(`add(${i}, X)`, "linked");
  for (const ev of linked.addAt(i, "X")) {
    if (ev.kind === "enter")
      r.push(
        `LinkedList: 크기 6 의 절반인 3 보다 ${i} 가 작으니 first 에서 출발합니다. 아직 C 가 어디 있는지 모릅니다.`,
        `LinkedList: ${i} is less than 3, half of size 6, so the walk starts at first. It does not know yet where C is.`,
        { linked: { at: ev.at } },
      );
    else if (ev.kind === "hop")
      r.push(
        `LinkedList: next 를 따라 ${ev.at.item} 로 갑니다. ${hopsKo(linked.hops)}.`,
        `LinkedList: follow next to ${ev.at.item}. ${hopsEn(linked.hops)}.`,
        { linked: { at: ev.at } },
      );
    else if (ev.kind === "create")
      r.push(
        "LinkedList: 새 노드 X 를 만들며 prev 는 B, next 는 C 로 정합니다. B 와 C 는 아직 X 를 모릅니다.",
        "LinkedList: create node X with prev set to B and next set to C. B and C do not know about X yet.",
        {
          linked: {
            at: ev.node.next,
            extra: ev.node,
            fresh: [`${ev.node.id}.prev`, `${ev.node.id}.next`],
          },
        },
      );
    else if (ev.kind === "link")
      r.push(
        "LinkedList: C 의 prev 와 B 의 next 를 X 로 바꾸면 이어집니다. 다른 노드는 하나도 움직이지 않았습니다.",
        "LinkedList: point C's prev and B's next at X, and it is in. No other node moved.",
        { linked: { fresh: [`${ev.node.next!.id}.prev`, `${ev.node.prev!.id}.next`] } },
      );
  }
  r.turn = "done";
  r.push(
    `결과는 같습니다. ArrayList 는 원소 ${array.moves}개를 옮겼고, LinkedList 는 ${linked.hops}번 걸은 뒤 링크 ${linked.links}개를 적었습니다.`,
    `The result is the same. ArrayList moved ${array.moves} elements; LinkedList walked ${linked.hops} hops, then set ${linked.links} links.`,
  );
  return r.out;
}

function removeFrames() {
  const { array, linked } = pair(REMOVE_N);
  const r = new Recorder("remove", { array, linked });
  const i = REMOVE_AT;
  r.target = "E";
  r.call(`remove(${i})`, "start");
  r.push(
    `여덟 원소가 든 두 목록에서 인덱스 ${i}, 곧 E 를 뺍니다.`,
    `Both lists hold eight elements. We remove index ${i}, the element E.`,
  );
  r.call(`remove(${i})`, "array");
  for (const ev of array.removeAt(i)) {
    if (ev.kind === "move")
      r.push(
        ev.to === i
          ? `ArrayList: E 자리에 뒤의 ${array.data[ev.to]} 를 덮어써 구멍을 메웁니다.`
          : `ArrayList: ${array.data[ev.to]} 도 한 칸 당깁니다. 지금까지 ${array.moves}개를 옮겼습니다.`,
        ev.to === i
          ? `ArrayList: ${array.data[ev.to]} is copied over E to close the gap.`
          : `ArrayList: ${array.data[ev.to]} also shifts one slot down. That is ${array.moves} moves so far.`,
        { hot: [ev.to], stale: ev.from },
      );
    else if (ev.kind === "clear")
      r.push(
        `ArrayList: 남은 ${ev.at}번 칸을 null 로 지웁니다. 그래야 H 를 붙잡고 있는 참조가 둘로 남지 않습니다.`,
        `ArrayList: clear the leftover slot ${ev.at} to null, so that no second reference keeps hold of H.`,
        { hot: [ev.at], result: "E" },
      );
  }
  r.call(`remove(${i})`, "linked");
  let gone: LNode | undefined;
  for (const ev of linked.removeAt(i)) {
    if (ev.kind === "enter")
      r.push(
        `LinkedList: 크기 8 의 절반은 4 이고 ${i} 는 그보다 작지 않으니 last 에서 출발합니다.`,
        `LinkedList: half of size 8 is 4, and ${i} is not less than that, so the walk starts at last.`,
        { linked: { at: ev.at } },
      );
    else if (ev.kind === "hop")
      r.push(
        ev.at.item === "E"
          ? `LinkedList: prev 를 따라 E 에 닿았습니다. ${hopsKo(linked.hops)}.`
          : `LinkedList: prev 를 따라 ${ev.at.item} 로 갑니다. ${hopsKo(linked.hops)}.`,
        ev.at.item === "E"
          ? `LinkedList: follow prev and reach E. ${hopsEn(linked.hops)}.`
          : `LinkedList: follow prev to ${ev.at.item}. ${hopsEn(linked.hops)}.`,
        { linked: { at: ev.at } },
      );
    else if (ev.kind === "bypass") {
      gone = ev.node;
      r.push(
        "LinkedList: D 의 next 를 F 로, F 의 prev 를 D 로 바꾸고 E 의 링크는 비웁니다. 이제 어느 쪽에서 와도 E 를 건너뜁니다.",
        "LinkedList: point D's next at F and F's prev at D, and clear E's own links. Walking from either side now skips E.",
        {
          linked: {
            out: gone,
            fresh: [`${ev.pred!.id}.next`, `${ev.succ!.id}.prev`],
          },
        },
      );
    } else if (ev.kind === "detach")
      r.push(
        "LinkedList: E 노드의 item 도 null 로 비우고 값 E 를 돌려줍니다. 다른 노드는 움직이지 않았습니다.",
        "LinkedList: clear the node's item to null too, and return the value E. No other node moved.",
        { result: "E" },
      );
  }
  r.turn = "done";
  r.push(
    `뒤쪽 절반에서는 두 수가 같습니다. ArrayList 는 ${array.moves}개를 옮겼고 LinkedList 는 ${linked.hops}번 걸었습니다.`,
    `In the back half the two counts match: ArrayList moved ${array.moves} elements and LinkedList walked ${linked.hops} hops.`,
  );
  return r.out;
}

function walkFrames() {
  const linked = new LinkedListModel(LETTERS.slice(0, 8));
  const r = new Recorder("walk", { linked });
  r.call("size() = 8", "start");
  r.push(
    "원소 여덟 개짜리 LinkedList 입니다. 바로 닿는 노드는 양 끝의 first 와 last 뿐입니다.",
    "A LinkedList of eight elements. Only the two ends, first and last, can be reached directly.",
  );
  for (const i of [1, 6]) {
    r.call(`get(${i})`, "linked");
    for (const ev of linked.node(i)) {
      if (ev.kind === "enter")
        r.push(
          i < 4
            ? `${i} 은 8 의 절반인 4 보다 작습니다. first 에서 next 를 따라갑니다.`
            : `${i} 은 4 보다 작지 않습니다. last 에서 prev 를 따라 거꾸로 갑니다.`,
          i < 4
            ? `${i} is less than 4, half of 8. Start at first and follow next.`
            : `${i} is not less than 4. Start at last and follow prev backwards.`,
          { linked: { at: ev.at } },
        );
      else if (ev.kind === "hop")
        r.push(
          i < 4
            ? `한 번 걸어 ${ev.at.item} 에 닿았습니다.`
            : `여기도 한 번이면 닿습니다. first 에서 출발했다면 여섯 번 걸었을 자리입니다.`,
          i < 4
            ? `One hop reaches ${ev.at.item}.`
            : `One hop is enough here too. From first it would have taken six.`,
          { linked: { at: ev.at }, result: ev.at.item },
        );
    }
  }
  r.call("it = listIterator(4)", "linked");
  const op = ListItrModel.at(linked, 4);
  let it: ListItrModel;
  for (;;) {
    const step = op.next();
    if (step.done) {
      it = step.value;
      break;
    }
    const ev = step.value;
    if (ev.kind === "enter")
      r.push(
        "이번에는 인덱스 4 에 반복자를 둡니다. 한가운데라 어느 끝에서도 멉니다.",
        "Now we place an iterator at index 4. It is in the middle, far from both ends.",
        { linked: { at: ev.at } },
      );
    else if (ev.kind === "hop") {
      const there = ev.at.item === "E";
      r.push(
        there
          ? `${linked.hops - 2}번 걸어 E 에 닿았습니다. 반복자는 다음에 줄 노드로 E 를 쥡니다.`
          : `prev 를 따라 ${ev.at.item} 로 갑니다.`,
        there
          ? `${linked.hops - 2} hops reach E. The iterator keeps E as the node to return next.`
          : `Follow prev to ${ev.at.item}.`,
        { linked: there ? { at: ev.at, cursor: ev.at } : { at: ev.at } },
      );
    }
  }
  const add = (e: string, ko: string, en: string) => {
    r.call(`it.add(${e})`, "linked");
    r.target = e;
    let fresh: string[] = [];
    for (const ev of it.add(e))
      if (ev.kind === "link") {
        const x = ev.node;
        fresh = [`${x.id}.prev`, `${x.id}.next`, `${x.prev!.id}.next`, `${x.next!.id}.prev`];
      }
    r.push(ko, en, { linked: { cursor: it.next, fresh } });
  };
  add(
    "X",
    "자리를 이미 쥐고 있으니 걷지 않습니다. 링크 4개만 적어 D 와 E 사이에 X 를 넣습니다.",
    "The iterator already holds the place, so there is no walk. Setting 4 links puts X between D and E.",
  );
  r.call("it.next()", "linked");
  const got = it.step();
  r.push(
    "한 번 걸어 E 를 돌려주고, 다음 노드로 F 를 쥡니다.",
    "One hop: it returns E and now holds F as the next node.",
    { linked: { cursor: it.next }, result: got },
  );
  add("Y", "여기서도 걸음 0 으로 Y 를 넣습니다.", "Y goes in here, again with 0 hops.");
  r.turn = "done";
  r.push(
    "자리 하나를 찾는 데 3걸음, 그다음 자리까지 1걸음이었습니다. 넣기 자체는 목록이 아무리 길어도 링크 4개입니다.",
    "Finding the first place took 3 hops and reaching the next place took 1. The insert itself is 4 links, however long the list is.",
    { linked: { cursor: it.next } },
  );
  return r.out;
}

function growFrames() {
  const array = new ArrayListModel(GROW_FROM);
  const r = new Recorder("grow", { array });
  r.call(`new ArrayList<>(${GROW_FROM})`, "start");
  r.push(
    "용량 4 로 만든 빈 목록입니다. 칸은 네 개지만 크기는 0 입니다.",
    "An empty list created with capacity 4. It has four slots, but its size is 0.",
  );
  const groups = ["A", "BCD", "E", "F", "G", "HI", "J"];
  for (const g of groups) {
    r.call(g.length > 1 ? `add(${g.split("").join("), add(")})` : `add(${g})`, "array");
    const hot: number[] = [];
    for (const e of g) {
      r.adds.push({ item: e, copied: 0 });
      for (const ev of array.add(e)) {
        r.target = e;
        if (ev.kind === "grow")
          r.push(
            `${ev.from}칸이 다 찼습니다. ${ev.from} + ${ev.from >> 1} = ${ev.to} 칸짜리 새 배열을 만듭니다.`,
            `All ${ev.from} slots are full. A new array of ${ev.from} + ${ev.from >> 1} = ${ev.to} slots is created.`,
          );
        else if (ev.kind === "copy") {
          r.adds[r.adds.length - 1].copied = ev.count;
          r.push(
            `옛 배열의 ${ev.count}개를 새 배열로 복사합니다. 옛 배열은 버립니다.`,
            `The ${ev.count} elements are copied into the new array, and the old one is dropped.`,
            { hot: Array.from({ length: ev.count }, (_, k) => k) },
          );
        } else if (ev.kind === "write") hot.push(ev.at);
      }
    }
    const free = array.capacity - array.size;
    const who = g.split("").join(", ");
    r.push(
      free > 0
        ? `${who} 를 적습니다. 빈 칸이 ${free}개 남아 다음 add 도 복사 없이 끝납니다.`
        : `${who} 를 적습니다. 이제 빈 칸이 없어 다음 add 때 늘려야 합니다.`,
      free > 0
        ? `Write ${who}. With ${free} free ${free === 1 ? "slot" : "slots"} left, the next add needs no copying.`
        : `Write ${who}. No slots are free now, so the next add has to grow the array.`,
      { hot },
    );
  }
  r.turn = "done";
  const per = (array.copies / array.size).toFixed(1);
  r.push(
    `열 번 더하는 동안 ${array.copies}개를 복사했습니다. 세 번은 비쌌지만 한 번 평균은 ${per}개입니다.`,
    `Ten adds copied ${array.copies} elements in all. Three of them were expensive, but the average is ${per} per add.`,
  );
  return r.out;
}

function ringFrames() {
  const deque = new ArrayDequeModel(DEQUE_ELEMENTS);
  // 같은 연산을 받는 ArrayList. 앞에서 뺄 때마다 remove(0) 이 뒤를 모두 당긴다
  const shadow = new ArrayListModel(DEQUE_ELEMENTS);
  const r = new Recorder("ring", { deque, shadow });
  r.call(`new ArrayDeque<>(${DEQUE_ELEMENTS})`, "start");
  r.push(
    "원소 5개를 담을 덱이라 칸은 6개입니다. tail 이 가리키는 칸은 늘 비워 두기 때문입니다.",
    "A deque for 5 elements gets 6 slots, because the slot that tail points at is always kept empty.",
  );
  const offer = (list: string, ko: string, en: string) => {
    r.call(
      list.length > 1 ? `offer(${list.split("").join("), offer(")})` : `offer(${list})`,
      "deque",
    );
    const hot: number[] = [];
    for (const e of list) {
      r.target = e;
      run(shadow.add(e));
      for (const ev of deque.addLast(e)) {
        if (ev.kind === "write") {
          hot.push(ev.at);
          if (e === list[list.length - 1]) r.push(ko, en, { hot });
        } else if (ev.kind === "grow")
          r.push(
            `원소 ${ev.from}개로 가득 찼으니 ${ev.from} + ${ev.from + 2} = ${ev.to} 칸 배열로 옮깁니다. 이대로면 F 다음이 빈 칸이라 순서가 끊깁니다.`,
            `With ${ev.from} elements it is full, so it moves to an array of ${ev.from} + ${ev.from + 2} = ${ev.to} slots. As it stands, F is followed by an empty slot and the order is broken.`,
          );
        else if (ev.kind === "slide")
          r.push(
            `head 부터 옛 끝까지의 ${ev.count}개를 새 배열의 끝으로 밉니다. 다시 13번 칸 다음이 0번 칸입니다.`,
            `The ${ev.count} elements from head to the old end slide to the end of the new array. Slot 13 is followed by slot 0 again.`,
            { hot: Array.from({ length: ev.count }, (_, k) => deque.head + k) },
          );
      }
    }
  };
  const poll = (ko: string, en: string) => {
    r.call("poll()", "deque");
    r.target = null;
    run(shadow.removeAt(0));
    const at = deque.head;
    const got = run(deque.pollFirst());
    r.push(ko, en, { hot: [at], result: got });
  };
  offer(
    "ABCD",
    "넷을 차례로 넣습니다. 원소를 적을 때마다 tail 이 다음 칸으로 갑니다.",
    "Four elements go in. Each is written at tail, and tail steps to the next slot.",
  );
  poll(
    "head 칸의 A 를 꺼내고 head 만 다음 칸으로 옮깁니다. 나머지 원소는 그대로 있습니다.",
    "Take A from the head slot and step head to the next slot. The other elements stay where they are.",
  );
  poll(
    "B 도 같습니다. 앞쪽에 빈 칸이 둘 생겼습니다.",
    "The same for B. Two slots at the front are free now.",
  );
  offer(
    "E",
    "E 를 4번 칸에 적습니다. tail 은 마지막 칸인 5 입니다.",
    "E goes into slot 4. Tail is now 5, the last slot.",
  );
  offer(
    "F",
    "F 를 마지막 칸에 적습니다. tail 은 5 다음이 없으니 0 으로 돌아갑니다.",
    "F goes into the last slot. There is no slot after 5, so tail returns to 0.",
  );
  offer(
    "G",
    "G 는 앞에서 비운 0번 칸에 들어갑니다. 배열의 앞이지만 순서로는 F 다음입니다.",
    "G goes into slot 0, freed earlier. It sits at the front of the array but comes after F in order.",
  );
  poll("C 를 꺼냅니다. 이번에도 옮긴 원소는 없습니다.", "Take C. Again nothing else moves.");
  offer(
    "H",
    "H 는 1번 칸에 들어갑니다. 빈 칸은 하나뿐입니다.",
    "H goes into slot 1. Only one slot is free.",
  );
  offer(
    "I",
    "I 를 적고 tail 을 옮기니 head 와 같은 3 이 되었습니다. 빈 칸이 없다는 뜻이라 바로 늘립니다.",
    "I is written, and tail steps to 3, the same as head. That means no slot is free, so it grows right away.",
  );
  poll("D 는 이제 11번 칸에서 나옵니다.", "D now comes out of slot 11.");
  poll("E 를 꺼냅니다. head 는 마지막 칸인 13 입니다.", "Take E. Head is at 13, the last slot.");
  poll(
    "F 를 꺼내면 head 도 13 다음에서 0 으로 돌아갑니다.",
    "Take F, and head too returns from 13 to 0.",
  );
  r.turn = "done";
  r.target = null;
  r.push(
    `여섯 번 꺼내는 동안 나머지 원소는 한 번도 당기지 않았습니다. ArrayList 의 remove(0) 이라면 ${shadow.moves}개를 당겼습니다.`,
    `Six polls never shifted the remaining elements. With ArrayList, remove(0) would have shifted ${shadow.moves}.`,
  );
  return r.out;
}

const BUILD: Record<ListScenario, () => Recorder["out"]> = {
  insert: insertFrames,
  remove: removeFrames,
  walk: walkFrames,
  grow: growFrames,
  ring: ringFrames,
};

export function listFrames(scenario: ListScenario, locale: Locale): Frame<ListsState>[] {
  return BUILD[scenario]().map((f) => ({ state: f.state, caption: f.caption[locale] }));
}

const cell = (c: Cell) => c ?? "_";

/** 언어와 상관없는 상태 한 줄 (aria-label) */
export function stateLine(s: ListsState): string {
  const parts = [`${s.turn} ${s.op || "-"}`];
  const { array: a, linked: l, deque: d } = s;
  if (a) {
    parts.push(`array [${a.cells.map(cell).join(" ")}] size=${a.size}/${a.cells.length}`);
    if (a.old) parts.push(`old [${a.old.map(cell).join(" ")}]`);
    parts.push(s.scenario === "grow" ? `copies=${a.copies}` : `moves=${a.moves}`);
  }
  if (l) {
    const by = new Map(l.nodes.map((x) => [x.id, x]));
    const seq: string[] = [];
    for (
      let x = l.first === null ? undefined : by.get(l.first);
      x;
      x = x.next === null ? undefined : by.get(x.next)
    )
      seq.push(x.item);
    parts.push(`linked ${seq.join("-")} hops=${l.hops} links=${l.links}`);
    if (l.at !== null) parts.push(`at=${by.get(l.at)!.item}`);
    if (l.cursor !== null) parts.push(`next=${by.get(l.cursor)!.item}`);
  }
  if (d)
    parts.push(
      `deque [${d.cells.map(cell).join(" ")}] head=${d.head} tail=${d.tail} size=${d.size} copies=${d.copies}`,
    );
  if (s.result) parts.push(`-> ${s.result}`);
  return parts.join(" | ");
}
