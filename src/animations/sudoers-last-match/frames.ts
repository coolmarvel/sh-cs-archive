// sudoers 읽기 (OS-022, CASE-742): 위에서 아래로 모두 읽고, 맞은 줄 가운데 마지막 것이 답이다.
// 결과는 우분투 26.04 의 두 sudo 에서 확인했다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 답: 맞은 줄이 없으면 거절이다 */
export type Answer = "refuse" | "ask" | "free";
/** 규칙 한 줄, 또는 한 줄 안의 항목 하나 */
export interface Rule {
  /** 누가, 어디서, 누구로. 한 줄 안의 항목에는 없다 */
  who?: string;
  /** 무엇을 */
  what: string;
  /** 이 규칙이 맞는 명령. 모두면 ALL */
  matches: string;
  answer: Answer;
}
export interface RulesState {
  /** lee 가 친 것 */
  command: string;
  /** sudo 가 견주는 전체 경로 */
  looked: string;
  rules: readonly Rule[];
  /** 규칙이 한 줄에 적힌 항목들인가 */
  items: boolean;
  /** 지금까지 읽은 줄마다 맞았나 */
  read: readonly boolean[];
  answer: Answer;
  /** 답을 낸 줄 */
  winner: number | null;
  /** 끝까지 읽은 뒤의 결말 */
  end: string | null;
}

export const textOf = ({ who, what }: Rule) => (who ? `${who} ${what}` : what);

const hits = (rule: Rule, looked: string) => rule.matches === "ALL" || rule.matches === looked;

/** 앞의 n 줄까지 읽었을 때의 답 */
export function judge(rules: readonly Rule[], looked: string, n = rules.length) {
  const read = rules.slice(0, n).map((rule) => hits(rule, looked));
  const winner = read.lastIndexOf(true);
  return {
    read,
    winner: winner < 0 ? null : winner,
    answer: winner < 0 ? ("refuse" as const) : rules[winner].answer,
  };
}

export const describe = (s: RulesState): string =>
  [
    `lee$ ${s.command}`,
    ...s.rules.map(
      (rule, i) => `${textOf(rule)}${i < s.read.length ? (s.read[i] ? " [match]" : " [no]") : ""}`,
    ),
    `answer ${s.answer}`,
    ...(s.end ? [s.end] : []),
  ].join(" | ");

const SVC = "/usr/local/bin/svc";
const GROUP: Rule = { who: "%ops ALL=(ALL)", what: "ALL", matches: "ALL", answer: "ask" };
const NGINX: Rule = {
  who: "lee ALL=(root)",
  what: `NOPASSWD: ${SVC} nginx`,
  matches: `${SVC} nginx`,
  answer: "free",
};
const ALL: Rule = { what: "NOPASSWD: ALL", matches: "ALL", answer: "free" };
const NOT_ID: Rule = { what: "!/usr/bin/id", matches: "/usr/bin/id", answer: "refuse" };
/** 한 줄 안의 두 항목 */
const ITEMS: readonly Rule[] = [ALL, NOT_ID];

