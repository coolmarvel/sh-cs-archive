// 주문 하나에 든 상품 여럿을 칸 하나에, 여러 열에, 여러 줄에 적어 보고 같은 것을 물어본다 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { BAG, CUP, PEN, type Word } from "@/animations/update-anomalies/ledger";

/** 한국어도 영어도 이름 안에 '펜' (pen) 이 들어 있는 다른 상품 */
export const LOOKALIKE: Word = { ko: "볼펜", en: "pencil" };

export interface Basket {
  no: number;
  items: Word[];
}
export const BASKETS: readonly Basket[] = [
  { no: 1, items: [PEN, CUP] },
  { no: 2, items: [LOOKALIKE] },
  { no: 3, items: [BAG, PEN] },
];
export const add = (list: readonly Basket[], no: number, item: Word): Basket[] =>
  list.map((b) => (b.no === no ? { ...b, items: [...b.items, item] } : b));

export const listText = (b: Basket, lang: "ko" | "en") => b.items.map((w) => w[lang]).join(", ");
/** 칸 하나에 이어 적은 글에서 낱말을 글자로 찾기: LIKE '%펜%' */
export const findText = (list: readonly Basket[], item: Word, lang: "ko" | "en") =>
  list.filter((b) => listText(b, lang).includes(item[lang])).map((b) => b.no);
/** 앞의 n 열만 보는 질의: item1 = '컵' OR item2 = '컵' */
export const findInColumns = (list: readonly Basket[], item: Word, n: number) =>
  list.filter((b) => b.items.slice(0, n).includes(item)).map((b) => b.no);
/** 줄마다 하나씩 적은 표에서 같은 값 찾기 */
export const findRow = (list: readonly Basket[], item: Word) =>
  list.filter((b) => b.items.includes(item)).map((b) => b.no);

export interface Answer {
  text: string;
  tone: Tone;
}
export interface ListState {
  view: "list" | "columns" | "rows";
  baskets: Basket[];
  /** 열로 늘린 표에서 상품 열의 수 */
  width: number;
  /** 지운 줄: "주문-상품" */
  gone: string[];
  /** 칸 이름과 색. 적지 않은 칸은 회색 */
  tones: Record<string, Tone>;
  /** 이 상품이 든 주문은 */
  item: Word;
  /** 비어 있으면 아직 묻지 않았다 */
  answers: Answer[];
}

/** 줄마다 하나씩 적은 표의 칸 이름 */
export const rowKey = (no: number, item: Word) => `${no}-${item.en}`;
const say = (nos: readonly number[], tone: Tone = "done"): Answer[] =>
  nos.map((n) => ({ text: String(n), tone }));
const paint = (keys: readonly string[], tone: Tone) =>
  Object.fromEntries(keys.map((k) => [k, tone]));

