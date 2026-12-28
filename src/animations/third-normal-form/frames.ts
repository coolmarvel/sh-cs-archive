// 키가 아닌 열이 정하는 열을 찾아 떼어 내고, 장부 한 장에서 세 표까지 되짚는다 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { JEJU, MIA, move } from "@/animations/update-anomalies/ledger";
import {
  LINES,
  repeats,
  secondOf,
  sheetOf,
  tell,
  thirdOf,
  type Line,
  type Part,
} from "@/animations/second-normal-form/lines";

export interface ThirdState {
  /** 주문 표 하나, 그것을 나눈 두 표, 처음의 장부, 두 표, 세 표, 다시 이은 결과 */
  view: "orders" | "pair" | "sheet" | "two" | "three" | "joined";
  rows: readonly Line[];
  /** 칸 이름과 색. 적지 않은 칸은 회색 */
  tones: Record<string, Tone>;
  /** 주문이 손님을, 손님이 도시를 정하는 규칙의 색. 규칙을 그리지 않을 때는 null */
  rules: { who: Tone; city: Tone } | null;
  /** 앞에 적은 것을 또 적은 칸의 수. 세지 않을 때는 null */
  copies: number | null;
  /** 제3정규형인가 */
  verdict: boolean | null;
}

export function partsOf(s: Pick<ThirdState, "view" | "rows">): Part[] {
  switch (s.view) {
    case "orders":
      return secondOf(s.rows).slice(1);
    case "pair":
      return thirdOf(s.rows).slice(1);
    case "two":
      return secondOf(s.rows);
    case "three":
      return thirdOf(s.rows);
    case "sheet":
      return sheetOf(s.rows);
    case "joined":
      return [{ ...sheetOf(s.rows)[0], title: { ko: "다시 이은 결과", en: "joined again" } }];
  }
}

const paint = (keys: readonly string[], tone: Tone): Record<string, Tone> =>
  Object.fromEntries(keys.map((k) => [k, tone]));
const cells = (ids: readonly number[], ...cols: string[]) =>
  ids.flatMap((id) => cols.map((c) => `${c}-${id}`));

/** 장부, 두 표, 세 표에서 또 적은 칸 */
export function copiesOf(parts: readonly Part[]): string[] {
  return parts.flatMap((p) => [
    ...(p.cols.includes("no") && p.cols.includes("who") ? repeats(p.rows, "no", "who") : []),
    ...(p.cols.includes("who") && p.cols.includes("city") ? repeats(p.rows, "who", "city") : []),
  ]);
}

