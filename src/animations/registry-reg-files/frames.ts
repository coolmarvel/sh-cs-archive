// .reg 파일 (OS-008). 파일은 사진이 아니라 적을 일의 목록이고, 가져오기는 그 줄들을 차례로 실행하는 일이다.
// 첫 시나리오는 내보내고 고친 뒤 가져올 때 무엇이 돌아오지 않는지, 둘째는 줄마다 하는 일을 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const KEY = "HKEY_CURRENT_USER\\Software\\App";
export const HEADER = "Windows Registry Editor Version 5.00";

/** 키의 경로마다 든 값들. 장면에서는 글자 값만 쓴다 */
export type Registry = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** 파일의 줄을 위에서부터 차례로 적용한다. 머리말이 없으면 아무것도 하지 않고 null */
export function importLines(before: Registry, lines: readonly string[]): Registry | null {
  if (lines[0] !== HEADER) return null;
  const keys: Record<string, Record<string, string>> = Object.fromEntries(
    Object.entries(before).map(([path, values]) => [path, { ...values }]),
  );
  let at: string | null = null;
  for (const line of lines.slice(1)) {
    const key = /^\[(-?)(.+)\]$/.exec(line);
    if (key) {
      const [, minus, path] = key;
      at = minus ? null : path;
      if (minus) {
        for (const k of Object.keys(keys)) {
          if (k === path || k.startsWith(`${path}\\`)) delete keys[k];
        }
      } else keys[path] ??= {};
      continue;
    }
    const value = /^"([^"]+)"=(?:"([^"]*)"|(-))$/.exec(line);
    if (!value || at === null) continue;
    if (value[3]) delete keys[at][value[1]];
    else keys[at][value[1]] = value[2];
  }
  return keys;
}

/** 키 하나를 내보낸 파일의 줄 */
export const exportLines = (registry: Registry, path: string): string[] => [
  HEADER,
  `[${path}]`,
  ...Object.entries(registry[path]).map(([name, data]) => `"${name}"="${data}"`),
];

export interface RestoreState {
  kind: "restore";
  registry: Registry;
  file: readonly string[];
  act: "export" | "edit" | "import" | "look";
  /** 이번에 바뀌었거나 짚는 값의 이름 */
  now: readonly string[];
}

export interface LinesState {
  kind: "lines";
  registry: Registry;
  /** 이번에 읽는 줄 */
  at: number;
  /** 이번 줄이 바꾼 것: 값의 이름 또는 키의 경로 */
  now: string | null;
}

export type RegFileState = RestoreState | LinesState;

const START: Registry = { [KEY]: { Color: "blue", Size: "10" } };
const EDITED: Registry = { [KEY]: { Color: "red", New: "1" } };
const EXPORTED = exportLines(START, KEY);
/** 키를 먼저 지우는 줄을 넣은 파일 */
export const CLEAN = [HEADER, `[-${KEY}]`, ...EXPORTED.slice(1)];

export const TEMP = `${KEY}\\Temp`;
const OLD: Registry = { [KEY]: { Color: "red", Old: "1" }, [TEMP]: {} };
export const LINES: readonly string[] = [
  HEADER,
  `[${KEY}]`,
  '"Color"="blue"',
  '"Old"=-',
  `[-${TEMP}]`,
];

export function scenarios(locale: Locale): Scenario<RegFileState>[] {
  const ko = locale === "ko";
  const restore = (
    registry: Registry,
    file: readonly string[],
    act: RestoreState["act"],
    now: readonly string[],
    caption: string,
  ): Frame<RegFileState> => ({ state: { kind: "restore", registry, file, act, now }, caption });
  const line = (at: number, now: string | null, caption: string): Frame<RegFileState> => ({
    state: { kind: "lines", registry: importLines(OLD, LINES.slice(0, at + 1))!, at, now },
    caption,
  });
  const back = importLines(EDITED, EXPORTED)!;
  return [
    {
      label: ko ? "되돌아오지 않는 것" : "What does not come back",
      frames: [
        restore(
          START,
          EXPORTED,
          "export",
          ["Color", "Size"],
          ko
            ? "고치기 전에 키를 app.reg 로 내보냅니다. 값 하나가 한 줄이 됩니다."
            : "Before changing anything I export the key to app.reg. Each value becomes one line.",
        ),
        restore(
          EDITED,
          EXPORTED,
          "edit",
          ["Color", "Size", "New"],
          ko
            ? "그 뒤에 셋을 고쳤습니다. Color 는 바꾸고, Size 는 지우고, New 는 더했습니다."
            : "Then I make three changes: Color is changed, Size is deleted, New is added.",
        ),
        restore(
          back,
          EXPORTED,
          "import",
          ["Color", "Size"],
          ko
            ? "파일을 가져옵니다. 파일에 있는 두 줄이 다시 적혀 Color 와 Size 가 돌아왔습니다."
            : "I import the file. Its two lines are written again, so Color and Size are back.",
        ),
        restore(
          back,
          EXPORTED,
          "look",
          ["New"],
          ko
            ? "New 는 그대로 있습니다. 파일에 New 를 어떻게 하라는 줄이 없기 때문입니다."
            : "New is still there. No line of the file says anything about it.",
        ),
        restore(
          importLines(back, CLEAN)!,
          CLEAN,
          "import",
          ["Color", "Size"],
          ko
            ? "키를 먼저 지우는 줄을 앞에 넣고 가져오면 파일에 적힌 것만 남습니다."
            : "With a line that deletes the key first, only what the file lists is left.",
        ),
      ],
    },
    {
      label: ko ? "한 줄씩 읽기" : "Line by line",
      frames: [
        line(
          0,
          null,
          ko
            ? "첫 줄은 레지스트리 파일이라는 표시입니다. 이 줄이 없으면 가져오지 않습니다."
            : "The first line marks this as a registry file. Without it, nothing is imported.",
        ),
        line(
          1,
          KEY,
          ko
            ? "대괄호는 키입니다. 아래 줄들이 이 키에 적히고, 없는 키라면 만들어집니다."
            : "Square brackets name a key. The lines below go into it, and a missing key is created.",
        ),
        line(
          2,
          "Color",
          ko
            ? "이름과 값입니다. 그대로 적고, 이미 있던 값은 묻지 않고 덮어씁니다."
            : "A name and its data. It is written as it stands and replaces the value already there.",
        ),
        line(
          3,
          "Old",
          ko
            ? "등호 뒤에 빼기표만 있으면 그 값을 지우라는 줄입니다."
            : "Only a minus sign after the equals sign: this line deletes the value.",
        ),
        line(
          4,
          TEMP,
          ko
            ? "대괄호 안이 빼기표로 시작하면 그 키를 안에 든 것까지 통째로 지웁니다."
            : "A minus sign right after the bracket deletes that key with everything inside it.",
        ),
      ],
    },
  ];
}

export function describe(s: RegFileState): string {
  const keys = Object.entries(s.registry)
    .map(([path, values]) => {
      const list = Object.entries(values).map(([n, d]) => `${n}=${d}`);
      return `${path}: ${list.join(", ") || "empty"}`;
    })
    .join("; ");
  if (s.kind === "lines") return `line ${s.at + 1}: ${LINES[s.at]}; ${keys}`;
  const file = s.file.slice(1).join(" | ");
  return `${s.act}; registry ${keys}; app.reg ${file}`;
}
