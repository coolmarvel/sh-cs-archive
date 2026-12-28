// 알고 남기는 사본: 적어 둔 합계가 어긋나는 때, 둘이 함께 넣을 때, 나눈 값과 합친 값 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUP, PEN, type Word } from "@/animations/update-anomalies/ledger";

export interface Line {
  id: number;
  no: number;
  item: Word;
  qty: number;
  paid: number;
}
const LINES: readonly Line[] = [
  { id: 1, no: 1, item: PEN, qty: 2, paid: 2 },
  { id: 2, no: 1, item: CUP, qty: 1, paid: 7 },
  { id: 3, no: 2, item: PEN, qty: 5, paid: 2 },
];
/** 상품 줄을 모두 더한 그 주문의 합계 */
export const totalOf = (lines: readonly Line[], no: number) =>
  lines.filter((l) => l.no === no).reduce((a, l) => a + l.qty * l.paid, 0);

export interface CopyState {
  kind: "copy";
  lines: readonly Line[];
  /** 주문 표에 적어 둔 1번, 2번 주문의 합계. null 이면 아직 적지 않았다 */
  stored: readonly [number, number] | null;
  tones: Record<string, Tone>;
  /** 1번 주문의 줄을 더한 값을 보여 주나 */
  sum: Tone | null;
}

export type Side = "T1" | "T2";
export interface RaceState {
  kind: "race";
  /** 들어온 줄. open 이면 아직 확정하지 않았다 */
  rows: readonly { by: Side; item: Word; paid: number; open: boolean }[];
  /** 적어 둔 합계와 그 색 */
  total: number;
  totalTone: Tone;
  status: Record<Side, "ready" | "writing" | "waiting" | "committed">;
  /** 이번에 더한 줄들. 여기 없는 줄은 흐려진다 */
  counted: readonly Side[] | null;
  /** 줄을 모두 더한 값을 보여 주나 */
  real: Tone | null;
  way: "recount" | "add";
}

/** 상품 줄 100만 개(주문 20만, 손님 1만)로 이 PC 에서 잰 값 */
export const COST = {
  move: { sheet: 100, parts: 1 },
  order: { sheet: 0.012, parts: 0.026 },
  cities: { sheet: 185, parts: 445 },
  stored: 0.01,
};
export interface CostState {
  kind: "cost";
  /** 몇째 일까지 보여 주나 */
  shown: 0 | 1 | 2 | 3;
  /** 적어 둔 합계를 읽는 막대 */
  stored: boolean;
}
export type CopyLessonState = CopyState | RaceState | CostState;

