// 열린 주소법 장면들이 함께 쓰는 모형 (DSA-006). 한 칸에 키 하나만 두고, 차 있으면 다음 칸을 본다. 끝 다음은 0번이다.
import { entryOf, slotOf, sumOf, type Entry } from "../hash-table-slots/hash";

/** 지웠다는 표시. 찾을 때는 지나가고, 넣을 때는 빈 칸처럼 쓴다 */
export const GONE = "gone";
export type Cell = Entry | typeof GONE | null;
export type Flat = readonly Cell[];

export const emptyFlat = (slots: number): Flat => Array.from({ length: slots }, () => null);
export const isEntry = (c: Cell): c is Entry => c !== null && c !== GONE;
export const homeOf = (e: Entry, slots: number) => slotOf(e.hash, slots);
/** a 칸에서 b 칸까지 앞으로 몇 칸인가. 끝 다음은 0번 */
export const ahead = (a: number, b: number, slots: number) => (b - a + slots) % slots;

/** 제 칸부터 차례로 본다. 찾는 키나 빈 칸에서 멈춘다. path 는 들여다본 칸 */
export function look(flat: Flat, key: string, hash = sumOf(key)) {
  const path: number[] = [];
  for (let i = 0; i < flat.length; i++) {
    const at = (slotOf(hash, flat.length) + i) % flat.length;
    const cell = flat[at];
    path.push(at);
    if (cell === null) return { path, found: false };
    if (isEntry(cell) && cell.key === key) return { path, found: true };
  }
  return { path, found: false };
}

/** 넣는다. 지운 표시가 있던 칸은 다시 쓴다 */
export function add(flat: Flat, e: Entry): Flat {
  const { path, found } = look(flat, e.key, e.hash);
  if (found) return flat;
  const free = path.find((i) => !isEntry(flat[i]));
  if (free === undefined) throw new Error("full");
  return flat.map((c, i) => (i === free ? e : c));
}

export const flatOf = (keys: readonly string[], slots: number): Flat =>
  keys.map((k) => entryOf(k)).reduce(add, emptyFlat(slots));

export const indexOf = (flat: Flat, key: string) =>
  flat.findIndex((c) => isEntry(c) && c.key === key);

/** 칸을 그냥 비운다. 뒤의 키를 찾지 못하게 될 수 있다 */
export const wipe = (flat: Flat, key: string): Flat =>
  flat.map((c, i) => (i === indexOf(flat, key) ? null : c));
/** 지웠다는 표시를 남긴다 */
export const mark = (flat: Flat, key: string): Flat =>
  flat.map((c, i) => (i === indexOf(flat, key) ? GONE : c));

export interface Pull {
  /** 들여다본 칸 */
  at: number;
  /** 그 키의 제 칸 */
  home: number;
  /** 비어 있던 칸으로 당겼나 */
  moved: boolean;
  hole: number;
  after: Flat;
}

/** 비운 자리를 뒤의 키로 메운다. 제 칸이 빈 자리보다 뒤인 키는 당기지 않는다 */
export function pullBack(flat: Flat, key: string): Pull[] {
  const n = flat.length;
  const cells: Cell[] = [...flat];
  let hole = indexOf(flat, key);
  cells[hole] = null;
  const steps: Pull[] = [];
  for (let at = (hole + 1) % n; ; at = (at + 1) % n) {
    const cell = cells[at];
    if (cell === null || !isEntry(cell)) return steps;
    const home = homeOf(cell, n);
    const from = hole;
    const moved = ahead(home, at, n) >= ahead(hole, at, n);
    if (moved) {
      cells[hole] = cell;
      cells[at] = null;
      hole = at;
    }
    steps.push({ at, home, moved, hole: from, after: [...cells] });
  }
}

/** 붙어 있는 찬 칸의 묶음 가운데 이 칸이 든 것의 길이 */
export function runAt(flat: Flat, at: number): number {
  const n = flat.length;
  if (flat[at] === null) return 0;
  let a = at;
  let b = at;
  while (flat[(a - 1 + n) % n] !== null && (a - 1 + n) % n !== b) a = (a - 1 + n) % n;
  while (flat[(b + 1) % n] !== null && (b + 1) % n !== a) b = (b + 1) % n;
  return ahead(a, b, n) + 1;
}
