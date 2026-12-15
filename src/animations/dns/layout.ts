// DNS 장면의 배치 두 가지 (ADR-0008). 위: 세로줄 다섯(스텁, 재귀 리졸버, 루트, com, 권한 서버)과 시간이 위에서 아래로
// 흐르는 메시지 화살표. 아래: 지금 메시지 상자(헤더, 질문, 답, 권한, 덧붙임)와 리졸버 캐시. 넓은 배치(688)는 두 상자를
// 나란히 두고 세로줄 머리에 서버 이름까지, 좁은 배치(400)는 두 상자를 위아래로 쌓고 주소를 두 줄로 엇갈려 쓴다.
export interface DnsLayout {
  w: number;
  h: number;
  timeY: number;
  lanes: readonly number[];
  nameY: number;
  /** 서버 이름 줄(넓은 배치만) */
  hostY: number | null;
  /** 주소 기준선: [짝수 번째, 홀수 번째] */
  addrY: readonly [number, number];
  laneTop: number;
  seqTop: number;
  rowH: number;
  gapH: number;
  laneBottom: number;
  msg: { x: number; w: number; titleY: number; headY: number; top: number; lineH: number };
  cache: { x: number; w: number; titleY: number; top: number; lineH: number };
}

export const MAX_MSGS = 8;
export const MAX_MSG_LINES = 6;
export const MAX_CACHE = 8;

const seq = (seqTop: number, rowH: number) => ({
  seqTop,
  rowH,
  gapH: 16,
  laneBottom: seqTop + (MAX_MSGS - 1) * rowH + 12,
});

export const WIDE: DnsLayout = (() => {
  const s = seq(92, 22);
  const top = s.laneBottom + 20;
  return {
    w: 688,
    h: top + 18 + (MAX_CACHE - 1) * 16 + 24,
    timeY: 16,
    lanes: [76, 210, 344, 478, 612],
    nameY: 34,
    hostY: 49,
    addrY: [63, 63],
    laneTop: 72,
    ...s,
    msg: { x: 12, w: 352, titleY: top, headY: top + 18, top: top + 34, lineH: 15 },
    cache: { x: 376, w: 300, titleY: top, top: top + 18, lineH: 16 },
  };
})();

export const NARROW: DnsLayout = (() => {
  const s = seq(90, 20);
  const msgTop = s.laneBottom + 20;
  const msgEnd = msgTop + 34 + (MAX_MSG_LINES - 1) * 15;
  const cacheTop = msgEnd + 26;
  return {
    w: 400,
    h: cacheTop + 18 + (MAX_CACHE - 1) * 16 + 24,
    timeY: 16,
    lanes: [44, 122, 200, 278, 356],
    nameY: 34,
    hostY: null,
    addrY: [50, 64],
    laneTop: 72,
    ...s,
    msg: { x: 12, w: 376, titleY: msgTop, headY: msgTop + 18, top: msgTop + 34, lineH: 15 },
    cache: { x: 12, w: 376, titleY: cacheTop, top: cacheTop + 18, lineH: 16 },
  };
})();

/** 메시지 i 의 화살표 y: "30초 뒤" 구분선 뒤는 gapH 만큼 내려간다 */
export const arrowY = (l: DnsLayout, i: number, gapBefore: number) =>
  l.seqTop + i * l.rowH + (gapBefore >= 0 && i >= gapBefore ? l.gapH : 0);
