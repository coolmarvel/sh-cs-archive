// 하이브: 레지스트리가 사는 파일 (OS-008). 첫 시나리오는 컴퓨터를 켜고 로그인하면서 파일이 나무에 붙는 차례다.
// 둘째는 경로를 주면 어느 파일에 적히는지 찾는다. 자리와 파일의 짝은 윈도우 10 의 hivelist 키에서 확인했다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Hive = "SYSTEM" | "SOFTWARE" | "HARDWARE" | "sh" | "kim";
export const HIVES: readonly Hive[] = ["SYSTEM", "SOFTWARE", "HARDWARE", "sh", "kim"];

export interface AttachState {
  kind: "attach";
  /** 지금 나무에 붙어 있는 하이브 */
  attached: readonly Hive[];
  /** 방금 붙은 것 */
  now: readonly Hive[];
  phase: "off" | "boot" | "logon" | "load";
}

/** 파일이 없는 하이브. 켤 때마다 메모리에 새로 만든다 */
export const IN_MEMORY: readonly Hive[] = ["HARDWARE"];

/** 나무에 있는데 파일이 없으면 끌 때 사라진다 */
export const survives = (hive: Hive) => !IN_MEMORY.includes(hive);

const SID = "S-1-5-21-...-1001";

export interface Mount {
  at: string;
  /** 없으면 메모리에만 있다 */
  file: string | null;
}

/** 붙은 자리와 파일. 사용자는 sh 하나 */
export const MOUNTS: readonly Mount[] = [
  { at: "HKLM\\SOFTWARE", file: "System32\\config\\SOFTWARE" },
  { at: `HKU\\${SID}`, file: "Users\\sh\\NTUSER.DAT" },
  { at: `HKU\\${SID}_Classes`, file: "Users\\sh\\...\\UsrClass.dat" },
  { at: "HKLM\\HARDWARE", file: null },
];

/** 부르는 이름을 실제 자리로 바꾼다. 나의 Classes 는 따로 붙은 하이브로 이어진 링크다 */
export function real(path: string): string {
  return path
    .replace(/^HKCU\\Software\\Classes(?=\\|$)/i, `HKU\\${SID}_Classes`)
    .replace(/^HKCU(?=\\|$)/i, `HKU\\${SID}`);
}

/** 경로가 든 하이브 */
export function hiveOf(path: string): Mount | null {
  const full = `${real(path)}\\`.toLowerCase();
  return MOUNTS.find((m) => full.startsWith(`${m.at}\\`.toLowerCase())) ?? null;
}

export interface FindState {
  kind: "find";
  path: string;
}

export type HiveState = AttachState | FindState;

export function scenarios(locale: Locale): Scenario<HiveState>[] {
  const ko = locale === "ko";
  const attach = (
    phase: AttachState["phase"],
    attached: Hive[],
    now: Hive[],
    caption: string,
  ): Frame<HiveState> => ({ state: { kind: "attach", phase, attached, now }, caption });
  const find = (path: string, caption: string): Frame<HiveState> => ({
    state: { kind: "find", path },
    caption,
  });
  return [
    {
      label: ko ? "파일이 나무가 되기까지" : "From files to a tree",
      frames: [
        attach(
          "off",
          [],
          [],
          ko
            ? "컴퓨터가 꺼져 있으면 레지스트리는 디스크의 파일 몇 개입니다. 하이브라고 부릅니다."
            : "While the computer is off, the registry is a few files on disk. They are called hives.",
        ),
        attach(
          "boot",
          ["SYSTEM", "SOFTWARE"],
          ["SYSTEM", "SOFTWARE"],
          ko
            ? "켜지면 윈도우가 config 폴더의 SYSTEM, SOFTWARE 를 읽어 HKLM 아래에 붙입니다."
            : "At startup Windows reads SYSTEM and SOFTWARE in the config folder and attaches them below HKLM.",
        ),
        attach(
          "boot",
          ["SYSTEM", "SOFTWARE", "HARDWARE"],
          ["HARDWARE"],
          ko
            ? "HARDWARE 는 파일이 없습니다. 윈도우가 시작하면서 메모리에 새로 만듭니다."
            : "HARDWARE has no file. Windows builds it in memory while it starts.",
        ),
        attach(
          "logon",
          ["SYSTEM", "SOFTWARE", "HARDWARE", "sh"],
          ["sh"],
          ko
            ? "sh 가 로그인하면 sh 의 NTUSER.DAT 가 HKU 아래에 붙습니다."
            : "When sh logs on, sh's NTUSER.DAT is attached below HKU.",
        ),
        attach(
          "logon",
          ["SYSTEM", "SOFTWARE", "HARDWARE", "sh"],
          [],
          ko
            ? "kim 은 로그인하지 않았습니다. 파일은 있어도 나무에는 kim 의 가지가 없습니다."
            : "kim has not logged on. The file exists, but the tree has no branch for kim.",
        ),
        attach(
          "load",
          ["SYSTEM", "SOFTWARE", "HARDWARE", "sh", "kim"],
          ["kim"],
          ko
            ? "관리자는 reg load 로 이 파일을 붙여 고치고, reg unload 로 다시 뗄 수 있습니다."
            : "An administrator can attach that file with reg load, change it, and detach it with reg unload.",
        ),
      ],
    },
    {
      label: ko ? "어느 파일일까" : "Which file is it",
      frames: [
        find(
          "HKLM\\SOFTWARE\\App",
          ko
            ? "HKLM\\SOFTWARE 아래에 적은 것은 config 폴더의 SOFTWARE 파일에 들어갑니다."
            : "What is written below HKLM\\SOFTWARE goes into the file SOFTWARE in the config folder.",
        ),
        find(
          "HKCU\\Software\\App",
          ko
            ? "HKCU 를 실제 가지로 바꾸고 나서 찾습니다. 내 설정은 내 폴더의 NTUSER.DAT 입니다."
            : "HKCU is first turned into the real branch. My settings are in NTUSER.DAT in my folder.",
        ),
        find(
          "HKCU\\Software\\Classes\\.abc",
          ko
            ? "Classes 아래는 다른 파일입니다. 이름은 HKCU 여도 UsrClass.dat 에 적힙니다."
            : "What is below Classes goes elsewhere: the name says HKCU, but the file is UsrClass.dat.",
        ),
        find(
          "HKLM\\HARDWARE\\DESCRIPTION",
          ko
            ? "HARDWARE 는 적힐 파일이 없습니다. 하이브 파일을 백업해도 여기에는 없습니다."
            : "HARDWARE has no file to go to. A backup of the hive files does not contain it.",
        ),
      ],
    },
  ];
}

export function describe(s: HiveState): string {
  if (s.kind === "find") {
    const mount = hiveOf(s.path);
    return `${s.path} is ${real(s.path)}, hive ${mount?.at}, file ${mount?.file ?? "none, memory only"}`;
  }
  return `${s.phase}; attached: ${s.attached.join(", ") || "nothing"}${s.now.length ? `; new: ${s.now.join(", ")}` : ""}`;
}
