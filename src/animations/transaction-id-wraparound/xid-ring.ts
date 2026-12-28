// 고리처럼 도는 트랜잭션 번호 (DB-005). 지금 번호에서 뒤로 반은 과거, 앞으로 반은 미래로 친다. PostgreSQL 의 방식이다.

/** 그림의 번호 수. 실제는 2의 32제곱(약 43억)이다 */
export const RING = 16;
export const HALF = RING / 2;

const wrap = (n: number) => ((n % RING) + RING) % RING;

/** 고리에서 지금 번호가 0 이고 앞으로 갈수록 커지는 자리. 8 부터가 과거다 */
export const offset = (n: number, now: number) => wrap(n - now);
/** 지금보다 앞서 쓴 번호로 치는가 */
export const isPast = (n: number, now: number) => offset(n, now) >= HALF;

export interface Row {
  name: string;
  value: number;
  /** 넣은 번호. 확정은 끝나 있다 */
  by: number;
  /** 얼림 표시 */
  frozen: boolean;
}
/** 얼린 줄은 번호를 견주지 않고 늘 보인다 */
export const isVisible = (r: Row, now: number) => r.frozen || isPast(r.by, now);

/** 여기서부터는 실제 수다. 나이는 얼리지 않은 가장 오래된 번호부터 지금까지 쓴 번호의 수 */
export const LIMIT = 2 ** 31;
export const FORCE = 200_000_000;
export const WARN = LIMIT - 100_000_000;
export const STOP = LIMIT - 3_000_000;
/** VACUUM 이 이만큼 지난 번호부터 얼린다 */
export const YOUNG = 50_000_000;

export type Alarm = "calm" | "force" | "warn" | "stop";
export function alarm(age: number): Alarm {
  if (age >= STOP) return "stop";
  if (age >= WARN) return "warn";
  return age >= FORCE ? "force" : "calm";
}
