// 옮기기와 복사 (OS-024, CASE-760): 명단은 파일에 붙어 있다. 같은 볼륨에서 옮기면 같은 파일이라 옛 명단이 오고, 새 파일이 생기면 새 폴더의 줄을 물려받는다.
// 탐색기는 옮긴 뒤에 물려받은 줄을 새 폴더의 것으로 다시 적는다. 결과는 모두 윈도우 10 에서 icacls 로 찍어 본 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { aceText, type Ace } from "../windows-acl/ace";
import { rewrite } from "../windows-acl-inheritance/frames";

export interface Paper {
  name: string;
  list: readonly Ace[];
  /** 내용이 새것인가. 덮어쓰는 장면에서만 쓴다 */
  text?: "old" | "new";
}
export interface Folder {
  name: string;
  lines: readonly Ace[];
  files: readonly Paper[];
}
/** 같은 볼륨에서 move: 파일은 그대로이고 적힌 폴더만 바뀐다 */
export const moved = (paper: Paper): Paper => paper;
/** 탐색기로 옮기기: 물려받은 줄만 새 폴더의 것으로 다시 적는다 */
export const movedByShell = (paper: Paper, to: readonly Ace[]): Paper => ({
  ...paper,
  list: rewrite(paper.list, to),
});
/** 복사와 다른 볼륨으로 옮기기: 새 파일이 생기고 새 폴더의 줄을 물려받는다 */
export const copied = (paper: Paper, to: readonly Ace[]): Paper => ({
  ...paper,
  list: rewrite([], to),
});
/** 있던 파일에 덮어쓰기: 내용만 바뀌고 있던 명단이 남는다 */
export const written = (there: Paper, paper: Paper): Paper => ({ ...there, text: paper.text });

export interface PairState {
  view: "pair";
  command: string;
  from: Folder;
  to: Folder;
  /** 방금 생기거나 옮겨 온 파일 */
  fresh: string | null;
  /** lee 가 읽어 본 답 */
  asked: boolean;
  /** 새 파일과 있던 파일의 정리 */
  summed: boolean;
}
export const METHODS = ["home", "move", "shell", "copy"] as const;
export type Method = (typeof METHODS)[number];
export interface TableState {
  view: "table";
  shown: number;
}
export type MoveState = PairState | TableState;

/** lee 는 Everyone 이다 */
export const leeReads = ({ list }: Paper): boolean =>
  list.some(({ who }) => who === "lee" || who === "Everyone");

const down = (who: string, what: string): Ace => ({ who, what, marks: "(OI)(CI)" });
const OPEN = [down("Everyone", "R"), down("kim", "F")];
const SECRET = [down("kim", "F")];
const PAY: Paper = { name: "pay.txt", list: rewrite([{ who: "lee", what: "M" }], OPEN) };
/** 그 방법을 쓴 뒤 파일이 있는 폴더의 명단 */
export const placeOf = (method: Method) => (method === "home" ? OPEN : SECRET);
/** 표의 세 줄이 방법마다 어떻게 되나 */
export const COLUMNS: readonly Ace[] = PAY.list;
export function outcome(method: Method): readonly Ace[] {
  if (method === "shell") return movedByShell(PAY, SECRET).list;
  return method === "copy" ? copied(PAY, SECRET).list : moved(PAY).list;
}

const fileText = ({ name, list, text }: Paper) =>
  `${name}${text ? ` (${text})` : ""} ${list.map(aceText).join(" ")}`;
