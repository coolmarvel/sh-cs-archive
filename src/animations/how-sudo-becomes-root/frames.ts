// sudo 가 root 가 되는 길 (OS-022, CASE-741): s 표시로 유효 번호 0 을 얻고, 규칙과 비밀번호를 본 뒤 번호를 모두 0 으로 바꾼다.
// 번호와 기억 시간은 우분투 26.04 의 두 sudo 에서 확인했다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 프로세스가 지닌 두 번호: 진짜(누가 띄웠나)와 유효(무엇을 할 수 있나) */
export interface Ids {
  real: number;
  effective: number;
}
export type Check = "mark" | "rule" | "password";
export interface PathState {
  view: "path";
  command: string;
  shell: Ids;
  sudo: Ids | null;
  child: Ids | null;
  /** 지금 보는 것과 지나온 것 */
  now: Check | null;
  passed: readonly Check[];
  output: string | null;
}
export type Person = "kim" | "lee" | "park";
export interface PeopleState {
  view: "people";
  way: "su" | "sudo";
  /** 떠난 사람 */
  left: Person | null;
  /** root 의 비밀번호를 몇 번째로 바꿨나 */
  changed: boolean;
}
/** 창 하나: 마지막에 친 것과 남은 기억(분) */
export interface Terminal {
  command: string | null;
  asked: boolean | null;
  left: number;
}
export interface MemoryState {
  view: "memory";
  minute: number;
  terminals: readonly [Terminal, Terminal];
}
export type SudoState = PathState | PeopleState | MemoryState;

export const KIM = 1001;
export const REMEMBER = 15;
/** root 로 돈 id 의 출력 */
const OUTPUT = "uid=0(root) gid=0(root) groups=0(root)";
export const CHECKS: readonly Check[] = ["mark", "rule", "password"];
export const PEOPLE: readonly Person[] = ["kim", "lee", "park"];

/** 파일을 띄우기: s 표시가 있으면 유효 번호가 파일의 임자가 된다 */
export const exec = (by: Ids, file: { owner: number; setuid: boolean }): Ids => ({
  real: by.real,
  effective: file.setuid ? file.owner : by.effective,
});

/** 창에서 sudo 를 쓴다: 기억이 남아 있으면 묻지 않고, 어느 쪽이든 다시 15분을 기억한다 */
export const ask = (terminal: Terminal, command: string): Terminal => ({
  command,
  asked: terminal.left <= 0,
  left: REMEMBER,
});
const wait = (terminal: Terminal, minutes: number): Terminal => ({
  command: null,
  asked: null,
  left: Math.max(0, terminal.left - minutes),
});
/** 창 1 에서 기억을 지운다: -k 는 친 창만, -K 는 모든 창 */
export const forget = (
  [one, two]: MemoryState["terminals"],
  command: "sudo -k" | "sudo -K",
): MemoryState["terminals"] => [
  { ...one, command, left: 0 },
  command === "sudo -K" ? { ...two, left: 0 } : two,
];

