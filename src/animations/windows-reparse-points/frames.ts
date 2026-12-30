// 재분석 지점 (OS-025, CASE-767): 파일이나 폴더에 붙은 번호표. NTFS 는 열다가 이것을 만나면 멈추고, 번호를 아는 쪽에 넘긴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

interface Bar {
  bar: string;
  /** 명령이 아니라 사람이 하는 일이면 보통 글자로 적는다 */
  plain: boolean;
  note: string | null;
}
export interface OpenState extends Bar {
  view: "open";
  item: { name: string; size: string; tag: string | null; data: string | null };
  phase: "plain" | "stopped" | "handled" | "unknown";
}
export interface AliasState extends Bar {
  view: "alias";
  phase: "listed" | "read" | "run" | "found" | "started";
}
export interface CountState extends Bar {
  view: "count";
  /** 제 폴더를 가리키는 정션 하나, 또는 서로 가리키는 정션 둘 */
  kind: "loop" | "pair";
  /** 지나온 정션의 수. 아직 열지 않았으면 0 */
  hops: number;
  opens: boolean | null;
}
export type ReparseState = OpenState | AliasState | CountState;

/** 번호를 맡는 곳. 여기에 없는 번호면 열기가 실패한다 */
export const HANDLERS = ["0xA0000003", "0xA000000C", "0x9000001A"] as const;
export const handlerOf = (tag: string | null): number =>
  HANDLERS.findIndex((known) => known === tag);
/** NTFS 가 이 물건을 열 때 무엇을 하나 */
export const opening = (tag: string | null): "plain" | "handled" | "unknown" =>
  tag === null ? "plain" : handlerOf(tag) < 0 ? "unknown" : "handled";

/** 전체 경로를 적은 정션은 한 경로에서 이만큼까지 따라간다 (윈도우 10 22H2 에서 잰 값과 문서의 값) */
export const LIMIT = 31;
/** 정션을 need 번 지나야 닿는 경로를 연다. 끝이 없는 고리는 Infinity */
export const chase = (need: number): { hops: number; opens: boolean } => ({
  hops: Math.min(need, LIMIT),
  opens: need <= LIMIT,
});

