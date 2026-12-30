// 윈도우의 파일에 붙은 명단 (OS-024, CASE-756): 한 줄은 누구에게, 허락인지 거부인지, 무엇을이다. 허락하는 줄이 없으면 거절이다.
// 명단에는 번호(SID)만 있고 이름은 찍을 때 찾는다. 번호는 다시 쓰지 않는다. 글자마다의 권한은 icacls 로 적고 값을 읽어 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 작은 권한 다섯. own 은 명단 고치기와 주인 되기 */
export const RIGHTS = ["read", "run", "write", "remove", "own"] as const;
export type Right = (typeof RIGHTS)[number];
export const LETTERS = ["R", "RX", "W", "M", "F"] as const;
export type Letter = (typeof LETTERS)[number];
export const BUNDLE: Record<Letter, readonly Right[]> = {
  R: ["read"],
  RX: ["read", "run"],
  W: ["write"],
  M: ["read", "run", "write", "remove"],
  F: RIGHTS,
};

/** 명단의 한 줄 */
export interface Line {
  who: string;
  deny?: boolean;
  what: Letter;
}
/** 여는 사람. 제 이름과 든 그룹의 이름으로 줄을 찾는다 */
export interface Visitor {
  name: string;
  groups: readonly string[];
  wants: Right;
}
export const applies = (line: Line, { name, groups }: Visitor): boolean =>
  line.who === name || groups.includes(line.who);
/** 위에서부터 읽어 처음으로 답이 나는 줄. 없으면 거절이다 */
export const answer = (lines: readonly Line[], visitor: Visitor): boolean => {
  const line = lines.find((l) => applies(l, visitor) && BUNDLE[l.what].includes(visitor.wants));
  return line !== undefined && !line.deny;
};

export interface ListState {
  view: "list";
  lines: readonly Line[];
  /** 지금 읽는 칸: 누구, 허락과 거부, 무엇 */
  part: 0 | 1 | 2 | null;
  visitor: Visitor | null;
}
/** 계정 하나. rid 는 번호의 끝자리 */
export interface Account {
  rid: number;
  name: string;
}
export interface NumberState {
  view: "number";
  /** 명단의 줄에 적힌 번호 */
  written: number;
  accounts: readonly Account[];
  fresh: number | null;
  /** 화면에 찍었나 */
  shown: boolean;
  /** 여는 사람의 번호 */
  opener: number | null;
}
export interface BundleState {
  view: "bundle";
  /** 지금까지 채운 글자들. 마지막이 지금이다 */
  letters: readonly Letter[];
}
export type AclState = ListState | NumberState | BundleState;

export const nameOf = (accounts: readonly Account[], rid: number): string | null =>
  accounts.find((a) => a.rid === rid)?.name ?? null;

export const describe = (s: AclState): string => {
  if (s.view === "list")
    return [
      ...s.lines.map(({ who, deny, what }) => `${who} ${deny ? "deny" : "allow"} ${what}`),
      ...(s.part === null ? [] : [`column ${s.part + 1}`]),
      ...(s.visitor
        ? [
            `${s.visitor.name} wants to ${s.visitor.wants}: ${answer(s.lines, s.visitor) ? "yes" : "no"}`,
          ]
        : []),
    ].join(" | ");
  if (s.view === "number")
    return [
      `line for ${s.written}`,
      s.accounts.map(({ rid, name }) => `${rid}=${name}`).join(" "),
      ...(s.shown ? [`shown as ${nameOf(s.accounts, s.written) ?? s.written}`] : []),
      ...(s.opener === null ? [] : [`${s.opener} opens: ${s.opener === s.written ? "yes" : "no"}`]),
    ].join(" | ");
  return s.letters.map((letter) => `${letter}: ${BUNDLE[letter].join(" ")}`).join(" | ") || "empty";
};

const LINES: readonly Line[] = [
  { who: "Guests", deny: true, what: "F" },
  { who: "kim", what: "F" },
  { who: "Users", what: "RX" },
];
const KIM: Account = { rid: 1001, name: "kim" };
const LEE: Account = { rid: 1002, name: "lee" };

