// 하드 링크: 파일 하나에 이름 둘 (OS-025, CASE-764). 이름은 폴더에 적히고, 내용과 권한은 번호가 붙은 파일에 하나뿐이다.
// 첫째 시나리오는 이름을 더하고 지우는 일, 둘째는 새 파일로 바꿔치기해 두 이름이 갈라지는 일, 셋째는 크기를 두 번 세는 일이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface FileRecord {
  id: number;
  text: string;
  list: readonly string[];
}
/** 볼륨 하나: 이름마다 파일의 번호가 적혀 있고, 파일은 번호로 찾는다 */
export interface Volume {
  names: Readonly<Record<string, number>>;
  files: readonly FileRecord[];
}

const patch = (v: Volume, name: string, change: (file: FileRecord) => FileRecord): Volume => ({
  ...v,
  files: v.files.map((file) => (file.id === v.names[name] ? change(file) : file)),
});
/** 이름이 하나도 없는 파일은 사라진다 */
const sweep = ({ names, files }: Volume): Volume => ({
  names,
  files: files.filter(({ id }) => Object.values(names).includes(id)),
});
export const create = (v: Volume, name: string, file: FileRecord): Volume => ({
  names: { ...v.names, [name]: file.id },
  files: [...v.files, file],
});
export const link = (v: Volume, name: string, from: string): Volume => ({
  ...v,
  names: { ...v.names, [name]: v.names[from] },
});
export const append = (v: Volume, name: string, text: string): Volume =>
  patch(v, name, (file) => ({ ...file, text: `${file.text} ${text}` }));
export const grant = (v: Volume, name: string, who: string): Volume =>
  patch(v, name, (file) => ({ ...file, list: [...file.list, who] }));
export const remove = (v: Volume, name: string): Volume => {
  const names = { ...v.names };
  delete names[name];
  return sweep({ ...v, names });
};
/** 옮겨 덮어쓰기: 새 이름이 옮긴 파일의 번호를 받고, 옛 이름은 사라진다 */
export const moveOver = (v: Volume, from: string, to: string): Volume =>
  remove({ ...v, names: { ...v.names, [to]: v.names[from] } }, from);
export const read = (v: Volume, name: string): FileRecord | undefined =>
  v.files.find(({ id }) => id === v.names[name]);

export interface NamesState extends Volume {
  view: "names";
  /** 명령이면 "> " 를 붙여 보인다 */
  bar: { text: string; command: boolean };
  /** 이름의 자리. 지금 없는 이름은 빈칸이다 */
  slots: readonly string[];
  /** 방금 바뀐 것 */
  hot: "name" | "text" | "list" | null;
  hotName: string | null;
  /** 결과 한 줄 */
  note: string | null;
}
export const MB = 10;
export interface SizeState {
  view: "size";
  names: readonly string[];
  /** 방금 지워 늘어난 빈 자리(MB). 지우지 않았으면 null */
  freed: number | null;
}
export type HardLinkState = NamesState | SizeState;
export const sum = ({ names }: SizeState): number => names.length * MB;
export const used = ({ names }: SizeState): number => (names.length > 0 ? MB : 0);

export const describe = (s: HardLinkState): string => {
  if (s.view === "size")
    return [
      `names ${s.names.length}`,
      `sum ${sum(s)}`,
      `used ${used(s)}`,
      ...(s.freed === null ? [] : [`freed ${s.freed}`]),
    ].join(" | ");
  const names = Object.entries(s.names).map(([name, id]) => `${name} ${id}`);
  const files = s.files.map(({ id, text, list }) => `${id}: ${text} (${list.join(" ")})`);
  return [names.join(", ") || "no name", files.join(", ") || "no file"].join(" | ");
};

const A = "a.txt";
const B = String.raw`sub\b.txt`;
const TMP = "a.tmp";
export const BIG = ["big.bin", "big1.bin", "big2.bin", "big3.bin"] as const;

