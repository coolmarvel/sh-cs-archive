// 0.0.0.0 과 127.0.0.1 (NET-013). 서버 컴퓨터는 주소마다 문이 하나 있는 집이고, bind 는 어느 문을 지킬지 정하는 일이다.
// 손님은 문 이름, 곧 도착 주소로 찾아온다. 묶는 주소는 bind() 에 넘기는 주소 구조체의 주소 칸이다.
// 연결과 거절은 리눅스 6.18 의 네트워크 이름공간에서 C 서버를 세 주소에 묶어 본 결과와 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ADDR = { lan: "192.168.0.20", vpn: "10.0.0.5", loop: "127.0.0.1" } as const;
export type Door = keyof typeof ADDR;
export const DOORS: readonly Door[] = ["lan", "vpn", "loop"];
export type Bind = "0.0.0.0" | (typeof ADDR)[Door];
/** 손님: 같은 컴퓨터의 프로그램, 왼쪽 네트워크의 PC, 오른쪽 네트워크의 PC */
export type Visitor = "local" | "pc1" | "pc2";

/** 듣는 소켓이 받는 문. 0.0.0.0 은 이 컴퓨터의 모든 주소다 */
export const opens = (bind: Bind, door: Door) => bind === "0.0.0.0" || bind === ADDR[door];
/** 손님이 밖에서 닿을 수 있는 문. 127.0.0.1 은 컴퓨터 밖으로 나오지 않는다 */
export const reaches = (who: Visitor, door: Door) =>
  who === "local" || (who === "pc1" ? door === "lan" : door === "vpn");

export interface BindAddressState {
  bind: Bind | null;
  visit: { who: Visitor; door: Door; ok: boolean } | null;
  done: readonly { who: Visitor; door: Door; ok: boolean }[];
}

export function describe(s: BindAddressState): string {
  return [
    s.bind ? `bound to ${s.bind}:8080` : "not bound",
    ...(s.visit
      ? [`${s.visit.who} to ${ADDR[s.visit.door]} ${s.visit.ok ? "accepted" : "refused"}`]
      : []),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<BindAddressState>[] {
  const ko = locale === "ko";
  const run = (label: string, bind: Bind, build: (f: ReturnType<typeof maker>) => void) => {
    const f = maker(bind);
    build(f);
    return { label, frames: f.frames };
  };
  const maker = (bind: Bind) => {
    const frames: Frame<BindAddressState>[] = [];
    let bound: Bind | null = null;
    let done: BindAddressState["done"] = [];
    const push = (visit: BindAddressState["visit"], k: string, e: string) => {
      frames.push({ state: { bind: bound, visit, done }, caption: ko ? k : e });
    };
    return {
      frames,
      say: (k: string, e: string) => push(null, k, e),
      bind: (k: string, e: string) => {
        bound = bind;
        push(null, k, e);
      },
      visit: (who: Visitor, door: Door, k: string, e: string) => {
        const visit = { who, door, ok: opens(bind, door) };
        push(visit, k, e);
        done = [...done, visit];
      },
    };
  };
  return [
    run("127.0.0.1", "127.0.0.1", (f) => {
      f.say(
        "서버 컴퓨터에는 주소가 셋입니다. 네트워크 카드마다 하나, 그리고 루프백 127.0.0.1 입니다.",
        "The server has three addresses: one for each network card, and the loopback, 127.0.0.1.",
      );
      f.bind(
        "듣는 소켓을 127.0.0.1 에 묶었습니다. 이제 이 문으로 온 손님만 받습니다.",
        "The listening socket is bound to 127.0.0.1. Now it takes only guests at this door.",
      );
      f.visit(
        "local",
        "loop",
        "같은 컴퓨터의 프로그램이 127.0.0.1 로 연결하면 받아 줍니다.",
        "A program on the same computer connects to 127.0.0.1 and is accepted.",
      );
      f.visit(
        "pc1",
        "lan",
        "PC 1 은 192.168.0.20 으로 찾아옵니다. 그 문은 아무도 안 지켜 거절됩니다.",
        "PC 1 comes to 192.168.0.20. No one is listening at that door, so it is refused.",
      );
      f.visit(
        "local",
        "lan",
        "같은 컴퓨터여도 192.168.0.20 으로 부르면 거절입니다. 가르는 것은 부른 주소입니다.",
        "Even from the same computer, 192.168.0.20 is refused. The address you call decides.",
      );
      f.say(
        "127.0.0.1 은 컴퓨터 밖으로 나오지 않는 주소라, 밖의 PC 는 이 서버에 닿을 수 없습니다.",
        "127.0.0.1 never leaves the computer, so PCs outside cannot reach this server at all.",
      );
    }),
    run("0.0.0.0", "0.0.0.0", (f) => {
      f.say(
        "이번에는 0.0.0.0 에 묶어 봅니다. 이 컴퓨터가 가진 모든 주소라는 뜻입니다.",
        "This time, bind to 0.0.0.0. It means every address this computer has.",
      );
      f.bind(
        "소켓은 여전히 하나인데 세 문을 모두 지킵니다.",
        "There is still only one socket, but it now watches all three doors.",
      );
      f.visit(
        "pc1",
        "lan",
        "PC 1 이 192.168.0.20 으로 들어옵니다.",
        "PC 1 gets in through 192.168.0.20.",
      );
      f.visit(
        "pc2",
        "vpn",
        "다른 네트워크의 PC 2 도 10.0.0.5 로 들어옵니다.",
        "PC 2, on the other network, gets in through 10.0.0.5.",
      );
      f.visit(
        "local",
        "loop",
        "같은 컴퓨터의 프로그램도 127.0.0.1 로 들어옵니다.",
        "The program on the same computer gets in through 127.0.0.1 as well.",
      );
      f.say(
        "닿을 수 있는 누구나 들어옵니다. 개발용 서버라면 이 점이 위험할 수 있습니다.",
        "Anyone who can reach it gets in. For a development server, that can be a risk.",
      );
    }),
    run(ko ? "주소 하나" : "One address", ADDR.lan, (f) => {
      f.say(
        "카드 주소 하나만 골라 묶을 수도 있습니다. 192.168.0.20 에 묶어 봅니다.",
        "You can also pick the address of one card. Let us bind to 192.168.0.20.",
      );
      f.bind(
        "왼쪽 문만 지킵니다. 나머지 두 문에는 아무도 없습니다.",
        "Only the door on the left is watched. No one is at the other two.",
      );
      f.visit(
        "pc1",
        "lan",
        "왼쪽 네트워크의 PC 1 은 들어옵니다.",
        "PC 1, on the left network, gets in.",
      );
      f.visit(
        "pc2",
        "vpn",
        "PC 2 는 10.0.0.5 로 왔다가 거절됩니다.",
        "PC 2 comes to 10.0.0.5 and is refused.",
      );
      f.visit(
        "local",
        "loop",
        "같은 컴퓨터에서 127.0.0.1 로 와도 거절입니다. 가까이 있다고 봐주지 않습니다.",
        "127.0.0.1 is refused too, even from the same computer. Being close does not help.",
      );
      f.visit(
        "local",
        "lan",
        "같은 프로그램이 192.168.0.20 으로 부르면 들어옵니다. 묶은 주소로 불러야 합니다.",
        "Calling 192.168.0.20, the same program gets in. You must use the bound address.",
      );
    }),
  ];
}