export function scenarios(locale: Locale): Scenario<AclState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const list = (part: Partial<ListState>, ko: string, en: string): Frame<AclState> => ({
    state: { view: "list", lines: LINES, part: null, visitor: null, ...part },
    caption: say(ko, en),
  });
  const number = (part: Partial<NumberState>, ko: string, en: string): Frame<AclState> => ({
    state: {
      view: "number",
      written: LEE.rid,
      accounts: [KIM, LEE],
      fresh: null,
      shown: false,
      opener: null,
      ...part,
    },
    caption: say(ko, en),
  });
  const bundle = (letters: readonly Letter[], ko: string, en: string): Frame<AclState> => ({
    state: { view: "bundle", letters },
    caption: say(ko, en),
  });
  const lee = (wants: Right): Visitor => ({ name: "lee", groups: ["Users"], wants });
  const kim = (wants: Right): Visitor => ({ name: "kim", groups: ["Users"], wants });
  return [
    {
      label: say("한 줄을 읽으면", "Reading a line"),
      frames: [
        list(
          {},
          "note.txt 에 붙은 명단입니다. 한 줄이 한 사람이나 한 그룹입니다.",
          "The list on note.txt. Each line stands for one person or one group.",
        ),
        list(
          { part: 0 },
          "첫 칸은 누구인지입니다. kim 은 사람이고 Guests 와 Users 는 그룹입니다.",
          "The first part says who. kim is a person, Guests and Users are groups.",
        ),
        list(
          { part: 1 },
          "둘째 칸은 허락인지 거부인지입니다. 거부하는 줄을 앞에 둡니다.",
          "The second says whether the line allows or denies. Denying lines go first.",
        ),
        list(
          { part: 2 },
          "셋째 칸은 무엇인지입니다. F 는 모든 권한, RX 는 읽기와 실행입니다.",
          "The third says what. F is full control, RX is reading and running.",
        ),
        list(
          { visitor: lee("read") },
          "lee 가 읽습니다. lee 의 줄은 없지만 lee 가 든 Users 의 줄이 허락합니다.",
          "lee reads. There is no line for lee, but Users, which lee is in, has one that allows it.",
        ),
        list(
          { visitor: lee("write") },
          "lee 가 고쳐 쓰려 합니다. 허락하는 줄이 하나도 없으니 거절입니다.",
          "lee tries to write. Not a single line allows it, so the answer is no.",
        ),
        list(
          { visitor: kim("write") },
          "kim 이 고쳐 쓰면 됩니다. 같은 파일도 사람마다 답이 다릅니다.",
          "kim writes, and it works. The same file gives each person a different answer.",
        ),
      ],
    },
    {
      label: say("이름 뒤의 번호", "The number behind the name"),
      frames: [
        number(
          {},
          "명단의 줄에는 이름이 없습니다. 적혀 있는 것은 번호입니다.",
          "There is no name in the line of a list. What is written there is a number.",
        ),
        number(
          { shown: true },
          "icacls 는 찍을 때 계정 목록에서 1002 를 찾아 lee 라고 적습니다.",
          "When icacls prints it, it finds 1002 among the accounts and writes lee.",
        ),
        number(
          { accounts: [KIM], shown: true },
          "lee 의 계정을 지웠습니다. 찾을 이름이 없으니 번호가 그대로 나옵니다.",
          "The account of lee is deleted. With no name to find, the bare number appears.",
        ),
        number(
          { accounts: [KIM, { rid: 1003, name: "lee" }], fresh: 1003, shown: true },
          "같은 이름으로 다시 만들었습니다. 쓴 번호는 다시 주지 않으니 1003 을 받습니다.",
          "An account is made again under the same name. Numbers are not reused: it gets 1003.",
        ),
        number(
          { accounts: [KIM, { rid: 1003, name: "lee" }], shown: true, opener: 1003 },
          "새 lee 는 1003 이라 1002 의 줄에 맞지 않습니다. 이름이 같아도 거절입니다.",
          "The new lee is 1003 and does not match the line for 1002. Same name, still refused.",
        ),
      ],
    },
    {
      label: say("묶음 글자", "Letters for bundles"),
      frames: [
        bundle(
          [],
          "작은 권한은 여럿입니다. icacls 의 글자 하나는 그 가운데 몇을 묶은 이름입니다.",
          "There are many small rights. One letter of icacls is a name for a bundle of them.",
        ),
        bundle(
          ["R", "RX"],
          "R 은 읽기만입니다. RX 는 거기에 실행을 더합니다. 폴더라면 지나가기입니다.",
          "R is reading only. RX adds running; for a folder, that means passing through.",
        ),
        bundle(
          ["R", "RX", "W"],
          "W 는 쓰기만입니다. 읽기가 없어서, W 하나만 주면 쓰고도 읽지 못합니다.",
          "W is writing only. It has no reading, so with W alone you can write but not read.",
        ),
        bundle(
          ["R", "RX", "W", "M"],
          "M 은 읽기, 실행, 쓰기에 지우기까지입니다. 함께 고치는 파일에는 이것이면 됩니다.",
          "M is reading, running, writing and deleting. For a file edited together it is enough.",
        ),
        bundle(
          LETTERS,
          "F 는 명단까지 고칩니다. F 를 가진 사람은 남에게도 권한을 줄 수 있습니다.",
          "F can edit the list too. Whoever has F can give rights to others as well.",
        ),
      ],
    },
  ];
}