export const describe = (s: ReparseState): string => {
  if (s.view === "open")
    return [s.bar, `${s.item.name} ${s.item.size}`, s.item.tag ?? "no mark", s.phase].join(" | ");
  if (s.view === "alias") return [s.bar, s.phase].join(" | ");
  return [
    s.bar,
    s.kind,
    `${s.hops} of ${LIMIT}`,
    s.opens === null ? "not opened" : s.opens ? "opens" : "gives up",
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<ReparseState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const blocked = say(
    "시스템에서 파일에 액세스할 수 없습니다.",
    "The file cannot be accessed by the system.",
  );
  const lost = say(
    "시스템이 파일의 이름을 결정할 수 없습니다.",
    "The name of the file cannot be resolved by the system.",
  );
  const note = { name: "note.txt", size: say("5바이트", "5 bytes"), tag: null, data: null };
  const marked = { ...note, tag: "0x00000BAD", data: "my data" };
  const short = {
    name: say("short (폴더)", "short (folder)"),
    size: "-",
    tag: "0xA0000003",
    data: String.raw`C:\data\docs`,
  };
  const open = (
    item: OpenState["item"],
    stopped: boolean,
    bar: string,
    ko: string,
    en: string,
    result: string | null,
    plain = false,
  ): Frame<ReparseState> => ({
    state: {
      view: "open",
      item,
      phase: stopped ? "stopped" : opening(item.tag),
      bar: plain ? bar : `> ${bar}`,
      plain,
      note: result,
    },
    caption: say(ko, en),
  });
  const alias = (
    phase: AliasState["phase"],
    bar: string,
    ko: string,
    en: string,
    result: string | null = null,
  ): Frame<ReparseState> => ({
    state: { view: "alias", phase, bar: `> ${bar}`, plain: false, note: result },
    caption: say(ko, en),
  });
  const count = (
    kind: CountState["kind"],
    need: number | null,
    bar: string,
    ko: string,
    en: string,
    plain = false,
  ): Frame<ReparseState> => {
    const result = need === null ? null : chase(need);
    return {
      state: {
        view: "count",
        kind,
        hops: result?.hops ?? 0,
        opens: result?.opens ?? null,
        bar: plain ? bar : `> ${bar}`,
        plain,
        note: result ? (result.opens ? say("열린다", "opens") : lost) : null,
      },
      caption: say(ko, en),
    };
  };

  return [
    {
      label: say("열다가 멈추는 곳", "Where opening stops"),
      frames: [
        open(
          note,
          false,
          "type note.txt",
          "표시가 없는 보통 파일입니다. NTFS 가 곧바로 열어 내용을 돌려줍니다.",
          "An ordinary file with no mark. NTFS opens it straight away and hands over the content.",
          "hello",
        ),
        open(
          short,
          true,
          String.raw`type short\in.txt`,
          "정션 short 에는 표시가 붙어 있습니다. NTFS 는 여기서 여는 일을 멈춥니다.",
          "The junction short carries a mark. Here NTFS stops opening.",
          null,
        ),
        open(
          short,
          false,
          String.raw`type short\in.txt`,
          "표시의 번호를 보고 맡을 곳에 넘깁니다. 정션이면 적힌 경로로 바꿔 처음부터 다시 엽니다.",
          "Its number decides who takes over. For a junction, the path is rewritten and opened from the start.",
          say("경로를 바꿔 다시 연다", "opened again with the new path"),
        ),
        open(
          marked,
          true,
          "type note.txt",
          "이번에는 note.txt 에 낯선 표시가 붙었습니다. NTFS 는 똑같이 멈추고 맡을 곳을 찾습니다.",
          "Now note.txt carries an unfamiliar mark. NTFS stops just the same and looks for a taker.",
          null,
        ),
        open(
          marked,
          false,
          "type note.txt",
          "이 번호를 아는 곳이 없어 실패합니다. 내용 다섯 바이트는 그대로 있는데도 열리지 않습니다.",
          "Nobody here knows this number, so it fails. The five bytes are still there, but will not open.",
          blocked,
        ),
        open(
          note,
          false,
          say("표시를 떼고 다시 연다", "take the mark off and open it again"),
          "표시를 떼면 다시 보통 파일입니다. 표시는 내용과 따로 붙어 있던 것입니다.",
          "Without the mark, it is an ordinary file again. The mark was kept apart from the content.",
          "hello",
          true,
        ),
      ],
    },
    {
      label: say("크기가 0인 프로그램", "A program of zero bytes"),
      frames: [
        alias(
          "listed",
          "dir winget.exe",
          "윈도우에 든 winget.exe 의 크기는 0입니다. 내용은 없고 표시만 붙어 있습니다.",
          "The winget.exe that comes with Windows has a size of 0: no content, only a mark.",
        ),
        alias(
          "read",
          "type winget.exe",
          "파일로 읽으려 하면 실패합니다. 이 번호를 받아 내용을 내줄 곳이 없습니다.",
          "Reading it as a file fails. There is nobody who takes this number and hands out content.",
          blocked,
        ),
        alias(
          "run",
          "winget --version",
          "실행은 다릅니다. 프로그램을 띄우는 쪽은 이 번호를 알고, 표시에 든 자료를 읽습니다.",
          "Running it is different. The part that starts programs knows this number and reads the data.",
        ),
        alias(
          "found",
          "winget --version",
          "자료에는 앱의 이름과 진짜 실행 파일의 경로가 적혀 있습니다.",
          "The data holds the name of the app and the path of the real program file.",
        ),
        alias(
          "started",
          "winget --version",
          "그 파일이 대신 떠서 답합니다. 크기가 0인 파일은 문패였습니다.",
          "That file starts in its place and answers. The zero-byte file was only a nameplate.",
          "v1.30.320",
        ),
      ],
    },
    {
      label: say("몇 번까지 따라가나", "How many it follows"),
      frames: [
        count(
          "loop",
          null,
          String.raw`mklink /j loop\self loop`,
          "loop 안에 loop 자신을 가리키는 정션 self 를 둡니다. 들어가면 다시 loop 입니다.",
          "Inside loop there is a junction, self, that points to loop. Go in, and you are in loop again.",
        ),
        count(
          "loop",
          1,
          String.raw`type loop\self\in.txt`,
          "self 를 한 번 지나 in.txt 를 엽니다. 돌아온 곳에 그 파일이 있으니 열립니다.",
          "Through self once, then in.txt. You are back where that file is, so it opens.",
        ),
        count(
          "loop",
          3,
          String.raw`type loop\self\self\self\in.txt`,
          "세 번 지나도 같은 곳입니다. 지날 때마다 멈추고, 바꾸고, 처음부터 다시 짚습니다.",
          "Three times leads to the same place. Each time Windows stops, rewrites and starts over.",
        ),
        count(
          "loop",
          LIMIT,
          say("self 를 31번 적은 경로로 연다", "a path with self written 31 times"),
          "서른한 번까지는 열립니다. 전체 경로를 적은 정션에서 문서가 적은 한도와 같습니다.",
          "Up to thirty-one times it opens. That is the limit documented for junctions, which hold a full path.",
          true,
        ),
        count(
          "loop",
          LIMIT + 1,
          say("self 를 32번 적은 경로로 연다", "a path with self written 32 times"),
          "한 번을 더 적으면 그만둡니다. 파일은 있는데 이름을 풀지 못했다고 합니다.",
          "Once more, and Windows gives up. The file exists, but its name could not be worked out.",
          true,
        ),
        count(
          "pair",
          Infinity,
          String.raw`type a\x.txt`,
          "a 는 b 를, b 는 a 를 가리킵니다. 끝이 없으니 짧은 경로도 한도에 걸려 같은 오류가 납니다.",
          "Here a points to b and b to a. There is no end, so even a short path hits the limit.",
        ),
      ],
    },
  ];
}
