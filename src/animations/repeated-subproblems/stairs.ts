// 계단 오르기 (DSA-008). 한 번에 한 칸이나 두 칸씩 오르는 방법의 수. 메모와 표 채우기 장면도 함께 쓴다.

/** 장면의 계단 */
export const TOP = 6;

/** 더 나누지 않고 바로 답하는 물음: 1칸은 한 가지, 2칸은 두 가지 */
export const isBase = (n: number) => n <= 2;

/** n 칸을 오르는 방법의 수 */
export function ways(n: number): number {
  let [a, b] = [1, 2];
  for (let i = 1; i < n; i++) [a, b] = [b, a + b];
  return a;
}

/** 물음 하나. path 는 맨 위 물음에서 내려온 길(L 은 한 칸 적은 쪽, R 은 두 칸 적은 쪽) */
export interface Ask {
  path: string;
  n: number;
}

/** 답을 적어 두지 않고 물을 때 생기는 물음 모두. 물은 차례대로 */
export function asks(n: number, path = ""): Ask[] {
  const me = { path, n };
  return isBase(n) ? [me] : [me, ...asks(n - 1, `${path}L`), ...asks(n - 2, `${path}R`)];
}

/** 답을 적어 둘 때 실제로 묻는 물음. 전에 답한 물음은 적어 둔 답을 꺼내므로 그 아래가 없다 */
export function asksWithNotes(n: number): { asked: Ask[]; lookedUp: Ask[] } {
  const known = new Set<number>();
  const asked: Ask[] = [];
  const lookedUp: Ask[] = [];
  const go = (m: number, path: string) => {
    asked.push({ path, n: m });
    if (isBase(m)) return;
    if (known.has(m)) {
      lookedUp.push({ path, n: m });
      return;
    }
    go(m - 1, `${path}L`);
    go(m - 2, `${path}R`);
    known.add(m);
  };
  go(n, "");
  return { asked, lookedUp };
}

/** 적어 두지 않고 물을 때의 물음 수. 모두 늘어놓지 않고 셈만 한다 */
export function countAsks(n: number): number {
  let [a, b] = [1, 1];
  for (let i = 1; i < n; i++) [a, b] = [b, a + b + 1];
  return a;
}
