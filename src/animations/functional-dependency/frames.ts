// 줄을 하나씩 읽으며 "왼쪽을 알면 오른쪽이 하나로 정해지나" 를 메모와 견주어 본다 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUP, SEOUL, SHEET, type Word } from "@/animations/update-anomalies/ledger";

export const UNA: Word = { ko: "유나", en: "Una" };
export type Col = "no" | "item" | "who" | "city" | "paid";
export type Line = Record<Col, Word>;

const plain = (n: number): Word => ({ ko: String(n), en: String(n) });
const PAID = [2, 8, 30, 3];
export const LINES: readonly Line[] = SHEET.map((r, i) => ({
  no: plain(r.no!),
  item: r.item!,
  who: r.who,
  city: r.city,
  paid: plain(PAID[i]),
}));
export const LATER: Line = { no: plain(5), item: CUP, who: UNA, city: SEOUL, paid: plain(8) };

export interface Note {
  x: Word;
  y: Word;
}
export interface Checked {
  memo: Note[];
  /** 처음 본 값이라 적었나, 적어 둔 것과 같은가, 다른가 */
  result: "new" | "same" | "clash";
}

/** 한 줄을 메모와 견준다. 처음 보는 값이면 적어 둔다 */
export function check(memo: readonly Note[], line: Line, x: Col, y: Col): Checked {
  const old = memo.find((n) => n.x.en === line[x].en);
  if (!old) return { memo: [...memo, { x: line[x], y: line[y] }], result: "new" };
  return { memo: [...memo], result: old.y.en === line[y].en ? "same" : "clash" };
}

/** 차례로 읽는다. 어긋난 줄이 나오면 거기서 멈춘다 */
export function readAll(lines: readonly Line[], x: Col, y: Col): Checked[] {
  const out: Checked[] = [];
  for (const line of lines) {
    out.push(check(out.at(-1)?.memo ?? [], line, x, y));
    if (out.at(-1)!.result === "clash") break;
  }
  return out;
}

export interface FdState {
  x: Col;
  y: Col;
  cols: Col[];
  lines: Line[];
  /** 읽고 지나간 줄 수 */
  read: number;
  /** 지금 읽는 줄 (0부터) */
  now: number | null;
  memo: Note[];
  /** 방금 적은 메모의 자리들 */
  fresh: number[];
  result: Checked["result"] | null;
  verdict: "holds" | "broken" | null;
}

