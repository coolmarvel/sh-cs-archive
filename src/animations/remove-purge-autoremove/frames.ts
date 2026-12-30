// 지우기 셋 (OS-023, CASE-755): remove 는 프로그램을, purge 는 설정까지, autoremove 는 아무도 찾지 않는 따라온 것을 지운다.
// 시킨 것에서 이름표를 따라가 닿지 않는 것이 autoremove 의 몫이고, 기대던 것을 지우면 거꾸로 따라가며 함께 지운다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { NEEDS, type Name } from "../dependency-closure/frames";

export const PACKS: readonly Name[] = ["shop", "cart", "libcoin1", "libtext1"];

/** 이 이름들에서 이름표를 따라가 닿는 것 (자기도 넣는다) */
export const reach = (from: readonly Name[], installed: readonly Name[]): Name[] => {
  const seen = new Set<Name>();
  const visit = (name: Name) => {
    if (seen.has(name) || !installed.includes(name)) return;
    seen.add(name);
    NEEDS[name].forEach(visit);
  };
  from.forEach(visit);
  return installed.filter((name) => seen.has(name));
};

/** autoremove 의 몫: 깔려 있지만 시킨 것에서 닿지 않는 것 */
export const orphans = (installed: readonly Name[], asked: readonly Name[]): Name[] => {
  const kept = reach(asked, installed);
  return installed.filter((name) => !kept.includes(name));
};

/** 이것을 지우면 함께 지워야 하는 것: 이것에 기대는 것과, 그것에 또 기대는 것 */
export const dragged = (name: Name, installed: readonly Name[]): Name[] =>
  installed.filter((other) => reach([other], installed).includes(name));

export const PARTS = ["program", "config", "data"] as const;
export type Part = (typeof PARTS)[number];
export const PATHS: Record<Part, string> = {
  program: "/usr/bin/shop",
  config: "/etc/shop.conf",
  data: "/var/lib/shop",
};

interface Said {
  text: string;
  ok: boolean;
}
export interface FilesState {
  view: "files";
  command: string;
  left: readonly Part[];
  /** 방금 지워지거나 돌아온 것 */
  touched: readonly Part[];
  /** dpkg -l 이 찍는 두 글자. 흔적이 없으면 null */
  mark: "ii" | "rc" | null;
  said: Said | null;
}
export interface PacksState {
  view: "marks" | "drag";
  command: string;
  installed: readonly Name[];
  /** 사람이 이름을 대고 시킨 것 */
  asked: readonly Name[];
  /** 함께 지우기로 한 것 */
  doomed: readonly Name[];
  said: Said | null;
}
export type RemoveState = FilesState | PacksState;

export const describe = (s: RemoveState): string => {
  const said = s.said ? [s.said.text] : [];
  if (s.view === "files")
    return [
      s.command,
      `left ${s.left.map((part) => PATHS[part]).join(" ") || "nothing"}`,
      ...(s.touched.length ? [`touched ${s.touched.join(" ")}`] : []),
      `dpkg ${s.mark ?? "none"}`,
      ...said,
    ].join(" | ");
  return [
    s.command,
    `installed ${s.installed.join(" ") || "none"}`,
    `asked ${s.asked.join(" ") || "none"}`,
    ...(s.view === "marks" ? [`orphans ${orphans(s.installed, s.asked).join(" ") || "none"}`] : []),
    ...(s.doomed.length ? [`removing ${s.doomed.join(" ")}`] : []),
    ...said,
  ].join(" | ");
};

