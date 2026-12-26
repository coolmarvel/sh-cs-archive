// PowerShell 이 이름을 보고 명령을 찾는 차례 (OS-005). 별칭, 함수, cmdlet, 바깥 프로그램의 네 칸을 차례로 지나고,
// 처음 맞는 칸에서 멈춘다. 바깥 프로그램은 PATH 의 폴더에서만 찾고 지금 폴더는 보지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Kind = "alias" | "function" | "cmdlet" | "program";
export const KINDS: readonly Kind[] = ["alias", "function", "cmdlet", "program"];

/** 칸마다 이름과 거기서 가리키는 것. 바깥 프로그램은 PATH 의 폴더에 있는 것만 적는다 */
export type Known = Partial<Record<Kind, Readonly<Record<string, string>>>>;

/** 이름 하나를 찾는다: 멈춘 칸과 찾은 것. 확장자를 뺀 이름은 프로그램 칸에서만 확장자를 붙여 본다 */
export function lookup(name: string, known: Known): { kind: Kind; found: string } | null {
  for (const kind of KINDS) {
    const table = known[kind] ?? {};
    const names = kind === "program" ? [name, `${name}.exe`, `${name}.bat`] : [name];
    const hit = names.find((n) => table[n] !== undefined);
    if (hit) return { kind, found: table[hit] };
  }
  return null;
}

export interface LookupState {
  /** 친 글자 */
  typed: string;
  /** 지나온 칸 수. 0 은 아직 찾지 않음 */
  passed: number;
  /** 멈춘 칸과 찾은 것 */
  hit: { kind: Kind; found: string } | null;
  /** 멈춘 뒤에도 뒤 칸에 있던 같은 이름 */
  hidden: { kind: Kind; found: string } | null;
  /** 지금 폴더의 파일을 보이는 시나리오인지, 그 파일을 실행했는지 */
  here: "none" | "ignored" | "run";
  /** 끝까지 갔는데 없다 */
  missing: boolean;
}

export const WHERE: Known = {
  alias: { where: "Where-Object" },
  program: { "where.exe": "System32\\where.exe" },
};
export const TOOL: Known = { program: { "tool.bat": "C:\\two\\tool.bat" } };

export function scenarios(locale: Locale): Scenario<LookupState>[] {
  const ko = locale === "ko";
  const frame = (part: Partial<LookupState>, caption: string): Frame<LookupState> => ({
    state: {
      typed: "where git",
      passed: 0,
      hit: null,
      hidden: null,
      here: "none",
      missing: false,
      ...part,
    },
    caption,
  });
  const alias = lookup("where", WHERE)!;
  const program = lookup("where.exe", WHERE)!;
  const tool = lookup("tool", TOOL)!;

  return [
    {
      label: ko ? "종류가 먼저" : "The kind comes first",
      frames: [
        frame(
          {},
          ko
            ? "git 이 어디 있는지 보려고 where git 을 쳤습니다. 명령 프롬프트에서 하던 대로입니다."
            : "To see where git is, where git was typed, just as in the Command Prompt.",
        ),
        frame(
          { passed: 1, hit: alias },
          ko
            ? "먼저 별칭을 봅니다. where 는 Where-Object 의 별칭으로 올라 있습니다. 여기서 멈춥니다."
            : "Aliases come first. where is registered as an alias of Where-Object. The search stops here.",
        ),
        frame(
          { passed: 1, hit: alias, hidden: program },
          ko
            ? "찾던 where.exe 는 맨 뒤에 있어 가려졌습니다. 그래서 아무것도 나오지 않습니다."
            : "The where.exe we meant is at the very end, hidden behind it. So nothing is printed.",
        ),
        frame(
          { typed: "where.exe git", passed: 4, hit: program },
          ko
            ? "확장자까지 치면 별칭에 없는 이름입니다. 네 칸을 다 지나 where.exe 를 찾습니다."
            : "With the extension, no alias has that name. The search goes through all four and finds where.exe.",
        ),
      ],
    },
    {
      label: ko ? "지금 폴더는 보지 않는다" : "Not in the current folder",
      frames: [
        frame(
          { typed: "tool", here: "ignored" },
          ko
            ? "지금 폴더에 tool.bat 이 있습니다. 이름만 쳐 봅니다."
            : "There is a tool.bat in the current folder. We type only its name.",
        ),
        frame(
          { typed: "tool", passed: 4, hit: tool, here: "ignored" },
          ko
            ? "앞의 세 칸에는 없습니다. PATH 의 폴더에 있던 다른 tool.bat 이 실행됩니다."
            : "The first three have nothing. Another tool.bat, found in a folder of PATH, runs.",
        ),
        frame(
          { typed: "tool", passed: 4, here: "ignored", missing: true },
          ko
            ? "PATH 에 없으면 눈앞에 파일을 두고도 찾을 수 없다고 나옵니다."
            : "If PATH has none, it says the name is not recognized, with the file right in front of you.",
        ),
        frame(
          { typed: ".\\tool", here: "run" },
          ko
            ? "앞에 .\\ 를 붙이면 지금 폴더라고 적은 것입니다. 찾지 않고 바로 실행합니다."
            : "With .\\ in front, you have written down the current folder. It runs at once, without a search.",
        ),
      ],
    },
  ];
}

export function describe(s: LookupState): string {
  const end = s.hit
    ? `stops at ${s.hit.kind}: ${s.hit.found}`
    : s.missing
      ? "not found"
      : s.here === "run"
        ? "runs the file in the current folder"
        : "not searched yet";
  const hidden = s.hidden ? `; hidden ${s.hidden.kind}: ${s.hidden.found}` : "";
  return `${s.typed}; ${end}${hidden}${s.here === "ignored" ? "; tool.bat in the current folder is not looked at" : ""}`;
}
