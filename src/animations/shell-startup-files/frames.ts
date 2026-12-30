// 셸이 시작할 때 읽는 파일 (OS-021, CASE-733). 로그인 셸인지, 대화형인지에 따라 읽는 파일이 다르다.
// 우분투의 파일이 서로를 부르는 관계를 그대로 두고, 셸을 띄우는 길마다 읽는 차례를 실제로 만든다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type FileName =
  "/etc/profile" | "/etc/bash.bashrc" | "~/.bash_profile" | "~/.profile" | "~/.bashrc";

/** 셸을 띄우는 길: 로그인, 셸 안에서 하나 더, 스크립트, ssh 로 명령 하나 */
export type Kind = "login" | "inner" | "script" | "remote";
/** ~/.bash_profile: 없음, 저만 있음, 안에서 ~/.profile 을 부름 */
export type Extra = "none" | "alone" | "calls";

export interface Read {
  file: FileName;
  /** 이 파일을 불러 읽은 파일. 없으면 bash 가 직접 읽었다 */
  by: FileName | null;
  /** 첫머리에서 돌아갔다 */
  half: boolean;
}

/** 길마다 읽는 파일과 차례 */
export function reads(kind: Kind, extra: Extra = "none"): readonly Read[] {
  const read = (file: FileName, by: FileName | null = null, half = false): Read => ({
    file,
    by,
    half,
  });
  if (kind === "script") return [];
  if (kind !== "login") {
    const half = kind === "remote";
    return [read("/etc/bash.bashrc", null, half), read("~/.bashrc", null, half)];
  }
  const system = [read("/etc/profile"), read("/etc/bash.bashrc", "/etc/profile")];
  const own = (by: FileName | null) => [read("~/.profile", by), read("~/.bashrc", "~/.profile")];
  if (extra === "none") return [...system, ...own(null)];
  return [...system, read("~/.bash_profile"), ...(extra === "calls" ? own("~/.bash_profile") : [])];
}

/** 셸이 갖게 된 것. PATH 의 ~/bin 은 물려받을 수도 있지만 별칭은 읽어야만 생긴다 */
export interface Gains {
  bin: "read" | "inherited" | null;
  ll: "read" | null;
}

export const gains = (read: readonly Read[], inherits: boolean): Gains => {
  const whole = (file: FileName) => read.some((r) => r.file === file && !r.half);
  return {
    bin: whole("~/.profile") ? "read" : inherits ? "inherited" : null,
    ll: whole("~/.bashrc") ? "read" : null,
  };
};

export interface StartState {
  /** 셸을 띄운 말 */
  start: string;
  extra: Extra;
  read: readonly Read[];
  /** 방금 읽은 것이 있나 */
  now: FileName | null;
  has: Gains;
  /** 다 읽고 난 뒤 */
  done: boolean;
}