export function scenarios(locale: Locale): Scenario<CopyLessonState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: CopyLessonState[],
    captions: string[],
  ): Scenario<CopyLessonState> => ({
    label,
    frames: captions.map((caption, i): Frame<CopyLessonState> => ({ state: states[i], caption })),
  });

  const more = LINES.map((l) => (l.id === 1 ? { ...l, qty: 4 } : l));
  const was: [number, number] = [totalOf(LINES, 1), totalOf(LINES, 2)];
  const now: [number, number] = [totalOf(more, 1), totalOf(more, 2)];
  const first = { "qty-1": "active", "paid-1": "active", "qty-2": "active", "paid-2": "active" };
  const base: CopyState = { kind: "copy", lines: LINES, stored: null, tones: {}, sum: null };
  const copy: CopyState[] = [
    { ...base, tones: first as Record<string, Tone>, sum: "active" },
    { ...base, stored: was, tones: { "total-1": "teal", "total-2": "teal" } },
    { ...base, lines: more, stored: was, tones: { "qty-1": "focus" } },
    { ...base, lines: more, stored: was, tones: { "total-1": "danger" }, sum: "active" },
    { ...base, lines: more, stored: now, tones: { "total-1": "done" }, sum: "done" },
  ];

  const cup = { by: "T1" as const, item: CUP, paid: 7 };
  const pen = { by: "T2" as const, item: PEN, paid: 2 };
  const quiet: RaceState = {
    kind: "race",
    rows: [],
    total: 0,
    totalTone: "idle",
    status: { T1: "ready", T2: "ready" },
    counted: null,
    real: null,
    way: "recount",
  };
  const both = [
    { ...cup, open: false },
    { ...pen, open: false },
  ];
  const race: RaceState[] = [
    quiet,
    {
      ...quiet,
      rows: [{ ...cup, open: true }],
      total: 7,
      totalTone: "violet",
      status: { T1: "writing", T2: "ready" },
      counted: ["T1"],
    },
    {
      ...quiet,
      rows: [
        { ...cup, open: true },
        { ...pen, open: true },
      ],
      total: 7,
      totalTone: "violet",
      status: { T1: "writing", T2: "waiting" },
    },
    {
      ...quiet,
      rows: [
        { ...cup, open: false },
        { ...pen, open: true },
      ],
      total: 2,
      totalTone: "violet",
      status: { T1: "committed", T2: "writing" },
      counted: ["T2"],
    },
    {
      ...quiet,
      rows: both,
      total: 2,
      totalTone: "danger",
      status: { T1: "committed", T2: "committed" },
      real: "active",
    },
    {
      ...quiet,
      way: "add",
      rows: both,
      total: 9,
      totalTone: "done",
      status: { T1: "committed", T2: "committed" },
      real: "done",
    },
  ];

  const cost: CostState[] = [
    { kind: "cost", shown: 0, stored: false },
    { kind: "cost", shown: 1, stored: false },
    { kind: "cost", shown: 2, stored: false },
    { kind: "cost", shown: 3, stored: false },
    { kind: "cost", shown: 3, stored: true },
  ];
  const { move, order, cities, stored } = COST;

  return [
    make(ko ? "합계를 적어 두면" : "Writing the total down", copy, [
      ko
        ? `1번 주문의 합계를 알려면 상품 줄을 더합니다. 4 와 7, 합쳐 ${was[0]} 입니다.`
        : `To get the total of order 1, we add up its lines: 4 and 7 make ${was[0]}.`,
      ko
        ? "자주 묻는 값이라 주문 표에 적어 두었습니다. 이제 한 칸만 읽으면 됩니다."
        : "We ask for it often, so we write it in the order table. Now one cell is enough.",
      ko
        ? "1번의 펜을 2개에서 4개로 고칩니다. 합계를 함께 고치는 이는 없습니다."
        : "Order 1 now takes 4 pens, not 2. Nobody changes the total along with it.",
      ko
        ? `줄을 더하면 ${now[0]} 인데 적어 둔 합계는 ${was[0]} 입니다. 오류는 나지 않습니다.`
        : `The lines add up to ${now[0]}, but the stored total says ${was[0]}. There is no error.`,
      ko
        ? "줄이 바뀔 때마다 합계도 고치게 했습니다. 사본에는 맞출 책임자가 있어야 합니다."
        : "Now every change to a line also fixes the total. A copy needs someone who keeps it right.",
    ]),
    make(ko ? "둘이 함께 넣으면" : "Two at the same time", race, [
      ko
        ? "3번 주문은 아직 비었습니다. 줄이 들어오면 줄을 모두 다시 더해 합계를 적게 했습니다."
        : "Order 3 is still empty. For each new line, the lines are added up again and stored.",
      ko
        ? "T1 이 컵을 넣자 합계가 7 로 적힙니다. T1 은 아직 확정하지 않았습니다."
        : "T1 adds a cup, and the total becomes 7. T1 has not committed yet.",
      ko
        ? "T2 가 펜을 넣습니다. 합계는 T1 이 고치는 중이라, T2 는 기다립니다."
        : "T2 adds a pen. The total is being changed by T1, so T2 has to wait.",
      ko
        ? "T1 이 확정합니다. T2 는 기다리기 전의 모습으로 더해 제 줄의 2 만 셉니다."
        : "T1 commits. T2 adds up what it saw before the wait, which is only its own 2.",
      ko
        ? "T2 도 확정합니다. 줄을 더하면 9 인데 합계는 2 입니다. 오류는 나지 않습니다."
        : "T2 commits too. The lines add up to 9, but the total says 2. There is no error.",
      ko
        ? "다시 세지 않고 제 값만큼 더하게 했다면, 7 에 2 를 더해 9 가 됩니다."
        : "If each one just adds its own amount, 7 plus 2 gives 9.",
    ]),
    make(ko ? "나눈 값과 합친 값" : "What splitting costs", cost, [
      ko
        ? "상품 줄 100만 개를 한 장에 적은 것과 세 표로 나눈 것에 세 가지 일을 시킵니다."
        : "One million order lines, in one sheet or split into three tables. We give both three jobs.",
      ko
        ? `손님 한 명이 이사하면 한 장에서는 ${move.sheet}줄, 세 표에서는 ${move.parts}줄을 고칩니다.`
        : `One customer moves. That is ${move.sheet} rows to change in the sheet, and ${move.parts} in the three tables.`,
      ko
        ? `주문 하나를 읽는 데는 세 표를 이어도 ${order.parts} ms 입니다.`
        : `Reading one order takes ${order.parts} ms, even though three tables are joined.`,
      ko
        ? `모든 줄을 도시마다 더하면 차이가 보입니다. ${cities.sheet} ms 와 ${cities.parts} ms 입니다.`
        : `Adding up every line by city shows a difference: ${cities.sheet} ms against ${cities.parts} ms.`,
      ko
        ? `이 합계를 자주 본다면 그때 사본을 둡니다. 적어 둔 합계를 읽는 데는 ${stored} ms 입니다.`
        : `If these totals are needed often, keep a copy. Reading stored totals takes ${stored} ms.`,
    ]),
  ];
}

export function describe(s: CopyLessonState): string {
  if (s.kind === "cost") return `보인 일 ${s.shown}가지${s.stored ? " / 적어 둔 합계도 보임" : ""}`;
  if (s.kind === "race") {
    const word = { ready: "준비", writing: "고치는 중", waiting: "기다림", committed: "확정함" };
    return [
      `T1 ${word[s.status.T1]}, T2 ${word[s.status.T2]}`,
      `줄 ${s.rows.map((r) => `${r.item.ko} ${r.paid}${r.open ? "(확정 전)" : ""}`).join(", ") || "없음"}`,
      `적힌 합계 ${s.total}`,
      s.counted ? `더한 줄 ${s.counted.join(", ")}` : null,
      s.real ? `줄을 더하면 ${s.rows.reduce((a, r) => a + r.paid, 0)}` : null,
      s.way === "add" ? "제 값만 더하기" : "다시 세기",
    ]
      .filter(Boolean)
      .join(" / ");
  }
  const marks = Object.entries(s.tones).map(([k, t]) => `${k} ${t}`);
  return [
    `주문 상품 표 ${s.lines.map((l) => `${l.no} ${l.item.ko} ${l.qty} ${l.paid}`).join(", ")}`,
    `합계 ${s.stored ? s.stored.join(", ") : "적지 않음"}`,
    marks.join(", "),
    s.sum ? `1번 주문을 더하면 ${totalOf(s.lines, 1)}` : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
