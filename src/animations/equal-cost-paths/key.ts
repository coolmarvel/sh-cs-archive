// 흐름의 머리로 0 ~ 99 의 값 하나를 셈하고 그 값이 든 구간의 길을 고른다. "갈라진 길의 traceroute" 장면도 함께 쓴다.
// 구간을 고르게 나누는 법은 RFC 2992 의 hash-threshold. 섞는 식은 이 장면의 것이고 장비마다 다르다.

/** 셈한 값의 가짓수 */
export const SPACE = 100;

/** 패킷의 머리에서 뽑은 것들을 섞어 0 ~ 99 로 만든다. 같은 것을 넣으면 늘 같은 값이 나온다 */
export function keyOf(...parts: readonly (string | number)[]): number {
  let h = 0x811c9dc5;
  for (const c of parts.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % SPACE;
}

/** 값이 든 구간의 길 */
export const roadFor = <R>(key: number, roads: readonly R[]): R =>
  roads[Math.floor((key * roads.length) / SPACE)];

/** 길마다 맡은 구간. 두 끝을 모두 넣는다 */
export const regions = <R>(roads: readonly R[]) =>
  roads.map((road, i) => ({
    road,
    from: Math.ceil((i * SPACE) / roads.length),
    to: Math.ceil(((i + 1) * SPACE) / roads.length) - 1,
  }));
