// ICMP 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 위에서부터: 망 줄(A, R1, R2, B 상자와 링크, 링크 MTU), 선 위의 패킷 칩, 지금 패킷 상자(IP 헤더, ICMP 또는 UDP,
// 오류 메시지면 담긴 원래 데이터그램), A 의 터미널(친 명령과 출력, traceroute 홉마다 무슨 메시지로 알았는지).
// 넓은 배치(640)는 패킷 상자를 세 칸으로 나란히, 좁은 배치(400)는 두 칸 + 그 아래 담긴 데이터그램 칸.
// 터미널의 긴 줄은 좁은 배치에서 쉼표 뒤나 괄호 묶음 앞에서 접는다(글자를 줄이지 않는다, ADR-0005).
import { NODE_ORDER, type NodeId } from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 고정폭 0.6em (다른 장면의 textW 와 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

export const CHIP_W = 152;
export const CHIP_H = 34;
/** 칩 옆 화살촉 길이 */
export const TIP = 7;
/** 패킷 상자 글자 줄 간격, 칸 제목에서 첫 줄까지도 같다 */
export const LINE = 18;
/** 패킷 상자 글자 크기(고정폭) */
export const BOX_PX = 12;
/** 터미널 제목 띠 높이와 줄 간격 */
export const TERM_HEAD = 22;
export const TERM_LINE = 16;

export interface Section {
  x: number;
  /** 칸 제목 기준선. 글자 줄은 그 아래 LINE 간격 */
  y: number;
  w: number;
}

export interface IcmpLayout {
  w: number;
  h: number;
  narrow: boolean;
  nodeW: number;
  nodeH: number;
  nodeY: number;
  nodeX: readonly number[];
  /** 링크 MTU 글자 기준선 */
  mtuY: number;
  chipY: number;
  box: { x: number; y: number; w: number; h: number };
  /** 패킷 상자의 세 칸: IP 헤더, ICMP 또는 UDP, 담긴 원래 데이터그램 */
  sections: readonly [Section, Section, Section];
  term: { x: number; y: number; w: number; px: number; rows: number };
}

function build(o: {
  w: number;
  narrow: boolean;
  nodeW: number;
  margin: number;
  termPx: number;
  termRows: number;
}): IcmpLayout {
  const { w, narrow, nodeW, margin } = o;
  const nodeY = 12;
  const nodeH = 58;
  const gap = (w - 2 * margin - 4 * nodeW) / 3;
  const nodeX = [0, 1, 2, 3].map((i) => margin + i * (nodeW + gap));
  // 넓은 배치는 링크 선 바로 위 틈에, 좁은 배치는 틈이 좁아 상자 아래 줄에 MTU 를 쓴다
  const mtuY = narrow ? nodeY + nodeH + 14 : nodeY + nodeH / 2 - 6;
  const chipY = nodeY + nodeH + (narrow ? 26 : 12);
  const boxY = chipY + CHIP_H + 12;
  const boxW = w - 2 * margin;
  const pad = 12;
  let sections: [Section, Section, Section];
  let boxH: number;
  if (narrow) {
    const colW = (boxW - 3 * pad) / 2;
    const quotedY = boxY + 16 + 3 * LINE + 22;
    sections = [
      { x: margin + pad, y: boxY + 16, w: colW },
      { x: margin + 2 * pad + colW, y: boxY + 16, w: colW },
      { x: margin + pad, y: quotedY, w: boxW - 2 * pad },
    ];
    boxH = quotedY + 3 * LINE + 12 - boxY;
  } else {
    const colW = (boxW - 4 * pad) / 3;
    sections = [0, 1, 2].map((i) => ({
      x: margin + pad + i * (colW + pad),
      y: boxY + 16,
      w: colW,
    })) as [Section, Section, Section];
    boxH = 16 + 3 * LINE + 12;
  }
  const termY = boxY + boxH + 12;
  const termH = TERM_HEAD + o.termRows * TERM_LINE + 10;
  return {
    w,
    h: termY + termH + 8,
    narrow,
    nodeW,
    nodeH,
    nodeY,
    nodeX,
    mtuY,
    chipY,
    box: { x: margin, y: boxY, w: boxW, h: boxH },
    sections,
    term: { x: margin, y: termY, w: boxW, px: o.termPx, rows: o.termRows },
  };
}

export const WIDE = build({
  w: 640,
  narrow: false,
  nodeW: 104,
  margin: 16,
  termPx: 12,
  termRows: 7,
});
export const NARROW = build({
  w: 400,
  narrow: true,
  nodeW: 84,
  margin: 8,
  termPx: 11,
  termRows: 8,
});

export const termH = (l: IcmpLayout) => TERM_HEAD + l.term.rows * TERM_LINE + 10;

/** 노드 상자 가운데 x */
export const nodeCx = (l: IcmpLayout, id: NodeId) => l.nodeX[NODE_ORDER.indexOf(id)] + l.nodeW / 2;

/** 링크 i (NODE_ORDER[i] 와 [i + 1] 사이) 의 가운데 x */
export const linkMid = (l: IcmpLayout, i: number) => (l.nodeX[i] + l.nodeW + l.nodeX[i + 1]) / 2;

/** 패킷 칩의 왼쪽 x: 지나는 링크 가운데, 도착했으면 그 노드 아래. 화살촉까지 그림 안에 든다 */
export function chipX(l: IcmpLayout, at: NodeId, toward: NodeId | null): number {
  const i = NODE_ORDER.indexOf(at);
  const mid = toward === null ? nodeCx(l, at) : linkMid(l, Math.min(i, NODE_ORDER.indexOf(toward)));
  const lo = l.box.x + TIP;
  const hi = l.box.x + l.box.w - TIP - CHIP_W;
  return Math.min(hi, Math.max(lo, mid - CHIP_W / 2));
}

/** 터미널 한 줄에 드는 글자 수 */
export const termCols = (l: IcmpLayout) => Math.floor((l.term.w - 24) / (l.term.px * 0.6));

/**
 * 터미널 줄 접기. 공백에서만 접고, "=" 양옆은 붙여 둔다("(mtu = 1400)" 이 갈라지지 않게). 넘치면 줄 안의 마지막
 * 쉼표 뒤를 먼저 고르고(앞 절반보다 뒤에 있을 때), 없으면 들어가는 마지막 공백. 이어지는 줄은 두 칸 들여 쓴다.
 */
export function wrapTerm(text: string, cols: number): string[] {
  const words: string[] = [];
  for (const w of text.split(" ")) {
    const last = words.length - 1;
    if (last >= 0 && (w === "=" || words[last].endsWith("="))) words[last] += ` ${w}`;
    else words.push(w);
  }
  const rows: string[] = [];
  let cur: string[] = [];
  const indent = () => (rows.length ? "  " : "");
  const len = (ws: string[]) => (indent() + ws.join(" ")).length;
  for (const w of words) {
    // 쉼표 뒤에서 접고 남은 조각에 이 낱말을 붙여도 넘치면 한 번 더 접는다
    while (cur.length && len([...cur, w]) > cols) {
      let comma = -1;
      for (let k = cur.length - 1; k >= 0; k--)
        if (cur[k].endsWith(",")) {
          comma = k;
          break;
        }
      const cut = comma >= 0 && len(cur.slice(0, comma + 1)) > cols / 2 ? comma + 1 : cur.length;
      rows.push(indent() + cur.slice(0, cut).join(" "));
      cur = cur.slice(cut);
    }
    cur.push(w);
  }
  if (cur.length) rows.push(indent() + cur.join(" "));
  return rows;
}
