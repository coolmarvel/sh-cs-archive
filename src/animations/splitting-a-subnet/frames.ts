// 서브넷 나누기 (NET-006). 호스트의 앞 비트를 하나 빌릴 때마다 블록이 둘로 갈라진다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { broadcastOf, dotted, sizeOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export const WHOLE = { net: toInt("192.0.2.0"), prefix: 24 } as const;

export interface Piece {
  net: number;
  prefix: number;
  /** /24 에서부터 빌린 비트들. 조각의 이름표이기도 하다 */
  bits: string;
}

export interface SplitState {
  /** 층마다의 조각: 0층 /24 하나, 1층 /25 둘, 2층 /26 넷 */
  levels: readonly (readonly Piece[])[];
  /** 조각 안에 적는 수: 범위, 주소 수, 쓸 수 있는 수 */
  note: "range" | "size" | "usable";
  /** 조각마다 첫 주소와 끝 주소를 떼어 보이나 */
  ends: boolean;
  /** 맨 위 블록에 모두 합친 수를 적나 */
  total: boolean;
}

/** 블록 하나를 반으로: 빌린 비트가 0 인 쪽과 1 인 쪽 */
export function halve(p: Piece): [Piece, Piece] {
  const prefix = p.prefix + 1;
  return [
    { net: p.net, prefix, bits: `${p.bits}0` },
    { net: p.net + sizeOf(prefix), prefix, bits: `${p.bits}1` },
  ];
}

const tail = (n: number) => `.${n & 255}`;
export const first = (p: Piece) => tail(p.net);
export const last = (p: Piece) => tail(broadcastOf(p.net, p.prefix));
export const nameOf = (p: Piece) => `${dotted(p.net)}/${p.prefix}`;
/** 이 층에서 기계에 주지 못하는 주소 수: 조각마다 둘 */
export const lost = (pieces: readonly Piece[]) => pieces.length * 2;

/** 이 층에서 기계에 줄 수 있는 주소 수를 모두 더한 값 */
export const usable = (pieces: readonly Piece[]) =>
  pieces.reduce((sum, p) => sum + sizeOf(p.prefix) - 2, 0);

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: SplitState): string {
  const now = s.levels[s.levels.length - 1];
  const size = sizeOf(now[0].prefix);
  return (
    `${now.map((p) => `${nameOf(p)} ${first(p)}-${last(p)}`).join(", ")}` +
    ` | ${s.note === "usable" ? `${size - 2} usable each` : `${size} addresses each`}` +
    (s.ends ? ` | ${lost(now)} lost` : "") +
    (s.note === "range" ? " | ranges shown" : "") +
    (s.total ? ` | ${usable(now)} usable in all, ${sizeOf(WHOLE.prefix) - 2} before the split` : "")
  );
}

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<SplitState>[] = [];
  let s: SplitState = {
    levels: [[{ ...WHOLE, bits: "" }]],
    note: "size",
    ends: false,
    total: false,
  };
  const push = (next: Partial<SplitState>, ko: string, en: string) => {
    s = { ...s, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const deeper = () => ({
    levels: [...s.levels, s.levels[s.levels.length - 1].flatMap(halve)],
    note: "range" as const,
  });

  push(
    {},
    "192.0.2.0/24 한 덩어리입니다. 호스트가 8비트라 주소가 256개입니다.",
    "One block, 192.0.2.0/24. With 8 host bits it holds 256 addresses.",
  );
  push(
    deeper(),
    "호스트의 첫 비트를 빌립니다. 0 이면 .0 부터, 1 이면 .128 부터입니다.",
    "Borrow the first host bit. With 0 the piece starts at .0, with 1 at .128.",
  );
  push(
    { note: "size" },
    "접두사가 한 칸 길어져 /25 가 되고, 주소는 절반인 128개씩입니다.",
    "The prefix grows by one to /25, and each side gets half, 128 addresses.",
  );
  push(
    deeper(),
    "한 비트를 더 빌리면 00, 01, 10, 11 로 넷이 됩니다. 64 씩 건너 시작합니다.",
    "Borrow one more bit and there are four, 00 to 11. They start 64 apart.",
  );
  push(
    { note: "size" },
    "이제 /26 이고, 조각 하나에 주소가 64개입니다.",
    "Now they are /26 blocks with 64 addresses each.",
  );
  push(
    { note: "usable", ends: true },
    "빨간 것은 조각마다의 첫 주소와 끝 주소입니다. 기계에 못 주니 62개씩 남습니다.",
    "Red marks each piece's first and last address. No machine gets those, so 62 are left.",
  );
  push(
    { total: true },
    "62개씩 넷이면 248개입니다. 나누기 전에는 양 끝만 빼 254개였으니 여섯이 줄었습니다.",
    "Four times 62 is 248. Unsplit, only two were left out and 254 usable, so splitting cost six.",
  );
  return [{ label: say("/24 를 넷으로", "A /24 in four"), frames }];
}
