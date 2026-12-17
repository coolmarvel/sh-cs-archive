// 첫 주소와 끝 주소 (NET-006). 첫 장면은 10.20.30.77/26 의 마지막 바이트를 마스크에 통과시켜(AND) 양 끝을 구하고,
// 둘째 장면은 그 사이에서 기계에 줄 수 있는 주소가 길이마다 몇 개인지 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { broadcastOf, dotted, lastByteBits, maskOf, networkOf, sizeOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export const ADDRESS = "10.20.30.77";
export const PREFIX = 26;

const ip = toInt(ADDRESS);
export const FIRST = networkOf(ip, PREFIX);
export const LAST = broadcastOf(ip, PREFIX);

export interface SieveState {
  view: "sieve";
  address: readonly number[];
  mask: readonly number[] | null;
  /** 내려온 비트. 아직이면 null */
  out: readonly (number | null)[];
  /** 이번 단계에 내려오거나 바뀐 칸 */
  now: "net" | "host" | null;
  /** 결과를 십진수로 읽었나 */
  read: number | null;
  first: string | null;
  last: string | null;
  /** 구한 두 끝만 남기고 정리하는 단계 */
  closed: boolean;
}

export type Role = "net" | "host" | "bcast" | "gap";
export interface Cell {
  key: string;
  label: string;
  role: Role;
}

export interface RowState {
  view: "row";
  block: string;
  prefix: number;
  cells: readonly Cell[];
  total: number;
  usable: number;
  /** 이번 단계에 짚는 무리 */
  point: Role | null;
  /** 쓸 수 있는 수를 보이나 */
  counted: boolean;
}

export type RangeState = SieveState | RowState;

/** 기계에 줄 수 있는 주소 수. /31 은 둘 다(RFC 3021), /32 는 그 하나 */
export const usableOf = (prefix: number) => (prefix >= 31 ? sizeOf(prefix) : sizeOf(prefix) - 2);

/** 블록의 주소를 칸으로. 다섯이 넘으면 가운데를 줄인다 */
export function cellsOf(block: string, prefix: number): Cell[] {
  const start = toInt(block);
  const n = sizeOf(prefix);
  const role = (i: number): Role =>
    prefix >= 31 ? "host" : i === 0 ? "net" : i === n - 1 ? "bcast" : "host";
  const cell = (i: number): Cell => {
    const label = `.${dotted(start + i).split(".")[3]}`;
    return { key: label, label, role: role(i) };
  };
  if (n <= 5) return Array.from({ length: n }, (_, i) => cell(i));
  return [cell(0), cell(1), { key: "gap", label: "...", role: "gap" }, cell(n - 2), cell(n - 1)];
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: RangeState): string {
  if (s.view === "sieve") {
    const out = s.out.map((b) => b ?? "-").join("");
    return (
      `${s.address.join("")} AND ${s.mask ? s.mask.join("") : "?"} = ${out}` +
      ` | first ${s.first ?? "-"} | last ${s.last ?? "-"}${s.closed ? " | range found" : ""}`
    );
  }
  return (
    `${s.block}/${s.prefix}: ${s.cells.map((c) => c.label).join(" ")} | ${s.total} addresses` +
    (s.counted ? `, ${s.usable} for machines` : s.point ? ` | pointing at ${s.point}` : "")
  );
}

