// 함께 쓰는 폴더 (OS-022, CASE-740): 새 파일의 그룹은 만든 사람에게서 온다. 폴더에 setgid 가 켜져 있으면 폴더에게서 온다.
// 줄마다의 권한은 우분투 26.04 에서 ls -l 로 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type User = "lee" | "park";
/** ls -l 의 한 줄: 임자, 그룹과 세 칸의 권한 */
export interface Row {
  name: string;
  owner: string;
  group: string;
  mode: readonly [string, string, string];
}
export interface FolderState {
  /** 명령을 친 사람 */
  who: User | "kim";
  command: string;
  folder: Row;
  /** 폴더에 기본 ACL 을 적었나 */
  acl: boolean;
  files: readonly Row[];
  /** 이 장면에서 가장 많을 때의 파일 수. 표의 높이를 정한다 */
  slots: number;
  /** 방금 바뀐 칸: 줄은 파일의 차례(폴더는 -1), 칸은 0 임자, 1 그룹, 2 나머지 */
  fresh: { row: number; cell: 0 | 1 | 2; from: "maker" | "folder" | "hand" } | null;
  /** 파일을 건드린 사람과 그 답. cell 은 그 사람이 따르는 칸 */
  act: {
    by: User;
    row: number;
    does: "make" | "read" | "write";
    cell: 0 | 1 | 2;
    ok: boolean;
  } | null;
}

/** 저마다의 기본 그룹은 제 이름과 같고, 둘 다 dev 에도 들어 있다 */
export const groupsOf = (user: User): readonly string[] => [user, "dev"];

/** 임자면 첫째 칸, 그룹에 들었으면 둘째 칸, 아니면 셋째 칸을 따른다 */
export const cellFor = (user: User, row: Row): 0 | 1 | 2 =>
  row.owner === user ? 0 : groupsOf(user).includes(row.group) ? 1 : 2;

const letters = (bits: number) =>
  `${bits & 4 ? "r" : "-"}${bits & 2 ? "w" : "-"}${bits & 1 ? "x" : "-"}`;
const triads = (mode: number): Row["mode"] => [
  letters(mode >> 6),
  letters((mode >> 3) & 7),
  letters(mode & 7),
];
const sticky = (folder: Row) => folder.mode[1].endsWith("s");

/** 폴더 안에 새로 만들기. 기본 ACL 이 있으면 umask 를 보지 않는다 */
export function create(
  user: User,
  folder: Row,
  name: string,
  { umask = 0o002, dir = false, acl = false } = {},
): Row {
  const asked = dir ? 0o777 : 0o666;
  const [u, g, o] = triads(asked & ~(acl ? 0o007 : umask));
  const inherits = sticky(folder);
  return {
    name,
    owner: user,
    group: inherits ? folder.group : user,
    mode: [u, dir && inherits ? g.replace("x", "s") : g, o],
  };
}

export const describe = (s: FolderState): string => {
  const line = ({ name, owner, group, mode }: Row) => `${mode.join("")} ${owner} ${group} ${name}`;
  return [
    `${s.who}$ ${s.command}`,
    line(s.folder) + (s.acl ? " +acl" : ""),
    ...s.files.map(line),
    ...(s.act ? [`${s.act.by} ${s.act.does} ${s.act.ok ? "ok" : "refused"}`] : []),
  ].join(" | ");
};

const PLAIN: Row = { name: "/srv/team", owner: "root", group: "dev", mode: ["rwx", "rwx", "---"] };
const SHARED: Row = { ...PLAIN, mode: ["rwx", "rws", "---"] };