export function scenarios(locale: Locale): Scenario<FdState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: FdState[], captions: string[]): Scenario<FdState> => ({
    label,
    frames: captions.map((caption, i): Frame<FdState> => ({ state: states[i], caption })),
  });
  const start = (x: Col, y: Col, cols: Col[], lines: readonly Line[] = LINES): FdState => ({
    x,
    y,
    cols,
    lines: [...lines],
    read: 0,
    now: null,
    memo: [],
    fresh: [],
    result: null,
    verdict: null,
  });

  const a = start("who", "city", ["who", "city"]);
  const steps = readAll(LINES, "who", "city");
  const customers: FdState[] = [
    a,
    ...steps.map(({ memo, result }, i) => ({
      ...a,
      read: i,
      now: i,
      memo,
      fresh: result === "new" ? [memo.length - 1] : [],
      result,
    })),
    { ...a, read: 4, memo: steps[3].memo, verdict: "holds" as const },
  ];

  const b = start("item", "paid", ["no", "item", "paid"]);
  const items = readAll(LINES, "item", "paid");
  const byNo = readAll(LINES, "no", "paid");
  const prices: FdState[] = [
    b,
    { ...b, read: 3, memo: items[2].memo, fresh: [0, 1, 2] },
    { ...b, read: 3, now: 3, memo: items[3].memo, result: items[3].result },
    { ...b, read: 3, now: 3, memo: items[3].memo, result: items[3].result, verdict: "broken" },
    { ...b, x: "no", read: 4, memo: byNo[3].memo, fresh: [0, 1, 2, 3], verdict: "holds" },
  ];

  const c = start("city", "who", ["city", "who"]);
  const cities = readAll([...LINES, LATER], "city", "who");
  const five = [...LINES, LATER];
  const backwards: FdState[] = [
    c,
    { ...c, read: 4, memo: cities[3].memo, fresh: [0, 1], verdict: "holds" },
    { ...c, lines: five, read: 4, now: 4, memo: cities[4].memo, result: cities[4].result },
    {
      ...c,
      lines: five,
      read: 4,
      now: 4,
      memo: cities[4].memo,
      result: cities[4].result,
      verdict: "broken",
    },
  ];

  return [
    make(ko ? "손님과 도시" : "Customer and city", customers, [
      ko
        ? "손님을 알면 도시가 하나로 정해질까요? 한 줄씩 읽으며 메모와 견줍니다."
        : "Does the customer determine the city? We read row by row and compare with our notes.",
      ko
        ? "민지는 처음 나왔습니다. 메모에 서울이라고 적습니다."
        : "Mia comes up for the first time. We note down Seoul.",
      ko ? "준호도 처음입니다. 부산이라고 적습니다." : "Jon is new as well. We note down Busan.",
      ko
        ? "민지가 또 나왔습니다. 메모에 적힌 서울과 같습니다."
        : "Mia again. It is Seoul, just as in the notes.",
      ko
        ? "마지막 줄도 민지이고 서울입니다. 이번에도 같습니다."
        : "The last row is Mia and Seoul too. The same again.",
      ko
        ? "어긋난 줄이 없습니다. 지금 있는 네 줄에서는 손님을 알면 도시를 압니다."
        : "No row disagrees. In the four rows we have, knowing the customer means knowing the city.",
    ]),
    make(ko ? "상품과 받은 값" : "Item and price", prices, [
      ko
        ? "상품을 알면 받은 값이 하나로 정해질까요?"
        : "Does the item determine the price that was paid?",
      ko
        ? "펜은 2, 컵은 8, 가방은 30을 받았습니다. 셋 다 처음이라 적어 둡니다."
        : "The pen went for 2, the cup for 8, the bag for 30. All three are new, so we note them.",
      ko
        ? "넷째 줄도 펜인데 3을 받았습니다. 메모에 적힌 2와 다릅니다."
        : "Row four is a pen too, but 3 was paid. The note says 2.",
      ko
        ? "한 줄이면 충분합니다. 상품을 알아도 받은 값은 모릅니다."
        : "One row is enough. Knowing the item does not tell us the price that was paid.",
      ko
        ? "주문 번호로 견주면 어긋나지 않습니다. 받은 값은 주문에 대한 사실입니다."
        : "By order number, nothing disagrees. The price paid is a fact about the order.",
    ]),
    make(ko ? "우연히 맞은 것" : "Right by chance", backwards, [
      ko
        ? "거꾸로 도시를 알면 손님이 하나로 정해질까요?"
        : "And the other way around: does the city determine the customer?",
      ko
        ? "네 줄을 다 읽어도 어긋나지 않습니다. 서울은 늘 민지, 부산은 준호입니다."
        : "Four rows, and nothing disagrees. Seoul is always Mia, and Busan is Jon.",
      ko
        ? "서울에 사는 유나가 주문했습니다. 메모에 적힌 민지와 다릅니다."
        : "Una, who lives in Seoul, places an order. The note says Mia.",
      ko
        ? "앞의 네 줄은 우연히 맞았습니다. 데이터는 규칙이 틀렸다는 것만 보여 줍니다."
        : "The first four rows fit by chance. Data can only show that a rule is wrong.",
    ]),
  ];
}

const NAME: Record<Col, string> = {
  no: "주문",
  item: "상품",
  who: "손님",
  city: "도시",
  paid: "받은 값",
};

export function describe(s: FdState): string {
  return [
    `${NAME[s.x]} -> ${NAME[s.y]}`,
    s.now === null
      ? `${s.read}줄 읽음`
      : `${s.now + 1}번째 줄 ${s.lines[s.now][s.x].ko} ${s.lines[s.now][s.y].ko}`,
    s.memo.length ? `메모 ${s.memo.map((n) => `${n.x.ko} ${n.y.ko}`).join(", ")}` : "메모 비었음",
    s.result === null ? null : { new: "처음", same: "같음", clash: "어긋남" }[s.result],
    s.verdict === null ? null : s.verdict === "holds" ? "어긋난 줄 없음" : "깨진 규칙",
  ]
    .filter(Boolean)
    .join(" / ");
}
