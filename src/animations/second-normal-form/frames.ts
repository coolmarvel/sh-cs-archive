// 키의 일부만 알아도 정해지는 열을 찾아 떼어 낸다 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { BAG, MIA, SEOUL } from "@/animations/update-anomalies/ledger";
import { LINES, repeats, secondOf, sheetOf, tell, type Line, type Part } from "./lines";

export interface SecondState {
  /** 장부 한 장, 나눈 두 표, 번호를 더한 장부 */
  view: "sheet" | "split" | "numbered";
  rows: readonly Line[];
  /** 칸 이름과 색. 적지 않은 칸은 회색 */
  tones: Record<string, Tone>;
  /** 키 전체가 개수를 정하는 규칙과, 주문이 손님과 도시를 정하는 규칙의 색 */
  whole: Tone;
  part: Tone;
  /** 번호를 더한 장부에서, 후보 키인 주문과 상품도 키로 표시하나 */
  both: boolean;
  /** 제2정규형인가 */
  verdict: boolean | null;
  /** 이 시나리오에서 표를 나누나. 나누면 그만큼 자리를 잡아 둔다 */
  splits: boolean;
}

export function partsOf(s: Pick<SecondState, "view" | "rows" | "both">): Part[] {
  if (s.view === "split") return secondOf(s.rows);
  const [sheet] = sheetOf(s.rows);
  if (s.view === "sheet") return [sheet];
  return [{ ...sheet, cols: ["id", ...sheet.cols], keys: s.both ? ["id", "no", "item"] : ["id"] }];
}

/** 1번 주문에 더하는 한 줄 */
export const ADDED: Line = { id: 5, no: 1, item: BAG, qty: 1, who: MIA, city: SEOUL };

const paint = (keys: readonly string[], tone: Tone): Record<string, Tone> =>
  Object.fromEntries(keys.map((k) => [k, tone]));
const cells = (ids: readonly number[], ...cols: string[]) =>
  ids.flatMap((id) => cols.map((c) => `${c}-${id}`));

