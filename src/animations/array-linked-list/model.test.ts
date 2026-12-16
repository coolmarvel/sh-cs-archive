// 배열과 연결 리스트 엔진 검사 (DSA-010). 기대값은 세는 줄을 더해 다시 컴파일한 JDK 21.0.13.1 의 ArrayList, LinkedList, ArrayDeque 를
// eclipse-temurin:21-jdk 컨테이너에서 돌려 얻은 수다. 손으로 계산한 값은 그렇게 적었다.
import { describe, expect, it } from "vitest";
import {
  ArrayDequeModel,
  ArrayListModel,
  LinkedListModel,
  ListItrModel,
  newLength,
  run,
} from "./model";

const letters = (n: number) => Array.from({ length: n }, (_, i) => String(i));
const arrayOf = (n: number) => {
  const m = new ArrayListModel();
  for (const e of letters(n)) run(m.add(e));
  return m;
};
const items = (m: LinkedListModel) => m.nodes().map((x) => x.item);

/** 인덱스마다: get 의 걸음, add 가 옮긴 수, add 의 걸음, remove 가 옮긴 수 */
function counts(n: number, i: number) {
  const get = new LinkedListModel(letters(n));
  run(get.node(i));
  const add = new LinkedListModel(letters(n));
  run(add.addAt(i, "x"));
  const a = arrayOf(n);
  run(a.addAt(i, "x"));
  const r = arrayOf(n);
  run(r.removeAt(i));
  return [get.hops, a.moves, add.hops, r.moves];
}

describe("인덱스마다의 옮김과 걸음 (CASE-305)", () => {
  it("원소 8개", () => {
    expect(letters(8).map((_, i) => counts(8, i))).toEqual([
      [0, 8, 0, 7],
      [1, 7, 1, 6],
      [2, 6, 2, 5],
      [3, 5, 3, 4],
      [3, 4, 3, 3],
      [2, 3, 2, 2],
      [1, 2, 1, 1],
      [0, 1, 0, 0],
    ]);
  });
  it("원소 1,000개", () => {
    expect([0, 250, 499, 500, 750, 999].map((i) => counts(1000, i))).toEqual([
      [0, 1000, 0, 999],
      [250, 750, 250, 749],
      [499, 501, 499, 500],
      [499, 500, 499, 499],
      [249, 250, 249, 249],
      [0, 1, 0, 0],
    ]);
  });
  it("뒤쪽 절반에서 빼면 옮긴 수와 걸음 수가 같다", () => {
    for (const n of [7, 8, 31])
      for (let i = n >> 1; i < n; i++) {
        const [, , , moves] = counts(n, i);
        const l = new LinkedListModel(letters(n));
        run(l.removeAt(i));
        expect(l.hops).toBe(moves);
      }
  });
  it("get(i) 로 1,000개를 모두 읽으면 249,500걸음, 반복자는 1,000걸음", () => {
    const l = new LinkedListModel(letters(1000));
    for (let i = 0; i < 1000; i++) run(l.node(i));
    expect(l.hops).toBe(249_500);
    const m = new LinkedListModel(letters(1000));
    const it = run(ListItrModel.at(m, 0));
    while (it.next) it.step();
    expect(m.hops).toBe(1000);
  });
});

