// 하나를 깔았는데 여럿이 따라온다 (OS-023, CASE-750): apt 는 이름표의 Depends 를 따라가며 깔 것을 모으고, 이미 깔린 것에서 멈춘다.
// 차릴 때는 기대는 쪽부터 한다. 뽑힌 것과 차례는 작은 저장소로 깔아 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Name = "shop" | "cart" | "libcoin1" | "libtext1" | "libc6";
/** 이름표에 적힌 꼭 필요한 것 */
export const NEEDS: Record<Name, readonly Name[]> = {
  shop: ["cart", "libcoin1"],
  cart: ["libcoin1", "libtext1"],
  libcoin1: ["libc6"],
  libtext1: ["libc6"],
  libc6: [],
};
const HERE: readonly Name[] = ["libc6"];

/** 이름표를 읽은 것들이 새로 데려오는 것. 이미 넣은 것은 다시 넣지 않는다 */
export const follow = (found: readonly Name[], read: readonly Name[]): Name[] =>
  [...new Set(read.flatMap((name) => NEEDS[name]))].filter((name) => !found.includes(name));

/** 차리는 차례: 기대는 것이 먼저다 */
export const order = (name: Name, here: readonly Name[]): Name[] => {
  const done: Name[] = [];
  const visit = (at: Name) => {
    if (here.includes(at) || done.includes(at)) return;
    NEEDS[at].forEach(visit);
    done.push(at);
  };
  visit(name);
  return done;
};

/** a | b 와 이름뿐인 패키지: 이미 있거나 함께 적은 것이 있으면 그것, 없으면 앞의 것 */
export const pick = (options: readonly string[], have: readonly string[]): string =>
  options.find((name) => have.includes(name)) ?? options[0];

interface Said {
  text: string;
  ok: boolean;
}
export interface GraphState {
  view: "graph";
  command: string;
  /** 지금까지 만난 것. 맨 앞이 시킨 것이다 */
  found: readonly Name[];
  here: readonly Name[];
  /** 지금 이름표를 읽는 것 */
  reading: readonly Name[];
  /** 이름표를 읽은 것. 여기서 나가는 선만 그린다 */
  read: readonly Name[];
  show: "none" | "marks" | "order";
  said: Said | null;
}
export interface ChoiceState {
  view: "choice";
  command: string;
  who: string;
  /** 이름표에 적힌 것 */
  line: string;
  /** 실제 파일이 없는, 이름뿐인 패키지인가 */
  virtual: boolean;
  options: readonly string[];
  /** 이미 깔려 있는 것 */
  have: readonly string[];
  picked: string | null;
  said: Said | null;
}
export type Field = "Depends" | "Recommends" | "Suggests";
export type Result = "install" | "mention" | "skip";
export interface StrengthState {
  view: "strength";
  command: string;
  rows: readonly { field: Field; name: string; result: Result | null }[];
  now: Field | null;
  said: Said | null;
}
export type ClosureState = GraphState | ChoiceState | StrengthState;

/** 필요한 정도마다 apt 가 하는 일 */
export const treat = (field: Field, recommends: boolean): Result =>
  field === "Depends" || (field === "Recommends" && recommends)
    ? "install"
    : field === "Recommends"
      ? "skip"
      : "mention";

