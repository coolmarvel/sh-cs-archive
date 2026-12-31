// 상대마다 문이 바뀌는 공유기 (NET-024): 나갈 때 내주는 바깥 포트(문)가 상대마다 다르면, 서버에게 들은 주소가 다른 상대에게는 맞지 않는다.
// 포트 번호는 실험에서 나온 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Peer = "s1" | "s2" | "b";
export const PEERS: readonly Peer[] = ["s1", "s2", "b"];
export const HOST = "198.51.100.40";
const FRESH: Record<Peer, number> = { s1: 55024, s2: 15611, b: 48546 };

/** A 의 공유기. moves 면 상대마다 새 문을 내준다 */
export class Doors {
  readonly opened = new Map<Peer, number>();
  constructor(private readonly moves: boolean) {}
  out(to: Peer): number {
    const port = this.opened.get(to) ?? (this.moves ? FRESH[to] : 5000);
    this.opened.set(to, port);
    return port;
  }
  /** 그 문이 이 상대에게 열려 있나 */
  lets(from: Peer, port: number): boolean {
    return this.opened.get(from) === port;
  }
}
/** B 의 공유기: 기다리는 상대. strict 면 포트까지 같아야 한다 */
export const waitsFor = (told: number, strict: boolean, port: number) => !strict || told === port;

export interface DoorState {
  moves: boolean;
  strict: boolean;
  /** 연 차례대로 */
  doors: readonly { to: Peer; port: number }[];
  /** 이번 단계에 A 가 말을 건 상대 */
  calling: Peer | null;
  /** B 가 들은 A 의 바깥 포트 */
  told: number | null;
  /** B 가 그 포트를 한 번 두드렸나. 그래야 B 의 공유기가 거기서 올 것을 들여보낸다 */
  waiting: boolean;
  knock: { from: "a" | "b"; port: number; fate: "in" | "dropped" | "moving" } | null;
  open: boolean;
}

