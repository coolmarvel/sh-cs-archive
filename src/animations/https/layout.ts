// HTTPS 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 왼쪽 열(클라이언트 카드, 인증서 검사 칸) | 가운데 사다리(두 생명선 사이 레코드마다 한 줄) |
// 오른쪽 열(서버 카드, 보낸 사슬 칸), 맨 아래 엿보는 쪽 띠. 좁은 배치(400): 사다리를 전체 폭으로 위에 두고,
// 그 아래 카드 둘, 검사 칸과 사슬 칸을 둘씩 나란히, 맨 아래 띠. 높이는 레코드 13줄(가장 긴 시나리오)을 늘 비워 둔다.
// 장면 글자 표와 칩 폭, 사다리 이름표도 여기 둔다(React 없이 배치 검사가 같은 값을 잰다).
import type { Locale } from "@/lib/i18n/config";
import {
  REQUEST_LINE,
  RESPONSE_LINE,
  type CheckStatus,
  type HttpsScenario,
  type HttpsState,
  type Outer,
  type Protection,
  type WireRecord,
} from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면의 textW 와 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 사다리에 늘 비워 두는 레코드 줄 수와 왕복 경계 수 */
export const MAX_RECORDS = 13;
export const MAX_BOUNDARIES = 2;
export const BOUNDARY_GAP = 16;
/** 카드 안 줄 간격 */
export const CARD_LINE = 16;
/** 엿보는 쪽 칩: 높이, 줄 간격, 칩 사이, 글자 11px mono */
export const CHIP_H = 16;
export const CHIP_ROW = 20;
export const CHIP_GAP = 6;
export const CHIP_PX = 11;
export const chipW = (s: string) => Math.ceil(textW(s, CHIP_PX)) + 12;

export interface HttpsLayout {
  w: number;
  narrow: boolean;
  /** 사다리: 생명선 x 둘, 첫 줄 y, 줄 간격 */
  lifeC: number;
  lifeS: number;
  ladderTop: number;
  row: number;
  /** 범례 줄 기준선 y */
  legendY: number;
  client: Box;
  server: Box;
  check: Box;
  chain: Box;
  observer: Box;
  /** 띠 안 칩을 흘려 넣는 폭 (오른쪽 끝에 왕복 수 자리) */
  flowW: number;
  /** 띠의 칩 줄 수 자리 */
  chipRows: number;
  h: number;
}

/** 사다리 줄 r(0부터)의 화살표 y. 그 줄 앞에 지난 왕복 경계 수 b 만큼 내려간다 */
export const rowY = (l: HttpsLayout, r: number, b: number) =>
  l.ladderTop + r * l.row + b * BOUNDARY_GAP + l.row - 5;

/** 사다리 아래 끝 (경계 둘까지 넣은 마지막 줄 다음) */
export const ladderBottom = (l: HttpsLayout) =>
  l.ladderTop + MAX_RECORDS * l.row + MAX_BOUNDARIES * BOUNDARY_GAP;

/** 카드 안 자리: 키 칩 두 줄의 위 끝, 값 첫 줄 기준선(판, 모음 이름표, 모음 두 줄, 그룹, ALPN 이 CARD_LINE 씩) */
export const CARD_KEY_Y = [24, 42] as const;
export const CARD_LINE_Y = 74;
export const CARD_H = CARD_LINE_Y + 5 * CARD_LINE + 8;
/** 검사 칸 안 자리: 신뢰 이름표 기준선, 신뢰 두 줄 기준선, 검사 칩 세 줄의 위 끝(20 씩), 끊긴 곳 이름표 기준선과 칩 위 끝 */
export const CHECK_TRUST_LABEL_Y = 33;
export const CHECK_TRUST_Y = 49;
export const CHECK_ROW_Y = 74;
export const CHECK_ROW = 20;
export const CHECK_MISSING_LABEL_Y = 148;
export const CHECK_MISSING_Y = 152;
export const CHECK_H = CHECK_MISSING_Y + 18 + 6;
/** 좁은 배치의 검사 칸은 전체 폭 세 줄: 제목과 신뢰, 검사 셋 가로로, 끊긴 곳. 사슬 칸은 제목 줄과 인증서 한 줄 */
export const CHECK_N_ROW_Y = 24;
export const CHECK_N_MISSING_Y = 48;
export const CHECK_N_H = CHECK_N_MISSING_Y + 18 + 6;
export const CHAIN_N_H = 44;
/** 사슬 칸: 제목, 인증서 두 줄, 크기 줄, 루트 줄 */
export const CHAIN_H = 20 + 4 * CARD_LINE + 8;

/** 띠: 제목 줄(왼쪽 제목, 오른쪽 왕복 수) 아래 22 부터 칩 줄 */
export const OBSERVER_CHIP_Y = 22;
function observerBox(x: number, y: number, w: number, rows: number): Box {
  return { x, y, w, h: OBSERVER_CHIP_Y + rows * CHIP_ROW + 4 };
}