export const describe = (s: ClosureState): string => {
  const said = s.said ? [s.said.text] : [];
  if (s.view === "graph")
    return [
      s.command,
      `found ${s.found.join(" ")}`,
      ...(s.reading.length ? [`reading ${s.reading.join(" ")}`] : []),
      ...(s.show === "order" ? [`order ${order(s.found[0], s.here).join(" ")}`] : []),
      ...(s.show === "marks" ? [`asked for ${s.found[0]}`] : []),
      ...said,
    ].join(" | ");
  if (s.view === "choice")
    return [
      s.command,
      `${s.who} needs ${s.line}`,
      ...(s.have.length ? [`have ${s.have.join(" ")}`] : []),
      ...(s.picked ? [`picked ${s.picked}`] : []),
      ...said,
    ].join(" | ");
  return [
    s.command,
    ...s.rows.map(({ field, name, result }) => `${field} ${name}: ${result ?? "?"}`),
    ...(s.now ? [`now ${s.now}`] : []),
    ...said,
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<ClosureState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = <S extends ClosureState>(
    state: S,
    ko: string,
    en: string,
  ): Frame<ClosureState> => ({
    state,
    caption: say(ko, en),
  });

  /** 이름표를 한 걸음씩 읽어 나간다 */
  const steps = () => {
    let found: readonly Name[] = ["shop"];
    let read: readonly Name[] = [];
    return (
      reading: readonly Name[],
      ko: string,
      en: string,
      last: Partial<Pick<GraphState, "show" | "said">> = {},
    ) => {
      found = [...found, ...follow(found, reading)];
      read = [...read, ...reading];
      return frame<GraphState>(
        {
          view: "graph",
          command: "apt install shop",
          found,
          here: HERE,
          reading,
          read,
          show: "none",
          said: null,
          ...last,
        },
        ko,
        en,
      );
    };
  };
  const walk = steps();

  const choice = (
    part: Pick<ChoiceState, "who" | "line" | "options"> &
      Partial<ChoiceState> & { also?: string; choose?: boolean },
    ko: string,
    en: string,
  ) => {
    const { also, choose = true, have = [], ...rest } = part;
    return frame<ChoiceState>(
      {
        view: "choice",
        command: `apt install ${[part.who, also].filter(Boolean).join(" ")}`,
        virtual: false,
        have,
        picked: choose ? pick(part.options, also ? [also] : have) : null,
        said: null,
        ...rest,
      },
      ko,
      en,
    );
  };
  const STORE = { who: "store", line: "cart | basket", options: ["cart", "basket"] };
  const TILL = {
    who: "till",
    line: "pay-api",
    options: ["paybank", "paycard"],
    virtual: true,
  };

  const strength = (
    now: Field | null,
    upto: number,
    ko: string,
    en: string,
    { recommends = true, said = null as Said | null } = {},
  ) => {
    const rows = (
      [
        ["Depends", "libcoin1"],
        ["Recommends", "show-themes"],
        ["Suggests", "show-docs"],
      ] as const
    ).map(([field, name], i) => ({
      field,
      name,
      result: i < upto ? treat(field, recommends) : null,
    }));
    return frame<StrengthState>(
      {
        view: "strength",
        command: `apt install ${recommends ? "" : "--no-install-recommends "}show`,
        rows,
        now,
        said,
      },
      ko,
      en,
    );
  };

  return [
    {
      label: say("따라가며 모으기", "Following the needs"),
      frames: [
        walk(
          [],
          "shop 하나를 깔려고 합니다. apt 는 먼저 shop 의 이름표를 봅니다.",
          "We are about to install shop alone. apt first reads the label of shop.",
        ),
        walk(
          ["shop"],
          "이름표에 cart 와 libcoin1 이 필요하다고 적혀 있습니다. 둘을 깔 것에 넣습니다.",
          "The label says that it needs cart and libcoin1. Both go on the list.",
        ),
        walk(
          ["cart"],
          "cart 의 이름표도 봅니다. libcoin1 은 이미 넣었으니 libtext1 만 더합니다.",
          "The label of cart is read too. libcoin1 is on the list already, so only libtext1 is added.",
        ),
        walk(
          ["libcoin1", "libtext1"],
          "이 둘에는 libc6 이 필요합니다. 이미 깔려 있으니 여기서 멈춥니다.",
          "These two need libc6. It is installed already, so the search ends here.",
        ),
        walk(
          [],
          "하나를 시켰는데 넷을 깝니다. apt 는 셋을 따라온 것으로 적어 둡니다.",
          "We asked for one and get four. apt notes that three of them only came along.",
          {
            show: "marks",
            said: { text: say("시킨 것 1, 따라온 것 3", "asked for 1, came along 3"), ok: true },
          },
        ),
        walk(
          [],
          "차리는 차례는 거꾸로입니다. 아무것도 안 기다려도 되는 쪽부터 차립니다.",
          "They are configured the other way around: first the ones that wait for nothing.",
          {
            show: "order",
            said: { text: say("기대는 것이 먼저", "what is needed goes first"), ok: true },
          },
        ),
      ],
    },
    {
      label: say("둘 가운데 하나면 될 때", "When either one will do"),
      frames: [
        choice(
          { ...STORE, choose: false },
          "store 에는 cart 나 basket 이 필요합니다. 막대는 둘 가운데 하나면 된다는 뜻입니다.",
          "store needs cart or basket. The bar means that either one will do.",
        ),
        choice(
          STORE,
          "둘 다 없으면 앞에 적힌 cart 를 고릅니다.",
          "With neither installed, apt picks cart, the one written first.",
        ),
        choice(
          { ...STORE, have: ["basket"] },
          "basket 이 이미 깔려 있으면 그것으로 됩니다. 더 깔 것이 없습니다.",
          "If basket is installed already, that will do. There is nothing more to install.",
        ),
        choice(
          { ...TILL, choose: false },
          "till 에는 pay-api 가 필요합니다. 이것은 파일이 없는, 이름뿐인 패키지입니다.",
          "till needs pay-api. This one has no file; it is a package in name only.",
        ),
        choice(
          TILL,
          "그 이름을 내놓는 것이 둘 있습니다. 정해 주지 않으니 apt 가 paybank 를 골랐습니다.",
          "Two packages provide that name. Nobody told apt which, and it picked paybank.",
        ),
        choice(
          {
            ...TILL,
            also: "paycard",
            said: { text: say("원하는 쪽을 함께 적는다", "name the one you want"), ok: true },
          },
          "원하는 쪽이 있으면 함께 적습니다. 그러면 apt 가 따로 고르지 않습니다.",
          "If you have a preference, name it as well. Then apt does not choose for you.",
        ),
      ],
    },
    {
      label: say("필요한 정도 셋", "Three degrees of need"),
      frames: [
        strength(
          null,
          0,
          "이름표에는 필요한 정도가 셋으로 나뉘어 적혀 있습니다.",
          "A label lists what a package needs in three degrees.",
        ),
        strength(
          "Depends",
          1,
          "Depends 는 없으면 돌지 않는 것입니다. 반드시 함께 깝니다.",
          "Depends: it will not run without these. They are always installed too.",
        ),
        strength(
          "Recommends",
          2,
          "Recommends 는 보통 함께 쓰는 것입니다. 따로 말하지 않으면 이것도 깝니다.",
          "Recommends: usually used together. Unless told otherwise, apt installs these as well.",
        ),
        strength(
          "Suggests",
          3,
          "Suggests 는 있으면 더 좋은 것입니다. 이름만 알려 주고 깔지는 않습니다.",
          "Suggests: nice to have. apt only mentions the name and does not install it.",
          {
            said: { text: say("함께 깔리는 것 2", "2 come along"), ok: true },
          },
        ),
        strength(
          "Recommends",
          3,
          "이 옵션을 붙이면 둘째 줄을 뺍니다. 작은 이미지를 만들 때 씁니다.",
          "This option leaves out the second line. It is used to build small images.",
          {
            recommends: false,
            said: { text: say("함께 깔리는 것 1", "1 comes along"), ok: true },
          },
        ),
      ],
    },
  ];
}
