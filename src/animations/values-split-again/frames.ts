// 변수를 펼치면 다시 나뉜다 (OS-026): 값에 든 빈칸이 끊는 자리가 되고, 큰따옴표가 그것을 막고, 빈 값은 낱말째 사라진다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { bare, cut, filled, show, typed, type Shell } from "../the-shell-cuts-at-spaces/shell";

export const FILE = "my file.txt";
export const FOLDER = [FILE, "my", "file.txt"] as const;

export interface RemoveState {
  kind: "remove";
  quoted: boolean;
  /** 0 친 줄, 1 낱말로 나눔, 2 값을 넣음, 3 다시 끊음, 4 rm 이 지움 */
  step: 0 | 1 | 2 | 3 | 4;
}
export const lineOf = (s: { quoted: boolean }) => (s.quoted ? 'rm "$file"' : "rm $file");
const SHELL: Shell = { vars: { file: FILE } };
/** 이 단계의 낱말들. 값을 넣기까지는 따옴표가 보인다 */
export function wordsOf(s: RemoveState): string[] {
  const words = typed(lineOf(s));
  if (s.step < 2) return words.map(show);
  const full = filled(words, SHELL);
  return s.step === 2 ? full.map(show) : bare(cut(full));
}
export const goneOf = (s: RemoveState) => (s.step === 4 ? wordsOf(s).slice(1) : []);

export interface AskState {
  kind: "ask";
  quoted: boolean;
  /** 0 친 줄, 1 값을 넣음, 2 [ 가 견줌 */
  step: 0 | 1 | 2;
}
export const askLine = (s: { quoted: boolean }) =>
  s.quoted ? '[ "$answer" = yes ]' : "[ $answer = yes ]";
/** 값이 없는 answer 를 넣은 뒤 [ 가 받는 것 */
export const askWords = (s: AskState): string[] => {
  const words = typed(askLine(s));
  return s.step === 0 ? words.map(show) : bare(cut(filled(words, {})));
};

export type SplitState = RemoveState | AskState;

export function describe(s: SplitState): string {
  const words = s.kind === "remove" ? wordsOf(s) : askWords(s);
  const end =
    s.kind === "remove"
      ? s.step === 4
        ? ` removed ${goneOf(s).join(", ")}`
        : ""
      : s.step === 2
        ? s.quoted
          ? " no"
          : " error"
        : "";
  return `${words.map((word) => `[${word}]`).join(" ")}${end}`;
}

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const remove = (
    quoted: boolean,
    step: RemoveState["step"],
    caption: string,
  ): Frame<SplitState> => ({ state: { kind: "remove", quoted, step }, caption });
  const bareWord = [
    remove(
      false,
      0,
      say(
        "변수 file 에 지울 파일의 이름을 담았습니다. 이름에는 빈칸이 있습니다.",
        "The variable file holds the name of the file to delete. The name has a space in it.",
      ),
    ),
    remove(
      false,
      1,
      say(
        "셸은 먼저 친 줄을 끊습니다. 낱말은 rm 과 $file 둘입니다.",
        "First the shell cuts the typed line. There are two words, rm and $file.",
      ),
    ),
    remove(
      false,
      2,
      say(
        "그다음 $file 자리에 값을 넣습니다. 값 속의 빈칸도 함께 들어옵니다.",
        "Then it puts the value in place of $file. The space inside the value comes along.",
      ),
    ),
    remove(
      false,
      3,
      say(
        "따옴표가 없으니 값에서 온 빈칸에서 한 번 더 끊습니다. 낱말이 셋이 됩니다.",
        "There are no quotes, so it cuts once more, at the space from the value. Now there are three words.",
      ),
    ),
    remove(
      false,
      4,
      say(
        "rm 은 my 와 file.txt 를 지웠습니다. 지우려던 파일은 그대로 있습니다.",
        "rm deleted my and file.txt. The file you meant to delete is still there.",
      ),
    ),
  ];
  const quoted = [
    remove(
      true,
      1,
      say(
        "이번에는 $file 을 큰따옴표로 감쌉니다. 낱말은 똑같이 둘입니다.",
        "This time $file is in double quotes. There are still two words.",
      ),
    ),
    remove(
      true,
      2,
      say(
        "큰따옴표 안에서도 $file 은 값으로 바뀝니다.",
        "Inside double quotes, $file still turns into its value.",
      ),
    ),
    remove(
      true,
      3,
      say(
        "따옴표 안에 들어온 빈칸에서는 끊지 않습니다. 따옴표만 지워집니다.",
        "A space that lands inside the quotes does not cut. Only the quote marks are removed.",
      ),
    ),
    remove(
      true,
      4,
      say(
        "rm 은 my file.txt 하나를 받아 그 파일을 지웁니다.",
        "rm gets one name, my file.txt, and deletes that file.",
      ),
    ),
  ];
  const ask = (isQuoted: boolean, step: AskState["step"], caption: string): Frame<SplitState> => ({
    state: { kind: "ask", quoted: isQuoted, step },
    caption,
  });
  const asks = [
    ask(
      false,
      0,
      say(
        "대답이 yes 인지 묻는 줄입니다. 그런데 answer 가 비어 있습니다.",
        "This line asks whether the answer is yes. But answer is empty.",
      ),
    ),
    ask(
      false,
      1,
      say(
        "빈 값을 넣으니 낱말에 남은 것이 없습니다. 셸은 그 낱말을 없앱니다.",
        "With an empty value put in, nothing is left of the word. The shell drops the word itself.",
      ),
    ),
    ask(
      false,
      2,
      say(
        "[ 는 = yes ] 만 받습니다. 무엇을 yes 와 견줄지 몰라 오류를 냅니다.",
        "[ gets only = yes ]. It does not know what to compare with yes, so it reports an error.",
      ),
    ),
    ask(
      true,
      1,
      say(
        "큰따옴표로 감싸면 비어 있어도 낱말은 남습니다. 길이가 0인 낱말입니다.",
        "In double quotes the word stays even when it is empty. It is a word of length zero.",
      ),
    ),
    ask(
      true,
      2,
      say(
        "[ 는 빈 글과 yes 를 견주어 다르다고 답합니다. 오류가 아닙니다.",
        "[ compares the empty text with yes and answers that they differ. That is not an error.",
      ),
    ),
  ];
  return [
    { label: say("값에 든 빈칸", "A space in the value"), frames: bareWord },
    { label: say("큰따옴표 안에서", "Inside double quotes"), frames: quoted },
    { label: say("빈 값은 사라진다", "An empty value vanishes"), frames: asks },
  ];
}
