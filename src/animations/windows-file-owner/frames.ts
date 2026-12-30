// 파일의 주인 (OS-024, CASE-761): 주인은 명단에 없어도 명단을 고칠 수 있다. 읽기는 명단에 있어야 된다.
// 주인도 아니고 명단에도 없으면, 관리자의 표에 있는 소유권 가져오기 특권으로 주인부터 된다. 지우기는 파일의 명단이나 폴더의 명단 가운데 하나가 허락하면 된다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { BUNDLE, type Letter } from "../windows-acl/frames";
import { aceText, type Ace } from "../windows-acl/ace";

export type Ask = "read" | "edit" | "take";
export interface GateState {
  view: "gate";
  command: string;
  file: string;
  owner: string;
  list: readonly Ace[];
  /** 하려는 사람 */
  who: string;
  /** 관리자 권한으로 띄운 창인가. 특권이 켜진다 */
  admin: boolean;
  ask: Ask | null;
  /** 방금 바뀐 것 */
  fresh: "owner" | "list" | null;
}
export interface DeleteState {
  view: "delete";
  /** 채운 줄 수 */
  shown: number;
}
export type OwnerState = GateState | DeleteState;

/** 되나, 그리고 무엇이 답을 냈나 */
export function decide({
  who,
  owner,
  list,
  admin,
  ask,
}: Pick<GateState, "who" | "owner" | "list" | "admin"> & { ask: Ask }): {
  ok: boolean;
  by: "list" | "owner" | "privilege";
} {
  if (ask === "take") return { ok: admin, by: "privilege" };
  const mine = list.filter((ace) => ace.who === who);
  if (ask === "edit" && who === owner) return { ok: true, by: "owner" };
  const need = ask === "edit" ? "own" : "read";
  return { ok: mine.some(({ what }) => BUNDLE[what as Letter].includes(need)), by: "list" };
}

export interface Case {
  folder: Letter;
  file: Letter;
}
export const CASES: readonly Case[] = [
  { folder: "RX", file: "M" },
  { folder: "RX", file: "R" },
  { folder: "F", file: "R" },
  { folder: "M", file: "R" },
];
/** 파일의 지우기, 폴더의 "하위 폴더 및 파일 삭제". 뒤의 것은 F 에만 들어 있다 */
export const doorsOf = ({ folder, file }: Case) => ({
  file: BUNDLE[file].includes("remove"),
  folder: folder === "F",
});

