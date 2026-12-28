// 한 표에 다 적으면 생기는 세 이상 현상과, 두 표로 나눈 뒤 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  DAEGU,
  JEJU,
  JON,
  MIA,
  SHEET,
  SUE,
  citiesOf,
  move,
  peopleOf,
  type Person,
  type Row,
  type Word,
} from "./ledger";

export interface Ask {
  question: Word;
  /** 비어 있으면 '없음' */
  answers: Word[];
  tone: "danger" | "done";
}

export interface AnomalyState {
  /** ask 표 옆에 물음과 답, whole 표 하나만, two 나눈 두 표 */
  view: "ask" | "whole" | "two";
  /** 이 시나리오에서 표가 차지할 줄 수 */
  slots: number;
  rows: Row[];
  /** 지워서 빈자리만 남은 줄 */
  gone: number[];
  /** 나눈 뒤의 손님 표 */
  people: Person[] | null;
  /** 칸 이름과 색. 적지 않은 칸은 회색 */
  tones: Record<string, Tone>;
  /** 표가 받지 않은 줄 */
  refused: number | null;
  ask: Ask | null;
}

const cells = (cols: readonly string[], ids: readonly number[], tone: Tone) =>
  Object.fromEntries(ids.flatMap((id) => cols.map((c) => [`${c}-${id}`, tone])));

const whereIs = (rows: readonly { who: Word; city: Word }[], who: Word): Ask => {
  const answers = citiesOf(rows, who);
  return {
    question: { ko: `${who.ko}의 도시는?`, en: `Where does ${who.en} live?` },
    answers,
    tone: answers.length === 1 ? "done" : "danger",
  };
};

const howMany = (rows: readonly Row[], real: number): Ask => ({
  question: { ko: "주문은 몇 건?", en: "How many orders?" },
  answers: [{ ko: `${rows.length}건`, en: String(rows.length) }],
  tone: rows.length === real ? "done" : "danger",
});

