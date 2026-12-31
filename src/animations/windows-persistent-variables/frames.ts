// 레지스트리에 저장된 환경 변수가 새 창까지 가는 길 (OS-005). 첫 시나리오는 setx 로 정한 값이 어느 창에 보이고 어느 창에
// 보이지 않는지, 둘째는 시스템의 목록과 내 목록이 새 창에서 어떻게 합쳐지는지다. 합치는 규칙은 윈도우 10 에서
// CreateEnvironmentBlock 이 만든 목록과 견줘 확인했다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 정하려는 변수와 값 */
export const NAME = "TOOL_HOME";
export const VALUE = "C:\\Tools";

/** 값을 갖고 있을 수 있는 곳. 창 둘은 탐색기가 띄웠고, 마지막은 옛 창에서 띄운 프로그램이다 */
export type Holder = "registry" | "explorer" | "old" | "new" | "child";
export const HOLDERS: readonly Holder[] = ["registry", "explorer", "old", "new", "child"];
/** 태어날 때 목록을 베껴 준 부모 */
export const PARENT: Partial<Record<Holder, Holder>> = {
  old: "explorer",
  new: "explorer",
  child: "old",
};

export interface RouteState {
  kind: "route";
  /** 지금 있는 것들과, 저마다 TOOL_HOME 을 갖고 있는지 */
  has: Partial<Record<Holder, boolean>>;
  /** 방금 일이 일어난 곳과 값이 건너온 곳 */
  now: Holder | null;
  from: Holder | null;
  command: string;
}

/** 새 프로세스: 부모가 지금 가진 것을 베낀다 */
export const open = (has: RouteState["has"], who: Holder): RouteState["has"] => ({
  ...has,
  [who]: has[PARENT[who]!] ?? false,
});

export interface Vars {
  TEMP?: string;
  Path?: readonly string[];
}

export const SYSTEM: Required<Vars> = {
  TEMP: "C:\\Windows\\TEMP",
  Path: ["C:\\Windows\\System32"],
};
export const USER: Required<Vars> = { TEMP: "AppData\\Local\\Temp", Path: ["C:\\Tools"] };

/** 새 창의 목록: 같은 이름이면 내 값이 이기고, Path 는 시스템 뒤에 내 것을 잇는다 */
export function merge(system: Vars, user: Vars): Vars {
  return {
    TEMP: user.TEMP ?? system.TEMP,
    Path: [...(system.Path ?? []), ...(user.Path ?? [])],
  };
}

export interface MergeState {
  kind: "merge";
  /** 지금까지 합친 이름 */
  done: readonly (keyof Vars)[];
  /** 지금 보는 이름 */
  look: keyof Vars | null;
  /** 앞선 쪽이 이긴다는 것을 보이는 중 */
  order: boolean;
}

export type VariableState = RouteState | MergeState;

export function scenarios(locale: Locale): Scenario<VariableState>[] {
  const ko = locale === "ko";
  const route = (
    has: RouteState["has"],
    now: Holder | null,
    from: Holder | null,
    command: string,
    caption: string,
  ): Frame<VariableState> => ({ state: { kind: "route", has, now, from, command }, caption });
  const start: RouteState["has"] = { registry: false, explorer: false, old: false };
  const written = { ...start, registry: true };
  const told = { ...written, explorer: written.registry };
  const opened = open(told, "new");
  const child = open(opened, "child");
  const merged = (
    done: MergeState["done"],
    look: MergeState["look"],
    order: boolean,
    caption: string,
  ): Frame<VariableState> => ({ state: { kind: "merge", done, look, order }, caption });

  return [
    {
      label: ko ? "새 값이 가는 길" : "The way of a new value",
      frames: [
        route(
          start,
          null,
          null,
          `echo %${NAME}%`,
          ko
            ? "탐색기에서 연 명령 창이 있습니다. TOOL_HOME 이라는 변수는 아직 아무 데도 없습니다."
            : "A command window was opened from File Explorer. Nobody has a variable TOOL_HOME yet.",
        ),
        route(
          written,
          "registry",
          "old",
          `setx ${NAME} ${VALUE}`,
          ko
            ? "setx 로 값을 정했습니다. 적히는 곳은 레지스트리이고, 친 창에도 생기지 않습니다."
            : "setx sets the value. It is written to the registry, and not even this window gets it.",
        ),
        route(
          told,
          "explorer",
          "registry",
          ko ? "환경 변수가 바뀌었다는 알림" : "message: the environment has changed",
          ko
            ? "바뀌었다는 알림이 돌고, 탐색기가 새 값을 읽어 둡니다. 옛 창은 여전히 모릅니다."
            : "A message goes around, and File Explorer reads the new value. The old window still knows nothing.",
        ),
        route(
          opened,
          "new",
          "explorer",
          ko ? "시작 메뉴에서 새 창 열기" : "open a new window from the Start menu",
          ko
            ? "새 창은 탐색기가 지금 가진 목록을 베껴 받습니다. 여기에는 값이 있습니다."
            : "A new window receives a copy of the list File Explorer has now. Here the value exists.",
        ),
        route(
          child,
          "child",
          "old",
          ko ? "옛 창에서 프로그램 띄우기" : "start a program from the old window",
          ko
            ? "옛 창에서 띄운 프로그램에는 없습니다. 부모에게 없는 값은 물려받지 못합니다."
            : "A program started from the old window lacks it. What the parent does not have cannot be handed down.",
        ),
      ],
    },
    {
      label: ko ? "두 목록 합치기" : "Two lists into one",
      frames: [
        merged(
          [],
          null,
          false,
          ko
            ? "레지스트리에는 목록이 둘입니다. 모두가 쓰는 시스템 변수와 나만 쓰는 사용자 변수입니다."
            : "The registry holds two lists: system variables for everybody and user variables only for me.",
        ),
        merged(
          ["TEMP"],
          "TEMP",
          false,
          ko
            ? "TEMP 는 두 목록에 다 있습니다. 이름이 같으면 사용자 변수가 이깁니다."
            : "TEMP is in both lists. If the names are the same, the user variable wins.",
        ),
        merged(
          ["TEMP", "Path"],
          "Path",
          false,
          ko
            ? "Path 는 다릅니다. 시스템의 폴더 뒤에 내 폴더를 이어 붙입니다."
            : "Path is different. My folders are appended after those of the system.",
        ),
        merged(
          ["TEMP", "Path"],
          "Path",
          true,
          ko
            ? "앞에 있는 폴더부터 찾으니, 이름이 같은 프로그램이면 시스템 쪽이 이깁니다."
            : "Folders are searched from the front, so for programs of the same name the system side wins.",
        ),
      ],
    },
  ];
}

export function describe(s: VariableState): string {
  if (s.kind === "route") {
    const list = HOLDERS.filter((h) => s.has[h] !== undefined)
      .map((h) => `${h} ${s.has[h] ? "has it" : "lacks it"}`)
      .join(", ");
    return `${s.command}; ${list}`;
  }
  const all = merge(SYSTEM, USER);
  const got = s.done.map((n) => `${n}=${n === "Path" ? all.Path!.join(";") : all.TEMP}`);
  return `system and user lists; new window: ${got.join(", ") || "nothing yet"}${s.order ? "; searched from the front" : ""}`;
}
