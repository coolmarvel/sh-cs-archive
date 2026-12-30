// 설치의 두 걸음 (OS-023, CASE-747): dpkg 는 파일을 풀어 놓는 일(unpack)과 쓸 수 있게 차리는 일(configure)을 나누어 한다.
// 차리기는 의존하는 것이 차려진 다음에만 한다. 상태의 두 글자(un, iU, iF, ii)는 dpkg -l 에 나오는 것과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Status = "un" | "iU" | "iF" | "ii";
export interface Pack {
  name: string;
  /** 차리려면 먼저 차려져 있어야 하는 것 */
  needs: string | null;
  status: Status;
}
export interface InstallState {
  command: string;
  packs: readonly Pack[];
  /** 지금 일어나는 일. 어느 패키지에 무엇을 하는가 */
  doing: { name: string; step: "unpack" | "configure"; ok: boolean } | null;
  /** apt 나 dpkg, 프로그램이 한 말 */
  said: { text: string; ok: boolean } | null;
}

/** 의존하는 것이 모두 차려져 있어야 차릴 수 있다 */
export const canConfigure = (packs: readonly Pack[], name: string): boolean => {
  const { needs, status } = packs.find((p) => p.name === name)!;
  return (
    status !== "un" && (needs === null || packs.some((p) => p.name === needs && p.status === "ii"))
  );
};

export const describe = (s: InstallState): string =>
  [
    s.command,
    ...s.packs.map(({ name, status }) => `${name}=${status}`),
    ...(s.doing ? [`${s.doing.step} ${s.doing.name} ${s.doing.ok ? "ok" : "failed"}`] : []),
    ...(s.said ? [s.said.text] : []),
  ].join(" | ");

const LIB: Pack = { name: "libcoin1", needs: null, status: "un" };
const SHOP: Pack = { name: "shop", needs: "libcoin1", status: "un" };
const OTHER: Pack = { name: "cart", needs: null, status: "un" };

