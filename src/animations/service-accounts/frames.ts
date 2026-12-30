// 서비스 계정 (OS-022, CASE-743): 뚫린 프로그램이 어디까지 닿나. 커널은 번호만 견준다: 0 이거나 임자와 같으면 닿는다.
// 거절되는 곳과 번호는 우분투 26.04 에서 확인했다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 번호와 이름 */
export interface Account {
  uid: number;
  name: string;
}
export interface Target {
  id: string;
  label: string;
  owner: Account;
  /** 닿았나. 아직 해 보지 않았으면 null */
  reached: boolean | null;
}
export interface ServiceState {
  account: Account;
  /** 밖에서 온 사람이 안에서 명령을 돌린다 */
  broken: boolean;
  targets: readonly Target[];
}

export const ROOT: Account = { uid: 0, name: "root" };
export const SHOP: Account = { uid: 996, name: "shop" };
export const MAILER: Account = { uid: 995, name: "mailer" };
export const NOBODY: Account = { uid: 65534, name: "nobody" };
const KIM: Account = { uid: 1001, name: "kim" };

/** 남에게 닫아 둔 것에 닿을 수 있나 */
export const reaches = (by: Account, owner: Account): boolean =>
  by.uid === 0 || by.uid === owner.uid;

export const describe = (s: ServiceState): string =>
  [
    `shop runs as ${s.account.uid} ${s.account.name}${s.broken ? " (broken into)" : ""}`,
    ...s.targets.map(
      ({ id, owner, reached }) =>
        `${id} of ${owner.uid}${reached === null ? "" : reached ? " reached" : " refused"}`,
    ),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<ServiceState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  type Place = Omit<Target, "reached">;
  const frame = (
    account: Account,
    broken: boolean,
    places: readonly Place[],
    tried: readonly string[],
    ko: string,
    en: string,
  ): Frame<ServiceState> => ({
    state: {
      account,
      broken,
      targets: places.map((place) => ({
        ...place,
        reached: tried.includes(place.id) ? reaches(account, place.owner) : null,
      })),
    },
    caption: say(ko, en),
  });
  const everywhere = (own: Account): Place[] => [
    { id: "shadow", label: "/etc/shadow", owner: ROOT },
    { id: "home", label: "/home/kim", owner: KIM },
    { id: "other", label: say("다른 서비스 mailer", "the service mailer"), owner: MAILER },
    { id: "own", label: "/var/lib/shop", owner: own },
  ];
  const neighbour = (owner: Account): Place[] => [
    { id: "secret", label: say("mailer 의 환경 변수", "mailer's environment"), owner },
    { id: "stop", label: say("mailer 끄기", "stopping mailer"), owner },
  ];
  const all = ["shadow", "home", "other", "own"];

  return [
    {
      label: say("root 로 띄우면", "Run as root"),
      frames: [
        frame(
          ROOT,
          false,
          everywhere(ROOT),
          [],
          "가게 프로그램 shop 을 root 로 띄웠습니다. 번호가 0 입니다.",
          "The shop program was started as root. Its number is 0.",
        ),
        frame(
          ROOT,
          true,
          everywhere(ROOT),
          [],
          "프로그램에 구멍이 있었습니다. 밖에서 온 사람이 그 안에서 명령을 돌립니다.",
          "The program had a hole. Someone from outside is now running commands inside it.",
        ),
        frame(
          ROOT,
          true,
          everywhere(ROOT),
          ["shadow", "home"],
          "번호 0 에는 root 의 힘이 모두 딸려 옵니다. 비밀번호 파일도, kim 의 집도 열립니다.",
          "Number 0 comes with all of root's power, so the password file and kim's home open.",
        ),
        frame(
          ROOT,
          true,
          everywhere(ROOT),
          all,
          "다른 서비스도 끌 수 있습니다. 구멍 하나로 컴퓨터 전체를 잃었습니다.",
          "Other services can be stopped as well. One hole has cost the whole machine.",
        ),
      ],
    },
    {
      label: say("제 계정으로 띄우면", "Run as its own user"),
      frames: [
        frame(
          SHOP,
          false,
          everywhere(SHOP),
          [],
          "이번에는 shop 만 쓰는 계정을 만들어 그 번호로 띄웠습니다. 996 입니다.",
          "This time shop has an account of its own and runs under that number, 996.",
        ),
        frame(
          SHOP,
          true,
          everywhere(SHOP),
          [],
          "같은 구멍으로 같은 사람이 들어왔습니다. 돌리는 명령은 모두 996 입니다.",
          "The same person comes in through the same hole. Every command they run is 996.",
        ),
        frame(
          SHOP,
          true,
          everywhere(SHOP),
          ["shadow", "home", "other"],
          "비밀번호 파일, kim 의 집, 다른 서비스가 모두 거절됩니다. 임자가 996 이 아닙니다.",
          "The password file, kim's home and the other service all refuse. None belongs to 996.",
        ),
        frame(
          SHOP,
          true,
          everywhere(SHOP),
          all,
          "넷 가운데 닿는 것은 제 폴더뿐입니다. 구멍은 같지만 잃는 것이 한 칸으로 줄었습니다.",
          "Of these four, only its own folder is within reach. The hole is the same, the loss is one box.",
        ),
      ],
    },
    {
      label: say("nobody 를 같이 쓰면", "Sharing nobody"),
      frames: [
        frame(
          NOBODY,
          false,
          neighbour(NOBODY),
          [],
          "shop 과 mailer 를 모두 nobody 로 띄웠습니다. 둘의 번호가 65534 로 같습니다.",
          "Both shop and mailer run as nobody. They share one number, 65534.",
        ),
        frame(
          NOBODY,
          true,
          neighbour(NOBODY),
          ["secret"],
          "shop 이 뚫리면 mailer 의 환경 변수에 든 비밀번호를 읽을 수 있습니다.",
          "When shop is broken into, the password in mailer's environment can be read.",
        ),
        frame(
          NOBODY,
          true,
          neighbour(NOBODY),
          ["secret", "stop"],
          "끌 수도 있습니다. 커널의 눈에는 둘이 같은 사용자입니다.",
          "mailer can be stopped as well. To the kernel the two are one and the same user.",
        ),
        frame(
          SHOP,
          true,
          neighbour(MAILER),
          ["secret", "stop"],
          "저마다의 계정이면 둘 다 거절됩니다. 그래서 서비스마다 하나씩 둡니다.",
          "With an account each, both are refused. That is why every service gets its own.",
        ),
      ],
    },
  ];
}