export const describe = (s: OwnerState): string => {
  if (s.view === "delete")
    return (
      CASES.slice(0, s.shown)
        .map((c) => {
          const door = doorsOf(c);
          return `folder ${c.folder} file ${c.file}: ${door.file || door.folder ? "deleted" : "refused"}`;
        })
        .join(" | ") || "empty"
    );
  const answer = s.ask && decide({ ...s, ask: s.ask });
  return [
    s.command,
    `owner ${s.owner}`,
    s.list.map(aceText).join(" "),
    `${s.who}${s.admin ? " (admin)" : ""}`,
    ...(answer ? [`${s.ask}: ${answer.ok ? "yes" : "no"} by ${answer.by}`] : []),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<OwnerState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const gate = (
    base: Pick<GateState, "file" | "owner" | "list" | "who" | "admin">,
    part: Pick<GateState, "command"> & Partial<GateState>,
    ko: string,
    en: string,
  ): Frame<OwnerState> => ({
    state: { view: "gate", ask: null, fresh: null, ...base, ...part },
    caption: say(ko, en),
  });
  const doors = (shown: number, ko: string, en: string): Frame<OwnerState> => ({
    state: { view: "delete", shown },
    caption: say(ko, en),
  });

  const full: Ace = { who: "kim", what: "F" };
  const diary = {
    file: "diary.txt",
    owner: "kim",
    who: "kim",
    admin: false,
    list: [{ who: "lee", what: "R" }] as readonly Ace[],
  };
  const shared = { ...diary, list: [full, ...diary.list] };
  const gone = "...-1002";
  const old = {
    file: "old.txt",
    owner: gone,
    who: "kim",
    admin: true,
    list: [{ who: gone, what: "F" }] as readonly Ace[],
  };
  const taken = { ...old, owner: "kim" };
  const opened = { ...taken, list: [full, ...old.list] };

  return [
    {
      label: say("주인이 할 수 있는 일", "What an owner can do"),
      frames: [
        gate(
          diary,
          { command: "icacls diary.txt" },
          "diary.txt 의 주인은 kim 입니다. 그런데 명단에는 lee 의 줄만 있습니다.",
          "The owner of diary.txt is kim. The list, however, only has a line for lee.",
        ),
        gate(
          diary,
          { command: "type diary.txt", ask: "read" },
          "kim 이 읽으려 합니다. 명단에 kim 이 없으니 주인이라도 거절입니다.",
          "kim tries to read it. kim is not on the list, so even the owner is refused.",
        ),
        gate(
          { ...diary, who: "lee" },
          { command: "icacls diary.txt /grant lee:M", ask: "edit" },
          "lee 가 제 권한을 늘리려 합니다. R 에는 명단 고치기가 없고 주인도 아니라 거절입니다.",
          "lee tries to get more. R does not include editing the list, and lee is not the owner: refused.",
        ),
        gate(
          shared,
          { command: "icacls diary.txt /grant kim:F", ask: "edit", fresh: "list" },
          "kim 은 명단에 없어도 고칠 수 있습니다. 명단을 고칠 권한은 주인에게 늘 있습니다.",
          "kim can edit the list without being on it. An owner always has the right to do that.",
        ),
        gate(
          shared,
          { command: "type diary.txt", ask: "read" },
          "이제 명단에 kim 의 줄이 있으니 읽힙니다. 주인이 스스로 들여보낸 셈입니다.",
          "Now the list has a line for kim, and reading works. As the owner, kim could add it.",
        ),
      ],
    },
    {
      label: say("소유권 가져오기", "Taking ownership"),
      frames: [
        gate(
          old,
          { command: say("관리자: 명령 프롬프트", "Administrator: Command Prompt") },
          "old.txt 에는 지워진 계정의 번호만 있습니다. kim 은 관리자 권한으로 창을 띄웠습니다.",
          "old.txt only has the number of a deleted account. kim has opened a window as administrator.",
        ),
        gate(
          old,
          { command: "type old.txt", ask: "read" },
          "관리자 창에서도 읽기는 거절입니다. 명단에 kim 도 Administrators 도 없습니다.",
          "Even in that window, reading is refused. Neither kim nor Administrators is on the list.",
        ),
        gate(
          old,
          { command: "icacls old.txt /grant kim:F", ask: "edit" },
          "명단을 고치는 것도 거절입니다. 주인은 지워진 계정이고 kim 이 아닙니다.",
          "Editing the list is refused too. The owner is the deleted account, not kim.",
        ),
        gate(
          taken,
          { command: "takeown /f old.txt", ask: "take", fresh: "owner" },
          "takeown 은 관리자의 특권으로 주인을 바꿉니다. 이때는 명단을 보지 않습니다.",
          "takeown changes the owner by a privilege of administrators. The list is not read for this.",
        ),
        gate(
          opened,
          { command: "icacls old.txt /grant kim:F", ask: "edit", fresh: "list" },
          "주인이 되었으니 명단을 고칠 수 있습니다. 제 줄을 더합니다.",
          "As the owner, kim can edit the list now, and adds a line.",
        ),
        gate(
          opened,
          { command: "type old.txt", ask: "read" },
          "이제 열립니다. 주인 되기와 명단 고치기, 이렇게 두 걸음이었습니다.",
          "Now it opens. It took two steps: becoming the owner, then editing the list.",
        ),
      ],
    },
    {
      label: say("지우기의 두 문", "Two doors for deleting"),
      frames: [
        doors(
          0,
          "lee 가 box 안의 a.txt 를 지웁니다. 파일의 명단이나 폴더의 명단, 한 곳만 허락하면 됩니다.",
          "lee deletes a.txt in box. The file's list or the folder's: one of them has to allow it.",
        ),
        doors(
          1,
          "파일에 M 이 있으면 지워집니다. M 에는 지우기가 들어 있습니다.",
          "With M on the file, it is deleted. M includes deleting.",
        ),
        doors(
          2,
          "파일이 R 이고 폴더가 RX 면 어느 쪽도 허락하지 않습니다. 거절입니다.",
          "With R on the file and RX on the folder, neither one allows it. It is refused.",
        ),
        doors(
          3,
          "폴더에 F 가 있으면 파일이 R 이어도 지워집니다. F 에는 안에 든 것 지우기가 있습니다.",
          "With F on the folder, the file goes even with R. F includes deleting what is inside.",
        ),
        doors(
          4,
          "폴더가 M 이면 다릅니다. M 에는 안에 든 것 지우기가 없어 R 인 파일은 남습니다.",
          "M on the folder is different. It does not include that, so a file with R stays.",
        ),
      ],
    },
  ];
}
