// 윈도우의 알려진 폴더 (OS-003). 첫 시나리오는 바탕 화면을 옮긴 뒤 자리를 적어 둔 프로그램과 물어보는 프로그램을 견준다.
// 둘째는 프로그램이 다루는 네 가지를 어느 폴더에 두는지, 다른 컴퓨터로 갈 때 무엇이 따라가는지 보인다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const OLD_DESKTOP = "C:\\Users\\sh\\Desktop";
export const NEW_DESKTOP = "D:\\Desktop";
export const DOCUMENTS = "C:\\Users\\sh\\Documents";

export type Program = "written" | "asking";

export interface AskState {
  kind: "ask";
  /** 윈도우의 목록에 적힌 바탕 화면의 자리 */
  desktop: string;
  /** 이번에 저장하는 프로그램들 */
  saving: Program[];
  /** 방금 자리를 바꿨나 */
  moved: boolean;
}

/** 프로그램이 저장하려는 자리. 적어 둔 쪽은 옮긴 것을 모른다 */
export const target = (program: Program, desktop: string) =>
  program === "written" ? OLD_DESKTOP : desktop;

/** 저장한 파일이 지금의 바탕 화면에 나타나나 */
export const appears = (program: Program, desktop: string) => target(program, desktop) === desktop;

export type Item = "program" | "shared" | "settings" | "cache";
export const ITEMS: readonly Item[] = ["program", "shared", "settings", "cache"];

/** 네 가지가 갈 폴더. 앞 둘은 이 컴퓨터의 모두가, 뒤 둘은 나만 쓴다 */
export const FOLDERS: Record<Item, { path: string; everyone: boolean; roams: boolean }> = {
  program: { path: "C:\\Program Files", everyone: true, roams: false },
  shared: { path: "C:\\ProgramData", everyone: true, roams: false },
  settings: { path: "AppData\\Roaming", everyone: false, roams: true },
  cache: { path: "AppData\\Local", everyone: false, roams: false },
};

export interface PlaceState {
  kind: "place";
  /** 앞에서부터 제자리에 놓은 것의 수 */
  placed: number;
  /** 같은 사람이 다른 컴퓨터에 로그인했나 */
  elsewhere: boolean;
}

export type FolderState = AskState | PlaceState;

/** 다른 컴퓨터로 따라가는 것 */
export const follows = (): Item[] => ITEMS.filter((i) => FOLDERS[i].roams);

export function scenarios(locale: Locale): Scenario<FolderState>[] {
  const ko = locale === "ko";
  const ask = (
    desktop: string,
    saving: Program[],
    moved: boolean,
    caption: string,
  ): Frame<FolderState> => ({ state: { kind: "ask", desktop, saving, moved }, caption });
  const place = (placed: number, elsewhere: boolean, caption: string): Frame<FolderState> => ({
    state: { kind: "place", placed, elsewhere },
    caption,
  });
  return [
    {
      label: ko ? "적기와 묻기" : "Written or asked",
      frames: [
        ask(
          OLD_DESKTOP,
          [],
          false,
          ko
            ? "윈도우는 주요 폴더가 지금 어디에 있는지 적은 목록을 갖고 있습니다."
            : "Windows keeps a list that says where each important folder is right now.",
        ),
        ask(
          OLD_DESKTOP,
          ["written", "asking"],
          false,
          ko
            ? "한 프로그램은 자리를 적어 두었고, 다른 프로그램은 묻습니다. 지금은 답이 같습니다."
            : "One program has the place written in it, the other asks. For now both get it right.",
        ),
        ask(
          NEW_DESKTOP,
          [],
          true,
          ko
            ? "바탕 화면을 D: 로 옮겼습니다. 바뀐 자리는 목록에 적힙니다."
            : "The desktop is moved to D:. The new place goes into the list.",
        ),
        ask(
          NEW_DESKTOP,
          ["written"],
          false,
          ko
            ? "적어 둔 프로그램은 옛 자리로 갑니다. 저장해도 바탕 화면에는 나타나지 않습니다."
            : "The program with the written place goes to the old one. Nothing shows up on the desktop.",
        ),
        ask(
          NEW_DESKTOP,
          ["asking"],
          false,
          ko
            ? "묻는 프로그램은 새 자리를 듣습니다. 고칠 것이 하나도 없습니다."
            : "The program that asks is told the new place. Nothing in it has to be changed.",
        ),
      ],
    },
    {
      label: ko ? "무엇을 어디에" : "What goes where",
      frames: [
        place(
          0,
          false,
          ko
            ? "프로그램이 다루는 네 가지입니다. 누가 쓰고 누가 고치는지에 따라 자리가 다릅니다."
            : "Four things a program deals with. Their place depends on who uses and who changes them.",
        ),
        place(
          1,
          false,
          ko
            ? "프로그램 자체는 모두가 실행하지만, 고치려면 관리자 권한이 있어야 합니다."
            : "The program itself: everybody runs it, but changing it takes administrator rights.",
        ),
        place(
          2,
          false,
          ko
            ? "이 컴퓨터의 모두가 함께 쓰는 자료는 ProgramData 에 둡니다."
            : "Data shared by everybody on this computer goes into ProgramData.",
        ),
        place(
          3,
          false,
          ko
            ? "내 설정은 Roaming 에 둡니다. 나를 따라다녀도 되는 작은 자료입니다."
            : "My settings go into Roaming: small data that may follow me around.",
        ),
        place(
          4,
          false,
          ko
            ? "다시 만들 수 있는 캐시는 Local 에 둡니다. 이 컴퓨터를 떠나지 않습니다."
            : "A cache, which can be rebuilt, goes into Local. It never leaves this computer.",
        ),
        place(
          4,
          true,
          ko
            ? "로밍 프로필을 쓰는 회사라면, 다른 컴퓨터에 로그인해도 Roaming 의 설정은 따라옵니다."
            : "Where roaming profiles are used, the settings come along when I log on elsewhere.",
        ),
      ],
    },
  ];
}

export function describe(s: FolderState): string {
  if (s.kind === "place") {
    const done = ITEMS.slice(0, s.placed)
      .map((i) => `${i} in ${FOLDERS[i].path}`)
      .join(", ");
    return `placed: ${done || "nothing"}${s.elsewhere ? `; follows to another computer: ${follows().join(", ")}` : ""}`;
  }
  const saves = s.saving.map(
    (p) =>
      `${p} saves to ${target(p, s.desktop)} (${appears(p, s.desktop) ? "on the desktop" : "not on the desktop"})`,
  );
  return `Desktop is ${s.desktop}${s.moved ? " (moved)" : ""}${saves.length ? `; ${saves.join("; ")}` : ""}`;
}
