// 펴는 차례 (OS-026): 친 줄 하나가 단계마다 어떤 낱말들이 되는지 아래로 쌓는다. 중괄호가 값보다 먼저라 생기는 일과, 값 속의 따옴표도 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  bare,
  cut,
  filled,
  named,
  show,
  typed,
  type Shell,
  type Word,
} from "../the-shell-cuts-at-spaces/shell";

/** bash 가 한 줄을 펴는 차례 */
export type Stage = "split" | "brace" | "value" | "again" | "names" | "quotes";
export interface Shown {
  text: string;
  /** 어디에서 왔나: 친 줄, 변수의 값, 폴더의 이름 */
  from: "line" | "value" | "folder";
}

/** 두 수 사이를 늘어놓는 중괄호만. 안에 수가 아닌 것이 있으면 그대로 둔다 */
export const braced = (words: readonly Word[]): Word[] =>
  words.flatMap((word) => {
    const [, from, to] = /^\{(\d+)\.\.(\d+)\}$/.exec(show(word)) ?? [];
    if (!from) return [word];
    const count = Number(to) - Number(from) + 1;
    return Array.from({ length: count }, (_, i) => [{ char: String(Number(from) + i) }]);
  });

/** 한 줄이 단계마다 어떤 낱말들이 되나 */
export function stagesOf(line: string, shell: Shell = {}): Record<Stage, Shown[]> {
  const split = typed(line);
  const brace = braced(split);
  const value = filled(brace, shell);
  const again = cut(value);
  const names = named(again, shell);
  const look = (words: readonly Word[], text = show) =>
    words.map((word): Shown => {
      const found = words.length > 0 && names.includes(word) && !again.includes(word);
      const from = found ? "folder" : word.some((letter) => letter.value) ? "value" : "line";
      return { text: text(word), from };
    });
  return {
    split: look(split),
    brace: look(brace),
    value: look(value),
    again: look(again),
    names: look(names),
    quotes: look(names, (word) => bare([word])[0]),
  };
}

export const LINES = {
  whole: { line: 'ls $opt *.txt "my dir"', rows: 5 },
  brace: { line: "echo {1..$n}", rows: 2 },
  inside: { line: 'ls -l "my dir"', rows: 3 },
} as const;

export interface OrderState {
  kind: keyof typeof LINES;
  line: string;
  shell: Shell;
  /** 지금까지 마친 단계 */
  rows: readonly Stage[];
}

export const describe = ({ line, shell, rows }: OrderState): string => {
  const all = stagesOf(line, shell);
  const done = rows.map(
    (stage) => `${stage}: ${all[stage].map(({ text }) => `[${text}]`).join(" ")}`,
  );
  return [line, ...done].join("; ");
};

