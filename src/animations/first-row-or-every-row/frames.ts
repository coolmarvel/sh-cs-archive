// 첫 줄까지, 마지막 줄까지 (DB-011): 비용에 적힌 두 수의 뜻, LIMIT 이 끝까지 가지 않는 몫만 치는 것, 고루 있을 것으로 보고 고른 길이 어긋나는 때.
// 비용은 PostgreSQL 19.0 이 낸 것이고, LIMIT 의 비용은 두 수에서 셈해 계획과 맞춰 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ROWS = 1_000_000;
/** 주문 100만 줄을 값의 차례로 모두 내놓는 두 길 */
export const SORT = { first: 196_222.84, last: 198_722.84 };
export const INDEX = { first: 0.42, last: 64_980.41 };
/** 첫 줄까지의 비용에, 나머지를 줄 수의 몫만큼 더한다 */
export const upTo = (way: { first: number; last: number }, rows: number, all = ROWS) =>
  way.first + ((way.last - way.first) * rows) / all;
/** 열 줄만 달라고 하면 정렬은 열 줄만 골라 두어도 되어 값이 준다. 그래도 표는 끝까지 읽는다 */
export const SORT_TEN = { first: 42_973.64, last: 42_973.67 };
export const LIMITS = [ROWS, 100_000, 10] as const;

/** 번호의 차례로 읽으며 한 기기의 첫 기록을 찾는다. 두 기기 모두 100만 줄 가운데 5,000줄이다 */
export const CELLS = 20;
/** 통계는 30,000줄을 뽑아 본 것이다. seen 이 그 가운데 이 기기의 줄 수 */
export const DEVICES = {
  even: { seen: 149, removed: 99, ms: 0.04 },
  late: { seen: 134, removed: 995_000, ms: 157 },
} as const;
export type Device = keyof typeof DEVICES;
const SAMPLE = 30_000;
/** 번호의 색인으로 표를 끝까지 읽는 비용 */
export const WALK = { first: 0.425, last: 38_789.43 } as const;
/** 고루 있다면 몇 줄마다 하나인가 */
export const every = (d: Device) => Math.round(SAMPLE / DEVICES[d].seen);
export const walkCost = (d: Device) => upTo(WALK, 1, (ROWS * DEVICES[d].seen) / SAMPLE);
/** 기기와 번호를 함께 묶은 색인으로 갔을 때 (ms) */
export const DIRECT_MS = 0.02;

export interface CostState {
  kind: "cost";
  /** 정렬이 얼마나 나아갔나: 아직, 첫 줄, 마지막 줄 */
  sort: 0 | 1 | 2;
  index: 0 | 1 | 2;
}
export interface LimitState {
  kind: "limit";
  rows: number;
  sort: boolean;
}
export interface WalkState {
  kind: "walk";
  device: Device;
  /** 어림만 했나, 번호의 차례로 읽었나, 색인으로 곧장 갔나 */
  at: "guess" | "walk" | "direct";
}
export type FirstState = CostState | LimitState | WalkState;

export function describe(s: FirstState): string {
  if (s.kind === "cost") {
    const show = (name: string, way: { first: number; last: number }, at: number) =>
      at ? [`${name} ${way.first}..${at === 2 ? way.last : "?"}`] : [];
    return (
      [...show("sort", SORT, s.sort), ...show("index", INDEX, s.index)].join(", ") || "two ways"
    );
  }
  if (s.kind === "limit")
    return `${s.rows} rows by index: ${upTo(INDEX, s.rows).toFixed(2)}${s.sort ? `, by sort: ${SORT_TEN.last}` : ""}`;
  const { removed, ms } = DEVICES[s.device];
  if (s.at === "guess")
    return `${s.device}: one in ${every(s.device)} rows, cost ${walkCost(s.device).toFixed(2)}`;
  return s.at === "direct"
    ? `direct, ${DIRECT_MS} ms`
    : `${s.device}: dropped ${removed}, ${ms} ms`;
}