export const describe = (s: SudoState): string => {
  if (s.view === "path") {
    const ids = (name: string, value: Ids | null) =>
      value ? [`${name} ${value.real}/${value.effective}`] : [];
    return [
      s.command,
      ...ids("shell", s.shell),
      ...ids("sudo", s.sudo),
      ...ids("id", s.child),
      `passed ${s.passed.join(",") || "-"}`,
      ...(s.now ? [`now ${s.now}`] : []),
      ...(s.output ? [s.output] : []),
    ].join(" | ");
  }
  if (s.view === "people")
    return `${s.way} | ${s.left ? `${s.left} left` : "all here"}${s.changed ? " | new root password" : ""}`;
  return [
    `minute ${s.minute}`,
    ...s.terminals.map(
      ({ command, asked, left }, i) =>
        `terminal ${i + 1}: ${command ?? "-"}${asked === null ? "" : asked ? " asks" : " does not ask"}, ${left} left`,
    ),
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<SudoState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const path = (
    part: Partial<Omit<PathState, "view">>,
    ko: string,
    en: string,
  ): Frame<SudoState> => ({
    state: {
      view: "path",
      command: "sudo id",
      shell: { real: KIM, effective: KIM },
      sudo: null,
      child: null,
      now: null,
      passed: [],
      output: null,
      ...part,
    },
    caption: say(ko, en),
  });
  const shell: Ids = { real: KIM, effective: KIM };
  const sudo = exec(shell, { owner: 0, setuid: true });
  const root: Ids = { real: 0, effective: 0 };

  const people = (
    way: PeopleState["way"],
    left: Person | null,
    changed: boolean,
    ko: string,
    en: string,
  ): Frame<SudoState> => ({
    state: { view: "people", way, left, changed },
    caption: say(ko, en),
  });

  const blank: Terminal = { command: null, asked: null, left: 0 };
  const memory = (
    minute: number,
    terminals: MemoryState["terminals"],
    ko: string,
    en: string,
  ): Frame<SudoState> => ({ state: { view: "memory", minute, terminals }, caption: say(ko, en) });
  const m0: MemoryState["terminals"] = [ask(blank, "sudo id"), blank];
  const m5: MemoryState["terminals"] = [ask(wait(m0[0], 5), "sudo id"), blank];
  const m6: MemoryState["terminals"] = [wait(m5[0], 1), ask(blank, "sudo id")];
  const m21: MemoryState["terminals"] = [ask(wait(m6[0], 15), "sudo id"), wait(m6[1], 15)];
  const m22: MemoryState["terminals"] = [wait(m21[0], 1), ask(wait(m21[1], 1), "sudo id")];
  const m23 = forget([wait(m22[0], 1), wait(m22[1], 1)], "sudo -k");
  const m24 = forget([wait(m23[0], 1), wait(m23[1], 1)], "sudo -K");

  return [
    {
      label: say("명령 하나의 길", "One command's path"),
      frames: [
        path(
          {},
          "kim 의 셸은 번호가 1001 입니다. 셸이 띄우는 것도 보통은 1001 입니다.",
          "kim's shell carries the number 1001. What it starts normally carries 1001 too.",
        ),
        path(
          { sudo, now: "mark" },
          "sudo 파일은 임자가 root 이고 s 표시가 있어, 누가 띄워도 유효 번호가 0 입니다.",
          "The file sudo is owned by root and has the s mark, so its effective number is 0.",
        ),
        path(
          { sudo, passed: ["mark"], now: "rule" },
          "먼저 규칙 파일을 읽습니다. 진짜 번호가 1001 이니 kim 이 불렀다는 것을 압니다.",
          "It reads the rule file first. The real number, still 1001, says that kim is asking.",
        ),
        path(
          { sudo, passed: ["mark", "rule"], now: "password" },
          "그 자리에 앉은 사람이 kim 인지 확인하려고 kim 의 비밀번호를 묻습니다.",
          "To check that it really is kim at the keyboard, it asks for kim's own password.",
        ),
        path(
          { sudo, passed: CHECKS, child: root, output: OUTPUT },
          "모두 맞으면 번호를 전부 0 으로 바꾼 자식을 만들고, 거기서 id 를 띄웁니다.",
          "If all is well it makes a child with every number set to 0 and runs id there.",
        ),
        path(
          { passed: CHECKS, output: OUTPUT },
          "id 가 끝나면 sudo 도 끝납니다. 셸은 처음부터 끝까지 1001 이었습니다.",
          "When id ends, sudo ends too. The shell was 1001 from start to finish.",
        ),
      ],
    },
    {
      label: say("su 와 sudo", "su versus sudo"),
      frames: [
        people(
          "su",
          null,
          false,
          "su 는 root 의 비밀번호를 묻습니다. 셋이 쓰려면 셋이 같은 비밀번호를 알아야 합니다.",
          "su asks for root's password. For three people to use it, all three must know the same one.",
        ),
        people(
          "su",
          "park",
          false,
          "park 이 팀을 떠났습니다. 그런데 root 의 비밀번호는 여전히 알고 있습니다.",
          "park has left the team, but still knows root's password.",
        ),
        people(
          "su",
          "park",
          true,
          "비밀번호를 바꾸고, 남은 두 사람에게 새것을 다시 알려야 합니다.",
          "So the password must be changed, and the new one handed to the two who stay.",
        ),
        people(
          "sudo",
          null,
          false,
          "sudo 는 부른 사람의 비밀번호를 묻습니다. root 의 비밀번호는 아무도 몰라도 됩니다.",
          "sudo asks for the caller's own password. Nobody needs to know root's.",
        ),
        people(
          "sudo",
          "park",
          false,
          "park 이 떠나면 그룹에서 빼고 열린 로그인을 끝냅니다. 남은 사람은 그대로입니다.",
          "When park leaves, take park out of the group and end open logins. Nothing changes for the others.",
        ),
      ],
    },
    {
      label: say("다시 묻지 않는 동안", "While it does not ask"),
      frames: [
        memory(
          0,
          m0,
          "창 1 에서 처음 쓰면 비밀번호를 묻습니다. 맞으면 15분 동안 기억합니다.",
          "The first use in window 1 asks for the password. If correct, it is remembered for 15 minutes.",
        ),
        memory(
          5,
          m5,
          "5분 뒤에는 묻지 않습니다. 쓸 때마다 기억이 다시 15분으로 찹니다.",
          "Five minutes later it does not ask. Each use fills the memory back up to 15 minutes.",
        ),
        memory(
          6,
          m6,
          "창 2 에서는 다시 묻습니다. 기억은 창마다 따로입니다.",
          "Window 2 asks again. Every window has a memory of its own.",
        ),
        memory(
          21,
          m21,
          "창 1 을 15분 넘게 쉬었더니 기억이 사라져 다시 묻습니다.",
          "Window 1 rested for over 15 minutes. The memory is gone, so it asks again.",
        ),
        memory(
          22,
          m22,
          "창 2 도 15분이 지나 다시 묻습니다. 이제 두 창이 모두 기억합니다.",
          "Window 2 has passed 15 minutes too, so it asks again. Now both windows remember.",
        ),
        memory(
          23,
          m23,
          "sudo -k 는 친 창의 기억만 지웁니다. 창 2 에서는 아직 묻지 않습니다.",
          "sudo -k wipes only the window it is typed in. Window 2 would still not ask.",
        ),
        memory(
          24,
          m24,
          "자리를 비울 때는 sudo -K 를 칩니다. 모든 창의 기억이 지워집니다.",
          "Before you leave your desk, type sudo -K. It wipes the memory of every window.",
        ),
      ],
    },
  ];
}