const wide = (): HttpsLayout => {
  const w = 640;
  const col = 176;
  const client = { x: 12, y: 30, w: col, h: CARD_H };
  const server = { x: w - 12 - col, y: 30, w: col, h: CARD_H };
  const check = { x: 12, y: client.y + client.h + 8, w: col, h: CHECK_H };
  const chain = { x: server.x, y: check.y, w: col, h: CHAIN_H };
  const lifeC = client.x + col + 12;
  const lifeS = server.x - 12;
  const ladderTop = 30;
  const row = 19;
  const legendY = ladderTop + MAX_RECORDS * row + MAX_BOUNDARIES * BOUNDARY_GAP + 16;
  const top = Math.max(check.y + check.h, legendY + 8, chain.y + chain.h) + 10;
  const chipRows = 3;
  const observer = observerBox(12, top, w - 24, chipRows);
  return {
    w,
    narrow: false,
    lifeC,
    lifeS,
    ladderTop,
    row,
    legendY,
    client,
    server,
    check,
    chain,
    observer,
    flowW: observer.w - 24,
    chipRows,
    h: observer.y + observer.h + 8,
  };
};

const narrow = (): HttpsLayout => {
  const w = 400;
  const ladderTop = 28;
  const row = 16;
  const lifeC = 24;
  const lifeS = w - 24;
  const legendY = ladderTop + MAX_RECORDS * row + MAX_BOUNDARIES * BOUNDARY_GAP + 16;
  const col = (w - 16 - 8) / 2;
  const client = { x: 8, y: legendY + 10, w: col, h: CARD_H };
  const server = { x: 8 + col + 8, y: client.y, w: col, h: CARD_H };
  const check = { x: 8, y: client.y + client.h + 8, w: w - 16, h: CHECK_N_H };
  const chain = { x: 8, y: check.y + check.h + 8, w: w - 16, h: CHAIN_N_H };
  const chipRows = 6;
  const observer = observerBox(8, chain.y + chain.h + 10, w - 16, chipRows);
  return {
    w,
    narrow: true,
    lifeC,
    lifeS,
    ladderTop,
    row,
    legendY,
    client,
    server,
    check,
    chain,
    observer,
    flowW: observer.w - 24,
    chipRows,
    h: observer.y + observer.h + 8,
  };
};

export const WIDE = wide();
export const NARROW = narrow();

/** 칩을 폭 안에 왼쪽부터 흘려 넣은 자리 (줄 번호, x) */
export function flowChips(labels: readonly string[], width: number) {
  const out: { row: number; x: number; w: number }[] = [];
  let row = 0;
  let x = 0;
  for (const s of labels) {
    const cw = chipW(s);
    if (x > 0 && x + cw > width) {
      row++;
      x = 0;
    }
    out.push({ row, x, w: cw });
    x += cw + CHIP_GAP;
  }
  return out;
}

/** 모음 이름 접기: 칸 폭을 넘으면 "_WITH_" 뒤에서 */
export function suiteRows(suite: string, width: number, px: number): string[] {
  if (textW(suite, px) <= width) return [suite];
  const i = suite.indexOf("_WITH_");
  return i < 0 ? [suite] : [suite.slice(0, i + 6), suite.slice(i + 6)];
}

/** 공백에서 접기 (이어지는 줄은 들여 쓰지 않는다) */
export function wrapWords(text: string, width: number, px: number): string[] {
  const rows: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textW(next, px) > width) {
      rows.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) rows.push(cur);
  return rows;
}

// ---------------------------------------------------------------- 장면 글자

export const HTTPS_SCENE_TEXT = {
  ko: {
    heading: "HTTPS: TLS 1.3 핸드셰이크, 믿을 수 없는 인증서, TLS 1.2 (실험 망의 shop.example)",
    client: "클라이언트",
    server: "서버",
    key: (p: Protection, sc: HttpsScenario) =>
      p === "plain"
        ? "평문"
        : p === "handshake"
          ? "핸드셰이크"
          : sc === "tls12"
            ? "세션"
            : "응용 데이터",
    legend: (p: Protection, sc: HttpsScenario) =>
      p === "plain"
        ? "평문"
        : p === "handshake"
          ? "핸드셰이크 키"
          : sc === "tls12"
            ? "세션 키"
            : "응용 데이터 키",
    send: "보내기",
    recv: "받기",
    version: "판",
    suite: "모음",
    group: "그룹",
    alpn: "ALPN",
    check: "인증서 검사",
    trust: "신뢰",
    checkName: { name: "이름", period: "기간", chain: "사슬" },
    status: { pending: "-", pass: "통과", fail: "실패" } as Record<CheckStatus, string>,
    missing: "끊긴 곳",
    chain: "보낸 사슬",
    none: "아직 없음",
    sizes: (n: readonly number[]) => `DER ${n.join(", ")} 바이트`,
    rootNotSent: "루트는 보내지 않음",
    chainNote: "DER 바이트, 루트는 보내지 않음",
    observer: "줄에서 읽히는 것",
    rtt: (n: number) => `왕복 ${n}`,
    unread: "읽지 않음",
  },
  en: {
    heading:
      "HTTPS: the TLS 1.3 handshake, an untrusted certificate and TLS 1.2 (shop.example on a lab network)",
    client: "Client",
    server: "Server",
    key: (p: Protection, sc: HttpsScenario) =>
      p === "plain"
        ? "plain"
        : p === "handshake"
          ? "handshake"
          : sc === "tls12"
            ? "session"
            : "application",
    legend: (p: Protection, sc: HttpsScenario) =>
      p === "plain"
        ? "plain"
        : p === "handshake"
          ? "handshake"
          : sc === "tls12"
            ? "session"
            : "application",
    send: "send",
    recv: "recv",
    version: "version",
    suite: "suite",
    group: "group",
    alpn: "ALPN",
    check: "Certificate check",
    trust: "trusts",
    checkName: { name: "name", period: "validity", chain: "chain" },
    status: { pending: "-", pass: "pass", fail: "fail" } as Record<CheckStatus, string>,
    missing: "missing",
    chain: "Chain sent",
    none: "none yet",
    sizes: (n: readonly number[]) => `DER ${n.join(" and ")} bytes`,
    rootNotSent: "root not sent",
    chainNote: "DER bytes, root not sent",
    observer: "Readable on the wire",
    rtt: (n: number) => `round trips ${n}`,
    unread: "not read",
  },
} as const;

