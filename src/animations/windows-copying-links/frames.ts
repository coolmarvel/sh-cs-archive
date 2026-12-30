// 링크가 든 폴더 베끼기 (OS-025, CASE-770): 정션을 만난 프로그램은 속까지 베끼거나, 정션째 베끼거나, 건너뛴다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 베낀 쪽에 생긴 link: 속까지 든 보통 폴더, 정션, 빈 폴더, 없음 */
export type Copied = "folder" | "junction" | "empty" | "skipped";
type Note = { text: string; bad: boolean } | null;
export interface CopyState {
  kind: "copy";
  bar: string;
  /** 명령이 아니라 탐색기에서 하는 일 */
  plain: boolean;
  to: string;
  /** 보내는 폴더가 남아 있나. 옮기면 사라진다 */
  stays: boolean;
  /** 지금 정션을 만났나, 대상 속에 들어가 있나 */
  now: null | "link" | "inside";
  file: boolean;
  copy: Copied | null;
  note: Note;
}
export interface LoopState {
  kind: "loop";
  bar: string;
  to: string;
  /** 지금까지 베낀 파일의 이름. 다 적지 못하면 all 에 모두 몇 개인지 */
  names: string[];
  all: number | null;
  going: boolean;
  note: Note;
}
export type CopyLinksState = CopyState | LoopState;

/** robocopy /e 에 붙인 옵션이 정션을 어떻게 다루나 (윈도우 10 22H2 에서 잰 것) */
export const byOption = (option: "" | "/sj" | "/xj"): Copied =>
  option === "/sj" ? "junction" : option === "/xj" ? "skipped" : "folder";
/** 제 폴더를 가리키는 정션을 따라 들어갈 수 있는 수 */
export const LIMIT = 31;
/** 고리를 따라 들어가며 베낀 파일의 이름: 들어가지 않은 것까지 LIMIT + 1 개 */
export const loopNames = (entered: number): string[] =>
  Array.from({ length: Math.min(entered, LIMIT) + 1 }, (_, i) => `${"self\\".repeat(i)}a.txt`);

export const describe = (s: CopyLinksState): string =>
  s.kind === "copy"
    ? [s.bar, s.to, `src ${s.stays}`, s.now ?? "-", `a.txt ${s.file}`, s.copy ?? "-"].join(" | ")
    : [s.bar, s.to, ...s.names, s.all ?? "-", s.going, s.note?.text ?? "-"].join(" | ");

