// 명단을 읽는 차례 (OS-024, CASE-758): 위에서부터 한 줄씩 읽어, 아직 얻지 못한 것을 하나라도 거부당하면 거절, 다 얻으면 열림, 끝까지 읽고도 남으면 거절이다.
// 도구는 직접 준 거부, 직접 준 허락, 물려받은 거부, 물려받은 허락의 차례로 적는다. 장면의 결과는 모두 윈도우 10 에서 재어 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Want = "read" | "write";
export type What = "read" | "run" | "write" | "modify" | "full";
/** 줄에 적힌 것에 읽기와 쓰기가 들어 있는가 */
const HOLDS: Record<What, readonly Want[]> = {
  read: ["read"],
  run: ["read"],
  write: ["write"],
  modify: ["read", "write"],
  full: ["read", "write"],
};
export interface Line {
  who: string;
  what: What;
  deny?: boolean;
  /** 폴더에서 물려받은 줄 */
  inherited?: boolean;
}
export interface Visitor {
  name: string;
  groups: readonly string[];
}
/** 줄 하나를 읽은 결과: 남의 줄, 청한 것과 상관없는 줄, 얻음, 거부 */
export interface Step {
  mark: "other" | "aside" | "gain" | "deny";
  rights: readonly Want[];
}
export interface CheckState {
  file: string;
  visitor: Visitor;
  wants: readonly Want[];
  lines: readonly Line[];
  /** 읽은 줄 수 */
  read: number;
  /** 방금 넣은 줄 */
  fresh: number | null;
  /** 직접 준 줄과 물려받은 줄을 가려 보여 주나 */
  origins: boolean;
  /** 정리: 줄이 놓이는 차례를 센다 */
  order: boolean;
  /** 이 장면에서 명단이 가장 길 때의 줄 수 */
  slots: number;
}

/** 앞의 n 줄까지 읽었을 때. ok 가 null 이면 아직 답이 없다 */
export function walk(
  lines: readonly Line[],
  { name, groups }: Visitor,
  wants: readonly Want[],
  n = lines.length,
): { steps: readonly Step[]; left: readonly Want[]; ok: boolean | null } {
  const steps: Step[] = [];
  let left = wants;
  for (const { who, what, deny } of lines.slice(0, n)) {
    const rights = left.filter((want) => HOLDS[what].includes(want));
    if (who !== name && !groups.includes(who)) steps.push({ mark: "other", rights: [] });
    else if (!rights.length) steps.push({ mark: "aside", rights });
    else if (deny) {
      steps.push({ mark: "deny", rights });
      return { steps, left, ok: false };
    } else {
      steps.push({ mark: "gain", rights });
      left = left.filter((want) => !rights.includes(want));
      if (!left.length) return { steps, left, ok: true };
    }
  }
  return { steps, left, ok: n < lines.length ? null : false };
}
export const walked = (s: CheckState) => walk(s.lines, s.visitor, s.wants, s.read);

const lineText = ({ who, what, deny, inherited }: Line) =>
  `${inherited ? "inherited " : ""}${who} ${deny ? "deny" : "allow"} ${what}`;

