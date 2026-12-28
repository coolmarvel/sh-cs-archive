// 이미 붙들린 줄을 만났을 때의 세 가지 방법 (DB-006): 줄을 서거나, 건너뛰거나, 바로 포기한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2" | "T3";
export type How = "wait" | "skip" | "nowait";

export interface QueueState {
  /** 할 일(또는 자리)마다: 새것, 붙들린 것, 끝난 것 */
  items: readonly { name: string; state: "new" | "held" | "done" }[];
  /** 쪽마다 있는 자리. at 은 몇째 물건 아래인가. 없으면 쉬는 자리다 */
  who: readonly {
    name: Who;
    at: number | null;
    doing: "holds" | "waits" | "fails" | "rests";
    /** 기다리는 쪽이 끝나기를 바라는 트랜잭션 */
    on?: Who | null;
  }[];
  /** 이번에 건너뛴 물건 */
  skipped: readonly number[];
  /** 이번 단계에 움직인 쪽들 */
  now: readonly Who[];
  how: How;
}

export class Queue {
  private readonly state: ("new" | "done")[];
  private readonly holder: (Who | null)[];
  private readonly waiting: { who: Who; at: number }[] = [];

  constructor(
    readonly names: readonly string[],
    readonly crew: readonly Who[],
    readonly how: How,
  ) {
    this.state = names.map(() => "new");
    this.holder = names.map(() => null);
  }

  /** 아직 안 한 일 가운데 첫째(또는 정한 자리)를 붙들어 본다. 건너뛴 자리를 돌려준다 */
  take(who: Who, at?: number): { got: number | null; skipped: number[] } {
    const skipped: number[] = [];
    for (let i = at ?? 0; i < this.names.length; i++) {
      if (this.state[i] === "done") continue;
      if (this.holder[i] === null) {
        this.holder[i] = who;
        return { got: i, skipped };
      }
      if (this.how === "skip") {
        skipped.push(i);
        continue;
      }
      if (this.how === "wait") this.waiting.push({ who, at: i });
      return { got: null, skipped };
    }
    return { got: null, skipped };
  }

  /** 끝내면 끝난 일이 되고, 되돌리면 새 일로 남는다. 기다리던 쪽은 차례로 다시 첫째를 찾는다 */
  end(who: Who, ok: boolean): Who[] {
    const at = this.holder.indexOf(who);
    this.holder[at] = null;
    if (ok) this.state[at] = "done";
    const woken = this.waiting.splice(0).map((w) => w.who);
    for (const w of woken) this.take(w);
    return woken;
  }

  snap(more: Partial<QueueState> = {}, failed: { who: Who; at: number } | null = null): QueueState {
    return {
      items: this.names.map((name, i) => ({
        name,
        state: this.holder[i] ? "held" : this.state[i],
      })),
      who: this.crew.map((name) => {
        const holds = this.holder.indexOf(name);
        if (holds >= 0) return { name, at: holds, doing: "holds" };
        if (failed?.who === name) return { name, at: failed.at, doing: "fails" };
        const w = this.waiting.find((x) => x.who === name);
        return w
          ? { name, at: w.at, doing: "waits", on: this.holder[w.at] }
          : { name, at: null, doing: "rests" };
      }),
      skipped: [],
      now: [],
      how: this.how,
      ...more,
    };
  }
}