export function scenarios(locale: Locale): Scenario<ThirdState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: ThirdState[], captions: string[]): Scenario<ThirdState> => ({
    label,
    frames: captions.map((caption, i): Frame<ThirdState> => ({ state: states[i], caption })),
  });
  const dark = { who: "dark", city: "dark" } as const;
  const base: ThirdState = {
    view: "orders",
    rows: LINES,
    tones: {},
    rules: dark,
    copies: null,
    verdict: null,
  };
  const orders = partsOf(base);
  const ids = orders[0].rows.map((r) => r.id);
  const again = paint(copiesOf(orders), "danger");
  const by: ThirdState[] = [
    base,
    { ...base, rules: { ...dark, who: "active" }, tones: paint(["order-4", "who-4"], "active") },
    { ...base, rules: { ...dark, city: "active" }, tones: paint(["who-4", "city-4"], "active") },
    { ...base, tones: again },
    { ...base, rules: { who: "done", city: "danger" }, tones: again, verdict: false },
  ];

  const pair = { ...base, view: "pair" as const };
  const moved = paint([...cells(ids, "person"), ...cells(ids, "city")], "teal");
  const jeju = move(LINES, JEJU, (l) => l.who === MIA);
  const out: ThirdState[] = [
    { ...base, rules: { ...dark, city: "active" }, tones: paint(cells(ids, "city"), "teal") },
    { ...pair, rules: { ...dark, city: "active" }, tones: moved },
    { ...pair, rules: { who: "done", city: "done" }, tones: moved, verdict: true },
    { ...pair, rows: jeju, tones: { "city-1": "focus" } },
    { ...pair, rows: jeju, tones: paint(cells(ids, "who"), "done") },
  ];

  const count = (view: ThirdState["view"]): ThirdState => {
    const copies = copiesOf(partsOf({ view, rows: LINES }));
    return { ...base, rules: null, view, copies: copies.length, tones: paint(copies, "danger") };
  };
  const every = partsOf({ view: "joined", rows: LINES })[0];
  const steps: ThirdState[] = [
    count("sheet"),
    count("two"),
    count("three"),
    {
      ...base,
      rules: null,
      view: "joined",
      tones: paint(
        cells(
          LINES.map((l) => l.id),
          ...every.cols,
        ),
        "done",
      ),
    },
  ];

  return [
    make(ko ? "거쳐서 정해지는 열" : "By way of another column", by, [
      ko
        ? "앞 레슨에서 떼어 낸 주문 표입니다. 키가 열 하나라 '키의 일부' 는 없습니다."
        : "The orders table from the previous lesson. Its key is one column, so it has no parts.",
      ko
        ? "3번 주문을 보겠습니다. 주문을 알면 손님이 정해집니다."
        : "Take order 3. The order determines the customer.",
      ko
        ? "도시는 그 손님이 정합니다. 주문에서 도시까지는 손님을 거쳐 갑니다."
        : "The customer determines the city. So we get from the order to the city by way of the customer.",
      ko
        ? "그래서 민지가 주문할 때마다 민지의 도시를 또 적습니다."
        : "So with every order from Mia, the city is written once more.",
      ko
        ? "키가 아닌 손님이 도시를 정하고 있습니다. 이런 표는 제3정규형이 아닙니다."
        : "The customer is not a key, yet it determines the city. This is not third normal form.",
    ]),
    make(ko ? "떼어 내면" : "Move it out", out, [
      ko
        ? "손님이 정하는 도시를 떼어 내겠습니다."
        : "The customer determines the city. We move it out.",
      ko
        ? "손님과 함께 새 표로 옮깁니다. 민지의 똑같은 두 줄은 하나가 됩니다."
        : "It goes into a new table with the customer. The two equal rows of Mia become one.",
      ko
        ? "이제 두 표 모두 키만이 다른 열을 정합니다. 제3정규형입니다."
        : "In both tables, only the key now determines other columns. This is third normal form.",
      ko
        ? "민지가 제주로 이사했습니다. 한 칸만 고치면 됩니다."
        : "Mia moves to Jeju. There is just one cell to change.",
      ko
        ? "주문 표에 두 번 나오는 민지는 사본이 아닙니다. 주문마다 새로 알려 주는 사실입니다."
        : "Mia still shows up twice in the orders. That is no copy: each one says whose order it is.",
    ]),
    make(ko ? "한 장에서 세 표까지" : "From one sheet to three", steps, [
      ko
        ? "앞 레슨의 장부입니다. 앞줄에서 이미 알 수 있는 것을 또 적은 칸이 셋입니다."
        : "The sheet from the previous lesson. Three cells say what the earlier rows already tell us.",
      ko
        ? "키의 일부가 정하는 열을 떼어 냈습니다. 또 적은 칸이 하나 남았습니다."
        : "We moved out what part of the key determines. One repeat is left.",
      ko
        ? "키가 아닌 열이 정하는 열도 떼어 냈습니다. 또 적은 칸이 없습니다."
        : "We also moved out what a column other than the key determines. No repeat is left.",
      ko
        ? "세 표를 다시 이으면 처음의 장부가 그대로 나옵니다. 잃은 것이 없습니다."
        : "Join the three tables, and the first sheet comes out again. Nothing has been lost.",
    ]),
  ];
}

export function describe(s: ThirdState): string {
  const marks = Object.entries(s.tones).map(([k, t]) => `${k} ${t}`);
  return [
    tell(partsOf(s)),
    marks.length ? marks.join(", ") : null,
    s.copies === null ? null : `또 적은 칸 ${s.copies}`,
    s.verdict === null ? null : s.verdict ? "제3정규형" : "제3정규형이 아님",
  ]
    .filter(Boolean)
    .join(" / ");
}