export const describe = (s: MoveState): string => {
  if (s.view === "table")
    return METHODS.slice(0, s.shown)
      .map((method) => `${method}: ${outcome(method).map(aceText).join(" ")}`)
      .join(" | ");
  return [
    s.command,
    ...[s.from, s.to].flatMap(({ name, files }) => files.map((f) => `${name}: ${fileText(f)}`)),
    ...(s.asked ? s.to.files.map((f) => `lee reads ${f.name}: ${leeReads(f) ? "yes" : "no"}`) : []),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<MoveState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const pair = (
    part: Pick<PairState, "command" | "from" | "to"> & Partial<PairState>,
    ko: string,
    en: string,
  ): Frame<MoveState> => ({
    state: { view: "pair", fresh: null, asked: false, summed: false, ...part },
    caption: say(ko, en),
  });
  const table = (shown: number, ko: string, en: string): Frame<MoveState> => ({
    state: { view: "table", shown },
    caption: say(ko, en),
  });

  const born = (name: string, text?: Paper["text"]): Paper => ({
    name,
    list: rewrite([], OPEN),
    ...(text ? { text } : {}),
  });
  const open = (...files: Paper[]): Folder => ({ name: "open", lines: OPEN, files });
  const secret = (...files: Paper[]): Folder => ({ name: "secret", lines: SECRET, files });
  const [a, b] = [born("a.txt"), born("b.txt")];
  const aThere = copied(a, SECRET);
  const bThere = moved(b);

  const far = (folder: Folder, name: string): Folder => ({ ...folder, name });
  const [c, d] = [born("c.txt"), born("d.txt", "new")];
  const cThere = copied(c, SECRET);
  const dThere: Paper = {
    name: "d.txt",
    text: "old",
    list: rewrite([{ who: "lee", what: "R" }], SECRET),
  };
  const near = (...files: Paper[]) => far(open(...files), String.raw`D:\open`);
  const away = (...files: Paper[]) => far(secret(...files), String.raw`E:\secret`);

  return [
    {
      label: say("복사와 옮기기", "Copy and move"),
      frames: [
        pair(
          { command: "icacls open & icacls secret", from: open(a, b), to: secret() },
          "open 은 누구나 읽는 폴더, secret 은 kim 만의 폴더입니다. 파일은 open 에 있습니다.",
          "open is a folder everyone can read, secret is kim's alone. Both files are in open.",
        ),
        pair(
          {
            command: String.raw`copy open\a.txt secret`,
            from: open(a, b),
            to: secret(aThere),
            fresh: "a.txt",
          },
          "a.txt 를 복사합니다. secret 에 새 파일이 생기고, 새 파일은 secret 의 줄을 물려받습니다.",
          "a.txt is copied. A new file appears in secret, and a new file inherits the lines of secret.",
        ),
        pair(
          {
            command: String.raw`move open\b.txt secret`,
            from: open(a),
            to: secret(aThere, bThere),
            fresh: "b.txt",
          },
          "b.txt 는 옮깁니다. 같은 파일이 자리만 바뀌었으니 open 에서 받은 명단이 따라옵니다.",
          "b.txt is moved. It is the same file in a new place, so the list it got in open comes along.",
        ),
        pair(
          {
            command: say(
              String.raw`lee: secret\a.txt, secret\b.txt 열기`,
              String.raw`lee: open secret\a.txt, secret\b.txt`,
            ),
            from: open(a),
            to: secret(aThere, bThere),
            asked: true,
          },
          "lee 가 둘을 전체 경로로 엽니다. a.txt 는 거절이고, b.txt 는 secret 안인데 읽힙니다.",
          "lee opens both by full path. a.txt is refused, but b.txt can be read although it is in secret.",
        ),
        pair(
          {
            command: String.raw`icacls secret\b.txt /reset`,
            from: open(a),
            to: secret(aThere, { ...bThere, list: rewrite([], SECRET) }),
            fresh: "b.txt",
            asked: true,
          },
          "/reset 은 지금 있는 폴더의 줄로 다시 적습니다. 이제 둘의 명단이 같습니다.",
          "/reset writes the lines of the folder it is in now. Both files have the same list at last.",
        ),
      ],
    },
    {
      label: say("탐색기로 옮기면", "With File Explorer"),
      frames: [
        table(
          1,
          "open 에 있는 pay.txt 의 세 줄입니다. 첫 줄은 직접 준 것, 나머지는 물려받은 것입니다.",
          "Three lines of pay.txt in open. The first was given directly, the others were inherited.",
        ),
        table(
          2,
          "move 명령으로 옮기면 세 줄이 모두 따라옵니다. open 의 Everyone 도 그대로 남습니다.",
          "Moved with the move command, all three come along. Everyone from open is still there.",
        ),
        table(
          3,
          "탐색기로 옮기면 물려받은 줄을 secret 의 것으로 다시 적습니다. 직접 준 줄은 남습니다.",
          "File Explorer rewrites the inherited lines with those of secret. The direct line stays.",
        ),
        table(
          4,
          "복사하면 새 파일이라 직접 준 줄도 오지 않습니다. secret 에서 물려받은 줄뿐입니다.",
          "A copy is a new file, so even the direct line stays behind. It only has what secret gives.",
        ),
      ],
    },
    {
      label: say("드라이브를 건너면", "To another drive"),
      frames: [
        pair(
          {
            command: String.raw`icacls D:\open & icacls E:\secret`,
            from: near(c, d),
            to: away(dThere),
          },
          "이번에는 드라이브가 다릅니다. E: 에는 d.txt 가 먼저 있고 lee 의 줄이 붙어 있습니다.",
          "This time the drives differ. E: already has a d.txt, and it has a line for lee.",
        ),
        pair(
          {
            command: String.raw`move D:\open\c.txt E:\secret`,
            from: near(c, d),
            to: away(dThere, cThere),
            fresh: "c.txt",
          },
          "드라이브를 건너 옮기려면 새 파일을 만들어 복사해야 합니다. secret 의 줄을 물려받습니다.",
          "To move across drives, a new file has to be made. It inherits the lines of secret.",
        ),
        pair(
          {
            command: String.raw`move D:\open\c.txt E:\secret`,
            from: near(d),
            to: away(dThere, cThere),
          },
          "복사가 끝나면 원래 파일을 지웁니다. 옮기기였지만 명단은 복사한 것과 같습니다.",
          "Once the copy is done, the original is deleted. It was a move, but the list is a copy's.",
        ),
        pair(
          {
            command: String.raw`copy /y D:\open\d.txt E:\secret`,
            from: near(d),
            to: away(written(dThere, d), cThere),
            fresh: "d.txt",
          },
          "있던 d.txt 에 덮어씁니다. 내용만 바뀌고, 있던 파일의 명단이 lee 의 줄까지 남습니다.",
          "d.txt is overwritten. Only its contents change; the list that was there stays, lee and all.",
        ),
        pair(
          {
            command: String.raw`icacls E:\secret\*`,
            from: near(d),
            to: away(written(dThere, d), cThere),
            summed: true,
          },
          "명단은 파일에 붙어 있습니다. 새로 생긴 파일은 폴더의 줄, 있던 파일은 있던 줄입니다.",
          "A list belongs to its file. A new file gets the folder's lines, an existing one keeps its own.",
        ),
      ],
    },
  ];
}