export function scenarios(locale: Locale): Scenario<RulesState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (
    rules: readonly Rule[],
    command: string,
    looked: string,
    n: number,
    end: string | null,
    ko: string,
    en: string,
  ): Frame<RulesState> => ({
    state: {
      command,
      looked,
      rules,
      items: rules === ITEMS,
      ...judge(rules, looked, n),
      end,
    },
    caption: say(ko, en),
  });
  const asked = say("맞게 치면 root 로 돈다", "runs as root once it is typed");
  const ran = say("바로 root 로 돈다", "runs as root at once");
  const refused = say("돌지 않는다", "does not run");
  const early = [NGINX, GROUP];
  const late = [GROUP, NGINX];
  const only = [NGINX];

  return [
    {
      label: say("앞에 적으면", "Written first"),
      frames: [
        frame(
          early,
          "sudo svc nginx",
          `${SVC} nginx`,
          0,
          null,
          "lee 는 그룹 ops 입니다. nginx 를 다시 띄우는 것만 묻지 않게 하려고 한 줄을 더했습니다.",
          "lee is in the group ops. A line was added so that restarting nginx needs no password.",
        ),
        frame(
          early,
          "sudo svc nginx",
          `${SVC} nginx`,
          1,
          null,
          "위에서부터 읽습니다. 첫 줄이 맞습니다. 지금까지의 답은 묻지 않음입니다.",
          "Reading starts at the top. The first line matches: so far, no question.",
        ),
        frame(
          early,
          "sudo svc nginx",
          `${SVC} nginx`,
          2,
          null,
          "맞았다고 멈추지 않습니다. 둘째 줄도 맞아 답이 덮어써집니다.",
          "A match does not stop the reading. The second line matches too and overwrites the answer.",
        ),
        frame(
          early,
          "sudo svc nginx",
          `${SVC} nginx`,
          2,
          asked,
          "마지막에 맞은 줄이 답입니다. 앞에 적은 줄은 아무 일도 하지 못했습니다.",
          "The last match is the answer. The line written first did nothing at all.",
        ),
      ],
    },
    {
      label: say("뒤에 적으면", "Written last"),
      frames: [
        frame(
          late,
          "sudo svc nginx",
          `${SVC} nginx`,
          1,
          null,
          "같은 두 줄의 차례만 바꿨습니다. 넓은 규칙이 먼저 맞습니다. 답은 물음입니다.",
          "The same two lines, swapped. The broad rule matches first: so far, ask.",
        ),
        frame(
          late,
          "sudo svc nginx",
          `${SVC} nginx`,
          2,
          ran,
          "좁은 규칙이 나중에 맞아 답이 됩니다. 비밀번호를 묻지 않습니다.",
          "The narrow rule matches later and becomes the answer. No password is asked.",
        ),
        frame(
          late,
          "sudo svc mysql",
          `${SVC} mysql`,
          1,
          null,
          "이번에는 mysql 입니다. 첫 줄은 모든 명령이니 맞습니다.",
          "Now mysql instead. The first line covers every command, so it matches.",
        ),
        frame(
          late,
          "sudo svc mysql",
          `${SVC} mysql`,
          2,
          asked,
          "둘째 줄은 nginx 만이라 맞지 않습니다. 첫 줄의 답이 그대로 남습니다.",
          "The second line covers nginx only, so it does not match. The first answer stands.",
        ),
      ],
    },
    {
      label: say("빼기로 막으면", "Blocking by exception"),
      frames: [
        frame(
          ITEMS,
          "sudo id",
          "/usr/bin/id",
          2,
          refused,
          "모두 허락하고 id 만 뺀 줄입니다. 한 줄 안에서도 뒤의 것이 이겨 거절됩니다.",
          "One line allows all and excludes id. Inside a line the later item wins too: refused.",
        ),
        frame(
          ITEMS,
          "sudo ~/myid",
          "/home/lee/myid",
          2,
          ran,
          "그런데 id 를 다른 이름으로 베끼면 빼기에 걸리지 않습니다.",
          "But copy id under another name, and the exception no longer matches.",
        ),
        frame(
          ITEMS,
          "sudo sh -c id",
          "/usr/bin/sh -c id",
          2,
          ran,
          "셸을 거쳐도 됩니다. sudo 가 견주는 것은 sh 뿐입니다.",
          "Going through a shell works as well. All that sudo compares is sh.",
        ),
        frame(
          only,
          "sudo sh -c id",
          "/usr/bin/sh -c id",
          1,
          refused,
          "그래서 막을 것이 아니라 허락할 것을 적습니다. 적히지 않은 명령은 거절입니다.",
          "So list what is allowed, not what is forbidden. A command not listed is refused.",
        ),
        frame(
          only,
          "sudo svc nginx",
          `${SVC} nginx`,
          1,
          ran,
          "꼭 필요한 명령 하나만, 전체 경로와 인자까지 적은 규칙이 가장 단단합니다.",
          "The firmest rule names one command that is needed, with its full path and arguments.",
        ),
      ],
    },
  ];
}