describe("ArrayList 의 용량 (CASE-306)", () => {
  const capacities = (m: ArrayListModel, n: number) => {
    const seen = [m.capacity];
    for (const e of letters(n)) {
      run(m.add(e));
      if (m.capacity !== seen[seen.length - 1]) seen.push(m.capacity);
    }
    return seen;
  };
  it("기본 생성자는 첫 add 에서 10, 그 뒤 1.5배", () => {
    expect(capacities(new ArrayListModel(), 1000)).toEqual([
      0, 10, 15, 22, 33, 49, 73, 109, 163, 244, 366, 549, 823, 1234,
    ]);
  });
  it("용량 0 과 4 에서 시작하면", () => {
    expect(capacities(new ArrayListModel(0), 20)).toEqual([0, 1, 2, 3, 4, 6, 9, 13, 19, 28]);
    expect(capacities(new ArrayListModel(4), 10)).toEqual([4, 6, 9, 13]);
  });
  it("복사한 원소의 합", () => {
    for (const [n, copied] of [
      [10, 0],
      [16, 25],
      [100, 202],
      [1000, 2456],
      [10_000, 28_096],
    ])
      expect(arrayOf(n).copies, String(n)).toBe(copied);
    expect(new ArrayListModel(1000).copies).toBe(0);
  });
  it("백만 번이면 2,430,972개: 길이만 따라가며 계산", () => {
    let cap = 10;
    let copied = 0;
    for (; cap < 1_000_000; cap = newLength(cap, 1, cap >> 1)) copied += cap;
    expect([copied, cap]).toEqual([2_430_972, 1_215_487]);
  });
  it("늘리기는 빈 자리가 없을 때만 한다", () => {
    const m = arrayOf(10);
    run(m.removeAt(9));
    run(m.add("x"));
    expect([m.capacity, m.copies]).toEqual([10, 0]);
    run(m.addAt(0, "y"));
    expect([m.capacity, m.copies, m.moves]).toEqual([15, 10, 10]);
  });
});

describe("LinkedList 의 양 끝 (DSA-010)", () => {
  it("빈 목록, 하나뿐인 목록", () => {
    const l = new LinkedListModel();
    run(l.addAt(0, "a"));
    expect([l.first === l.last, l.links, items(l)]).toEqual([true, 0, ["a"]]);
    expect(run(l.removeAt(0))).toBe("a");
    expect([l.first, l.last, l.size, l.hops]).toEqual([null, null, 0, 0]);
  });
  it("끝에 더하기는 걷지 않고 링크 2개", () => {
    const l = new LinkedListModel(letters(1000));
    run(l.addAt(1000, "x"));
    expect([l.hops, l.links, l.last?.item]).toEqual([0, 2, "x"]);
  });
  it("prev 로 거꾸로 읽어도 같은 원소", () => {
    const l = new LinkedListModel(letters(5));
    run(l.removeAt(2));
    run(l.addAt(1, "x"));
    const back = [];
    for (let x = l.last; x; x = x.prev) back.unshift(x.item);
    expect(back).toEqual(items(l));
    expect(back).toEqual(["0", "x", "1", "3", "4"]);
  });
});

describe("ArrayDeque 의 원형 배열 (DSA-010)", () => {
  it("칸 수는 원소 수 + 1 에서 시작하고 64칸까지는 두 배 + 2, 그 뒤 1.5배", () => {
    expect(new ArrayDequeModel(5).elements).toHaveLength(6);
    const d = new ArrayDequeModel();
    const seen = [d.elements.length];
    for (const e of letters(600)) {
      run(d.addLast(e));
      if (d.elements.length !== seen[seen.length - 1]) seen.push(d.elements.length);
    }
    expect(seen).toEqual([17, 36, 74, 111, 166, 249, 373, 559, 838]);
  });
  it("앞과 뒤 어느 쪽에 넣고 빼도 순서가 맞는다", () => {
    const d = new ArrayDequeModel(3);
    const want: string[] = [];
    for (let k = 0; k < 200; k++) {
      if (k % 3 === 0) {
        run(d.addFirst(`f${k}`));
        want.unshift(`f${k}`);
      } else if (k % 7 === 6) expect(run(d.pollLast())).toBe(want.pop() ?? null);
      else if (k % 5 === 4) expect(run(d.pollFirst())).toBe(want.shift() ?? null);
      else {
        run(d.addLast(`l${k}`));
        want.push(`l${k}`);
      }
      expect(d.size).toBe(want.length);
      expect(d.elements[d.tail]).toBeNull();
    }
  });
});