export function scenarios(locale: Locale): Scenario<RangeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const sieve: Frame<RangeState>[] = [];
  let s: SieveState = {
    view: "sieve",
    address: lastByteBits(ip),
    mask: null,
    out: Array<null>(8).fill(null),
    now: null,
    read: null,
    first: null,
    last: null,
    closed: false,
  };
  const push = (next: Partial<SieveState>, ko: string, en: string) => {
    s = { ...s, now: null, ...next };
    sieve.push({ state: s, caption: say(ko, en) });
  };
  const mask = lastByteBits(maskOf(PREFIX));
  const net = s.address.map((bit, j) => bit & mask[j]);

  push(
    {},
    "10.20.30.77/26 을 예로 봅니다. 마지막 바이트 77 은 64 + 8 + 4 + 1 입니다.",
    "Take 10.20.30.77/26 as the example. Its last byte, 77, is 64 + 8 + 4 + 1.",
  );
  push(
    { mask },
    "/26 의 마스크입니다. 앞 세 바이트가 24칸이라 여기는 2칸, 128 + 64 = 192 입니다.",
    "The /26 mask. The first three bytes take 24 of the ones, so 2 are here: 128 + 64 = 192.",
  );
  push(
    { out: net.map((bit, j) => (mask[j] ? bit : null)), now: "net" },
    "마스크가 1 인 칸은 주소의 비트가 그대로 내려옵니다.",
    "Where the mask is 1, the bit of the address comes straight through.",
  );
  push(
    { out: net, now: "host" },
    "마스크가 0 인 칸은 무엇이 와도 0 입니다. 이 계산이 AND 입니다.",
    "Where the mask is 0, the result is 0 whatever comes. That is AND.",
  );
  push(
    { read: FIRST & 255, first: dotted(FIRST) },
    "읽으면 64. 첫 주소 10.20.30.64 가 네트워크 주소입니다.",
    "It reads 64. The first address, 10.20.30.64, is the network address.",
  );
  push(
    { out: net.map((bit, j) => (mask[j] ? bit : 1)), now: "host", read: null },
    "이번에는 끝 주소입니다. 호스트 칸을 가장 큰 값, 모두 1 로 채웁니다.",
    "Now the last address. Fill the host cells with the largest value, all ones.",
  );
  push(
    { read: LAST & 255, last: dotted(LAST) },
    "읽으면 127. 끝 주소 10.20.30.127 이 브로드캐스트 주소입니다.",
    "It reads 127. The last address, 10.20.30.127, is the broadcast address.",
  );
  push(
    { closed: true },
    "77 이 든 서브넷은 .64 부터 .127 까지입니다. 주소와 길이만으로 두 끝을 구했습니다.",
    "The subnet of .77 runs from .64 to .127. An address and a length were enough to find both ends.",
  );

  const row: Frame<RangeState>[] = [];
  const show = (
    block: string,
    prefix: number,
    point: Role | null,
    counted: boolean,
    ko: string,
    en: string,
  ) =>
    row.push({
      state: {
        view: "row",
        block,
        prefix,
        cells: cellsOf(block, prefix),
        total: sizeOf(prefix),
        usable: usableOf(prefix),
        point,
        counted,
      },
      caption: say(ko, en),
    });
  const block = dotted(FIRST);
  show(
    block,
    26,
    null,
    false,
    ".64 부터 .127 까지 주소 64개입니다. 가운데 .66 부터 .125 까지는 줄여 그렸습니다.",
    "64 addresses, .64 to .127. The ones in the middle, .66 to .125, are drawn as one box.",
  );
  show(
    block,
    26,
    "net",
    false,
    "첫 주소는 서브넷 자체의 이름입니다. 기계에 주지 않습니다.",
    "The first address names the subnet itself. No machine gets it.",
  );
  show(
    block,
    26,
    "bcast",
    false,
    "끝 주소는 서브넷의 모든 기계를 부르는 이름입니다.",
    "The last address calls every machine on the subnet at once.",
  );
  show(
    block,
    26,
    "host",
    true,
    "둘을 뺀 62개, .65 부터 .126 까지를 기계에 줍니다.",
    "Leave those two out and 62 remain for machines, .65 to .126.",
  );
  show(
    "198.51.100.4",
    30,
    "host",
    true,
    "다른 예, /30 은 주소가 넷입니다. 양 끝 .4 와 .7 을 빼면 라우터 두 대 몫입니다.",
    "Another example: a /30 has four. Without the ends, .4 and .7, it serves two routers.",
  );
  show(
    "198.51.100.6",
    31,
    "host",
    true,
    "/31 은 둘뿐이라 둘 다 씁니다. 라우터 둘만 잇는 링크에 한한 약속입니다.",
    "A /31 has only two and uses both. That rule is only for links between two routers.",
  );
  show(
    "198.51.100.6",
    32,
    "host",
    true,
    "/32 는 주소 하나. 기계 한 대로 가는 길을 적을 때 씁니다.",
    "A /32 is one address, used to write down the road to one machine.",
  );
  show(
    block,
    26,
    "host",
    true,
    "보통은 양 끝 둘을 빼고 씁니다. 뺄 것이 없는 /31 과 /32 만 예외입니다.",
    "Normally the two ends are left out. A /31 and a /32 have no ends to spare, so they are exceptions.",
  );
  return [
    { label: say("AND 로 구하기", "Find both ends"), frames: sieve },
    { label: say("쓸 수 있는 수", "Usable addresses"), frames: row },
  ];
}
