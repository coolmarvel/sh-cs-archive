// 로그인할 때 받는 표 (OS-024, CASE-757): 프로그램은 저마다 표의 사본을 지니고, 파일의 명단은 그 표하고만 견준다.
// 관리자는 로그인할 때 표를 둘 받는다. 보통 표의 관리자 그룹은 거부하는 줄에만 맞는다. 관리자가 아닌 창의 결과는 직접 잰 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import type { Ace } from "../windows-acl/ace";

/** 표에 적힌 그룹 하나 */
export interface Entry {
  name: string;
  /** 거부하는 줄에만 맞는다 */
  denyOnly?: boolean;
}
export interface Token {
  id: "own" | "standard" | "admin";
  groups: readonly Entry[];
}
/** 떠 있는 프로그램과 지닌 표 */
export interface Program {
  id: "desktop" | "editor" | "elevated";
  token: Token["id"];
}
export interface DeskState {
  view: "desk";
  /** 계정 목록에 적힌 kim 의 그룹 */
  groups: readonly string[];
  /** 방금 넣은 그룹 */
  fresh: string | null;
  tokens: readonly Token[];
  /** 로그인하며 표를 적는 때 */
  signing: boolean;
  programs: readonly Program[];
  /** 허용할지 묻는 창이 떠 있다 */
  asking: boolean;
  file: string;
  line: Ace;
  /** 파일을 연 프로그램 */
  tried: Program["id"] | null;
}
export interface ListState {
  view: "list";
  token: readonly Entry[];
  /** 표에서 관리자 그룹을 빼 버렸다면 */
  gone: boolean;
  file: string;
  lines: readonly Ace[];
  /** 답이 난 줄. 없으면 끝까지 읽고도 허락하는 줄이 없었다 */
  hit: number | null;
  ok: boolean | null;
}
export type TokenState = DeskState | ListState;

/** 줄이 표에 맞는가. 허락하는 줄은 거부에만 쓰는 그룹을 세지 않는다 */
export const matches = (line: Ace, token: readonly Entry[]): boolean =>
  token.some(({ name, denyOnly }) => name === line.who && (line.deny || !denyOnly));
/** 위에서부터 처음 맞는 줄이 답이다 (이 장면의 줄은 모두 읽기를 다룬다) */
export const judge = (
  lines: readonly Ace[],
  token: readonly Entry[],
): { hit: number | null; ok: boolean } => {
  const hit = lines.findIndex((line) => matches(line, token));
  return hit < 0 ? { hit: null, ok: false } : { hit, ok: !lines[hit].deny };
};
export const tokenOf = (s: DeskState, id: Program["id"]): Token | undefined =>
  s.tokens.find((t) => t.id === s.programs.find((p) => p.id === id)?.token);
/** 연 프로그램이 받은 답 */
export const outcome = (s: DeskState): boolean | null => {
  const token = s.tried ? tokenOf(s, s.tried) : undefined;
  return token ? judge([s.line], token.groups).ok : null;
};

const ADMINS = "Administrators";
export const sign = (groups: readonly string[]): readonly Token[] => {
  const all = ["kim", ...groups].map((name) => ({ name }));
  return groups.includes(ADMINS)
    ? [
        {
          id: "standard",
          groups: all.map((e) => (e.name === ADMINS ? { ...e, denyOnly: true } : e)),
        },
        { id: "admin", groups: all },
      ]
    : [{ id: "own", groups: all }];
};

const entries = (groups: readonly Entry[]) =>
  groups.map(({ name, denyOnly }) => (denyOnly ? `${name}(deny only)` : name)).join(" ");

export const describe = (s: TokenState): string =>
  s.view === "desk"
    ? [
        `accounts: ${s.groups.join(" ")}`,
        ...(s.fresh ? [`added ${s.fresh}`] : []),
        ...(s.signing ? ["signing in"] : []),
        ...s.tokens.map(({ id, groups }) => `${id}: ${entries(groups)}`),
        ...s.programs.map(({ id, token }) => `${id} holds ${token}`),
        ...(s.asking ? ["asking"] : []),
        ...(s.tried ? [`${s.tried} opens ${s.file}: ${outcome(s) ? "yes" : "no"}`] : []),
      ].join(" | ")
    : [
        s.file,
        s.gone ? `${entries(s.token)} (removed)` : entries(s.token),
        ...s.lines.map(({ who, deny, what }) => `${who} ${deny ? "deny" : "allow"} ${what}`),
        ...(s.ok === null ? [] : [`line ${s.hit ?? "none"}: ${s.ok ? "yes" : "no"}`]),
      ].join(" | ");

const PLAN = { file: "plan.txt", line: { who: "Team", what: "M" } };
const SETTINGS = { file: "set.ini", line: { who: ADMINS, what: "F" } };

