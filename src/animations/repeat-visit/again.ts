// 다시 갈 때의 셈: 지난번에 남은 것이 있으면 그만큼의 왕복이 빠진다.
import { visit, type Leg, type Road, type Span } from "../first-visit/visit";

/** 지난번에 남은 것: 사이트의 주소, 열려 있는 연결, 바뀌지 않은 페이지의 사본 */
export type Memory = "address" | "connection" | "copy";

/** 연결이 열려 있으면 이름을 물을 일도 없다 */
const SPARES: Record<Memory, readonly Leg[]> = {
  address: ["dns"],
  connection: ["dns", "tcp", "tls"],
  copy: ["rest"],
};

/** 남은 구간들을 앞으로 당겨 잇는다 */
export function again(road: Road, kept: readonly Memory[]): Span[] {
  const spared = new Set(kept.flatMap((memory) => SPARES[memory]));
  let at = 0;
  return visit(road)
    .filter(({ leg }) => !spared.has(leg))
    .map(({ leg, from, until }) => {
      const start = at;
      at += until - from;
      return { leg, from: start, until: at };
    });
}

export const took = (road: Road, kept: readonly Memory[]) => again(road, kept).at(-1)!.until;
