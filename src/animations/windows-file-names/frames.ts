// 파일 이름이 지나는 관문 (OS-003). 첫 시나리오는 이름 다섯을 차례로 만들어 보고,
// 둘째는 \\?\ 를 앞에 붙여 다듬기를 건너뛴 파일이 어떻게 되는지다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { judge, type Verdict } from "./model";

export interface GatesState {
  kind: "gates";
  asked: string;
  verdict: Verdict;
  /** 이 일이 끝난 뒤 폴더에 있는 파일 */
  folder: string[];
}

export interface SkipState {
  kind: "skip";
  /** 무엇을 하려 했나 */
  act: "create" | "open" | "delete";
  /** \\?\ 를 앞에 붙였나 */
  raw: boolean;
  /** 윈도우가 폴더에서 찾은 이름 */
  looked: string;
  ok: boolean;
  folder: string[];
}

export type NamesState = GatesState | SkipState;

export const FOLDER = "C:\\work\\";
export const ODD = "notes.";
export const RAW_PREFIX = "\\\\?\\";

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: NamesState): string {
  const files = `folder: ${s.folder.length ? s.folder.join(", ") : "empty"}`;
  if (s.kind === "gates") return `${s.asked} | ${s.verdict.outcome} | ${files}`;
  const path = (s.raw ? RAW_PREFIX : "") + FOLDER + ODD;
  return `${s.act} ${path} | looks for ${s.looked} | ${s.ok ? "done" : "error 2"} | ${files}`;
}

/** 이름을 차례로 만들며 폴더가 어떻게 되는지 셈한다 */
export function run(names: readonly string[]): GatesState[] {
  const folder: string[] = [];
  return names.map((asked) => {
    const verdict = judge(asked, folder);
    if (verdict.outcome === "created") folder.push(verdict.trimmed);
    return { kind: "gates", asked, verdict, folder: [...folder] };
  });
}

export function scenarios(locale: Locale): Scenario<NamesState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: NamesState, ko: string, en: string): Frame<NamesState> => ({
    state,
    caption: say(ko, en),
  });
  const gates = run(["plan.txt", "NUL.txt", "notes.", "plan?.txt", "PLAN.TXT"]);
  const skip = (act: SkipState["act"], raw: boolean, ok: boolean, folder: string[]): SkipState => ({
    kind: "skip",
    act,
    raw,
    looked: raw ? ODD : judge(ODD, []).trimmed,
    ok,
    folder,
  });
  return [
    {
      label: say("관문 넷", "Four gates"),
      frames: [
        step(
          gates[0],
          "보통 이름입니다. 관문 넷을 모두 지나 폴더에 파일이 생깁니다.",
          "An ordinary name. It passes all four gates, and a file appears in the folder.",
        ),
        step(
          gates[1],
          "윈도우 10 은 NUL.txt 를 장치 NUL 로 봅니다. 써지는데 파일은 없습니다.",
          "Windows 10 takes NUL.txt for the device NUL. Writing works, yet no file appears.",
        ),
        step(
          gates[2],
          "맨 끝의 마침표는 잘립니다. notes. 이라고 적었는데 notes 가 생깁니다.",
          "A dot at the very end is cut off. We wrote notes. and got notes.",
        ),
        step(
          gates[3],
          "? 는 이름에 쓸 수 없는 글자입니다. 오류로 끝나고 파일은 생기지 않습니다.",
          "A ? is not allowed in a name. It ends with an error, and no file appears.",
        ),
        step(
          gates[4],
          "대소문자를 가리지 않습니다. 새 파일이 아니라 있던 plan.txt 가 열립니다.",
          "Upper and lower case count as the same. No new file: the existing plan.txt opens.",
        ),
      ],
    },
    {
      label: say("규칙 건너뛰기", "Skipping the rules"),
      frames: [
        step(
          skip("create", true, true, [ODD]),
          "앞에 \\\\?\\ 를 붙이면 다듬지 않습니다. 정말로 점으로 끝나는 파일이 생깁니다.",
          "With \\\\?\\ in front nothing is tidied. A file whose name really ends in a dot appears.",
        ),
        step(
          skip("open", false, false, [ODD]),
          "보통 방법으로 열면 끝의 점이 잘립니다. notes 를 찾으니 없다고 합니다.",
          "Opened the ordinary way, the dot is cut. Windows looks for notes and finds nothing.",
        ),
        step(
          skip("delete", false, false, [ODD]),
          "지우려 해도 같습니다. 목록에는 보이는데 이름을 적어서는 닿지 못합니다.",
          "Deleting goes the same way. It is in the list, but writing its name does not reach it.",
        ),
        step(
          skip("delete", true, true, []),
          "만들 때처럼 \\\\?\\ 를 붙이면 지워집니다. 애초에 안 만드는 것이 낫습니다.",
          "Put \\\\?\\ in front again and it is deleted. Better not to make such a file at all.",
        ),
      ],
    },
  ];
}
