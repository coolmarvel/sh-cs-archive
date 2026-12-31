// 주소 하나를 비트로 펼치기 (NET-006). 네 바이트를 차례로 펼치고, 32비트 수 하나로 잇고, 네트워크와 호스트로 나눈다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { bitsOf, toInt } from "@/lib/ipv4";
import type { Frame } from "@/lib/player/player";

export const START = "192.168.0.10";
/** 이 레슨의 예에서 네트워크 부분의 길이 */
export const CUT = 24;

export interface BitsState {
  ip: string;
  /** 비트로 펼친 바이트 (0 ~ 3) */
  open: readonly number[];
  /** 이번 단계에 펼친 바이트 */
  now: readonly number[];
  /** 위쪽 상자의 모양: 네 수, 이어 읽은 수 하나, 네트워크와 호스트 */
  shape: "bytes" | "whole" | "split";
  /** 이번 단계에 바뀐 비트 (0 ~ 31) */
  changed: readonly number[];
  /** 켜진 칸의 값을 더해 보이는 바이트 */
  summed: number | null;
  /** 짚고 있는 부분. 나머지는 흐리게 */
  look: "network" | "host" | null;
}

export const bytesOf = (ip: string) => ip.split(".");
/** 바이트 안 j 번째 비트의 값 */
export const weight = (j: number) => 1 << (7 - j);

/** 바이트 b 에서 켜진 칸의 값들. 하나도 없으면 0 */
export const sumOf = (ip: string, b: number) =>
  [0, 1, 2, 3, 4, 5, 6, 7]
    .filter((j) => bitsOf(toInt(ip))[b * 8 + j] === 1)
    .map(weight)
    .join(" + ") || "0";

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: BitsState): string {
  const bits = bitsOf(toInt(s.ip)).join("");
  const shown = [0, 1, 2, 3]
    .map((b) => (s.open.includes(b) ? bits.slice(b * 8, b * 8 + 8) : "-"))
    .join(".");
  const top =
    s.shape === "bytes"
      ? "four bytes"
      : s.shape === "whole"
        ? `one number ${toInt(s.ip)}`
        : `network ${bytesOf(s.ip).slice(0, 3).join(".")} host ${bytesOf(s.ip)[3]}`;
  const more = [
    s.summed === null ? "" : ` | ${bytesOf(s.ip)[s.summed]} = ${sumOf(s.ip, s.summed)}`,
    s.look ? ` | looking at the ${s.look}` : "",
    s.changed.length ? ` | changed ${s.changed.length} bits` : "",
  ];
  return `${s.ip} | ${shown} | ${top}${more.join("")}`;
}

export function scenarios(locale: Locale): Scenario<BitsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<BitsState>[] = [];
  let s: BitsState = {
    ip: START,
    open: [],
    now: [],
    shape: "bytes",
    changed: [],
    summed: null,
    look: null,
  };
  const push = (next: Partial<BitsState>, ko: string, en: string) => {
    s = { ...s, now: [], changed: [], summed: null, look: null, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const unfold = (b: number) => ({ open: [...s.open, b], now: [b] });
  const move = (ip: string) => {
    const [a, b] = [bitsOf(toInt(s.ip)), bitsOf(toInt(ip))];
    return { ip, changed: a.flatMap((bit, i) => (bit === b[i] ? [] : [i])) };
  };

  push(
    {},
    "네 수를 점으로 이은 주소입니다. 집에서 흔히 쓰는 사설 주소를 예로 듭니다.",
    "Four numbers joined by dots. The example is a private address, the kind used at home.",
  );
  push(
    unfold(0),
    "192 를 비트 여덟 칸으로 펼칩니다. 칸의 값은 128 부터 1 까지 절반씩 줄어듭니다.",
    "Unfold 192 into eight bits. The cells are worth 128, 64, 32 and so on, halving down to 1.",
  );
  push(
    { summed: 0 },
    "1 인 칸은 앞의 둘입니다. 128 과 64 를 더하면 192 입니다.",
    "The first two cells are 1, so we add up 128 and 64. That makes 192.",
  );
  push(
    { ...unfold(1), summed: 1 },
    "168 은 128 + 32 + 8 입니다. 첫째, 셋째, 다섯째 칸이 1 입니다.",
    "168 is 128 + 32 + 8, so the first, third and fifth cells are 1.",
  );
  push(
    { ...unfold(2), summed: 2 },
    "0 은 여덟 칸이 모두 0 입니다. 값이 없어도 자리는 여덟 칸을 다 씁니다.",
    "0 has all eight cells at 0. Even without a value it takes up eight places.",
  );
  push(
    { ...unfold(3), summed: 3 },
    "10 은 8 + 2 입니다. 여덟 칸씩 넷, 모두 32칸이 되었습니다.",
    "10 is 8 + 2. Four groups of eight now make 32 cells.",
  );
  push(
    { shape: "whole" },
    "점을 지우고 32칸을 이어 읽으면 3232235530 입니다. 컴퓨터는 이 수 하나를 다룹니다.",
    "Without the dots, the 32 cells read as 3232235530. Computers handle this one number.",
  );
  push(
    { shape: "split", look: "network" },
    "앞 24칸은 어느 네트워크인지 가리킵니다. 24 는 주소와 따로 정해 주는 수입니다.",
    "The first 24 cells say which network. The 24 is a number given separately from the address.",
  );
  push(
    { look: "host" },
    "남은 8칸은 호스트입니다. 그 네트워크 안의 기계 하나를 가리킵니다.",
    "The other 8 cells are the host. They point to one machine inside that network.",
  );
  push(
    move("192.168.0.30"),
    "호스트의 두 칸을 켜면 10 이 30 이 됩니다. 같은 네트워크의 다른 기계입니다.",
    "Turn on two host cells and 10 becomes 30: another machine on the same network.",
  );
  push(
    move("192.168.1.30"),
    "네트워크의 한 칸을 켜면 0 이 1 이 됩니다. 한 칸만 달라도 다른 네트워크입니다.",
    "Turn on one network cell and 0 becomes 1. One cell is enough to make it another network.",
  );
  push(
    { ip: START },
    "처음 주소로 돌아왔습니다. 32비트 수 하나를 앞은 네트워크, 뒤는 호스트로 읽습니다.",
    "Back to the first address: one 32-bit number, read as network in front and host behind.",
  );
  return [{ label: say("주소 펼치기", "Unfold the address"), frames }];
}
