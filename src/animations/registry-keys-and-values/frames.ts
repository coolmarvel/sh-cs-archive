// 레지스트리의 키와 값 (OS-008). 첫 시나리오는 키를 하나씩 열고 내려가 마우스 설정값 하나를 읽는다.
// 둘째는 키가 폴더와 다른 세 가지(같은 이름의 하위 키와 값, 이름 없는 값, 이름에 쓸 수 있는 글자)를 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface Value {
  /** 빈 글자면 이름 없는 값(기본값) */
  name: string;
  type: "REG_SZ" | "REG_DWORD";
  data: string;
}

export interface Key {
  keys: Record<string, Key>;
  values: readonly Value[];
}

const empty = (): Key => ({ keys: {}, values: [] });

/** 따라 내려갈 나무. 값은 윈도우 10 의 처음 설정에서 둘만 옮겼다 */
export const TREE: Key = {
  keys: {
    HKEY_CURRENT_USER: {
      keys: {
        "Control Panel": {
          keys: {
            Desktop: empty(),
            Keyboard: empty(),
            Mouse: {
              keys: {},
              values: [
                { name: "DoubleClickSpeed", type: "REG_SZ", data: "500" },
                { name: "SwapMouseButtons", type: "REG_SZ", data: "0" },
              ],
            },
          },
          values: [],
        },
        Environment: empty(),
        Software: empty(),
      },
      values: [],
    },
  },
  values: [],
};

export const PATH = ["HKEY_CURRENT_USER", "Control Panel", "Mouse"] as const;
export const ASK = "DoubleClickSpeed";

/** 이름으로 고르기. 키도 값도 대소문자를 가리지 않는다 */
const pick = (names: readonly string[], name: string) =>
  names.find((n) => n.toLowerCase() === name.toLowerCase());

/** 경로의 키 이름을 하나씩 따라 내려간다. 없으면 null */
export function open(path: string, from: Key = TREE): Key | null {
  let at: Key = from;
  for (const part of path.split("\\")) {
    const name = pick(Object.keys(at.keys), part);
    if (!name) return null;
    at = at.keys[name];
  }
  return at;
}

/** 값 하나를 묻는다. 값의 이름은 경로에 붙이지 않고 따로 준다 */
export function query(path: string, name: string, from: Key = TREE): Value | null {
  const key = open(path, from);
  return key?.values.find((v) => v.name.toLowerCase() === name.toLowerCase()) ?? null;
}

/** 키 이름에는 역슬래시를 쓸 수 없다. 경로를 가르는 글자이기 때문이다 */
export const keyNameAllowed = (name: string) => name.length > 0 && !name.includes("\\");

export interface WalkState {
  kind: "walk";
  /** 연 키의 수 */
  opened: 1 | 2 | 3;
  /** 묻는 두 가지를 짚는 중 */
  asking: boolean;
  answered: boolean;
}

export interface UnlikeState {
  kind: "unlike";
  values: readonly Value[];
  /** 방금 놓은 값 */
  now: number | null;
  /** 하위 키 Window 도 함께 짚는다 */
  twin: boolean;
}

export type KeyState = WalkState | UnlikeState;

const FIRST: readonly Value[] = [
  { name: "Color", type: "REG_SZ", data: "blue" },
  { name: "Window", type: "REG_SZ", data: "open" },
  { name: "", type: "REG_SZ", data: "hello" },
  { name: "C:\\a.exe", type: "REG_DWORD", data: "1" },
];

export function scenarios(locale: Locale): Scenario<KeyState>[] {
  const ko = locale === "ko";
  const walk = (
    opened: WalkState["opened"],
    asking: boolean,
    answered: boolean,
    caption: string,
  ): Frame<KeyState> => ({ state: { kind: "walk", opened, asking, answered }, caption });
  const unlike = (count: number, twin: boolean, caption: string): Frame<KeyState> => ({
    state: {
      kind: "unlike",
      values: FIRST.slice(0, count),
      now: count > 1 ? count - 1 : null,
      twin,
    },
    caption,
  });
  return [
    {
      label: ko ? "키를 따라가기" : "Follow the keys",
      frames: [
        walk(
          1,
          false,
          false,
          ko
            ? "뿌리 키 HKEY_CURRENT_USER 를 열었습니다. 폴더 안의 폴더처럼 키 안에 키가 있습니다."
            : "The root key HKEY_CURRENT_USER is open. Keys sit in it like folders in a folder.",
        ),
        walk(
          2,
          false,
          false,
          ko
            ? "Control Panel 키를 열면 또 키들이 나옵니다. 경로는 이름을 \\ 로 이은 것입니다."
            : "Opening the key Control Panel shows more keys. The path is their names joined with \\.",
        ),
        walk(
          3,
          false,
          false,
          ko
            ? "Mouse 키에는 값이 들어 있습니다. 값 하나는 이름, 종류, 데이터로 이뤄집니다."
            : "The key Mouse holds values. One value consists of a name, a type and data.",
        ),
        walk(
          3,
          true,
          false,
          ko
            ? "프로그램은 두 가지를 대고 묻습니다. 키의 경로와 값의 이름입니다."
            : "A program asks with two things: the path of the key and the name of the value.",
        ),
        walk(
          3,
          true,
          true,
          ko
            ? "답은 종류와 데이터입니다. 500밀리초(0.5초) 안에 눌러야 두 번 누르기로 칩니다."
            : "The answer is type and data: two clicks within 500 milliseconds count as a double click.",
        ),
      ],
    },
    {
      label: ko ? "폴더와 다른 점" : "Not quite a folder",
      frames: [
        unlike(
          1,
          false,
          ko
            ? "App 키 안에 하위 키 Window 와 값 Color 가 있습니다. 여기까지는 폴더와 비슷합니다."
            : "The key App holds a subkey Window and a value Color. So far it is like a folder.",
        ),
        unlike(
          2,
          true,
          ko
            ? "값의 이름도 Window 일 수 있습니다. 하위 키와 값은 따로 찾아서 부딪치지 않습니다."
            : "A value may be called Window too. Subkeys and values are looked up apart, so nothing clashes.",
        ),
        unlike(
          3,
          false,
          ko
            ? "이름이 없는 값을 하나 둘 수 있습니다. 기본값이라 부르고 (기본값) 으로 보입니다."
            : "One value may have no name. It is the default value and is shown as (Default).",
        ),
        unlike(
          4,
          false,
          ko
            ? "키 이름에는 \\ 를 못 쓰지만 값 이름에는 씁니다. 경로 하나가 통째로 이름이 됩니다."
            : "A key name cannot contain \\, a value name can. A whole path may serve as a name.",
        ),
      ],
    },
  ];
}

export function describe(s: KeyState): string {
  if (s.kind === "unlike") {
    const list = s.values.map((v) => `${v.name || "(Default)"} ${v.type} ${v.data}`).join(", ");
    return `key App; subkey Window${s.twin ? " (same name as a value)" : ""}; values: ${list}`;
  }
  const path = PATH.slice(0, s.opened).join("\\");
  const answer = s.answered ? query(PATH.join("\\"), ASK) : null;
  return `open: ${path}${s.asking ? `; asks for ${ASK}` : ""}${answer ? `; answer ${answer.type} ${answer.data}` : ""}`;
}