export function scenarios(locale: Locale): Scenario<FirstState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const cost = (sort: 0 | 1 | 2, index: 0 | 1 | 2, caption: string): Frame<FirstState> => ({
    state: { kind: "cost", sort, index },
    caption,
  });
  const costs = [
    cost(
      0,
      0,
      say(
        "주문 100만 줄을 금액의 차례로 모두 달라고 합니다. 길은 둘입니다.",
        "We want all 1,000,000 orders sorted by amount. There are two ways.",
      ),
    ),
    cost(
      1,
      0,
      say(
        "정렬은 다 모아야 시작합니다. 첫 줄을 내보낼 준비에 드는 비용이 앞의 수입니다.",
        "A sort must gather everything first. The cost before its first row can come out is the first number.",
      ),
    ),
    cost(
      2,
      0,
      say(
        "늘어놓은 뒤로는 금방입니다. 마지막 줄까지 드는 비용이 뒤의 수입니다.",
        "Once sorted, the rest is quick. The cost up to the last row is the second number.",
      ),
    ),
    cost(
      2,
      1,
      say(
        "금액의 색인은 이미 차례대로입니다. 0.42 면 첫 줄을 내보낼 준비가 됩니다.",
        "An index on the amount is already in order. At 0.42 it is ready to hand out its first row.",
      ),
    ),
    cost(
      2,
      2,
      say(
        "마지막 줄까지는 64,980 입니다. 둘째 수가 작으니 여기서는 색인을 고릅니다.",
        "Its last row comes out at 64,980. The second number is smaller, so the index wins here.",
      ),
    ),
  ];

  const limit = (rows: number, caption: string, sort = false): Frame<FirstState> => ({
    state: { kind: "limit", rows, sort },
    caption,
  });
  const limits = [
    limit(
      LIMITS[0],
      say(
        "색인으로 모두 꺼내는 비용을 막대로 놓습니다. 한 칸이 10만 줄입니다.",
        "Here is the cost of fetching everything by the index. One box is 100,000 rows.",
      ),
    ),
    limit(
      LIMITS[1],
      say(
        "LIMIT 100000 이면 10분의 1만 갑니다. 비용도 그 몫인 6,498 만 칩니다.",
        "With LIMIT 100000 it goes a tenth of the way, so only that share is charged: 6,498.",
      ),
    ),
    limit(
      LIMITS[2],
      say(
        "LIMIT 10 이면 준비하는 0.42 에 열 줄 몫을 더해 1.07 입니다.",
        "With LIMIT 10 it is 0.42 to get ready plus the share of ten rows: 1.07.",
      ),
    ),
    limit(
      LIMITS[2],
      say(
        "정렬은 열 줄만 달라고 해도 표를 끝까지 읽습니다. 42,973.67 이라 색인을 고릅니다.",
        "A sort reads the whole table even for ten rows. It costs 42,973.67, so the index is picked.",
      ),
      true,
    ),
  ];

  const walk = (device: Device, at: WalkState["at"], caption: string): Frame<FirstState> => ({
    state: { kind: "walk", device, at },
    caption,
  });
  const walks = [
    walk(
      "even",
      "guess",
      say(
        "1번 기기의 첫 기록을 찾습니다. 201줄마다 하나씩 고루 있을 것으로 어림합니다.",
        "We want the first record of device 1. The guess: spread evenly, one in every 201 rows.",
      ),
    ),
    walk(
      "even",
      "walk",
      say(
        "정말 고루 있습니다. 번호의 차례로 읽으니 100번째 줄에서 끝났습니다.",
        "It really is spread evenly. Reading in number order, it ends at the 100th row.",
      ),
    ),
    walk(
      "late",
      "guess",
      say(
        "2번 기기도 줄 수가 비슷하니 어림도 비슷합니다. 같은 길을 고릅니다.",
        "Device 2 has about as many rows, so the guess is much the same. The same way is picked.",
      ),
    ),
    walk(
      "late",
      "walk",
      say(
        "그런데 모두 맨 끝에 있습니다. 99만 5,000줄을 읽고 버렸습니다.",
        "But all of them sit at the very end. It reads and drops 995,000 rows.",
      ),
    ),
    walk(
      "late",
      "direct",
      say(
        "기기와 번호를 함께 묶은 색인을 따라가면 그 자리로 곧장 갑니다.",
        "Following an index on device and number together, it goes straight to the spot.",
      ),
    ),
  ];

  return [
    { label: say("두 수의 뜻", "What the two numbers mean"), frames: costs },
    { label: say("LIMIT 은 한 조각만", "LIMIT pays for a slice"), frames: limits },
    { label: say("고루 있을 줄 알았는데", "Not spread evenly"), frames: walks },
  ];
}
