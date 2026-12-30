// 패키지 하나의 안 (OS-023, CASE-746): .deb 는 묶음 셋이다. 이름표와 스크립트가 든 control.tar, 놓을 파일이 든 data.tar, 형식의 번호.
// 깔고 나면 dpkg 가 놓은 파일의 목록과 지문을 남기고, -S 와 -V 는 그것을 본다. 결과는 우분투 26.04 에서 본 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const PIECES = ["debian-binary", "control.tar", "data.tar"] as const;
export type Piece = (typeof PIECES)[number];

/** 묶음마다 든 파일과 그 내용. data.tar 는 내용 대신 놓일 자리를 보인다 */
export const INSIDE: Record<"control.tar" | "data.tar", Record<string, readonly string[]>> = {
  "control.tar": {
    control: ["Package: shop", "Version: 1.2", "Depends: libcoin1"],
    conffiles: ["/etc/shop.conf"],
    md5sums: ["6d1c  usr/bin/shop", "80fe  usr/bin/shopctl"],
    postinst: ["useradd --system shop", "systemctl start shop"],
  },
  "data.tar": { "usr/bin/shop": [], "etc/shop.conf": [], "usr/bin/shopctl": [] },
};

export interface OpenState {
  view: "open";
  opened: boolean;
  /** 들여다보는 묶음과 그 안의 파일 */
  piece: "control.tar" | "data.tar" | null;
  file: string | null;
  end: { text: string; ok: boolean } | null;
}

/** 깔 때 dpkg 가 남긴 목록: 패키지마다 놓은 파일 */
export const LISTS: Record<string, readonly string[]> = {
  shop: ["/usr/bin/shop", "/etc/shop.conf", "/usr/bin/shopctl"],
  libcoin1: ["/usr/lib/libcoin.so.1"],
};
/** dpkg -S: 그 경로가 적힌 목록의 임자. 없으면 null */
export const ownerOf = (path: string): string | null =>
  Object.keys(LISTS).find((name) => LISTS[name].includes(path)) ?? null;

export interface AskState {
  view: "ask";
  command: string;
  /** 찾는 경로. 목록 전체를 물으면 null */
  path: string | null;
  /** 물은 패키지. 경로로 물으면 null */
  whole: string | null;
  answered: boolean;
}

export interface Checked {
  path: string;
  /** 설정 파일인가. dpkg -V 가 c 를 붙인다 */
  conf: boolean;
  /** 깔 때 적은 지문과 지금 파일의 지문. 파일이 없으면 null */
  was: string;
  now: string | null;
}
export interface VerifyState {
  view: "verify";
  rows: readonly Checked[];
  /** 여기까지 견주었다 */
  upTo: number;
  /** 지금 보는 줄 */
  hot: number | null;
}
export type DebState = OpenState | AskState | VerifyState;

/** dpkg -V 가 찍는 것. 같으면 아무 말도 하지 않는다 */
export const verdict = ({ was, now, conf }: Checked): string =>
  now === null ? "missing" : now === was ? "" : `??5??????${conf ? " c" : ""}`;

export const describe = (s: DebState): string => {
  if (s.view === "open")
    return [
      s.opened ? PIECES.join(" + ") : "shop_1.2_amd64.deb",
      s.piece ?? "-",
      s.file ?? "-",
      s.end?.text ?? "",
    ].join(" | ");
  if (s.view === "ask") {
    const answer = s.whole ? LISTS[s.whole].join(" ") : (ownerOf(s.path!) ?? "no path found");
    return `${s.command} | ${s.answered ? answer : "?"}`;
  }
  return s.rows
    .map((row, i) => `${row.path} ${i < s.upTo ? verdict(row) || "same" : "?"}`)
    .join(" | ");
};