export function scenarios(locale: Locale): Scenario<HardLinkState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  type Extra = Partial<Pick<NamesState, "hot" | "hotName" | "note">> & { plain?: string };
  const names =
    (slots: readonly string[]) =>
    (
      volume: Volume,
      command: string,
      { plain, hot = null, hotName = null, note = null }: Extra,
      ko: string,
      en: string,
    ): Frame<HardLinkState> => ({
      state: {
        view: "names",
        ...volume,
        slots,
        bar: { text: plain ?? command, command: plain === undefined },
        hot,
        hotName,
        note,
      },
      caption: say(ko, en),
    });
  const size = (
    count: number,
    freed: number | null,
    ko: string,
    en: string,
  ): Frame<HardLinkState> => ({
    state: { view: "size", names: BIG.slice(0, count), freed },
    caption: say(ko, en),
  });

  const start = create({ names: {}, files: [] }, A, { id: 40, text: "one", list: ["kim"] });
  const two = link(start, B, A);
  const edited = append(two, A, "two");
  const granted = grant(edited, B, "lee");
  const one = remove(granted, A);
  const add = names([A, B]);

  const written = create(two, TMP, { id: 41, text: "three", list: ["kim"] });
  const swapped = moveOver(written, TMP, A);
  const swap = names([TMP, A, B]);

  return [
    {
      label: say("이름을 더하면", "Adding a name"),
      frames: [
        add(
          start,
          "type a.txt",
          {},
          "a.txt 는 이름입니다. 내용과 권한은 파일 40번에 있습니다.",
          "a.txt is a name. The contents and the permissions are in file number 40.",
        ),
        add(
          two,
          String.raw`mklink /h sub\b.txt a.txt`,
          { hot: "name", hotName: B },
          "이름을 하나 더 적습니다. 새 파일은 생기지 않고, 같은 40번을 가리킵니다.",
          "One more name is written down. No new file appears: it points to the same file 40.",
        ),
        add(
          edited,
          "echo two>> a.txt",
          { hot: "text", hotName: A },
          "a.txt 로 고친 것은 40번의 내용입니다. sub\\b.txt 로 열어도 고친 내용입니다.",
          "What was changed through a.txt is file 40. Opened as sub\\b.txt, it reads the same.",
        ),
        add(
          granted,
          String.raw`icacls sub\b.txt /grant lee:R`,
          { hot: "list", hotName: B },
          "권한도 40번에 하나입니다. 한 이름에 준 권한은 다른 이름에도 통합니다.",
          "The permissions are in file 40 too. What is granted through one name holds for the other.",
        ),
        add(
          one,
          "del a.txt",
          { hot: "name", hotName: A, note: say("이름 하나가 남았다", "one name is left") },
          "del 은 이름을 지웁니다. 이름이 하나 남았으니 파일은 그대로입니다.",
          "del removes a name. One name is left, so the file stays as it is.",
        ),
        add(
          remove(one, B),
          String.raw`del sub\b.txt`,
          {
            hot: "name",
            hotName: B,
            note: say("이름이 없으니 파일도 사라진다", "no name left, so the file is gone"),
          },
          "마지막 이름을 지우면 그때 파일이 사라지고 디스크의 자리가 빕니다.",
          "Once the last name is deleted, the file is gone and its space on the disk is free.",
        ),
      ],
    },
    {
      label: say("새 파일로 바꿔치기하면", "Swapping in a new file"),
      frames: [
        swap(
          two,
          "",
          { plain: say("프로그램이 a.txt 를 저장한다", "a program saves a.txt") },
          "이름 둘이 파일 40번을 가리킵니다. 어떤 프로그램으로 a.txt 를 고쳐 저장합니다.",
          "Two names point to file 40. Now a.txt is edited and saved in some program.",
        ),
        swap(
          written,
          "echo three> a.tmp",
          { hot: "name", hotName: TMP },
          "이 프로그램은 새 내용을 먼저 새 파일에 씁니다. a.tmp 는 41번입니다.",
          "This program first writes the new contents to a new file. a.tmp is number 41.",
        ),
        swap(
          swapped,
          "move /y a.tmp a.txt",
          { hot: "name", hotName: A },
          "그리고 a.txt 라는 이름을 새 파일에 붙입니다. a.txt 는 이제 41번입니다.",
          "Then it puts the name a.txt on the new file. a.txt is number 41 now.",
        ),
        swap(
          swapped,
          String.raw`type sub\b.txt`,
          { hot: "text", hotName: B, note: say("옛 내용: one", "old contents: one") },
          "sub\\b.txt 는 여전히 40번이라 옛 내용입니다. 두 이름이 갈라졌습니다.",
          "sub\\b.txt is still number 40, with the old contents. The two names have parted.",
        ),
      ],
    },
    {
      label: say("크기를 더해 보면", "Adding up the sizes"),
      frames: [
        size(
          1,
          null,
          "10MB 짜리 파일에 이름이 하나입니다. 보이는 크기만큼 디스크를 씁니다.",
          "A file of 10 MB with one name. It takes up as much of the disk as it shows.",
        ),
        size(
          4,
          null,
          "이름을 셋 더하면 이름마다 10MB 로 보입니다. 더하면 40MB 지만 10MB 만 씁니다.",
          "With three more names, each one shows 10 MB. They add up to 40 MB; 10 MB is used.",
        ),
        size(
          1,
          0,
          "더한 이름 셋을 지웁니다. 30MB 를 지운 것 같지만 빈 자리는 늘지 않습니다.",
          "The three names are deleted again. It looks like 30 MB, yet no space is freed.",
        ),
        size(
          0,
          MB,
          "마지막 이름까지 지웁니다. 이제야 10MB 가 빕니다.",
          "The last name is deleted as well. Only now are the 10 MB free.",
        ),
      ],
    },
  ];
}