export function scenarios(locale: Locale): Scenario<SecondState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: SecondState[],
    captions: string[],
  ): Scenario<SecondState> => ({
    label,
    frames: captions.map((caption, i): Frame<SecondState> => ({ state: states[i], caption })),
  });
  const base: SecondState = {
    view: "sheet",
    rows: LINES,
    tones: {},
    whole: "dark",
    part: "dark",
    both: false,
    verdict: null,
    splits: false,
  };
  // 주문이 정하는 손님과 도시를 1번 주문에서 또 적은 칸
  const again = paint([...repeats(LINES, "no", "who"), ...repeats(LINES, "no", "city")], "danger");
  const all = LINES.map((l) => l.id);
  const one: SecondState[] = [
    base,
    { ...base, whole: "active", tones: paint(cells([1, 2], "no", "item", "qty"), "active") },
    { ...base, part: "active", tones: paint(cells([1], "no", "who", "city"), "active") },
    { ...base, part: "active", tones: again },
    { ...base, whole: "done", part: "danger", tones: again, verdict: false },
  ];

  const whole = { ...base, splits: true };
  const split = { ...whole, view: "split" as const };
  const moved = paint([...cells(all, "who", "city"), ...cells(all, "order")], "teal");
  const more = [...LINES, ADDED];
  const out: SecondState[] = [
    { ...whole, part: "active", tones: paint(cells(all, "who", "city"), "teal") },
    { ...split, part: "active", tones: moved },
    { ...split, whole: "done", part: "done", tones: moved, verdict: true },
    { ...split, rows: more, tones: paint(cells([5], "no", "item", "qty"), "focus") },
    {
      ...split,
      rows: more,
      tones: paint(repeats(secondOf(LINES)[1].rows, "who", "city"), "danger"),
    },
  ];

  const numbered = { ...base, view: "numbered" as const };
  const ids = paint(cells(all, "id"), "violet");
  const three: SecondState[] = [
    numbered,
    { ...numbered, tones: ids },
    { ...numbered, part: "active", tones: again },
    { ...numbered, both: true, tones: paint(cells(all, "no", "item"), "violet") },
    { ...numbered, both: true, whole: "done", part: "danger", tones: again, verdict: false },
  ];

  return [
    make(ko ? "키의 일부만 알아도" : "Part of the key", one, [
      ko
        ? "한 주문에 상품이 여럿인 장부입니다. 주문과 상품, 두 열이 함께 키입니다."
        : "An order sheet where one order can have many items. Order and item together are the key.",
      ko
        ? "개수는 키 전체를 알아야 정해집니다. 1번 주문이라고만 하면 2인지 1인지 모릅니다."
        : "It takes the whole key to know the quantity. With order 1 alone, it could be 2 or 1.",
      ko
        ? "손님과 도시는 주문 번호만 알면 정해집니다. 상품은 몰라도 됩니다."
        : "The order number alone determines customer and city. The item does not matter.",
      ko
        ? "그래서 1번 주문의 손님과 도시를 상품마다 또 적었습니다."
        : "So the customer and city of order 1 are written again for each item.",
      ko
        ? "키의 일부가 정하는 열이 있습니다. 이런 표는 제2정규형이 아닙니다."
        : "Part of the key determines some columns. A table like this is not in second normal form.",
    ]),
    make(ko ? "떼어 내면" : "Move it out", out, [
      ko
        ? "주문 번호가 정하는 손님과 도시를 떼어 내겠습니다."
        : "The order number determines customer and city. We move these two out.",
      ko
        ? "주문 번호와 함께 새 표로 옮깁니다. 1번 주문의 똑같은 두 줄은 하나가 됩니다."
        : "They go into a new table with the order number. The two equal rows of order 1 become one.",
      ko
        ? "이제 두 표 모두 키 전체가 나머지 열을 정합니다. 제2정규형입니다."
        : "In both tables, the other columns now depend on the whole key. This is second normal form.",
      ko
        ? "1번 주문에 가방을 더합니다. 한 줄이면 되고, 손님은 다시 적지 않습니다."
        : "Order 1 gets a bag. One new row is enough, and the customer is not written again.",
      ko
        ? "그래도 민지의 도시는 아직 두 번 적혀 있습니다. 제3정규형에서 풉니다."
        : "Still, the city of Mia is written twice. Third normal form takes care of that.",
    ]),
    make(ko ? "번호를 더하면" : "Adding a number", three, [
      ko
        ? "다른 길로 가 봅니다. 줄마다 번호를 매기고 그것을 기본 키로 삼았습니다."
        : "Let us try another way. Every row gets a number, and the number is the primary key.",
      ko
        ? "키가 열 하나뿐이니 '키의 일부' 가 없습니다. 이제 제2정규형일까요?"
        : "The key is a single column, so it has no parts. Is this second normal form now?",
      ko
        ? "1번 주문의 손님과 도시는 여전히 또 적혀 있습니다. 나아진 것이 없습니다."
        : "The customer and city of order 1 are still written again. Nothing has got better.",
      ko
        ? "주문과 상품도 여전히 줄 하나를 집어냅니다. 고르지 않았을 뿐 후보 키입니다."
        : "Order and item still pick out one row. They are a candidate key, just not the chosen one.",
      ko
        ? "제2정규형은 후보 키를 모두 놓고 따집니다. 그래서 아직 제2정규형이 아닙니다."
        : "Second normal form looks at every candidate key. So this table is still not in it.",
    ]),
  ];
}

export function describe(s: SecondState): string {
  const marks = Object.entries(s.tones).map(([k, t]) => `${k} ${t}`);
  return [
    tell(partsOf(s)),
    marks.length ? marks.join(", ") : null,
    s.verdict === null ? null : s.verdict ? "제2정규형" : "제2정규형이 아님",
  ]
    .filter(Boolean)
    .join(" / ");
}
