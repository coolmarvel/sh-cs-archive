// 편집 거리 (DSA-008). 지우기, 넣기, 바꾸기를 저마다 한 번으로 센다.

export const FROM = "FLAW";
export const TO = "LAWN";

export type Op = "keep" | "swap" | "delete" | "insert";

/** r 줄은 a 의 앞 r 글자, c 칸은 b 의 앞 c 글자 */
export function distanceTable(a: string, b: string): number[][] {
  const rows = [Array.from({ length: b.length + 1 }, (_, c) => c)];
  for (let r = 1; r <= a.length; r++) {
    const above = rows[r - 1];
    const row = [r];
    for (let c = 1; c <= b.length; c++)
      row.push(
        a[r - 1] === b[c - 1] ? above[c - 1] : 1 + Math.min(above[c - 1], above[c], row[c - 1]),
      );
    rows.push(row);
  }
  return rows;
}

export interface Step {
  op: Op;
  /** 이 걸음이 나온 칸 */
  at: readonly [number, number];
  letter: string;
}

/** 오른쪽 아래에서 거꾸로 읽어 고친 일을 찾는다. 앞에서부터의 차례로 돌려준다 */
export function edits(a: string, b: string): Step[] {
  const d = distanceTable(a, b);
  const steps: Step[] = [];
  let [r, c] = [a.length, b.length];
  while (r || c) {
    const at = [r, c] as const;
    if (r && c && a[r - 1] === b[c - 1]) {
      steps.push({ op: "keep", at, letter: a[r - 1] });
      r--;
      c--;
    } else if (c && d[r][c] === d[r][c - 1] + 1) {
      steps.push({ op: "insert", at, letter: b[c - 1] });
      c--;
    } else if (r && d[r][c] === d[r - 1][c] + 1) {
      steps.push({ op: "delete", at, letter: a[r - 1] });
      r--;
    } else {
      steps.push({ op: "swap", at, letter: b[c - 1] });
      r--;
      c--;
    }
  }
  return steps.reverse();
}

/** 같은 자리끼리 견주어 다른 자리의 수 */
export const differentPlaces = (a: string, b: string) =>
  [...a].filter((x, i) => x !== b[i]).length + Math.max(0, b.length - a.length);