export function scenarios(locale: Locale): Scenario<FolderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const story =
    (slots: number) =>
    (
      part: Partial<FolderState> & Pick<FolderState, "command" | "folder" | "files">,
      ko: string,
      en: string,
    ): Frame<FolderState> => ({
      state: { who: "lee", acl: false, fresh: null, act: null, ...part, slots },
      caption: say(ko, en),
    });
  const made = (
    folder: Row,
    files: readonly Row[],
  ): Pick<FolderState, "folder" | "files" | "fresh" | "act"> => ({
    folder,
    files,
    fresh: {
      row: files.length - 1,
      cell: 1,
      from: files[files.length - 1].group === folder.group ? "folder" : "maker",
    },
    act: { by: "lee", row: files.length - 1, does: "make", cell: 0, ok: true },
  });
  const tried = (
    folder: Row,
    files: readonly Row[],
    does: "read" | "write",
    row = files.length - 1,
  ): Pick<FolderState, "who" | "folder" | "files" | "act"> => {
    const cell = cellFor("park", files[row]);
    return {
      who: "park",
      folder,
      files,
      act: {
        by: "park",
        row,
        does,
        cell,
        ok: files[row].mode[cell].includes(does === "read" ? "r" : "w"),
      },
    };
  };

  const first = story(1);
  const a = create("lee", PLAIN, "a.txt");
  const fixed: Row = { ...a, group: "dev" };

  const second = story(2);
  const b = create("lee", SHARED, "b.txt");
  const sub = create("lee", SHARED, "sub", { dir: true });

  const third = story(3);
  const d = create("lee", SHARED, "d.txt", { umask: 0o022 });
  const m: Row = { ...a, name: "m.txt" };
  const e = create("lee", SHARED, "e.txt", { umask: 0o022, acl: true });

  return [
    {
      label: say("770 만으로는", "Mode 770 alone"),
      frames: [
        first(
          { command: "ls -ld /srv/team", folder: PLAIN, files: [] },
          "이 폴더는 root 와 dev 그룹에만 열려 있습니다. lee 와 park 은 둘 다 dev 입니다.",
          "This folder is open to root and the group dev only. Both lee and park are in dev.",
        ),
        first(
          { command: "echo a > a.txt", ...made(PLAIN, [a]) },
          "lee 가 만든 파일의 그룹은 lee 입니다. 폴더가 아니라 만든 사람을 따릅니다.",
          "The file lee makes has the group lee. It follows the maker, not the folder.",
        ),
        first(
          { command: "cat a.txt", ...tried(PLAIN, [a], "read") },
          "park 은 임자도 lee 그룹도 아닙니다. 나머지 칸을 따르니 읽을 수는 있습니다.",
          "park is neither the owner nor in the group lee. The others cell applies: reading works.",
        ),
        first(
          { command: "echo b >> a.txt", ...tried(PLAIN, [a], "write") },
          "고쳐 쓰는 것은 거절입니다. 나머지 칸에는 w 가 없습니다.",
          "Writing is refused. The others cell has no w.",
        ),
        first(
          {
            command: "chgrp dev a.txt",
            folder: PLAIN,
            files: [fixed],
            fresh: { row: 0, cell: 1, from: "hand" },
          },
          "lee 가 파일의 그룹을 dev 로 바꿉니다. 제가 든 그룹으로는 바꿀 수 있습니다.",
          "lee changes the file's group to dev. An owner may pick any group they belong to.",
        ),
        first(
          { command: "echo b >> a.txt", ...tried(PLAIN, [fixed], "write") },
          "park 은 이제 그룹 칸을 따라 고칩니다. 하지만 파일마다 이럴 수는 없습니다.",
          "Now the group cell applies to park and writing works. But nobody can do this for every file.",
        ),
      ],
    },
    {
      label: say("폴더에 s 를 켜면", "With s on the folder"),
      frames: [
        second(
          {
            who: "kim",
            command: "sudo chmod g+s /srv/team",
            folder: SHARED,
            files: [],
            fresh: { row: -1, cell: 1, from: "hand" },
          },
          "폴더의 그룹 칸에 s 를 켭니다. setgid 라고 부르는 표시입니다.",
          "Turn on the s in the folder's group cell. This mark is called setgid.",
        ),
        second(
          { command: "echo a > b.txt", ...made(SHARED, [b]) },
          "이제 lee 가 만든 파일의 그룹은 dev 입니다. 폴더의 그룹을 물려받았습니다.",
          "Now the file lee makes has the group dev. It inherited the folder's group.",
        ),
        second(
          { command: "echo b >> b.txt", ...tried(SHARED, [b], "write") },
          "park 은 그룹 칸을 따릅니다. rw- 이니 바로 고칠 수 있습니다.",
          "The group cell applies to park. It says rw-, so park can edit right away.",
        ),
        second(
          { command: "mkdir sub", ...made(SHARED, [b, sub]) },
          "안에 만든 폴더는 그룹과 함께 s 도 물려받습니다. 더 안쪽도 같은 규칙입니다.",
          "A folder made inside inherits the s along with the group. Deeper levels follow suit.",
        ),
        second(
          { command: "ls -l", folder: SHARED, files: [b, sub] },
          "폴더에 한 번 켜 두면, 안에서 만드는 것은 모두 dev 의 것이 됩니다.",
          "Turn it on once for the folder, and everything made inside belongs to dev.",
        ),
      ],
    },
    {
      label: say("그래도 새는 곳", "Where it still leaks"),
      frames: [
        third(
          { command: "umask 022; echo a > d.txt", ...made(SHARED, [d]) },
          "umask 가 022 인 셸에서 만들면 그룹은 dev 여도 그룹 칸에서 w 가 빠집니다.",
          "Made in a shell with umask 022, the file is dev's but the group cell loses its w.",
        ),
        third(
          { command: "echo b >> d.txt", ...tried(SHARED, [d], "write") },
          "park 은 그룹 칸을 따르지만 r-- 뿐이라 거절입니다.",
          "The group cell applies to park, but it is only r--, so writing is refused.",
        ),
        third(
          { command: "mv ~/m.txt /srv/team/", ...made(SHARED, [d, m]) },
          "mv 로 옮겨 온 파일은 옛 그룹 그대로입니다. mv 는 임자와 그룹을 지킵니다.",
          "A file brought in with mv keeps its old group, because mv preserves owner and group.",
        ),
        third(
          { command: "echo b >> m.txt", ...tried(SHARED, [d, m], "write") },
          "이번에는 나머지 칸을 따라 거절입니다. cp 로 넣었다면 dev 가 되었을 것입니다.",
          "This time the others cell applies: refused. With cp the copy would have been dev's.",
        ),
        third(
          {
            who: "kim",
            command: "sudo setfacl -d -m g::rwx /srv/team",
            folder: SHARED,
            files: [d, m],
            acl: true,
            fresh: { row: -1, cell: 1, from: "hand" },
          },
          "umask 가 새는 곳은 기본 ACL 로 막습니다. 이 폴더에서는 umask 를 쓰지 않습니다.",
          "A default ACL closes the umask leak: in this folder the umask is not used.",
        ),
        third(
          { command: "umask 022; echo a > e.txt", acl: true, ...made(SHARED, [d, m, e]) },
          "같은 셸에서 만들어도 이번에는 그룹 칸에 w 가 있습니다.",
          "Made in the same kind of shell, the new file has its w in the group cell.",
        ),
        third(
          { command: "echo b >> e.txt", acl: true, ...tried(SHARED, [d, m, e], "write") },
          "park 이 고칩니다. 이미 있던 두 파일은 그대로이니 따로 고쳐야 합니다.",
          "park can edit it. The two older files are unchanged and need fixing by hand.",
        ),
      ],
    },
  ];
}
