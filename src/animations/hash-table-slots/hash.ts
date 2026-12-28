// 해시 테이블 장면들이 함께 쓰는 모형 (DSA-006).
// 글자 번호(a 는 1, z 는 26)를 모두 더한 수가 해시이고, 그것을 칸 수로 나눈 나머지가 칸 번호다. 손으로도 셀 수 있게 일부러 단순하게 했다.
export interface Entry {
  /** 장면에서 같은 물건을 따라가는 이름 */
  id: string;
  key: string;
  hash: number;
}

export const letterOf = (c: string) => c.charCodeAt(0) - 96;
export const lettersOf = (key: string) => [...key].map(letterOf);
export const sumOf = (key: string) => lettersOf(key).reduce((a, b) => a + b, 0);
export const slotOf = (hash: number, slots: number) => hash % slots;
export const entryOf = (key: string, hash = sumOf(key)): Entry => ({ id: key, key, hash });

/** 칸마다 사슬 하나. 빈 칸은 빈 사슬 */
export type Table = readonly (readonly Entry[])[];
export const emptyTable = (slots: number): Table => Array.from({ length: slots }, () => []);

/** 제 칸의 사슬 끝에 잇는다 */
export const put = (table: Table, e: Entry): Table =>
  table.map((chain, i) => (i === slotOf(e.hash, table.length) ? [...chain, e] : chain));

export const tableOf = (entries: readonly Entry[], slots: number): Table =>
  entries.reduce(put, emptyTable(slots));

/** 제 칸의 사슬을 앞에서부터 견준다. seen 은 견준 키의 수 */
export function find(table: Table, key: string, hash = sumOf(key)) {
  const slot = slotOf(hash, table.length);
  const at = table[slot].findIndex((e) => e.key === key);
  return { slot, found: at >= 0, seen: at < 0 ? table[slot].length : at + 1 };
}

/** 모든 키를 칸 차례로 */
export const entriesOf = (table: Table) => table.flat();
