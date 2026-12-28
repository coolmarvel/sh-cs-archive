// 색인의 비용 (DB-003). 줄을 넣거나 고칠 때마다 표뿐 아니라 색인에도 적는다.
// 고치기는 PostgreSQL 의 방식이다: 새 줄을 다른 자리에 적고, 자리가 바뀌었으니 모든 색인에 새 항목을 넣는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const ROWS_PER_PAGE = 3;
export const PAGES = 2;
export const INDEXES = ["customer", "day", "amount"] as const;
export type IndexName = (typeof INDEXES)[number];

export interface Row {
  key: string;
  id: number;
  customer: number;
  day: number;
  amount: number;
  /** 표에서의 자리. 0부터 센 차례 */
  seat: number;
}

const row = (id: number, customer: number, day: number, amount: number, seat = id - 1): Row => ({
  key: `${id}@${seat}`,
  id,
  customer,
  day,
  amount,
  seat,
});
export const ROWS: readonly Row[] = [
  row(1, 18, 1, 200),
  row(2, 7, 1, 700),
  row(3, 34, 2, 400),
  row(4, 25, 2, 300),
  row(5, 3, 3, 600),
];
export const FRESH = ROWS[4];
export const OLD = ROWS[1];
/** 금액을 고친 뒤의 줄. 같은 주문이지만 자리가 다르다 */
export const CHANGED = row(OLD.id, OLD.customer, OLD.day, 350, 5);

export const placeText = (r: Row) =>
  `(${Math.floor(r.seat / ROWS_PER_PAGE) + 1},${(r.seat % ROWS_PER_PAGE) + 1})`;
/** 값의 차례, 같으면 자리의 차례 */
export const entries = (rows: readonly Row[], index: IndexName) =>
  rows.toSorted((a, b) => a[index] - b[index] || a.seat - b.seat);

/** 50만 줄의 표에 10만 줄을 더 넣는 데 걸린 시간(ms). 표를 새로 지어 가며 다섯 번 잰 가운데 값 */
export const MEASURED = [
  { indexes: 0, ms: 95 },
  { indexes: 1, ms: 455 },
  { indexes: 3, ms: 953 },
  { indexes: 5, ms: 1472 },
] as const;

export type Spot = "table" | IndexName;
export interface WriteState {
  view: "write";
  /** 새로 적는 줄 */
  fresh: Row;
  /** 고치기 전의 줄. 넣기면 null */
  old: Row | null;
  /** 이미 적은 곳. 적은 차례대로 */
  wrote: readonly Spot[];
  done: boolean;
}
export interface ChartState {
  view: "chart";
  shown: number;
}
export type CostState = WriteState | ChartState;

const BEFORE = (s: WriteState) => (s.old ? ROWS : ROWS.slice(0, -1));
/** 그곳에 지금 적혀 있는 줄들 */
export const rowsAt = (s: WriteState, spot: Spot): readonly Row[] => {
  const rows = s.wrote.includes(spot) ? [...BEFORE(s), s.fresh] : BEFORE(s);
  return spot === "table" ? rows.toSorted((a, b) => a.seat - b.seat) : entries(rows, spot);
};

