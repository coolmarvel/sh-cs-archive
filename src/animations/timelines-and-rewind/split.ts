// 승격한 곳에서 갈라지는 로그: 타임라인, 이어 받을 수 있는지, 되감기 (DB-008).

export interface Entry {
  order: number;
  line: 1 | 2;
}
export type Log = readonly Entry[];

/** 두 로그가 함께 가진 앞부분의 길이. 여기가 갈라진 곳이다 */
export function common(a: Log, b: Log): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n].order === b[n].order && a[n].line === b[n].line)
    n += 1;
  return n;
}
/** 제 로그가 통째로 저쪽 로그의 앞부분일 때만 이어 받을 수 있다 */
export const canFollow = (mine: Log, theirs: Log) => common(mine, theirs) === mine.length;

export function follow(mine: Log, theirs: Log, upto = theirs.length): Log {
  if (!canFollow(mine, theirs)) throw new Error("갈라진 곳을 지나쳤다");
  return theirs.slice(0, Math.max(mine.length, upto));
}

/** 되감기: 갈라지기 전의 체크포인트 뒤로 제 로그에 적힌 페이지를 모두 저쪽 것으로 바꾸고, 로그도 저쪽 것을 쓴다 */
export function rewind(mine: Log, theirs: Log, checkpoint: number) {
  if (checkpoint > common(mine, theirs)) throw new Error("갈라진 뒤의 체크포인트는 쓸 수 없다");
  return {
    /** 바꿀 페이지. 주문 하나가 페이지 하나에 든다 */
    pages: mine.slice(checkpoint).map((_, i) => checkpoint + i),
    log: [...theirs],
  };
}