export function describe(s: DoorState): string {
  return [
    `A's router: ${s.moves ? "a door per peer" : "one door"}`,
    `doors ${s.doors.map((d) => `${d.to}:${d.port}`).join(" ") || "-"}`,
    s.calling ? `A calls ${s.calling}` : "",
    s.told && !s.waiting ? `B was told ${HOST}:${s.told}` : "",
    s.waiting ? `B waits for ${HOST}${s.strict ? `:${s.told}` : " on any port"}` : "",
    s.knock ? `${s.knock.from.toUpperCase()} knocks via ${s.knock.port}: ${s.knock.fate}` : "",
    s.open ? "connected" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<DoorState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const run = (moves: boolean, strict: boolean) => {
    const frames: Frame<DoorState>[] = [];
    const router = new Doors(moves);
    let s: DoorState = {
      moves,
      strict,
      doors: [],
      calling: null,
      told: null,
      waiting: false,
      knock: null,
      open: false,
    };
    const show = (change: Partial<DoorState>, ko: string, en: string) => {
      s = { ...s, calling: null, knock: null, ...change };
      frames.push({ state: s, caption: say(ko, en) });
    };
    const doors = () => [...router.opened].map(([to, port]) => ({ to, port }));
    return {
      frames,
      show,
      /** 보이지 않게 앞 이야기를 채운다 */
      before: (told: number) => {
        router.out("s1");
        router.out("s2");
        s = { ...s, doors: doors(), told, waiting: true };
      },
      call: (to: Peer, ko: string, en: string) => {
        router.out(to);
        show({ calling: to, doors: doors() }, ko, en);
      },
      /** A 가 B 를 두드린다. arrived 가 아니면 문을 나선 데까지만 보인다 */
      knock: (arrived: boolean, ko: string, en: string) => {
        const port = router.out("b");
        const fate = !arrived ? "moving" : waitsFor(s.told!, strict, port) ? "in" : "dropped";
        show({ calling: "b", doors: doors(), knock: { from: "a", port, fate } }, ko, en);
      },
      /** B 가 A 의 바깥 포트 하나를 두드린다 */
      back: (port: number, ko: string, en: string, change: Partial<DoorState> = {}) => {
        const fate = router.lets("b", port) ? "in" : "dropped";
        show({ knock: { from: "b", port, fate }, waiting: true, ...change }, ko, en);
      },
    };
  };

  const same = run(false, true);
  same.call(
    "s1",
    "A 가 한 소켓으로 서버 S1 에게 묻습니다. S1 은 A 를 포트 5000 으로 봅니다.",
    "A asks server S1 from one socket. S1 sees A at port 5000.",
  );
  same.call(
    "s2",
    "같은 소켓으로 S2 에게 묻습니다. 공유기가 같은 문을 다시 내주어 역시 5000 입니다.",
    "It asks S2 from the same socket. The router hands out the same door, so 5000 again.",
  );
  same.show(
    { told: 5000, waiting: true },
    "B 에게 5000 이라고 알려 줍니다. B 가 한 번 두드려, B 의 공유기가 거기를 기다립니다.",
    "B is told 5000. B knocks there once, so B's router now waits for that port.",
  );
  same.knock(
    true,
    "A 가 B 를 두드립니다. 또 5000 에서 나가니 기다리던 것과 같아 들어갑니다.",
    "A knocks on B. It leaves through 5000 once more, just as expected, and gets in.",
  );
  same.show(
    { open: true },
    "S1 에게 들은 주소가 B 에게도 맞았습니다. 둘은 곧장 주고받습니다.",
    "What S1 told A holds for B as well. The two of them talk directly.",
  );

  const moving = run(true, true);
  moving.call(
    "s1",
    "이 공유기는 상대마다 새 문을 내줍니다. S1 은 A 를 55024 로 봅니다.",
    "This router hands out a new door per peer. S1 sees A at 55024.",
  );
  moving.call(
    "s2",
    "같은 소켓인데 S2 에게는 15611 로 보입니다.",
    "It is the same socket, and yet S2 sees A at 15611.",
  );
  moving.show(
    { told: FRESH.s2 },
    "B 에게는 가장 나중에 들은 15611 을 알려 줍니다. A 가 아는 것은 이 둘뿐입니다.",
    "B is told 15611, the one heard last. Those two are the only ports A knows of.",
  );
  moving.back(
    FRESH.s2,
    "B 가 15611 을 두드립니다. S2 에게만 열린 문이라 B 의 것은 버려집니다.",
    "B knocks on 15611. That door is open to S2 only, so B's packet is dropped.",
  );
  moving.knock(
    false,
    "A 도 B 를 두드립니다. 이번에는 48546 에서 나갑니다. 아무도 모르던 문입니다.",
    "A knocks on B too. This time it leaves through 48546, a door nobody has heard of.",
  );
  moving.knock(
    true,
    "B 의 공유기는 15611 을 기다렸습니다. 48546 은 모르는 상대라 버립니다.",
    "B's router was waiting for 15611. To it 48546 is a stranger, so it is dropped.",
  );

  const kind = run(true, false);
  kind.before(FRESH.s2);
  kind.show(
    {},
    "A 의 공유기는 그대로입니다. 이번에는 B 의 공유기가 포트를 보지 않고 주소만 봅니다.",
    "A's router is the same. This time B's router checks the address and not the port.",
  );
  kind.knock(
    false,
    "A 가 B 를 두드립니다. 역시 B 가 들은 적 없는 48546 에서 나갑니다.",
    "A knocks on B, again through 48546, which B has never been told.",
  );
  kind.knock(
    true,
    "주소가 198.51.100.40 이니 들여보냅니다. 포트가 달라도 상관하지 않습니다.",
    "The address is 198.51.100.40, so it is let in. The unknown port does not matter.",
  );
  kind.back(
    FRESH.b,
    "B 는 들은 15611 이 아니라 실제로 온 48546 으로 답합니다. B 에게 열린 문입니다.",
    "B replies to 48546, where it really came from, not to 15611. That door is open to B.",
  );
  kind.show(
    { open: true },
    "이어졌습니다. 한쪽 문이 바뀌어도 다른 쪽이 주소만 보면 곧장 이어집니다.",
    "Connected. One side may keep moving its door if the other checks only the address.",
  );

  return [
    { label: say("문이 그대로면", "One door"), frames: same.frames },
    { label: say("문이 바뀌면", "The door moves"), frames: moving.frames },
    { label: say("상대가 주소만 보면", "Address only"), frames: kind.frames },
  ];
}