export function scenarios(locale: Locale): Scenario<CopyLinksState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const good = (ko: string, en: string): Note => ({ text: say(ko, en), bad: false });
  const bad = (ko: string, en: string): Note => ({ text: say(ko, en), bad: true });
  const copy = (
    state: Pick<CopyState, "bar" | "to"> & Partial<CopyState>,
    ko: string,
    en: string,
  ): Frame<CopyLinksState> => ({
    state: {
      kind: "copy",
      plain: false,
      stays: true,
      now: null,
      file: false,
      copy: null,
      note: null,
      ...state,
    },
    caption: say(ko, en),
  });
  const loop = (
    state: Pick<LoopState, "bar" | "to" | "names"> & Partial<LoopState>,
    ko: string,
    en: string,
  ): Frame<CopyLinksState> => ({
    state: { kind: "loop", all: null, going: false, note: null, ...state },
    caption: say(ko, en),
  });

  const plainCopy = { bar: String.raw`> robocopy C:\src C:\out /e`, to: String.raw`C:\out` };
  const paste = {
    bar: say(
      String.raw`탐색기에서 src 를 복사해 C:\out 에 붙여 넣기`,
      String.raw`copy src in File Explorer, paste into C:\out`,
    ),
    plain: true,
    to: String.raw`C:\out\src`,
  };
  const round = { bar: String.raw`> robocopy C:\loop C:\out /e`, to: String.raw`C:\out` };

  return [
    {
      label: say("셋 가운데 하나", "One of three ways"),
      frames: [
        copy(
          { bar: String.raw`> dir C:\src`, to: String.raw`C:\out` },
          String.raw`C:\src 에는 a.txt 와 C:\store 를 가리키는 정션이 있습니다. 이 폴더를 통째로 베낍니다.`,
          String.raw`C:\src holds a.txt and a junction to C:\store. We are going to copy the whole folder.`,
        ),
        copy(
          { ...plainCopy, now: "inside", file: true },
          String.raw`a.txt 를 베낀 다음 정션을 만납니다. robocopy 는 멈추지 않고 C:\store 속까지 갑니다.`,
          String.raw`After copying a.txt it meets the junction. robocopy does not stop but goes on into C:\store.`,
        ),
        copy(
          {
            ...plainCopy,
            file: true,
            copy: byOption(""),
            note: good("속까지 베꼈다", "what is inside was copied"),
          },
          "베낀 쪽의 link 는 정션이 아니라 보통 폴더입니다. big.txt 도 하나 더 생겼습니다.",
          "The link on the copied side is an ordinary folder, not a junction. There is a second big.txt now.",
        ),
        copy(
          {
            bar: String.raw`> robocopy C:\src C:\out2 /e /sj`,
            to: String.raw`C:\out2`,
            file: true,
            copy: byOption("/sj"),
            note: good("정션째 베꼈다", "the junction itself was copied"),
          },
          String.raw`/sj 를 붙이면 들어가지 않고 정션째 베낍니다. 새 정션도 C:\store 를 가리킵니다.`,
          String.raw`With /sj it does not go in but copies the junction itself. The new one points to C:\store too.`,
        ),
        copy(
          {
            bar: String.raw`> robocopy C:\src C:\out3 /e /xj`,
            to: String.raw`C:\out3`,
            file: true,
            copy: byOption("/xj"),
            note: good("정션은 건너뛰었다", "the junction was skipped"),
          },
          "/xj 를 붙이면 정션을 건너뜁니다. 셋 가운데 무엇을 할지는 프로그램과 옵션이 정합니다.",
          "With /xj it skips the junction. Which of the three happens depends on the program and its options.",
        ),
      ],
    },
    {
      label: say("탐색기로 베끼면", "Copying in File Explorer"),
      frames: [
        copy(
          paste,
          "같은 폴더를 이번에는 탐색기로 베낍니다. 속까지 들어갈지, 정션째 베낄지 지켜봅니다.",
          "This time we copy the same folder in File Explorer. Will it go inside or copy the junction?",
        ),
        copy(
          { ...paste, now: "link", file: true },
          "a.txt 는 보통 때처럼 베꼈습니다. 이제 정션 link 의 차례입니다.",
          "The file a.txt is copied as usual. Next comes the junction, link.",
        ),
        copy(
          {
            ...paste,
            file: true,
            copy: "empty",
            note: bad("빈 폴더만 생겼다", "only an empty folder"),
          },
          "link 라는 빈 폴더만 생겼습니다. 속은 베끼지 않았는데 오류도 알림도 없습니다.",
          "All we get is an empty folder called link. Nothing inside was copied, yet there is no error.",
        ),
        copy(
          {
            bar: say(
              String.raw`탐색기에서 src 를 잘라 내 C:\new 에 붙여 넣기`,
              String.raw`cut src in File Explorer, paste into C:\new`,
            ),
            plain: true,
            to: String.raw`C:\new\src`,
            stays: false,
            file: true,
            copy: "junction",
            note: good("정션 그대로 옮겼다", "the junction moved as it is"),
          },
          "같은 드라이브 안에서 옮길 때는 다릅니다. 베끼지 않고 자리만 바꾸니 정션도 그대로입니다.",
          "Moving it on the same drive is different. Only its place changes, so the junction stays a junction.",
        ),
      ],
    },
    {
      label: say("제자리로 돌아오는 정션", "A junction that leads back"),
      frames: [
        loop(
          { bar: String.raw`> dir C:\loop`, to: String.raw`C:\out`, names: [] },
          String.raw`self 는 제가 든 폴더 C:\loop 를 도로 가리키는 정션입니다. 이 폴더를 통째로 베낍니다.`,
          String.raw`Here self is a junction that points back to C:\loop, the folder it is in. We copy that folder.`,
        ),
        loop(
          { ...round, names: loopNames(0), going: true },
          String.raw`a.txt 를 베끼고 self 로 들어갑니다. 들어가 보니 다시 C:\loop 입니다.`,
          String.raw`It copies a.txt and goes into self. Inside, it is back in C:\loop.`,
        ),
        loop(
          { ...round, names: loopNames(1), going: true },
          "거기에도 a.txt 와 self 가 있습니다. a.txt 를 또 베끼고 self 로 또 들어갑니다.",
          "There is an a.txt and a self there too. It copies a.txt once more and goes in once more.",
        ),
        loop(
          { ...round, names: loopNames(2), going: true },
          "프로그램은 같은 폴더인 줄 모릅니다. 이름이 한 겹씩 길어지며 a.txt 가 계속 쌓입니다.",
          "The program does not know it is the same folder. The names get longer and a.txt piles up.",
        ),
        loop(
          {
            ...round,
            names: loopNames(2),
            all: loopNames(LIMIT).length,
            note: bad(
              "시스템이 파일의 이름을 결정할 수 없습니다.",
              "The name of the file cannot be resolved by the system.",
            ),
          },
          `${LIMIT}번 들어간 뒤에야 오류 1921이 납니다. a.txt 는 ${loopNames(LIMIT).length}개가 되었고, 30초마다 다시 해 봅니다.`,
          `Only after going in ${LIMIT} times does it get error 1921. There are ${loopNames(LIMIT).length} of a.txt, and it retries every 30 seconds.`,
        ),
        loop(
          {
            bar: String.raw`> robocopy C:\loop C:\out2 /e /xj`,
            to: String.raw`C:\out2`,
            names: loopNames(0),
            note: good("파일 하나로 끝났다", "done after one file"),
          },
          "/xj 로 정션을 건너뛰면 a.txt 하나로 끝납니다. 링크가 든 폴더는 옵션을 정하고 베낍니다.",
          "With /xj it skips the junction and ends after one a.txt. Decide on the option before you copy.",
        ),
      ],
    },
  ];
}