const OUTER_SHORT: Record<Outer, string> = {
  handshake: "hs",
  change_cipher_spec: "ccs",
  alert: "alert",
  application_data: "app",
};

/** 사다리 줄 이름표 (HTTP 줄은 요청 줄, 상태 줄을 줄여 쓴다) */
export function recordLabel(r: WireRecord): string {
  if (r.name === "HTTP request") return `HTTP ${REQUEST_LINE.replace(/ HTTP\/1\.1$/, "")}`;
  if (r.name === "HTTP response") return `HTTP ${RESPONSE_LINE.replace(/^HTTP\/1\.1 /, "")}`;
  return r.name;
}
export const alertLabel = (s: HttpsState) =>
  s.alert ? `Alert ${s.alert.description}(${s.alert.code})` : "";
export const recordEnd = (r: WireRecord, locale: Locale) =>
  r.unread ? HTTPS_SCENE_TEXT[locale].unread : `${OUTER_SHORT[r.outer]} ${r.len}`;

/** 칩 폭 (11px, stage-https-chip-label) */
export const keyChipW = (label: string) => Math.ceil(textW(label, 11)) + 12;
/** 흰 글자 칩 폭 (12px, stage-iso-chip-label) */
export const solidChipW = (label: string) => Math.ceil(textW(label, 12)) + 16;

/** 왕복 경계를 그릴 레코드 번호들: 서버 다음에 클라이언트가 보낸 첫 레코드 앞, 지금 왕복 수까지만 */
export function boundaries(s: HttpsState): number[] {
  const out: number[] = [];
  for (let i = 1; i < s.records.length && out.length < s.rtt; i++)
    if (s.records[i].from === "C" && s.records[i - 1].from === "S") out.push(i);
  return out;
}

/** 왕복 경계: 앞 줄 화살표와 뒤 줄 글자 사이의 점선(BOUNDARY_GAP 16). "왕복 n" 은 사다리 오른쪽 4분의 1 자리에서 선을
 *  끊고 들어간다(가운데는 경계 뒤 클라이언트 줄의 긴 이름 ChangeCipherSpec 끝과 닿았다) */
export function boundaryGeom(l: HttpsLayout, at: number, k: number, label: string) {
  const y = rowY(l, at, k) - l.row + 12;
  const mid = (l.lifeC + 3 * l.lifeS) / 4;
  const half = textW(label, 11) / 2 + 4;
  return { y, mid, gapL: mid - half, gapR: mid + half };
}

/** 범례가 쓸 수 있는 가로 범위: 넓은 배치는 양쪽 열 사이(생명선보다 조금 넓다), 좁은 배치는 그림 폭 */
export const legendBounds = (l: HttpsLayout): [number, number] =>
  l.narrow ? [8, l.w - 8] : [l.client.x + l.client.w + 4, l.server.x - 4];

/** 범례 한 줄의 항목 자리 (선 견본 16, 견본과 글자 사이 4, 항목 사이 10, 범위 가운데) */
export function legendItems(l: HttpsLayout, s: HttpsState, locale: Locale) {
  const text = HTTPS_SCENE_TEXT[locale];
  const items = (["plain", "handshake", "application"] as const).map((p) => ({
    p,
    label: text.legend(p, s.scenario),
  }));
  const widths = items.map((it) => 16 + 4 + textW(it.label, 11));
  const total = widths.reduce((a, b) => a + b, 0) + 10 * (items.length - 1);
  const [left, right] = legendBounds(l);
  let x = (left + right) / 2 - total / 2;
  return items.map((it, k) => {
    const at = x;
    x += widths[k] + 10;
    return { ...it, x: at, w: widths[k] };
  });
}

/** 좁은 배치 사슬 칸의 한 줄: 인증서 이름과 DER 크기 */
export const chainLine = (chain: readonly { subject: string; der: number }[]) =>
  chain.map((c) => `${c.subject} ${c.der}`).join(", ");