export function scenarios(locale: Locale): Scenario<DebState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const open = (
    part: Partial<Omit<OpenState, "view">>,
    ko: string,
    en: string,
  ): Frame<DebState> => ({
    state: { view: "open", opened: true, piece: null, file: null, end: null, ...part },
    caption: say(ko, en),
  });
  const ask = (part: Omit<AskState, "view">, ko: string, en: string): Frame<DebState> => ({
    state: { view: "ask", ...part },
    caption: say(ko, en),
  });
  const rows: readonly Checked[] = [
    { path: "/usr/bin/shop", conf: false, was: "6d1c", now: "6d1c" },
    { path: "/etc/shop.conf", conf: true, was: "a94a", now: "57f0" },
    { path: "/usr/bin/shopctl", conf: false, was: "80fe", now: null },
  ];
  const hacked = rows.map((row) => (row.path === "/usr/bin/shop" ? { ...row, now: "e3b0" } : row));
  const check = (
    list: readonly Checked[],
    upTo: number,
    ko: string,
    en: string,
    hot: number | null = upTo ? upTo - 1 : null,
  ): Frame<DebState> => ({
    state: { view: "verify", rows: list, upTo, hot },
    caption: say(ko, en),
  });

  return [
    {
      label: say("열어 보면", "Open it up"),
      frames: [
        open(
          { opened: false },
          "패키지는 파일 하나입니다. 이름에 판과 CPU 의 종류까지 적혀 있습니다.",
          "A package is one file. Its name even tells the version and the kind of CPU.",
        ),
        open(
          {},
          "열면 셋이 나옵니다. 형식의 번호, 패키지에 대한 것, 놓을 파일들입니다.",
          "Open it and there are three: a format number, facts about the package, and files to place.",
        ),
        open(
          { piece: "data.tar" },
          "놓을 파일은 자리가 경로째 정해져 있습니다. 그대로 / 아래에 풀립니다.",
          "The files come with their full paths. They are unpacked under / just as they are.",
        ),
        open(
          { piece: "control.tar", file: "control" },
          "control 은 이름표입니다. apt 는 여기를 보고 함께 깔 것을 찾습니다.",
          "control is the label. apt reads it to find what has to be installed along with it.",
        ),
        open(
          { piece: "control.tar", file: "conffiles" },
          "conffiles 는 설정 파일의 목록입니다. 내가 고친 것을 덮지 않으려고 따로 적습니다.",
          "conffiles lists the settings files, so that what you changed is not overwritten.",
        ),
        open(
          { piece: "control.tar", file: "md5sums" },
          "md5sums 는 설정 파일을 뺀 파일마다의 지문입니다. 나중에 달라졌는지 볼 때 씁니다.",
          "md5sums holds a fingerprint of every file but the settings files, to see later whether one has changed.",
        ),
        open(
          { piece: "control.tar", file: "postinst" },
          "postinst 는 파일을 놓은 뒤에 돌리는 스크립트입니다. 계정을 만들고 서비스를 켭니다.",
          "postinst runs once the files are in place. It makes an account and starts the service.",
        ),
        open(
          {
            piece: "control.tar",
            file: "postinst",
            end: { text: say("root 로 돈다", "runs as root"), ok: false },
          },
          "이 스크립트는 root 로 돕니다. 패키지를 까는 것은 남이 쓴 것을 root 로 돌리는 일입니다.",
          "It runs as root. Installing a package means running someone else's script as root.",
        ),
      ],
    },
    {
      label: say("누구의 파일인가", "Whose file is it?"),
      frames: [
        ask(
          { command: "dpkg -L shop", path: null, whole: "shop", answered: true },
          "깔고 나면 dpkg 는 놓은 파일의 목록을 남깁니다. -L 은 그 목록을 보여 줍니다.",
          "After installing, dpkg keeps a list of the files it placed. -L prints that list.",
        ),
        ask(
          {
            command: "dpkg -S /etc/shop.conf",
            path: "/etc/shop.conf",
            whole: null,
            answered: false,
          },
          "-S 는 거꾸로입니다. 이 파일이 어느 목록에 적혀 있는지 찾습니다.",
          "-S goes the other way. It looks for the list that has this file in it.",
        ),
        ask(
          {
            command: "dpkg -S /etc/shop.conf",
            path: "/etc/shop.conf",
            whole: null,
            answered: true,
          },
          "shop 의 목록에 있습니다. 이 파일은 shop 패키지가 놓은 것입니다.",
          "It is in the list of shop. The package shop put this file there.",
        ),
        ask(
          { command: "dpkg -S /etc/passwd", path: "/etc/passwd", whole: null, answered: true },
          "어느 목록에도 없는 파일도 있습니다. 설치한 뒤에 스크립트나 사람이 만든 것입니다.",
          "Some files are in no list. A script or a person made them after the installation.",
        ),
      ],
    },
    {
      label: say("달라진 파일 찾기", "Finding changed files"),
      frames: [
        check(
          rows,
          0,
          "목록에는 파일마다 지문이 적혀 있습니다. dpkg -V 는 지금 파일과 견줍니다.",
          "The list has a fingerprint for every file. dpkg -V compares them with the files now.",
        ),
        check(
          rows,
          1,
          "지문이 같으면 아무 말도 하지 않습니다.",
          "If the fingerprints are equal, it says nothing.",
        ),
        check(
          rows,
          2,
          "설정 파일은 내가 고쳐서 다릅니다. c 가 붙어 있으면 놀랄 일이 아닙니다.",
          "The settings file differs because I edited it. With a c in the line, that is normal.",
        ),
        check(
          rows,
          3,
          "지워진 파일은 missing 입니다. 패키지를 다시 깔면 돌아옵니다.",
          "A deleted file is missing. Installing the package again brings it back.",
        ),
        check(
          hacked,
          3,
          "c 가 없는데 지문이 다르면, 누가 바꿨거나 파일이 상한 것입니다.",
          "A different fingerprint without a c: someone changed the program, or the file is damaged.",
          0,
        ),
      ],
    },
  ];
}
