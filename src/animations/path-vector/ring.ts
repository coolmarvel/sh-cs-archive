// 다섯 네트워크의 자리와 그 사이의 길. 경로 벡터와 정책의 두 장면이 함께 쓴다.
import { pillSize, type Point, type StageView } from "@/components/stage";
import type { Asn, Path } from "./frames";

export interface Road {
  /** 선이 지나는 자리들 */
  dots: readonly Point[];
  /** 오가는 것이 쉬는 자리 */
  rest: Point;
}

export function ring(v: StageView) {
  const at: Record<Asn, Point> = v.pick(
    {
      64501: { x: 112, y: 262 },
      64502: { x: 480, y: 142 },
      64503: { x: 376, y: 390 },
      64504: { x: 848, y: 262 },
      64505: { x: 660, y: 390 },
    },
    {
      64501: { x: 200, y: 342 },
      64502: { x: 62, y: 190 },
      64503: { x: 338, y: 260 },
      64504: { x: 200, y: 62 },
      64505: { x: 338, y: 142 },
    },
  );
  const size = v.pick(84, 44);
  // 아래로 나가는 선은 이름 밑에서 시작한다
  const foot = (n: Asn): Point => ({ x: at[n].x, y: at[n].y + v.pick(74, 44) });
  const corner = (x: Asn, y: Asn): Point => ({ x: at[x].x, y: at[y].y });
  const rest = (n: Asn, wide: number, narrow: number): Point =>
    v.pick({ x: wide, y: at[n].y }, { x: at[n].x, y: narrow });
  const roads: Record<string, Road> = v.pick(
    {
      "64501-64502": {
        dots: [at[64501], corner(64501, 64502), at[64502]],
        rest: rest(64502, 270, 0),
      },
      "64502-64504": {
        dots: [at[64502], corner(64504, 64502), at[64504]],
        rest: rest(64502, 672, 0),
      },
      "64501-64503": {
        dots: [foot(64501), corner(64501, 64503), at[64503]],
        rest: rest(64503, 222, 0),
      },
      "64503-64505": { dots: [at[64503], at[64505]], rest: rest(64503, 518, 0) },
      "64505-64504": {
        dots: [at[64505], corner(64504, 64505), foot(64504)],
        rest: rest(64505, 776, 0),
      },
    },
    {
      "64501-64502": {
        dots: [at[64501], corner(64502, 64501), foot(64502)],
        rest: rest(64502, 0, 290),
      },
      "64502-64504": {
        dots: [at[64502], corner(64502, 64504), at[64504]],
        rest: rest(64502, 0, 114),
      },
      "64501-64503": {
        dots: [at[64501], corner(64503, 64501), foot(64503)],
        rest: rest(64503, 0, 320),
      },
      "64503-64505": { dots: [at[64503], foot(64505)], rest: rest(64503, 0, 200) },
      "64505-64504": {
        dots: [at[64505], corner(64505, 64504), at[64504]],
        rest: rest(64505, 0, 80),
      },
    },
  );
  /** a 에서 b 로 가는 길 */
  const road = (a: Asn, b: Asn): Road => {
    const straight = roads[`${a}-${b}`];
    if (straight) return straight;
    const back = roads[`${b}-${a}`];
    return { dots: [...back.dots].reverse(), rest: back.rest };
  };
  /** 여러 네트워크를 차례로 지나는 자리들. 마지막 구간에서 쉰다 */
  const journey = (path: Path): Point[] => {
    const steps = path.slice(1).map((n, i) => road(path[i], n));
    return [...steps.slice(0, -1).flatMap((r) => r.dots), steps[steps.length - 1].rest];
  };
  const text = v.pick(17, 12);
  /** 들은 길을 적는 자리: 넓은 화면은 구름의 위나 아래, 좁은 화면은 구름 옆이다 */
  const seat = (n: Asn, label: string): Point => {
    if (n === 64501) return v.pick({ x: 278, y: 262 }, { x: at[n].x, y: at[n].y + 62 });
    if (!v.narrow) return { x: at[n].x, y: at[n].y + (n === 64502 ? -76 : 90) };
    const half = pillSize(label, text, true).w / 2 + size / 2 + 6;
    return { x: at[n].x + (n === 64502 ? half : -half), y: at[n].y };
  };
  return { at, size, road, journey, text, seat };
}