export function scenarios(locale: Locale): Scenario<OrderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const order = (
    kind: OrderState["kind"],
    line: string,
    shell: Shell,
    rows: readonly Stage[],
    caption: string,
  ): Frame<OrderState> => ({ state: { kind, line, shell, rows }, caption });

  const { line } = LINES.whole;
  const shell: Shell = { vars: { opt: "-l -h" }, names: ["a.txt", "b.txt", "my dir"] };
  const stages: readonly Stage[] = ["split", "value", "again", "names", "quotes"];
  const whole = [
    say(
      "친 줄이 명령에 닿기까지 셸은 정해진 차례로 일합니다. opt 의 값은 -l -h 입니다.",
      "The shell works through a typed line in a fixed order. The value of opt is -l -h.",
    ),
    say(
      "먼저 친 줄을 빈칸에서 끊습니다. 따옴표 안의 빈칸은 남습니다. 낱말 넷입니다.",
      "First it cuts the typed line at the spaces. The space in quotes stays. That makes four words.",
    ),
    say(
      "$opt 자리에 값이 들어갑니다. 아직은 빈칸이 든 낱말 하나입니다.",
      "The value takes the place of $opt. For now it is one word with a space in it.",
    ),
    say(
      "값에서 온 빈칸에서 다시 끊습니다. 따옴표로 감싸지 않은 값이기 때문입니다.",
      "The shell cuts again, at the space that came from the value, because it was not in quotes.",
    ),
    say(
      "별표를 폴더의 이름으로 바꿉니다. 두 이름이 들어갑니다.",
      "The star is replaced by names from the folder. Two names go in.",
    ),
    say(
      "끝으로 따옴표를 지웁니다. ls 는 제 이름 뒤의 낱말 다섯을 인자로 받습니다.",
      "Last, the quotes are removed. ls gets the five words after its own name as arguments.",
    ),
  ].map((caption, i) => order("whole", line, shell, stages.slice(0, i), caption));

  const n: Shell = { vars: { n: "3" } };
  const brace = [
    order(
      "brace",
      "echo {1..3}",
      {},
      ["brace"],
      say(
        "중괄호에 두 수를 적으면 bash 가 그 사이의 수를 모두 늘어놓습니다.",
        "Put two numbers in braces, and bash writes out every number between them.",
      ),
    ),
    order(
      "brace",
      LINES.brace.line,
      n,
      [],
      say(
        "3 자리에 $n 을 적어 봅니다. n 의 값도 3이니 같은 결과를 기대합니다.",
        "Now $n stands where the 3 was. The value of n is 3, so you expect the same result.",
      ),
    ),
    order(
      "brace",
      LINES.brace.line,
      n,
      ["brace"],
      say(
        "중괄호를 펼 차례입니다. $n 은 아직 글자일 뿐 수가 아니라서 그대로 남습니다.",
        "It is the turn of the braces. $n is still just characters, not a number, so nothing changes.",
      ),
    ),
    order(
      "brace",
      LINES.brace.line,
      n,
      ["brace", "value"],
      say(
        "값을 넣을 차례에 $n 이 3이 됩니다. 중괄호를 펼 차례는 이미 지났습니다.",
        "When the values go in, $n becomes 3. But the turn of the braces has already passed.",
      ),
    ),
    order(
      "brace",
      'seq 1 "$n"',
      n,
      ["value", "quotes"],
      say(
        "수를 세는 명령 seq 에 값을 넘기면 됩니다. 1부터 3까지 한 줄에 하나씩 적습니다.",
        "Hand the value to seq, a command that counts. It writes 1 to 3, one on each line.",
      ),
    ),
  ];

  const opts: Shell = { vars: { opts: '-l "my dir"' } };
  const inside = [
    order(
      "inside",
      "ls $opts",
      opts,
      [],
      say(
        "옵션과 이름을 변수 하나에 담았습니다. 빈칸을 지키려고 값 안에 따옴표도 넣었습니다.",
        "One variable holds an option and a name. The value has quotes in it, to protect the space.",
      ),
    ),
    order(
      "inside",
      "ls $opts",
      opts,
      ["value"],
      say(
        "값이 들어갑니다. 친 줄은 이미 다 읽었으니 값 속의 따옴표는 그냥 글자입니다.",
        "The value goes in. The typed line has been read by now, so quotes in the value are just characters.",
      ),
    ),
    order(
      "inside",
      "ls $opts",
      opts,
      ["value", "again"],
      say(
        "값의 빈칸마다 끊습니다. 따옴표가 my 와 dir 사이의 빈칸을 지키지 못합니다.",
        "The shell cuts at every space in the value. The quotes do not protect the one between my and dir.",
      ),
    ),
    order(
      "inside",
      "ls $opts",
      opts,
      ["value", "again", "quotes"],
      say(
        "지우는 것도 친 줄에 있던 따옴표뿐입니다. ls 는 따옴표가 붙은 이름 둘을 찾습니다.",
        "Only quotes from the typed line are removed. ls looks for two names, each with a quote mark on it.",
      ),
    ),
    order(
      "inside",
      LINES.inside.line,
      {},
      ["split", "quotes"],
      say(
        "같은 글자를 줄에 바로 적으면 따옴표가 일합니다. ls 는 my dir 하나를 받습니다.",
        "Type the same characters into the line, and the quotes work. ls gets my dir in one piece.",
      ),
    ),
  ];
  return [
    { label: say("한 줄의 다섯 차례", "Five stages of one line"), frames: whole },
    { label: say("중괄호가 먼저", "Braces come first"), frames: brace },
    { label: say("값 속의 따옴표", "Quotes in a value"), frames: inside },
  ];
}