export function scenarios(locale: Locale): Scenario<TokenState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const desk = (
    part: Partial<DeskState> & Pick<DeskState, "groups" | "file" | "line">,
    ko: string,
    en: string,
  ): Frame<TokenState> => ({
    state: {
      view: "desk",
      fresh: null,
      tokens: sign(part.groups),
      signing: false,
      programs: [],
      asking: false,
      tried: null,
      ...part,
    },
    caption: say(ko, en),
  });
  const list = (
    lines: readonly Ace[],
    part: { file?: string; gone?: boolean; read?: boolean },
    ko: string,
    en: string,
  ): Frame<TokenState> => {
    const [standard] = sign(["Users", ADMINS]);
    const token = part.gone
      ? standard.groups.filter(({ name }) => name !== ADMINS)
      : standard.groups;
    const verdict = part.read === false ? { hit: null, ok: null } : judge(lines, token);
    return {
      state: {
        view: "list",
        token,
        gone: !!part.gone,
        file: part.file ?? "log.txt",
        lines,
        ...verdict,
      },
      caption: say(ko, en),
    };
  };

  const before = { groups: ["Users"], ...PLAN };
  const after = { groups: ["Users", "Team"], ...PLAN };
  const old = sign(before.groups);
  const mine: readonly Program[] = [
    { id: "desktop", token: "own" },
    { id: "editor", token: "own" },
  ];
  const boss = { groups: ["Users", ADMINS], ...SETTINGS };
  const usual: readonly Program[] = [
    { id: "desktop", token: "standard" },
    { id: "editor", token: "standard" },
  ];
  const three: readonly Program[] = [...usual, { id: "elevated", token: "admin" }];
  const denied: readonly Ace[] = [
    { who: ADMINS, deny: true, what: "R" },
    { who: "kim", what: "F" },
  ];
  const adminsOnly: readonly Ace[] = [{ who: ADMINS, what: "F" }];

  return [
    {
      label: say("그룹에 넣은 뒤", "Added to a group"),
      frames: [
        desk(
          { ...before, signing: true },
          "kim 이 로그인합니다. 계정 목록에서 kim 의 그룹을 찾아 표 한 장에 적습니다.",
          "kim signs in. kim's groups are looked up in the account list and written into one token.",
        ),
        desk(
          { ...before, programs: mine },
          "kim 이 띄우는 프로그램은 저마다 이 표의 사본을 지닙니다.",
          "Every program that kim starts carries its own copy of this token.",
        ),
        desk(
          { ...before, programs: mine, tried: "editor" },
          "plan.txt 는 Team 에게만 허락합니다. 편집기의 표에 Team 이 없어 거절입니다.",
          "plan.txt allows only Team. The editor's token has no Team in it, so it is refused.",
        ),
        desk(
          { ...after, tokens: old, programs: mine, fresh: "Team" },
          "관리자가 kim 을 Team 에 넣었습니다. 바뀐 것은 계정 목록뿐입니다.",
          "An administrator adds kim to Team. Only the account list has changed.",
        ),
        desk(
          { ...after, tokens: old, programs: mine, tried: "editor" },
          "다시 열어도 거절입니다. 표는 로그인할 때 적은 그대로이기 때문입니다.",
          "Opening it again is refused too, since the token is still the one from sign-in.",
        ),
        desk(
          { ...after, signing: true },
          "로그아웃했다가 다시 로그인하면 새 표를 받습니다. 이번에는 Team 이 있습니다.",
          "After signing out and in again there is a new token, and this one has Team.",
        ),
        desk(
          { ...after, programs: mine, tried: "editor" },
          "새로 띄운 편집기는 새 표의 사본을 지녀 plan.txt 를 엽니다.",
          "An editor started now carries a copy of the new token and opens plan.txt.",
        ),
      ],
    },
    {
      label: say("관리자의 표 두 장", "Two tokens for an administrator"),
      frames: [
        desk(
          { ...boss, signing: true },
          "kim 이 Administrators 에도 들어 있으면 로그인할 때 표를 두 장 적습니다.",
          "If kim is also in Administrators, two tokens are written at sign-in.",
        ),
        desk(
          { ...boss, programs: usual },
          "바탕 화면과 거기서 띄운 것은 보통 표를 지닙니다. 빨간 줄은 거부에만 씁니다.",
          "The desktop and whatever it starts carry the standard one. Its red line counts only for denials.",
        ),
        desk(
          { ...boss, programs: usual, tried: "editor" },
          "set.ini 는 관리자에게만 허락합니다. 빨간 줄은 허락에 쓰지 못해 거절입니다.",
          "set.ini allows only administrators. The red line cannot be used for that, so: refused.",
        ),
        desk(
          { ...boss, programs: usual, asking: true },
          "관리자 권한으로 실행을 고르면 윈도우가 허용할지 묻습니다.",
          "Choose Run as administrator, and Windows asks whether to allow it.",
        ),
        desk(
          { ...boss, programs: three, tried: "elevated" },
          "예를 누르면 새 창이 관리자 표를 지니고 뜹니다. 이 창에서는 열립니다.",
          "Answer Yes, and a new window starts with the administrator token. This one can open it.",
        ),
        desk(
          { ...boss, programs: three, tried: "editor" },
          "먼저 떠 있던 편집기는 여전히 거절입니다. 같은 사람이라도 창마다 표가 다릅니다.",
          "The editor from before is still refused. One person, but each window has its own token.",
        ),
      ],
    },
    {
      label: say("거부에만 쓰는 그룹", "A group used only for denials"),
      frames: [
        list(
          denied,
          { read: false },
          "보통 표로 log.txt 를 읽습니다. 관리자에게는 거부, kim 에게는 모든 권한입니다.",
          "Reading log.txt with the standard token. Administrators are denied, kim has full control.",
        ),
        list(
          denied,
          {},
          "빨간 줄도 거부하는 줄에는 맞습니다. 그래서 첫 줄에서 거절입니다.",
          "The red line does match a line that denies. So the first line already refuses.",
        ),
        list(
          denied,
          { gone: true },
          "표에서 아예 빼 버렸다면 거부하는 줄을 비껴가 열렸을 것입니다.",
          "Had the group simply been removed, the denying line would be dodged and the file would open.",
        ),
        list(
          adminsOnly,
          { file: SETTINGS.file },
          "허락하는 줄에는 맞지 않습니다. 관리자에게만 허락한 파일은 보통 창에서 거절입니다.",
          "It never matches an allowing line. A file only for administrators stays shut in a normal window.",
        ),
      ],
    },
  ];
}
