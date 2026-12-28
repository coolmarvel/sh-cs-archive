// 가장 적은 동전 수 (DSA-008). 되짚기 장면도 함께 쓴다.

export const COINS = [1, 4, 5] as const;
export const PRICE = 8;

export interface CoinTable {
  /** 금액마다 가장 적은 동전 수. 만들 수 없으면 null */
  count: (number | null)[];
  /** 그때 마지막에 놓은 동전. 0원이거나 만들 수 없으면 null */
  last: (number | null)[];
}

/** 작은 금액부터 채운다. 같은 수면 먼저 본 동전을 둔다 */
export function fewest(coins: readonly number[], upTo: number): CoinTable {
  const count: (number | null)[] = [0];
  const last: (number | null)[] = [null];
  for (let price = 1; price <= upTo; price++) {
    let best: number | null = null;
    let coin: number | null = null;
    for (const c of coins) {
      const before = price >= c ? count[price - c] : null;
      if (before === null || (best !== null && before + 1 >= best)) continue;
      best = before + 1;
      coin = c;
    }
    count.push(best);
    last.push(coin);
  }
  return { count, last };
}

/** 큰 것부터 집기. 끝까지 못 맞추면 null */
export function largestFirst(coins: readonly number[], price: number): number[] | null {
  const picked: number[] = [];
  let left = price;
  for (const c of [...coins].sort((a, b) => b - a))
    while (left >= c) {
      picked.push(c);
      left -= c;
    }
  return left === 0 ? picked : null;
}

/** 이 금액을 셈할 때 보는 칸들: 마지막 동전과 그 앞의 금액 */
export const looksAt = (coins: readonly number[], price: number) =>
  coins.filter((c) => c <= price).map((coin) => ({ coin, from: price - coin }));

/** 표를 되짚어 쓴 동전을 찾는다 */
export function coinsUsed(table: CoinTable, price: number): number[] {
  const used: number[] = [];
  for (let left = price; left > 0;) {
    const coin = table.last[left];
    if (coin === null) return [];
    used.push(coin);
    left -= coin;
  }
  return used;
}
