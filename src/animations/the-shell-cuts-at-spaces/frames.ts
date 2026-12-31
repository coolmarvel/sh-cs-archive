// 셸은 빈칸에서 끊는다 (OS-026): 친 줄을 낱말로 나누고, 따옴표가 빈칸을 지키고, 틈 없이 붙은 조각은 한 낱말이 된다.
// 낱말은 셸의 모형(shell.ts)이 실제로 나눈 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { bare, typed } from "./shell";

export const PLAIN = "cp my file.txt backup";
export const QUOTED = 'cp "my file.txt" backup';
export const NAME = "my file.txt";
/** 같은 이름을 적는 세 방법 */
export const WAYS = [`"${NAME}"`, 'my" "file.txt', "my\\ file.txt"] as const;

export interface CutState {
  kind: "cut";
  quoted: boolean;
  /** 셸이 읽은 글자의 수 */
  upto: number;
  /** cp 가 일을 했나 */
  ran: boolean;
}
export const lineOf = (s: CutState) => (s.quoted ? QUOTED : PLAIN);
/** 여기까지 읽고 끊은 낱말. 끝나지 않은 따옴표나 낱말은 아직 세지 않는다 */
export function wordsOf(s: CutState): string[] {
  const line = lineOf(s);
  const ended = s.upto === line.length || line[s.upto - 1] === " " || line[s.upto] === " ";
  return s.upto && ended ? bare(typed(line.slice(0, s.upto))) : bare(typed(line.slice(0, 3)));
}

export interface StickState {
  kind: "stick";
  /** 셸이 읽은 줄의 수 */
  tried: number;
  same: boolean;
}

export type WordsState = CutState | StickState;

export function describe(s: WordsState): string {
  if (s.kind === "stick") {
    const got = WAYS.slice(0, s.tried).map((way) => bare(typed(way)).join(" / "));
    return `${got.join(", ") || WAYS.join("  ")}${s.same ? " (same)" : ""}`;
  }
  const words = s.upto ? wordsOf(s) : [];
  return `${words.map((word) => `[${word}]`).join(" ") || lineOf(s)}${s.ran ? (s.quoted ? " copied" : " not found") : ""}`;
}

export function scenarios(locale: Locale): Scenario<WordsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const cut = (quoted: boolean, upto: number, caption: string, ran = false): Frame<WordsState> => ({
    state: { kind: "cut", quoted, upto, ran },
    caption,
  });
  const plain = [
    cut(
      false,
      0,
      say(
        "이름이 my file.txt 인 파일을 backup 폴더에 복사하려고 한 줄을 칩니다.",
        "To copy a file named my file.txt into the folder backup, you type one line.",
      ),
    ),
    cut(
      false,
      3,
      say(
        "셸은 왼쪽부터 읽다가 빈칸을 만나면 끊습니다. 첫 낱말은 cp 입니다.",
        "The shell reads from the left and cuts when it meets a space. The first word is cp.",
      ),
    ),
    cut(
      false,
      6,
      say(
        "이어 읽다가 또 빈칸을 만납니다. 둘째 낱말은 my 입니다.",
        "It reads on and meets another space. The second word is my.",
      ),
    ),
    cut(
      false,
      15,
      say(
        "my file.txt 가 한 이름이라는 것을 셸은 모릅니다. file.txt 도 따로 끊습니다.",
        "The shell cannot know that my file.txt is one name. It cuts file.txt off as well.",
      ),
    ),
    cut(
      false,
      PLAIN.length,
      say(
        "줄이 끝나 낱말은 넷입니다. 맨 앞이 명령의 이름이고 나머지 셋이 인자입니다.",
        "The line ends with four words. The first is the command's name, the other three are arguments.",
      ),
    ),
    cut(
      false,
      PLAIN.length,
      say(
        "cp 는 my 와 file.txt 라는 파일 둘을 찾습니다. 둘 다 없습니다.",
        "cp looks for two files, my and file.txt. Neither exists.",
      ),
      true,
    ),
  ];
  const quoted = [
    cut(
      true,
      0,
      say("이번에는 이름을 큰따옴표로 감쌉니다.", "This time, wrap the name in double quotes."),
    ),
    cut(
      true,
      4,
      say(
        "따옴표를 만난 셸은 짝이 나올 때까지 빈칸에서 끊지 않습니다.",
        "Once the shell meets a quote mark, it stops cutting at spaces until the matching one.",
      ),
    ),
    cut(
      true,
      16,
      say(
        "안의 빈칸은 글자로 남았습니다. my file.txt 가 한 낱말입니다.",
        "The space inside stayed a character. my file.txt is one word.",
      ),
    ),
    cut(
      true,
      QUOTED.length,
      say(
        "낱말은 셋입니다. 할 일을 마친 따옴표는 지워져 cp 에게 가지 않습니다.",
        "Three words. The quote marks have done their job, so they are removed and never reach cp.",
      ),
    ),
    cut(
      true,
      QUOTED.length,
      say(
        "cp 는 인자 둘을 받아 my file.txt 를 backup 에 복사합니다.",
        "cp gets two arguments and copies my file.txt into backup.",
      ),
      true,
    ),
  ];
  const stick = (tried: number, caption: string, same = false): Frame<WordsState> => ({
    state: { kind: "stick", tried, same },
    caption,
  });
  const sticks = [
    stick(
      0,
      say(
        "같은 이름을 세 가지로 적었습니다. 따옴표나 역슬래시의 자리가 저마다 다릅니다.",
        "The same name, typed three ways. The quoting sits in a different place each time.",
      ),
    ),
    stick(
      1,
      say(
        "이름 전체를 감싼 줄입니다. 안의 빈칸에서 끊지 않아 한 낱말입니다.",
        "Here the whole name is wrapped. The space inside does not cut, so it is one word.",
      ),
    ),
    stick(
      2,
      say(
        "빈칸 하나만 감싸도 됩니다. 사이에 끊는 빈칸이 없으니 세 조각이 한 낱말로 붙습니다.",
        "Wrapping just the space is enough. No bare space lies between the three pieces, so they are one word.",
      ),
    ),
    stick(
      3,
      say(
        "역슬래시는 바로 뒤의 한 글자를 지킵니다. 빈칸 앞에 하나 적습니다.",
        "A backslash protects the one character after it. Put one before the space.",
      ),
    ),
    stick(
      3,
      say(
        "세 줄 모두 같은 낱말이 됩니다. 프로그램은 어떻게 적었는지 알 수 없습니다.",
        "All three lines become the same word. The program cannot tell which way it was typed.",
      ),
      true,
    ),
  ];
  return [
    { label: say("빈칸에서 끊기", "Cutting at spaces"), frames: plain },
    { label: say("따옴표로 감싸면", "Wrapped in quotes"), frames: quoted },
    { label: say("붙은 조각은 한 낱말", "Pieces that touch"), frames: sticks },
  ];
}