export function scenarios(locale: Locale): Scenario<CostState>[] {
  const ko = locale === "ko";
  const add = (wrote: readonly Spot[], caption: string, done = false): Frame<CostState> => ({
    state: { view: "write", fresh: FRESH, old: null, wrote, done },
    caption,
  });
  const change = (wrote: readonly Spot[], caption: string, done = false): Frame<CostState> => ({
    state: { view: "write", fresh: CHANGED, old: OLD, wrote, done },
    caption,
  });
  const chart = (shown: number, caption: string): Frame<CostState> => ({
    state: { view: "chart", shown },
    caption,
  });
  const at = placeText(CHANGED);
  return [
    {
      label: ko ? "줄을 넣으면" : "Adding a row",
      frames: [
        add(
          [],
          ko
            ? "표에 색인이 셋 있습니다. 3번 손님의 새 주문 #5 가 들어옵니다."
            : "The table has three indexes. A new order, #5, comes in from customer 3.",
        ),
        add(
          ["table"],
          ko
            ? "표의 빈자리에 줄을 적습니다. 한 곳을 썼습니다."
            : "The row goes into a free spot of the table. One place written.",
        ),
        add(
          ["table", "customer"],
          ko
            ? "손님의 색인에도 적어야 합니다. 3은 맨 앞입니다."
            : "The index on customers needs it too. The number 3 goes to the front.",
        ),
        add(
          ["table", "customer", "day"],
          ko ? "날짜의 색인에서는 맨 뒤입니다." : "In the index on days, it goes to the end.",
        ),
        add(
          ["table", "customer", "day", "amount"],
          ko
            ? "금액의 색인에서는 400과 700 사이입니다."
            : "In the index on amounts, it goes between 400 and 700.",
        ),
        add(
          ["table", "customer", "day", "amount"],
          ko
            ? "한 줄을 넣는 데 네 곳에 썼습니다. 색인이 없으면 한 곳입니다."
            : "One row took writing in four places. Without the indexes, it is one.",
          true,
        ),
      ],
    },
    {
      label: ko ? "줄을 고치면" : "Changing a row",
      frames: [
        change(
          [],
          ko
            ? "#2 의 금액을 700에서 350으로 고칩니다. 색인마다 #2 의 항목이 하나씩 있습니다."
            : "The amount of #2 changes from 700 to 350. Each index has one entry for #2.",
        ),
        change(
          ["table"],
          ko
            ? `PostgreSQL 은 옛 줄을 남겨 두고 새 줄을 적습니다. 새 자리는 ${at} 입니다.`
            : `PostgreSQL leaves the old row and writes a new one. Its place is ${at}.`,
        ),
        change(
          ["table", "amount"],
          ko
            ? "금액의 색인에 350과 새 자리를 끼웁니다."
            : "In the index on amounts, 350 and the new place are put in.",
        ),
        change(
          ["table", "amount", "customer"],
          ko
            ? "손님은 그대로 7번이지만 자리가 달라졌습니다. 새 항목을 넣습니다."
            : "The customer is still 7, but the place has changed. A new entry goes in.",
        ),
        change(
          ["table", "amount", "customer", "day"],
          ko ? "날짜의 색인도 마찬가지입니다." : "The same goes for the index on days.",
        ),
        change(
          ["table", "amount", "customer", "day"],
          ko
            ? "한 열을 고쳤는데 네 곳에 썼습니다. 옛것은 나중에 VACUUM 이 치웁니다."
            : "One column changed, four places written. VACUUM clears the old ones later.",
          true,
        ),
      ],
    },
    {
      label: ko ? "10만 줄을 넣으면" : "Adding 100,000 rows",
      frames: [
        chart(
          0,
          ko
            ? "50만 줄이 든 표에 10만 줄을 더 넣습니다. 색인의 수만 바꿔 시간을 쟀습니다."
            : "We add 100,000 rows to a table of 500,000, and time it with different indexes.",
        ),
        chart(1, ko ? "색인이 없으면 0.1초입니다." : "Without an index it takes 0.1 seconds."),
        chart(
          2,
          ko
            ? "손님 번호의 색인 하나를 만들어 두면 0.46초입니다. 다섯 배쯤입니다."
            : "With one index, on the customer number, it takes 0.46 seconds, almost five times as long.",
        ),
        chart(3, ko ? "색인이 셋이면 0.95초입니다." : "With three indexes it takes 0.95 seconds."),
        chart(
          4,
          ko
            ? "다섯이면 1.47초입니다. 색인이 없을 때의 열다섯 배쯤입니다."
            : "With five it takes 1.47 seconds, about fifteen times as long as without any.",
        ),
      ],
    },
  ];
}

export function describe(s: CostState): string {
  if (s.view === "chart")
    return `잰 것 ${
      MEASURED.slice(0, s.shown)
        .map((m) => `색인 ${m.indexes}개 ${m.ms}ms`)
        .join(", ") || "없음"
    }`;
  const list = INDEXES.map(
    (x) =>
      `${x} ${rowsAt(s, x)
        .map((r) => `${r[x]}${placeText(r)}`)
        .join(" ")}`,
  ).join(". ");
  return `${s.old ? "고치기" : "넣기"}. 표 ${rowsAt(s, "table").length}줄. ${list}. 쓴 곳 ${s.wrote.length}${s.done ? ", 끝" : ""}`;
}