export function scenarios(locale: Locale): Scenario<AnomalyState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: AnomalyState[],
    captions: string[],
  ): Scenario<AnomalyState> => ({
    label,
    frames: captions.map((caption, i): Frame<AnomalyState> => ({ state: states[i], caption })),
  });
  const base: AnomalyState = {
    view: "ask",
    slots: 4,
    rows: [...SHEET],
    gone: [],
    people: null,
    tones: {},
    refused: null,
    ask: null,
  };

  const mine = SHEET.filter((r) => r.who === MIA).map((r) => r.id);
  const copies = cells(["who", "city"], mine, "violet");
  const partly = move(SHEET, JEJU, (r) => r.id === 4);
  const fully = move(SHEET, JEJU, (r) => r.who === MIA);
  const updates: AnomalyState[] = [
    { ...base, ask: whereIs(SHEET, MIA) },
    { ...base, tones: copies, ask: whereIs(SHEET, MIA) },
    {
      ...base,
      rows: partly,
      tones: { ...copies, "city-4": "focus" },
      ask: whereIs(partly, MIA),
    },
    {
      ...base,
      rows: partly,
      tones: { ...copies, ...cells(["city"], mine, "danger") },
      ask: whereIs(partly, MIA),
    },
    {
      ...base,
      rows: fully,
      tones: { ...copies, ...cells(["city"], mine, "done") },
      ask: whereIs(fully, MIA),
    },
  ];

  const left = SHEET.filter((r) => r.id !== 2);
  const all = ["no", "item", "who", "city"] as const;
  const sue: Row = { id: 5, no: null, item: null, who: SUE, city: DAEGU };
  const fake: Row = { ...sue, no: 0 };
  const five = { ...base, slots: 5 };
  const cut = { ...five, rows: left, gone: [2] };
  const removals: AnomalyState[] = [
    { ...five, tones: cells(all, [2], "active"), ask: whereIs(SHEET, JON) },
    { ...five, tones: cells(all, [2], "danger"), ask: whereIs(SHEET, JON) },
    { ...cut, ask: whereIs(left, JON) },
    {
      ...cut,
      rows: [...left, sue],
      tones: cells(all, [5], "focus"),
      ask: howMany(left, left.length),
    },
    {
      ...cut,
      rows: [...left, sue],
      tones: cells(all, [5], "danger"),
      refused: 5,
      ask: howMany(left, left.length),
    },
    {
      ...cut,
      rows: [...left, fake],
      tones: cells(all, [5], "focus"),
      ask: howMany([...left, fake], left.length),
    },
  ];

  const story = (rows: readonly Row[]): Record<string, Tone> => ({
    ...cells(
      ["no", "item", "who"],
      rows.map((r) => r.id),
      "active",
    ),
    ...cells(
      ["city"],
      rows.map((r) => r.id),
      "teal",
    ),
  });
  const people = peopleOf(SHEET);
  const moved = move(people, JEJU, (p) => p.who === MIA);
  const two = { ...base, view: "two" as const, tones: story(SHEET) };
  const more = [...moved, { who: SUE, city: DAEGU }];
  const splits: AnomalyState[] = [
    { ...base, view: "whole", tones: story(SHEET) },
    { ...two, people },
    { ...two, people: moved, tones: { ...two.tones, "city-1": "focus" } },
    {
      ...two,
      people: moved,
      rows: left,
      gone: [2],
      tones: { ...two.tones, "city-2": "done", "p-2": "done" },
    },
    {
      ...two,
      people: more,
      rows: left,
      gone: [2],
      tones: { ...two.tones, "city-5": "focus", "p-5": "focus" },
    },
    { ...two, people: more, rows: left, gone: [2], tones: { ...two.tones, "city-5": "teal" } },
  ];

  return [
    make(ko ? "한 줄만 고치면" : "Change one row", updates, [
      ko
        ? "주문 넷을 표 하나에 적었습니다. 손님이 사는 도시도 줄마다 적습니다."
        : "Four orders are in one table. Each row also says which city the customer lives in.",
      ko
        ? "'민지는 서울에 산다' 는 사실 하나가 세 줄에 적혀 있습니다."
        : "One fact, that Mia lives in Seoul, is written in three rows.",
      ko
        ? "민지가 제주로 이사해 마지막 줄만 고쳤습니다. 오류는 나지 않습니다."
        : "Mia moves to Jeju, and only the last row is changed. There is no error.",
      ko
        ? "이제 민지의 도시가 둘입니다. 어느 쪽이 맞는지 표는 모릅니다."
        : "Now Mia has two cities. The table cannot tell which one is right.",
      ko
        ? "세 줄을 모두 고쳐야 답이 하나입니다. 주문이 늘면 고칠 줄도 늡니다."
        : "Only with all three rows changed is there one answer. More orders mean more rows to change.",
    ]),
    make(ko ? "지우기와 넣기" : "Delete and insert", removals, [
      ko
        ? "준호의 주문은 2번 하나뿐입니다. 부산에 산다는 것도 이 줄에만 있습니다."
        : "Jon has only order 2. That Jon lives in Busan is written in this row and nowhere else.",
      ko
        ? "준호가 주문을 취소했습니다. 2번 줄을 지웁니다."
        : "Jon cancels the order. Row 2 is about to be deleted.",
      ko
        ? "지우고 나니 준호의 도시도 없습니다. 지우려던 것은 주문뿐이었습니다."
        : "Now Jon's city is gone as well. Only the order was meant to go.",
      ko
        ? "주문은 3건입니다. 서연이 가입해 대구에 산다고 적어 두려는데, 아직 주문이 없습니다."
        : "There are 3 orders. Sue signs up, and we want to note that Sue lives in Daegu. But Sue has no order.",
      ko
        ? "주문 번호는 기본 키라 비울 수 없습니다. 표가 이 줄을 받지 않습니다."
        : "The order number is the primary key and cannot be blank. The table refuses the row.",
      ko
        ? "가짜 번호 0 을 붙이면 들어가지만, 주문을 세면 하나가 더 나옵니다."
        : "With a made-up number 0 it gets in, but now counting the orders gives one too many.",
    ]),
    make(ko ? "두 표로 나누면" : "Split in two", splits, [
      ko
        ? "한 줄에 두 이야기가 섞여 있습니다. 파랑은 주문, 청록은 손님 이야기입니다."
        : "Each row tells two stories. Blue is about the order, teal is about the customer.",
      ko
        ? "손님 이야기를 떼어 손님 표를 만듭니다. 민지의 세 칸이 하나가 됩니다."
        : "The story of the customer moves to its own table. Mia's three cells become one.",
      ko
        ? "민지가 이사하면 한 칸만 고칩니다. 남은 사본이 없으니 어긋날 수 없습니다."
        : "When Mia moves, one cell changes. No copy is left that could disagree.",
      ko
        ? "2번 주문을 지워도 준호가 부산에 산다는 것은 남습니다."
        : "Order 2 is deleted, and the fact that Jon lives in Busan stays.",
      ko
        ? "주문이 없는 서연도 적을 수 있습니다. 손님 표에 한 줄을 더하면 됩니다."
        : "Sue can be written down without an order. It takes one new row in the customer table.",
      ko
        ? "사실 하나에 자리가 하나입니다. 이제 어긋날 사본이 없습니다."
        : "One fact, one place. There is no copy left to disagree with it.",
    ]),
  ];
}

export function describe(s: AnomalyState): string {
  const row = (r: Row) =>
    [r.no ?? "빈칸", r.item?.ko ?? "빈칸", r.who.ko, ...(s.people ? [] : [r.city.ko])].join(" ");
  return [
    `${s.people ? "주문 표" : "장부"} ${s.rows.map(row).join(", ")}`,
    s.gone.length ? `지운 줄 ${s.gone.join(", ")}` : null,
    s.people ? `손님 표 ${s.people.map((p) => `${p.who.ko} ${p.city.ko}`).join(", ")}` : null,
    s.refused === null ? null : "표가 받지 않은 줄이 있음",
    s.ask ? `${s.ask.question.ko} ${s.ask.answers.map((a) => a.ko).join(", ") || "없음"}` : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