export function scenarios(locale: Locale): Scenario<QueueState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: QueueState[], captions: string[]): Scenario<QueueState> => ({
    label,
    frames: captions.map((caption, i): Frame<QueueState> => ({ state: states[i], caption })),
  });
  const jobs = ko
    ? ["메일 1", "메일 2", "메일 3", "메일 4"]
    : ["mail 1", "mail 2", "mail 3", "mail 4"];
  const all: readonly Who[] = ["T1", "T2", "T3"];

  const w = new Queue(jobs, all, "wait");
  const wait = [w.snap()];
  for (const who of all) {
    w.take(who);
    wait.push(w.snap({ now: [who] }));
  }
  w.end("T1", true);
  wait.push(w.snap({ now: ["T2"] }));
  w.end("T2", true);
  wait.push(w.snap({ now: ["T3"] }));

  const k = new Queue(jobs, all, "skip");
  const skip = [k.snap()];
  for (const who of all) {
    const { skipped } = k.take(who);
    skip.push(k.snap({ now: [who], skipped }));
  }
  k.end("T1", true);
  const next = k.take("T1");
  skip.push(k.snap({ now: ["T1"], skipped: next.skipped }));
  k.end("T2", false);
  skip.push(k.snap({ now: ["T2"] }));
  k.end("T3", true);
  const last = k.take("T3");
  skip.push(k.snap({ now: ["T3"], skipped: last.skipped }));
  k.end("T1", true);
  k.end("T3", true);
  skip.push(k.snap({ now: ["T1", "T3"] }));

  const seats = ko ? ["좌석 1", "좌석 2", "좌석 3"] : ["seat 1", "seat 2", "seat 3"];
  const n = new Queue(seats, ["T1", "T2"], "nowait");
  const now = [n.snap()];
  n.take("T1", 0);
  now.push(n.snap({ now: ["T1"] }));
  n.take("T2", 0);
  now.push(n.snap({ now: ["T2"] }, { who: "T2", at: 0 }));
  now.push(n.snap({ now: ["T2"] }));
  n.take("T2", 1);
  now.push(n.snap({ now: ["T2"] }));
  n.end("T1", true);
  n.end("T2", true);
  now.push(n.snap({ now: ["T1", "T2"] }));

  return [
    make(ko ? "줄을 서면" : "Waiting in line", wait, [
      ko
        ? "보낼 메일이 넷, 일꾼이 셋입니다. 저마다 아직 보내지 않은 첫째 메일을 붙들려 합니다."
        : "Four mails to send and three workers. Each wants to hold the first mail not sent yet.",
      ko ? "T1 이 메일 1 을 붙들고 보내기 시작합니다." : "T1 holds mail 1 and starts sending it.",
      ko
        ? "T2 가 찾은 첫째도 메일 1 입니다. 이미 붙들려 있어 줄을 섭니다."
        : "The first one T2 finds is mail 1 as well. It is held already, so T2 waits.",
      ko
        ? "T3 도 그 뒤에 섭니다. 메일 2, 3, 4 는 비어 있는데 둘이 놀고 있습니다."
        : "T3 lines up behind it. Mails 2, 3 and 4 are free, and yet two workers get nothing done.",
      ko
        ? "T1 이 끝나자 T2 가 메일 2 를 붙듭니다. T3 은 이제 T2 가 끝나기를 기다립니다."
        : "T1 is done, and T2 holds mail 2. Now T3 is waiting for T2 to finish.",
      ko
        ? "T2 가 끝나야 T3 이 메일 3 을 붙듭니다. 셋이 있어도 한 번에 하나씩입니다."
        : "T3 gets mail 3 only when T2 is done. Three workers, and still one mail at a time.",
    ]),
    make(ko ? "건너뛰면" : "Skipping", skip, [
      ko
        ? "이번에는 붙들린 줄을 건너뛰라고(SKIP LOCKED) 적습니다."
        : "This time the query says to skip rows that are held (SKIP LOCKED).",
      ko ? "T1 이 메일 1 을 붙듭니다." : "T1 holds mail 1.",
      ko
        ? "T2 는 붙들린 메일 1 을 건너뛰고, 기다리지 않고 메일 2 를 붙듭니다."
        : "T2 skips mail 1, which is held, and takes mail 2 without waiting.",
      ko
        ? "T3 은 둘을 건너뛰고 메일 3 을 붙듭니다. 셋이 함께 일합니다."
        : "T3 skips two and takes mail 3. All three are working at once.",
      ko
        ? "T1 이 끝내고 다음 일을 찾습니다. 2 와 3 을 건너뛰고 메일 4 를 붙듭니다."
        : "T1 is done and looks for more. It skips 2 and 3 and takes mail 4.",
      ko
        ? "T2 가 일하다 멈춰 되돌려졌습니다. 메일 2 는 보내지 않은 채 다시 비었습니다."
        : "T2 breaks down and is rolled back. Mail 2 is free again, still not sent.",
      ko
        ? "T3 이 메일 3 을 끝내고 첫째를 찾으니 메일 2 입니다. 빠뜨린 일을 이어받습니다."
        : "T3 finishes mail 3, and the first one it finds is mail 2. It picks up what was left.",
      ko
        ? "넷이 모두 끝났습니다. 두 번 한 일도, 빠진 일도 없습니다."
        : "All four are done. Nothing was done twice, and nothing was left out.",
    ]),
    make(ko ? "바로 포기하면" : "Giving up at once", now, [
      ko
        ? "이번에는 좌석입니다. T1 과 T2 가 모두 좌석 1 을 고르려 합니다."
        : "Now it is about seats. T1 and T2 both want seat 1.",
      ko
        ? "T1 이 좌석 1 을 붙들고 예약을 적기 시작합니다."
        : "T1 holds seat 1 and starts writing the booking.",
      ko
        ? "T2 는 기다리지 말라고(NOWAIT) 적었습니다. 줄을 서는 대신 바로 오류를 받습니다."
        : "T2 said not to wait (NOWAIT). Instead of lining up, it gets an error at once.",
      ko
        ? "T2 는 되돌리고, 다른 분이 고르고 있는 자리라고 손님에게 알립니다."
        : "T2 rolls back and tells the customer that someone else is taking that seat.",
      ko
        ? "손님이 좌석 2 를 고르자 바로 붙듭니다."
        : "The customer picks seat 2, and T2 holds it at once.",
      ko
        ? "둘 다 예약을 마쳤습니다. 멈춘 화면을 보며 기다린 손님은 없습니다."
        : "Both are booked. No customer had to stare at a frozen screen.",
    ]),
  ];
}

export function describe(s: QueueState): string {
  const word = { new: "비어 있음", held: "붙들림", done: "끝남" } as const;
  const doing = { holds: "붙듦", waits: "기다림", fails: "오류", rests: "쉼" } as const;
  return [
    s.items.map((x, i) => `${x.name} ${word[x.state]}${s.skipped.includes(i) ? "(건너뜀)" : ""}`),
    s.who.map((w) =>
      w.on
        ? `${w.name}(${w.on} 기다림)`
        : `${w.name} ${w.at === null ? "" : `${s.items[w.at].name} `}${doing[w.doing]}`,
    ),
  ]
    .map((x) => x.join(", "))
    .join(" / ");
}
