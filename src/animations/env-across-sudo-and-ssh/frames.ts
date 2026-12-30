// sudo 와 ssh 를 건너는 환경 (OS-021, CASE-734). 건너는 문마다 남기는 이름과 새로 정하는 이름이 다르다.
// 문마다의 규칙으로 변수 넷을 실제로 걸러 가며 단계를 찍는다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Gate = "sudo" | "ssh";
export type How = "kept" | "dropped" | "replaced" | "added";
export interface Row {
  name: string;
  /** 내 셸의 값. 없던 것이면 null */
  mine: string | null;
  /** 건너간 뒤의 값. 가지 않았으면 null */
  there: string | null;
  how: How;
}

export const MINE = [
  ["TOKEN", "abc"],
  ["LANG", "ko_KR.UTF-8"],
  ["PATH", "~/bin:/usr/bin"],
  ["HOME", "/home/kim"],
] as const;

/** 문이 스스로 정하는 값. sudo 는 관리자가 정한 PATH 와 root 의 집, ssh 는 건너편 컴퓨터의 것 */
const OWN: Record<Gate, Readonly<Record<string, string>>> = {
  sudo: { PATH: "/usr/bin:/sbin", HOME: "/root" },
  ssh: { PATH: "/usr/bin:/bin", HOME: "/home/dev" },
};
/** 문이 새로 적어 주는 이름: 누가 시켰는지, 어디서 접속했는지 */
const NEW: Record<Gate, readonly [string, string]> = {
  sudo: ["SUDO_USER", "kim"],
  ssh: ["SSH_CLIENT", "..."],
};
/** 그대로 건너게 두는 이름 */
const PASSES = /^(LANG|LC_\w+)$/;

/** 변수 넷이 문을 건넌 결과. named 는 이름을 적어 꼭 건네라고 한 것이다 */
export function across(gate: Gate, named: readonly string[] = []): readonly Row[] {
  const rows = MINE.map(([name, mine]): Row => {
    const own = OWN[gate][name];
    if (own) return { name, mine, there: own, how: "replaced" };
    if (PASSES.test(name) || named.includes(name)) return { name, mine, there: mine, how: "kept" };
    return { name, mine, there: null, how: "dropped" };
  });
  const [name, there] = NEW[gate];
  return [...rows, { name, mine: null, there, how: "added" }];
}

export interface GateState {
  view: "gate";
  gate: Gate;
  command: string;
  rows: readonly Row[];
  /** 지금까지 문을 건넌 줄의 수 */
  passed: number;
  done: boolean;
}

export interface LineState {
  view: "line";
  /** 내가 친 줄의 낱말들 */
  typed: readonly string[];
  /** 내 셸이 직접 처리한 낱말의 자리 */
  mine: readonly number[];
  /** sudo 가 받은 낱말들. 아직이거나 띄우지 못했으면 비어 있다 */
  sent: readonly string[];
  end: { text: string; ok: boolean } | null;
}

export type CrossState = GateState | LineState;

export const describe = (s: CrossState): string =>
  s.view === "gate"
    ? [
        s.command,
        ...s.rows
          .slice(0, s.passed)
          .map(({ name, there }) => (there === null ? `${name} stays here` : `${name}=${there}`)),
        ...(s.done ? ["all across"] : []),
      ].join(" | ")
    : [
        s.typed.join(" "),
        `sudo gets ${s.sent.join(" ") || "nothing yet"}`,
        ...(s.end ? [s.end.text] : []),
      ].join(" | ");