export const describe = ({ start, read, has, done }: StartState): string =>
  [
    start || "quiet",
    read.length ? read.map(({ file, half }) => file + (half ? " (top only)" : "")).join(" ") : "-",
    `~/bin ${has.bin ?? "no"}`,
    `ll ${has.ll ?? "no"}`,
    ...(done ? ["ready"] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<StartState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  /** 길 하나에서 앞의 몇 개까지 읽은 모습 */
  const at = (
    start: string,
    kind: Kind,
    count: number,
    ko: string,
    en: string,
    { extra = "none", done = false }: { extra?: Extra; done?: boolean } = {},
  ): Frame<StartState> => {
    const read = reads(kind, extra).slice(0, count);
    return {
      state: {
        start,
        extra,
        read,
        now: done ? null : (read.at(-1)?.file ?? null),
        has: gains(read, kind === "inner" || kind === "script"),
        done,
      },
      caption: say(ko, en),
    };
  };
  const all = 9;
  const ssh = "ssh server";

  return [
    {
      label: say("로그인할 때", "Logging in"),
      frames: [
        at(
          ssh,
          "login",
          0,
          "ssh 로 접속하면 로그인 셸이 뜹니다. 왼쪽 열은 로그인할 때만 읽는 파일입니다.",
          "Connecting with ssh starts a login shell. The left column is read only at login.",
        ),
        at(
          ssh,
          "login",
          1,
          "먼저 /etc/profile 입니다. 이 컴퓨터에 로그인하는 모두가 읽습니다.",
          "First comes /etc/profile, which is read for everyone who logs in to this computer.",
        ),
        at(
          ssh,
          "login",
          2,
          "그 안에 /etc/bash.bashrc 를 부르는 줄이 있어 그것도 읽습니다.",
          "A line in it calls /etc/bash.bashrc, so that is read as well.",
        ),
        at(
          ssh,
          "login",
          3,
          "다음은 내 파일입니다. ~/.profile 을 읽자 PATH 에 ~/bin 이 더해졌습니다.",
          "Next, my own files. ~/.profile is read, and it adds ~/bin to PATH.",
        ),
        at(
          ssh,
          "login",
          4,
          "~/.profile 이 ~/.bashrc 를 부릅니다. 별칭 ll 이 생겼습니다.",
          "~/.profile calls ~/.bashrc. Now there is an alias called ll.",
        ),
        at(
          ssh,
          "login",
          all,
          "로그인 셸은 넷을 모두 읽었습니다. ~/bin 도 ll 도 있습니다.",
          "The login shell has read all four. It has both ~/bin and ll.",
          { done: true },
        ),
      ],
    },
    {
      label: say("로그인이 아닐 때", "Not a login"),
      frames: [
        at(
          "bash",
          "inner",
          0,
          "셸 안에서 셸을 하나 더 띄웁니다. 로그인이 아니라 오른쪽 열만 읽습니다.",
          "We start another shell inside the shell. It is no login, so only the right column is read.",
        ),
        at(
          "bash",
          "inner",
          1,
          "/etc/bash.bashrc 를 읽습니다. 이번에는 bash 가 직접 읽습니다.",
          "It reads /etc/bash.bashrc. This time bash itself reads it.",
        ),
        at(
          "bash",
          "inner",
          2,
          "~/.bashrc 를 읽어 ll 이 생깁니다. ~/bin 은 띄운 셸의 PATH 를 물려받아 있습니다.",
          "~/.bashrc gives it ll. It has ~/bin because it inherited PATH from the shell that started it.",
        ),
        at(
          "./job.sh",
          "script",
          all,
          "스크립트를 돌리는 셸은 아무것도 읽지 않습니다. PATH 는 물려받지만 ll 은 없습니다.",
          "The shell that runs a script reads none of them. It inherits PATH, but there is no ll.",
          { done: true },
        ),
        at(
          "ssh server backup",
          "remote",
          all,
          "ssh 로 명령 하나만 시키면 첫머리에서 돌아갑니다. 로그인이 아니니 ~/bin 도 없습니다.",
          "With ssh and one command, it turns back at the top. And without a login, no ~/bin either.",
          { done: true },
        ),
      ],
    },
    {
      label: say("파일이 하나 더 생기면", "One more file"),
      frames: [
        at(
          "",
          "login",
          0,
          "어떤 프로그램을 깔자 ~/.bash_profile 이 생겼습니다. 다시 로그인해 봅니다.",
          "Installing some program created ~/.bash_profile. We log in again.",
          { extra: "alone" },
        ),
        at(
          ssh,
          "login",
          2,
          "/etc 의 둘은 그대로 읽습니다.",
          "The two files in /etc are read as before.",
          { extra: "alone" },
        ),
        at(
          ssh,
          "login",
          3,
          "~/.bash_profile 이 있으니 그것을 읽습니다. 내 파일은 처음 나온 하나만 읽습니다.",
          "~/.bash_profile exists, so it is read. Of my files, only the first one found is read.",
          { extra: "alone" },
        ),
        at(
          ssh,
          "login",
          all,
          "~/.profile 이 빠지니 그것이 부르던 ~/.bashrc 도 빠졌습니다. 둘 다 사라졌습니다.",
          "~/.profile is left out, and so is ~/.bashrc, which it used to call. Both things are gone.",
          { extra: "alone", done: true },
        ),
        at(
          ssh,
          "login",
          all,
          "~/.bash_profile 에 . ~/.profile 한 줄을 적으면 모두 돌아옵니다.",
          "One line in ~/.bash_profile, . ~/.profile, brings everything back.",
          { extra: "calls", done: true },
        ),
      ],
    },
  ];
}