export function scenarios(locale: Locale): Scenario<RemoveState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const files = (
    part: Partial<FilesState> & Pick<FilesState, "command">,
    ko: string,
    en: string,
  ): Frame<RemoveState> => ({
    state: { view: "files", left: PARTS, touched: [], mark: "ii", said: null, ...part },
    caption: say(ko, en),
  });
  const packsAt = (
    view: PacksState["view"],
    part: Partial<PacksState> & Pick<PacksState, "command">,
    ko: string,
    en: string,
  ): Frame<RemoveState> => ({
    state: { view, installed: PACKS, asked: ["shop"], doomed: [], said: null, ...part },
    caption: say(ko, en),
  });
  const after = PACKS.filter((name) => name !== "shop");
  const drop = dragged("libcoin1", PACKS);
  const LIST = `REMOVING: ${[...drop].sort().join(" ")}`;
  return [
    {
      label: say("어디까지 지우나", "How much is removed"),
      frames: [
        files(
          { command: "dpkg -l shop" },
          "shop 을 깔고 쓰던 컴퓨터입니다. 프로그램과 고쳐 둔 설정, 쌓인 자료가 있습니다.",
          "shop is installed and in use: a program, a config file we edited, and data it piled up.",
        ),
        files(
          {
            command: "apt remove shop",
            left: ["config", "data"],
            touched: ["program"],
            mark: "rc",
          },
          "remove 는 프로그램만 지웁니다. 고쳐 둔 설정과 자료는 그대로 둡니다.",
          "remove takes only the program. The edited config file and the data stay.",
        ),
        files(
          { command: "apt install shop", touched: ["program"] },
          "다시 깔면 남아 있던 설정을 그대로 씁니다. 실수로 지웠어도 되돌릴 수 있습니다.",
          "Install it again and the old config file is used. A mistaken removal can be undone.",
        ),
        files(
          { command: "apt purge shop", left: ["data"], touched: ["program", "config"], mark: null },
          "purge 는 설정 파일까지 지웁니다. 처음 상태에서 다시 시작하고 싶을 때 씁니다.",
          "purge takes the config file too. Use it to start over from a clean state.",
        ),
        files(
          {
            command: "apt purge shop",
            left: ["data"],
            touched: ["data"],
            mark: null,
            said: { text: say("자료는 직접 지운다", "delete the data yourself"), ok: false },
          },
          "그래도 자료는 남았습니다. shop 이 돌면서 만든 것이라 패키지의 목록에 없습니다.",
          "The data is still there. shop made it while running, so no package lists it.",
        ),
      ],
    },
    {
      label: say("따라온 것 치우기", "Clearing what came along"),
      frames: [
        packsAt(
          "marks",
          { command: "apt install shop" },
          "shop 을 시키자 셋이 따라왔습니다. apt 는 시킨 것과 따라온 것을 나눠 적어 둡니다.",
          "We asked for shop and three came along. apt notes which is which.",
        ),
        packsAt(
          "marks",
          {
            command: "apt remove shop",
            installed: after,
            asked: [],
            said: { text: say("시킨 것에서 닿지 않는 셋", "3 not reached"), ok: false },
          },
          "shop 만 지웠습니다. 따라왔던 셋은 시킨 것에서 닿지 않는데도 그대로 남아 있습니다.",
          "Only shop is removed. The three stay, though nothing we asked for leads to them any more.",
        ),
        packsAt(
          "marks",
          {
            command: "apt autoremove",
            installed: [],
            asked: [],
            said: { text: say("셋을 지움", "3 removed"), ok: true },
          },
          "autoremove 는 이름표를 따라가도 닿지 않는 따라온 것만 지웁니다.",
          "autoremove takes only what came along and is no longer reached by any label.",
        ),
        packsAt(
          "marks",
          { command: "apt install cart", asked: ["shop", "cart"] },
          "이번에는 shop 이 있을 때 cart 를 직접 시켰습니다. cart 도 시킨 것이 됩니다.",
          "This time we asked for cart itself while shop was there. cart now counts as asked for.",
        ),
        packsAt(
          "marks",
          {
            command: "apt autoremove shop",
            installed: after,
            asked: ["cart"],
            said: { text: say("shop 만 지움", "only shop removed"), ok: true },
          },
          "shop 을 지워도 cart 는 남습니다. 나머지 둘도 cart 가 찾으니 남습니다.",
          "shop goes and cart stays. The other two stay as well, because cart needs them.",
        ),
      ],
    },
    {
      label: say("기대던 것을 지우면", "Removing what others need"),
      frames: [
        packsAt(
          "drag",
          { command: "apt remove libcoin1", doomed: ["libcoin1"] },
          "libcoin1 이 무엇인지 몰라 지워 보기로 합니다.",
          "We do not know what libcoin1 is for, and decide to remove it.",
        ),
        packsAt(
          "drag",
          { command: "apt remove libcoin1", doomed: ["cart", "libcoin1"] },
          "cart 는 libcoin1 이 없으면 돌지 못합니다. 그래서 cart 도 지울 것에 넣습니다.",
          "cart cannot run without libcoin1. So cart goes on the list to be removed.",
        ),
        packsAt(
          "drag",
          { command: "apt remove libcoin1", doomed: drop },
          "shop 은 cart 와 libcoin1 이 없으면 돌지 못합니다. shop 까지 지울 것이 됩니다.",
          "shop cannot run without cart and libcoin1. Now even shop is to be removed.",
        ),
        packsAt(
          "drag",
          {
            command: "apt remove libcoin1",
            doomed: drop,
            said: { text: LIST, ok: false },
          },
          "apt 는 지울 것을 먼저 보여 주고 묻습니다. 목록을 읽고, 아니다 싶으면 n 을 누릅니다.",
          "apt shows the list and asks first. Read it, and press n if it is not what you want.",
        ),
        packsAt(
          "marks",
          {
            command: "apt autoremove",
            said: { text: say("지울 것 0", "Removing: 0"), ok: true },
          },
          "라이브러리는 직접 지우지 않고 autoremove 에 맡깁니다. 쓰이는 것은 남겨 둡니다.",
          "Leave libraries to autoremove instead. It keeps whatever is in use.",
        ),
      ],
    },
  ];
}
