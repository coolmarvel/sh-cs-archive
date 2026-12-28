// 이름으로 잡는 잠금 (DB-006). 같은 일을 하는 서버 둘이 데이터베이스에서 이름을 먼저 잡고, 잡은 쪽만 일한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Who = "A" | "B";
export type Doing = "rests" | "makes" | "got" | "refused" | "sends" | "down";

/** 이름 하나. 표의 줄과 상관없고, 잡은 접속이 돌려주거나 끊기면 풀린다 */
export class NameLock {
  holder: Who | null = null;
  /** 비어 있으면 잡고, 남이 가졌으면 기다리지 않고 거절받는다 */
  ask(who: Who): boolean {
    if (this.holder !== null && this.holder !== who) return false;
    this.holder = who;
    return true;
  }
  free(who: Who) {
    if (this.holder === who) this.holder = null;
  }
}

export interface NameState {
  /** 이름을 먼저 잡기로 했나 */
  named: boolean;
  holder: Who | null;
  doing: Readonly<Record<Who, Doing>>;
  /** 이번에 이름을 달라고 한 쪽 */
  asks: Who | null;
  /** 접속이 끊긴 쪽 */
  cut: Who | null;
  /** 보고서를 보낸 차례 */
  sent: readonly Who[];
  /** 이번에 보낸 쪽 */
  sends: Who | null;
}

/** 하룻밤. 서버 둘이 하는 일을 차례로 적는다 */
class Night {
  private lock = new NameLock();
  private sent: Who[] = [];
  private doing: Record<Who, Doing> = { A: "rests", B: "rests" };
  constructor(private named: boolean) {}
  snap(part: Partial<NameState> = {}): NameState {
    return {
      named: this.named,
      holder: this.lock.holder,
      doing: { ...this.doing },
      asks: null,
      cut: null,
      sent: [...this.sent],
      sends: null,
      ...part,
    };
  }
  ask(who: Who) {
    this.doing[who] = this.lock.ask(who) ? "got" : "refused";
    return this.snap({ asks: who });
  }
  /** 일을 시작한다. 그림은 부른 쪽이 찍는다 */
  make(...who: Who[]) {
    for (const w of who) this.doing[w] = "makes";
    return this;
  }
  rest(who: Who) {
    this.doing[who] = "rests";
    return this;
  }
  send(who: Who) {
    this.doing[who] = "sends";
    this.sent.push(who);
    return this.snap({ sends: who });
  }
  giveBack(who: Who) {
    this.lock.free(who);
    return this.rest(who).snap();
  }
  crash(who: Who) {
    this.doing[who] = "down";
    return this.snap({ cut: who });
  }
  /** 접속이 끊긴 것을 데이터베이스가 알고 잠금을 푼다 */
  cleanUp(who: Who) {
    this.lock.free(who);
    return this.snap();
  }
}

export function scenarios(locale: Locale): Scenario<NameState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: NameState[], captions: string[]): Scenario<NameState> => ({
    label,
    frames: captions.map((caption, i): Frame<NameState> => ({ state: states[i], caption })),
  });

  const loose = new Night(false);
  const both = [
    loose.snap(),
    loose.make("A", "B").snap(),
    loose.send("A"),
    (loose.rest("A"), loose.send("B")),
  ];

  const named = new Night(true);
  const taken = [
    named.snap(),
    named.ask("A"),
    (named.make("A"), named.ask("B")),
    (named.rest("B"), named.send("A")),
    named.giveBack("A"),
  ];

  const night = new Night(true);
  night.ask("A");
  const died = [
    night.make("A").snap(),
    night.crash("A"),
    night.cleanUp("A"),
    night.ask("B"),
    night.send("B"),
  ];

  return [
    make(ko ? "둘 다 하면" : "If both do it", both, [
      ko
        ? "같은 프로그램이 서버 두 대에서 돕니다. 새벽 2시마다 보고서를 메일로 보냅니다."
        : "The same program runs on two servers. At 2 every night it mails a report.",
      ko
        ? "2시입니다. 서로를 모르는 A 와 B 가 함께 보고서를 만듭니다."
        : "It is 2 o'clock. A and B do not know about each other, and both make the report.",
      ko ? "A 가 보고서를 보냅니다." : "A sends the report.",
      ko
        ? "B 도 보냅니다. 같은 보고서가 두 통 왔습니다."
        : "B sends it as well. The same report has arrived twice.",
    ]),
    make(ko ? "이름을 잡으면" : "Taking the name first", taken, [
      ko
        ? "이번에는 '밤 보고서' 라는 이름을 먼저 잡기로 합니다. 표의 줄이 아니라 이름뿐입니다."
        : 'Now they agree to take the name "nightly report" first. It is only a name, not a row.',
      ko
        ? "2시입니다. A 가 이름을 달라고 합니다. 가진 쪽이 없어 바로 받습니다."
        : "It is 2 o'clock. A asks for the name. Nobody has it, so A gets it at once.",
      ko
        ? "B 도 달라고 하지만 A 가 가지고 있습니다. 기다리지 않고 거절을 받습니다."
        : "B asks too, but A has it. B does not wait. It is simply told no.",
      ko
        ? "B 는 이번에는 쉽니다. A 만 보고서를 보냅니다."
        : "B sits this one out. Only A sends the report.",
      ko
        ? "A 가 이름을 돌려줍니다. 보고서는 한 통만 왔습니다."
        : "A gives the name back. Just one report has arrived.",
    ]),
    make(ko ? "가진 채 꺼지면" : "If the holder dies", died, [
      ko
        ? "A 가 이름을 가지고 보고서를 만드는 중입니다. B 는 1분마다 다시 물어보기로 했습니다."
        : "A has the name and is making the report. B will ask again every minute.",
      ko
        ? "그런데 A 의 프로그램이 갑자기 꺼졌습니다. 이름을 돌려주지 못했습니다."
        : "Then the program on A crashes. It never gave the name back.",
      ko
        ? "접속이 끊긴 것을 알고 데이터베이스가 잠금을 풉니다. 따로 치울 것이 없습니다."
        : "The database notices the broken connection and frees the lock. Nothing is left to clean up.",
      ko
        ? "B 가 다시 묻자 이번에는 이름을 받습니다."
        : "B asks again, and this time it gets the name.",
      ko
        ? "B 가 보고서를 보냅니다. A 의 프로그램이 꺼졌어도 보고서는 한 통 왔습니다."
        : "B sends the report. The program on A crashed, and still exactly one report arrived.",
    ]),
  ];
}

const DOING: Record<Doing, string> = {
  rests: "쉼",
  makes: "보고서 만드는 중",
  got: "이름을 받음",
  refused: "거절받음",
  sends: "보고서를 보냄",
  down: "꺼짐",
};

export function describe(s: NameState): string {
  const name = s.named ? (s.holder ? `이름은 ${s.holder} 가 가짐` : "이름을 가진 쪽 없음") : "";
  return [
    `A ${DOING[s.doing.A]}`,
    `B ${DOING[s.doing.B]}`,
    name,
    s.cut ? `${s.cut} 의 접속이 끊김` : "",
    `온 보고서 ${s.sent.length}통`,
  ]
    .filter(Boolean)
    .join(" / ");
}