export function scenarios(locale: Locale): Scenario<InstallState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  /** 앞 단계의 상태를 이어받아 한 가지 일만 한다 */
  const story = (command: string, start: readonly Pack[]) => {
    let packs = start;
    let now = command;
    return (
      act: {
        command?: string;
        unpack?: string;
        configure?: string;
        breaks?: boolean;
        said?: InstallState["said"];
      },
      ko: string,
      en: string,
    ): Frame<InstallState> => {
      now = act.command ?? now;
      const name = act.unpack ?? act.configure;
      const step = act.unpack ? "unpack" : "configure";
      let ok = true;
      if (name) {
        ok = step === "unpack" || (canConfigure(packs, name) && !act.breaks);
        const next: Status = step === "unpack" ? "iU" : ok ? "ii" : act.breaks ? "iF" : "iU";
        packs = packs.map((p) => (p.name === name ? { ...p, status: next } : p));
      }
      return {
        state: {
          command: now,
          packs,
          doing: name ? { name, step, ok } : null,
          said: act.said ?? null,
        },
        caption: say(ko, en),
      };
    };
  };

  const smooth = story("apt install shop", [LIB, SHOP]);
  const alone = story("dpkg -i shop.deb", [LIB, SHOP]);
  const cut = story("apt install shop", [
    { ...LIB, status: "ii" },
    { ...SHOP, status: "un" },
    OTHER,
  ]);
  return [
    {
      label: say("순조로울 때", "When all goes well"),
      frames: [
        smooth(
          {},
          "shop 을 깔려고 합니다. shop 은 libcoin1 이 있어야 돕니다.",
          "We are about to install shop. It needs libcoin1 to run.",
        ),
        smooth(
          { unpack: "libcoin1" },
          "먼저 풉니다. 파일이 제자리에 놓였지만 아직 다 깔린 것은 아닙니다.",
          "Unpacking comes first. The files are in place, but the package is not installed yet.",
        ),
        smooth(
          { unpack: "shop" },
          "shop 도 풉니다. 푸는 차례는 크게 따지지 않습니다.",
          "shop is unpacked too. The order of unpacking hardly matters.",
        ),
        smooth(
          { configure: "libcoin1" },
          "이제 차립니다. 기대는 것이 없는 libcoin1 부터입니다.",
          "Now configuring. libcoin1 goes first, because it relies on nothing.",
        ),
        smooth(
          { configure: "shop" },
          "libcoin1 이 차려졌으니 shop 차례입니다. 계정을 만들고 서비스를 켭니다.",
          "With libcoin1 ready it is shop's turn: an account is made and the service starts.",
        ),
        smooth(
          { said: { text: say("둘 다 ii: 설치 끝", "both ii: installed"), ok: true } },
          "둘 다 ii 가 되어야 설치가 끝난 것입니다.",
          "The installation is complete only when both say ii.",
        ),
      ],
    },
    {
      label: say("기댈 것이 없으면", "Nothing to rely on"),
      frames: [
        alone(
          { unpack: "shop" },
          "받아 둔 파일을 dpkg 로 바로 깝니다. 푸는 것은 됩니다.",
          "Installing a downloaded file directly with dpkg. Unpacking works.",
        ),
        alone(
          { configure: "shop" },
          "차리기는 거절됩니다. libcoin1 이 없습니다. dpkg 는 찾아 주지 않습니다.",
          "Configuring is refused: there is no libcoin1, and dpkg does not go and get it.",
        ),
        alone(
          {
            command: "shop",
            said: { text: say("라이브러리가 없어 못 뜬다", "fails: library missing"), ok: false },
          },
          "프로그램 파일은 놓여 있어서 부를 수는 있습니다. 하지만 뜨지 못합니다.",
          "The program file is there, so you can call it. But it cannot start.",
        ),
        alone(
          { command: "apt --fix-broken install", unpack: "libcoin1" },
          "apt 는 빠진 것을 저장소에서 찾습니다. libcoin1 을 받아 풉니다.",
          "apt looks for what is missing in the repository. It fetches libcoin1 and unpacks it.",
        ),
        alone({ configure: "libcoin1" }, "libcoin1 을 차립니다.", "libcoin1 is configured."),
        alone(
          { configure: "shop" },
          "기다리던 shop 도 이제 차려집니다. 파일을 다시 풀지는 않습니다.",
          "And shop, which was waiting, can be configured at last. Its files are not unpacked again.",
        ),
      ],
    },
    {
      label: say("차리다 끊기면", "Cut off halfway"),
      frames: [
        cut(
          { unpack: "shop" },
          "shop 을 새로 깝니다. 파일은 다 풀렸습니다.",
          "Installing shop. All its files are unpacked.",
        ),
        cut(
          { configure: "shop", breaks: true },
          "차리는 도중에 전원이 꺼졌습니다. iF 는 차리다 말았다는 표시입니다.",
          "The power goes out in the middle of configuring. iF means it was left half done.",
        ),
        cut(
          {
            command: "apt install cart",
            said: { text: "dpkg was interrupted", ok: false },
          },
          "다시 켜고 다른 것을 깔려 하면 거절합니다. 하다 만 일부터 끝내라고 합니다.",
          "After a restart, installing anything else is refused: finish what was begun first.",
        ),
        cut(
          { command: "dpkg --configure -a", configure: "shop" },
          "이 명령은 차리지 못한 것을 모두 차립니다. shop 의 스크립트를 처음부터 다시 돌립니다.",
          "This configures everything that is waiting. The script of shop runs again from the top.",
        ),
        cut(
          { command: "apt install cart", unpack: "cart" },
          "이제 다른 것도 깔 수 있습니다.",
          "Now other packages can be installed again.",
        ),
        cut(
          {
            configure: "cart",
            said: { text: say("모두 ii: 설치 끝", "all ii: installed"), ok: true },
          },
          "cart 도 차려져 모두 ii 가 되었습니다.",
          "cart is configured as well, and everything says ii.",
        ),
      ],
    },
  ];
}
