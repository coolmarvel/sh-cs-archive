// 레지스트리의 뿌리 키 다섯 (OS-008). 첫 시나리오는 이름 다섯이 실제로 가리키는 곳을 하나씩 잇는다.
// 둘째는 같은 이름 HKCU\Software\App 을 세 계정이 열 때 저마다 다른 가지에 닿는 것을 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Root = "HKLM" | "HKU" | "HKCU" | "HKCC" | "HKCR";

export const FULL: Record<Root, string> = {
  HKLM: "HKEY_LOCAL_MACHINE",
  HKU: "HKEY_USERS",
  HKCU: "HKEY_CURRENT_USER",
  HKCC: "HKEY_CURRENT_CONFIG",
  HKCR: "HKEY_CLASSES_ROOT",
};

/** 따로 서 있는 나무 둘 */
export type Tree = "HKLM" | "HKU";
export type Place = "profile" | "classes" | "user" | "userClasses";

/** 장면에 보이는 실제 자리 넷. SID 의 가운데는 줄여 적었다 */
export const PLACES: Record<Place, { tree: Tree; path: string }> = {
  profile: { tree: "HKLM", path: "SYSTEM\\CurrentControlSet\\Hardware Profiles\\Current" },
  classes: { tree: "HKLM", path: "SOFTWARE\\Classes" },
  user: { tree: "HKU", path: "S-1-5-21-...-1001" },
  userClasses: { tree: "HKU", path: "S-1-5-21-...-1001_Classes" },
};

/** 이름이 가리키는 곳. 나무 자신이거나 나무 안의 자리다 */
export const TARGETS: Record<Root, readonly (Tree | Place)[]> = {
  HKLM: ["HKLM"],
  HKU: ["HKU"],
  HKCU: ["user"],
  HKCC: ["profile"],
  HKCR: ["classes", "userClasses"],
};

/** 진짜 나무인 이름 */
export const isTree = (root: Root): root is Tree => root === "HKLM" || root === "HKU";

export type Account = "sh" | "system" | "kim";
export const ACCOUNTS: readonly Account[] = ["sh", "system", "kim"];
/** 계정마다 가진 HKEY_USERS 의 가지. LocalSystem 의 번호는 어느 컴퓨터에서나 같다 */
export const BRANCH: Record<Account, string> = {
  sh: "S-1-5-21-...-1001",
  system: "S-1-5-18",
  kim: "S-1-5-21-...-1002",
};

/** HKCU 로 시작하는 경로를 부른 계정의 실제 경로로 바꾼다 */
export const resolve = (path: string, account: Account) =>
  path.replace(/^HKCU(?=\\|$)/i, `HKU\\${BRANCH[account]}`);

export interface NamesState {
  kind: "names";
  /** 지금까지 이은 이름들 */
  linked: readonly Root[];
  /** 이번에 이은 이름들 */
  now: readonly Root[];
}

export interface CallerState {
  kind: "caller";
  /** 값이 적힌 실제 자리 */
  written: readonly string[];
  /** 지금 여는 계정들과 여는 이름 */
  who: readonly Account[];
  asks: string;
}

export type RootState = NamesState | CallerState;

export const MINE = "HKCU\\Software\\App";
export const SHARED = "HKLM\\SOFTWARE\\App";

/** 그 계정이 그 이름으로 열었을 때 값이 있나 */
export const found = (s: CallerState, account: Account) =>
  s.written.includes(resolve(s.asks, account));

export function scenarios(locale: Locale): Scenario<RootState>[] {
  const ko = locale === "ko";
  const names = (linked: Root[], now: Root[], caption: string): Frame<RootState> => ({
    state: { kind: "names", linked, now },
    caption,
  });
  const first = [resolve(MINE, "sh")];
  const caller = (
    who: Account[],
    caption: string,
    asks = MINE,
    written: readonly string[] = first,
  ): Frame<RootState> => ({ state: { kind: "caller", written, who, asks }, caption });
  return [
    {
      label: ko ? "이름 다섯, 나무 둘" : "Five names, two trees",
      frames: [
        names(
          [],
          [],
          ko
            ? "레지스트리 편집기에는 뿌리 키가 다섯 보입니다. 앞 글자를 따서 줄여 부릅니다."
            : "The Registry Editor shows five root keys. Each has a short name.",
        ),
        names(
          ["HKLM", "HKU"],
          ["HKLM", "HKU"],
          ko
            ? "따로 서 있는 나무는 둘입니다. HKLM 은 이 컴퓨터의 것, HKU 는 사람마다의 것입니다."
            : "Only two are trees of their own: HKLM for the computer, HKU for each of its users.",
        ),
        names(
          ["HKLM", "HKU", "HKCU"],
          ["HKCU"],
          ko
            ? "HKCU 는 HKU 안에서 지금 나의 가지를 가리키는 이름입니다. 여기서 나는 sh 입니다."
            : "HKCU is a name for the branch of HKU that belongs to me. Here I am sh.",
        ),
        names(
          ["HKLM", "HKU", "HKCU", "HKCC"],
          ["HKCC"],
          ko
            ? "HKCC 는 HKLM 깊은 곳에 있는 키 하나를 가리키는 이름입니다."
            : "HKCC is a name for one key deep inside HKLM.",
        ),
        names(
          ["HKLM", "HKU", "HKCU", "HKCC", "HKCR"],
          ["HKCR"],
          ko
            ? "HKCR 은 두 나무에 나뉘어 있는 Classes 를 겹쳐서 보여 줍니다."
            : "HKCR shows two keys named Classes, one in each tree, laid over each other.",
        ),
      ],
    },
    {
      label: ko ? "부른 사람의 가지" : "Whose branch",
      frames: [
        caller(
          ["sh"],
          ko
            ? "sh 의 프로그램이 HKCU 에 색을 적었습니다. 실제로 적힌 곳은 HKU 의 sh 가지입니다."
            : "sh's program wrote a color into HKCU. It really went into sh's branch of HKU.",
        ),
        caller(
          ["system"],
          ko
            ? "LocalSystem 계정의 서비스가 같은 이름을 엽니다. 다른 가지에 닿고, 값이 없습니다."
            : "A service running as LocalSystem opens the same name, reaches another branch and finds nothing.",
        ),
        caller(
          ["kim"],
          ko
            ? "kim 이 같은 프로그램을 띄워도 kim 의 가지가 열립니다. 여기에도 없습니다."
            : "When kim starts the same program, kim's branch is opened. Nothing there either.",
        ),
        caller(
          ["sh", "system", "kim"],
          ko
            ? "HKLM 에 적은 값은 어느 계정이 불러도 같은 자리입니다. 적을 때는 관리자 권한이 듭니다."
            : "A value in HKLM is in the same place for every account. Writing it takes administrator rights.",
          SHARED,
          [...first, SHARED],
        ),
      ],
    },
  ];
}

export function describe(s: RootState): string {
  if (s.kind === "caller") {
    return s.who
      .map(
        (a) =>
          `${a} opens ${s.asks} at ${resolve(s.asks, a)}: ${found(s, a) ? "found" : "not there"}`,
      )
      .join("; ");
  }
  const list = s.linked.map(
    (r) =>
      `${r} is ${TARGETS[r].map((t) => (t in PLACES ? at(t as Place) : "a tree")).join(" and ")}`,
  );
  return list.join("; ") || "five names, not linked yet";
}

const at = (place: Place) => `${PLACES[place].tree}\\${PLACES[place].path}`;