export const describe = (s: CheckState): string => {
  const { steps, ok } = walked(s);
  return [
    `${s.visitor.name} (${s.visitor.groups.join(", ")}) wants ${s.wants.join("+")} on ${s.file}`,
    ...s.lines.map((line, i) => {
      const step = steps[i];
      return `${s.order ? `${i + 1} ` : ""}${lineText(line)}${step ? ` [${[step.mark, ...step.rights].join(" ")}]` : ""}`;
    }),
    ...(ok === null ? [] : [ok ? "opens" : "refused"]),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<CheckState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (
    base: Pick<CheckState, "file" | "visitor" | "wants" | "lines" | "slots">,
    read: number,
    ko: string,
    en: string,
    more: Partial<CheckState> = {},
  ): Frame<CheckState> => ({
    state: { origins: false, order: false, fresh: null, ...base, read, ...more },
    caption: say(ko, en),
  });
  const lee: Visitor = { name: "lee", groups: ["Team", "Users"] };
  const kim: Visitor = { name: "kim", groups: ["Users"] };
  const both: readonly Want[] = ["read", "write"];

  const plan = {
    file: "plan.txt",
    visitor: lee,
    wants: ["read"] as readonly Want[],
    lines: [
      { who: "lee", deny: true, what: "write" },
      { who: "Team", what: "modify" },
      { who: "Users", what: "run" },
    ] as readonly Line[],
    slots: 3,
  };
  const planBoth = { ...plan, wants: both };

  const memo = {
    file: "memo.txt",
    visitor: lee,
    wants: both,
    lines: [
      { who: "kim", what: "full" },
      { who: "lee", what: "read" },
      { who: "Team", what: "write" },
    ] as readonly Line[],
    slots: 3,
  };

  const down: readonly Line[] = [
    { who: "Users", deny: true, what: "write", inherited: true },
    { who: "kim", what: "full", inherited: true },
  ];
  const allowed: readonly Line[] = [{ who: "kim", what: "modify" }, ...down];
  const denied: readonly Line[] = [{ who: "Users", deny: true, what: "write" }, ...allowed];
  const note = (lines: readonly Line[]) => ({
    file: "note.txt",
    visitor: kim,
    wants: ["write"] as readonly Want[],
    lines,
    slots: 4,
    origins: true,
  });

  return [
    {
      label: say("위에서부터 읽기", "From the top"),
      frames: [
        frame(
          plan,
          0,
          "lee 가 plan.txt 를 읽으려 합니다. lee 는 Team 과 Users 에 들어 있습니다.",
          "lee wants to read plan.txt. lee is a member of Team and Users.",
        ),
        frame(
          plan,
          1,
          "첫 줄은 lee 의 것이지만 쓰기를 거부할 뿐입니다. 읽기와 상관없어 지나갑니다.",
          "The first line is lee's, but it only denies writing. Nothing about reading, so on it goes.",
        ),
        frame(
          plan,
          2,
          "둘째 줄의 Team 으로 읽기를 얻습니다. 다 얻었으니 셋째 줄은 읽지 않습니다.",
          "Team in the second line gives reading. That is all lee wants, so the third is never reached.",
        ),
        frame(
          planBoth,
          0,
          "이번에는 읽기와 쓰기를 한꺼번에 청합니다. 명단은 그대로입니다.",
          "Now lee asks for reading and writing at once. The list is the same.",
        ),
        frame(
          planBoth,
          1,
          "첫 줄이 쓰기를 거부합니다. 거기서 끝이고, 읽기만 따로 내주지도 않습니다.",
          "The first line denies writing. That ends it, and reading is not given on its own.",
        ),
      ],
    },
    {
      label: say("여러 줄에서 모으기", "From several lines"),
      frames: [
        frame(
          memo,
          0,
          "허락은 여러 줄에 나뉘어 있어도 됩니다. lee 가 읽기와 쓰기를 한꺼번에 청합니다.",
          "Permission may be spread over several lines. lee asks for reading and writing at once.",
        ),
        frame(
          memo,
          1,
          "첫 줄은 kim 의 것입니다. lee 와 상관없어 지나갑니다.",
          "The first line is about kim, not about lee. On it goes.",
        ),
        frame(
          memo,
          2,
          "둘째 줄에서 읽기를 얻었습니다. 쓰기가 남았으니 계속 읽습니다.",
          "The second line gives reading. Writing is still missing, so on to the next line.",
        ),
        frame(
          memo,
          3,
          "셋째 줄의 Team 으로 쓰기도 얻었습니다. 다 모였으니 열립니다.",
          "Team in the third line gives writing. Now everything is there, and the file opens.",
        ),
        frame(
          { ...memo, lines: memo.lines.slice(0, 2) },
          2,
          "Team 의 줄이 없다면 끝까지 읽어도 쓰기가 남습니다. 거부하는 줄이 없어도 거절입니다.",
          "Without the line for Team, writing is missing at the end. No line denies it, yet: refused.",
        ),
      ],
    },
    {
      label: say("물려받은 거부", "An inherited denial"),
      frames: [
        frame(
          note(down),
          0,
          "note.txt 는 폴더에서 두 줄을 물려받았습니다. kim 이 쓰려고 합니다.",
          "note.txt has inherited two lines from its folder. kim wants to write to it.",
        ),
        frame(
          note(down),
          1,
          "kim 도 Users 입니다. 첫 줄에서 거절되고, 둘째 줄의 모든 권한은 읽히지 않습니다.",
          "kim is one of the Users. The first line refuses, and full control below is never reached.",
        ),
        frame(
          note(allowed),
          0,
          "파일에 kim 의 줄을 직접 줍니다. 직접 준 줄은 물려받은 줄보다 앞에 놓입니다.",
          "A line for kim is given to the file itself. Such lines go in front of inherited ones.",
          { fresh: 0 },
        ),
        frame(
          note(allowed),
          1,
          "첫 줄에서 쓰기를 얻어 열립니다. 물려받은 거부는 읽히지도 않습니다.",
          "The first line gives writing, and the file opens. The inherited denial is never reached.",
        ),
        frame(
          note(denied),
          1,
          "거부도 파일에 직접 주면 맨 앞에 놓입니다. 이번에는 첫 줄에서 거절입니다.",
          "Give the denial to the file itself as well, and it goes to the very front: refused.",
          { fresh: 0 },
        ),
        frame(
          note(denied),
          0,
          "도구가 적는 차례입니다. 직접 준 거부, 직접 준 허락, 물려받은 거부, 물려받은 허락.",
          "Tools write them in this order: own denials, own permissions, inherited denials, inherited permissions.",
          { order: true },
        ),
      ],
    },
  ];
}