export function scenarios(locale: Locale): Scenario<CrossState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const gate = (
    which: Gate,
    command: string,
    passed: number,
    ko: string,
    en: string,
    { named = [], done = false }: { named?: readonly string[]; done?: boolean } = {},
  ): Frame<CrossState> => {
    const rows = across(which, named);
    return {
      state: {
        view: "gate",
        gate: which,
        command,
        rows,
        passed: done ? rows.length : passed,
        done,
      },
      caption: say(ko, en),
    };
  };
  const line = (part: Partial<LineState>, ko: string, en: string): Frame<CrossState> => ({
    state: { view: "line", typed: [], mine: [], sent: [], end: null, ...part },
    caption: say(ko, en),
  });
  const setup = "sudo ./setup";
  const deploy = "ssh dev@server ./deploy";

  return [
    {
      label: say("sudo 로", "Through sudo"),
      frames: [
        gate(
          "sudo",
          setup,
          0,
          "내 셸에 변수 넷이 있습니다. sudo 로 명령 하나를 root 로 띄웁니다.",
          "My shell has four variables. With sudo we start one command as root.",
        ),
        gate(
          "sudo",
          setup,
          1,
          "sudo 는 환경을 새로 짭니다. TOKEN 은 건너가지 않습니다.",
          "sudo builds a fresh environment. TOKEN does not get across.",
        ),
        gate(
          "sudo",
          setup,
          2,
          "LANG 처럼 남기기로 정해 둔 이름만 그대로 갑니다.",
          "Only names it was told to keep, such as LANG, go through unchanged.",
        ),
        gate(
          "sudo",
          setup,
          3,
          "PATH 는 관리자가 정해 둔 값으로 바뀝니다. 내 ~/bin 은 빠졌습니다.",
          "PATH is replaced by a value the administrator has set. My ~/bin is gone.",
        ),
        gate(
          "sudo",
          setup,
          4,
          "HOME 은 root 의 집이 됩니다. 설정 파일을 찾는 자리도 달라집니다.",
          "HOME becomes root's home, so programs look for their settings in another place.",
        ),
        gate(
          "sudo",
          setup,
          5,
          "누가 시켰는지는 SUDO_USER 에 새로 적어 줍니다.",
          "Who asked for it is written into a new variable, SUDO_USER.",
        ),
        gate(
          "sudo",
          "sudo --preserve-env=TOKEN ./setup",
          5,
          "꼭 건네야 하면 이름을 적습니다. 규칙이 허락한 사용자만 됩니다.",
          "If it has to get across, name it. This works only for users the rules allow to do so.",
          { named: ["TOKEN"], done: true },
        ),
      ],
    },
    {
      label: say("ssh 로", "Through ssh"),
      frames: [
        gate(
          "ssh",
          deploy,
          0,
          "이번에는 다른 컴퓨터입니다. 명령은 건너편에서 새로 뜹니다.",
          "This time it is another computer. The command starts afresh on the far side.",
        ),
        gate("ssh", deploy, 1, "ssh 는 TOKEN 을 보내지 않습니다.", "ssh does not send TOKEN."),
        gate(
          "ssh",
          deploy,
          2,
          "보내는 쪽과 받는 쪽이 모두 허락한 이름만 건너갑니다. 보통 LANG 과 LC_ 뿐입니다.",
          "Only names allowed by both the sender and the receiver go: usually just LANG and LC_.",
        ),
        gate(
          "ssh",
          deploy,
          4,
          "PATH 와 HOME 은 건너편이 정합니다. 내 것과는 상관이 없습니다.",
          "PATH and HOME are decided on the far side. They have nothing to do with mine.",
        ),
        gate(
          "ssh",
          deploy,
          5,
          "어디서 접속했는지는 SSH_CLIENT 에 적어 줍니다. 내 것 가운데 간 것은 LANG 뿐입니다.",
          "Where we came from is written into SSH_CLIENT. Of my variables, only LANG got across.",
          { done: true },
        ),
      ],
    },
    {
      label: say("누가 먼저 읽나", "Who reads it first"),
      frames: [
        line(
          { typed: ["sudo", "echo", "$TOKEN"] },
          "내 셸에 TOKEN=abc 가 있습니다. 친 줄은 sudo 보다 내 셸이 먼저 읽습니다.",
          "My shell has TOKEN=abc. My shell reads the line before sudo does.",
        ),
        line(
          {
            typed: ["sudo", "echo", "$TOKEN"],
            mine: [2],
            sent: ["echo", "abc"],
            end: { text: "abc", ok: true },
          },
          "내 셸이 $TOKEN 을 abc 로 바꿔 건넵니다. 변수가 건너간 것이 아닙니다.",
          "My shell turns $TOKEN into abc and hands that over. The variable itself did not cross.",
        ),
        line(
          {
            typed: ["sudo", "sh", "-c", "'echo $TOKEN'"],
            sent: ["sh", "-c", "echo $TOKEN"],
            end: { text: say("빈 줄", "an empty line"), ok: false },
          },
          "작은따옴표 안은 그대로 갑니다. 건너편 셸에는 TOKEN 이 없어 빈 줄이 찍힙니다.",
          "Single quotes keep it as it is. The shell over there has no TOKEN and prints an empty line.",
        ),
        line(
          {
            typed: ["sudo", "echo", "hi", ">", "/etc/motd"],
            mine: [3, 4],
            end: { text: "/etc/motd: Permission denied", ok: false },
          },
          "> 로 파일을 여는 것도 내 셸입니다. 내 권한으로는 거절되고, sudo 는 뜨지도 않습니다.",
          "Opening the file for > is my shell's job too. It is refused, and sudo never even starts.",
        ),
        line(
          {
            typed: ["echo", "hi", "|", "sudo", "tee", "/etc/motd"],
            mine: [2],
            sent: ["tee", "/etc/motd"],
            end: { text: say("root 가 파일을 연다", "root opens the file"), ok: true },
          },
          "파일을 여는 일을 root 로 도는 tee 에게 맡기면 됩니다.",
          "Let tee, running as root, open the file instead.",
        ),
      ],
    },
  ];
}