export function scenarios(locale: Locale): Scenario<ListState>[] {
  const ko = locale === "ko";
  const lang = ko ? "ko" : "en";
  const make = (label: string, states: ListState[], captions: string[]): Scenario<ListState> => ({
    label,
    frames: captions.map((caption, i): Frame<ListState> => ({ state: states[i], caption })),
  });
  const base: ListState = {
    view: "list",
    baskets: [...BASKETS],
    width: 2,
    gone: [],
    tones: {},
    item: PEN,
    answers: [],
  };

  const hits = findText(BASKETS, PEN, lang);
  const real = findRow(BASKETS, PEN);
  const tone = (n: number): Tone => (real.includes(n) ? "done" : "danger");
  const joined: ListState[] = [
    base,
    {
      ...base,
      tones: paint(
        hits.map((n) => `items-${n}`),
        "active",
      ),
      answers: say(hits, "active"),
    },
    {
      ...base,
      tones: Object.fromEntries(hits.map((n) => [`items-${n}`, tone(n)])),
      answers: hits.map((n) => ({ text: String(n), tone: tone(n) })),
    },
    {
      ...base,
      tones: { "items-1": "active" },
      answers: hits.map((n) => ({ text: String(n), tone: tone(n) })),
    },
  ];

  const wide = { ...base, view: "columns" as const, item: CUP };
  const more = add(BASKETS, 3, CUP);
  const old = findInColumns(more, CUP, 2);
  const columns: ListState[] = [
    wide,
    { ...wide, tones: { "col-1-1": "done" }, answers: say(findInColumns(BASKETS, CUP, 2)) },
    { ...wide, baskets: more, width: 3, tones: { "col-3-2": "focus" } },
    {
      ...wide,
      baskets: more,
      width: 3,
      tones: { "col-1-1": "done", "col-3-2": "danger" },
      answers: say(old),
    },
  ];

  const rows = { ...base, view: "rows" as const };
  const pens = paint(
    real.map((n) => `item-${rowKey(n, PEN)}`),
    "done",
  );
  const cups = (list: readonly Basket[]) =>
    paint(
      findRow(list, CUP).map((n) => `item-${rowKey(n, CUP)}`),
      "done",
    );
  const less = more.map((b) => (b.no === 1 ? { ...b, items: [PEN] } : b));
  const cut = { ...rows, baskets: more, gone: [rowKey(1, CUP)], item: CUP };
  const added = rowKey(3, CUP);
  const perRow: ListState[] = [
    base,
    rows,
    { ...rows, tones: pens, answers: say(real) },
    {
      ...rows,
      baskets: more,
      item: CUP,
      tones: { ...cups(BASKETS), [`no-${added}`]: "focus", [`item-${added}`]: "focus" },
      answers: say(findRow(more, CUP)),
    },
    { ...cut, tones: cups(less), answers: say(findRow(less, CUP)) },
    { ...cut, answers: say(findRow(less, CUP)) },
  ];

  return [
    make(ko ? "쉼표로 이으면" : "Joined by commas", joined, [
      ko
        ? "주문 하나에 든 상품을 쉼표로 이어 칸 하나에 적었습니다."
        : "The items of an order are joined by commas and written in one cell.",
      ko
        ? "글자 '펜' 이 든 칸을 찾았더니 셋이 모두 걸립니다."
        : "We look for cells that contain the letters 'pen'. All three match.",
      ko
        ? "2번은 볼펜입니다. 글자가 들어 있을 뿐 다른 상품입니다."
        : "Order 2 is a pencil. It contains the letters, but it is another item.",
      ko
        ? "사람은 상품 둘로 읽지만, 표에게는 '펜, 컵' 이라는 글 하나입니다."
        : "We read two items here. To the table it is a single text, 'pen, cup'.",
    ]),
    make(ko ? "열을 늘리면" : "More columns", columns, [
      ko
        ? "상품마다 열을 하나씩 두었습니다. 상품이 하나인 2번은 둘째 칸이 빕니다."
        : "Each item gets a column of its own. Order 2 has one item, so its second cell is blank.",
      ko
        ? "컵이 어느 열에 있을지 모르니 두 열을 모두 물어야 합니다. 1번입니다."
        : "The cup could be in either column, so the query has to ask about both. It is order 1.",
      ko
        ? "3번에 컵을 더하려니 칸이 없습니다. 표에 셋째 열을 만들었습니다."
        : "Order 3 also wants a cup, and there is no cell for it. We add a third column.",
      ko
        ? "두 열만 묻던 질의는 3번을 놓칩니다. 질의도 모두 고쳐야 합니다."
        : "The query that asks about two columns misses order 3. Every such query has to change.",
    ]),
    make(ko ? "줄을 늘리면" : "More rows", perRow, [
      ko
        ? "처음의 장부입니다. 이번에는 상품마다 줄을 하나씩 쓰겠습니다."
        : "The first sheet again. This time, every item gets a row of its own.",
      ko
        ? "이제 칸마다 값이 하나입니다. 상품이 둘인 주문은 두 줄이 됩니다."
        : "Now every cell has one value. An order with two items takes two rows.",
      ko
        ? "값이 '펜' 인 줄을 찾습니다. 볼펜은 걸리지 않습니다."
        : "We look for rows whose value is 'pen'. The pencil does not match.",
      ko
        ? "3번에 컵을 한 줄로 더합니다. 컵을 찾는 질의는 그대로인데 3번까지 나옵니다."
        : "Order 3 gets a cup, as one more row. The same query for cups now finds order 3 as well.",
      ko
        ? "1번에서 컵을 뺍니다. 그 한 줄만 지웁니다."
        : "The cup leaves order 1. We delete that one row and nothing else.",
      ko
        ? "찾기도, 더하기도, 빼기도 줄 하나하나의 일이 되었습니다."
        : "Finding, adding and removing have all become a matter of single rows.",
    ]),
  ];
}

export function describe(s: ListState): string {
  const table =
    s.view === "list"
      ? s.baskets.map((b) => `${b.no} ${listText(b, "ko")}`).join(" | ")
      : s.view === "columns"
        ? s.baskets
            .map((b) =>
              [b.no, ...Array.from({ length: s.width }, (_, i) => b.items[i]?.ko ?? "빈칸")].join(
                " ",
              ),
            )
            .join(" | ")
        : s.baskets
            .flatMap((b) => b.items.map((w) => ({ b, w })))
            .filter(({ b, w }) => !s.gone.includes(rowKey(b.no, w)))
            .map(({ b, w }) => `${b.no} ${w.ko}`)
            .join(" | ");
  const marks = Object.entries(s.tones)
    .filter(([, t]) => t !== "done")
    .map(([k, t]) => `${k} ${t}`);
  return [
    `${{ list: "한 칸에", columns: "여러 열에", rows: "여러 줄에" }[s.view]} ${table}`,
    s.gone.length ? "지운 줄 하나" : null,
    `${s.item.ko}이 든 주문은? ${s.answers.map((a) => a.text + (a.tone === "danger" ? "(틀림)" : "")).join(", ") || "아직"}`,
    marks.length ? marks.join(", ") : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
