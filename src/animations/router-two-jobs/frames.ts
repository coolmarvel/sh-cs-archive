// 길을 정하는 일과 넘기는 일 (NET-020). 라우터 B 의 위쪽은 소식을 듣고 길을 고르고, 아래쪽은 고른 줄만 보고 패킷을 넘긴다.
// 위쪽을 멈춰도 아래는 그대로 넘긴다. 이웃이 인사를 8초 동안 듣지 못하면 길을 지운다 (FRR 10.3 의 OSPF 로 잼).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Hop = "C" | "D";

/** 이웃이 알려 준 길과 그 비용. 끊겼으면 null */
export type Heard = Readonly<Partial<Record<Hop, number | null>>>;

export interface PlanState {
  view: "plan";
  heard: Heard;
  /** 아래에 내려 적은 줄. 없으면 null */
  below: Hop | null;
  /** 지금 움직이는 것: 이웃의 소식, 위에서 아래로 적는 줄, 지나가는 패킷 */
  move: "news" | "write" | "packet" | null;
  /** 지금 소식을 보내는 이웃 */
  tells: readonly Hop[];
}

export interface StopState {
  view: "stop";
  /** B 의 위쪽 프로그램이 도나 */
  running: boolean;
  /** A 가 B 의 인사를 마지막으로 들은 뒤 지난 초 */
  quiet: number;
  /** A 의 표에 B 로 가는 줄이 있나 */
  route: boolean;
  /** 패킷이 B 를 지나 C 까지 가나 */
  through: boolean;
  /** 막 오간 인사 */
  hello: boolean;
}

export interface LiftState {
  view: "lift";
  /** 어떤 패킷이 왔나: 지나가는 것, B 에게 온 것, 한꺼번에 몰린 것 */
  kind: "pass" | "mine" | "flood";
  /** 위로 올려 보냈나 */
  up: boolean;
  /** 걸러 냈나 */
  limit: boolean;
}

export type JobState = PlanState | StopState | LiftState;

/** 이웃이 말이 없으면 길을 지우기까지의 초 */
export const DEAD = 8;

/** 들은 길 가운데 가장 싼 것 */
export const cheapest = (heard: Heard): Hop | null =>
  (["C", "D"] as const).reduce<Hop | null>((best, hop) => {
    const cost = heard[hop];
    if (cost == null) return best;
    const now = best === null ? null : heard[best];
    return now == null || cost < now ? hop : best;
  }, null);

export function describe(s: JobState): string {
  if (s.view === "plan") {
    const above = (["C", "D"] as const)
      .filter((hop) => hop in s.heard)
      .map((hop) => `${hop} ${s.heard[hop] ?? "gone"}`);
    return `above: ${above.join(", ") || "nothing"} | below: ${s.below ?? "nothing"}${s.move ? ` | ${s.move}` : ""}`;
  }
  if (s.view === "stop")
    return [
      `program ${s.running ? "running" : "stopped"}`,
      `quiet ${s.quiet}s`,
      `A ${s.route ? "has" : "lost"} the route`,
      `packets ${s.through ? "pass" : "do not come"}`,
    ].join(" | ");
  return `${s.kind}${s.up ? " goes up" : " stays below"}${s.limit ? " | limited" : ""}`;
}

export function scenarios(locale: Locale): Scenario<JobState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const plan: Frame<JobState>[] = [];
  let p: PlanState = { view: "plan", heard: {}, below: null, move: null, tells: [] };
  const step = (change: Partial<PlanState>, ko: string, en: string) => {
    p = { ...p, tells: [], ...change };
    plan.push({ state: p, caption: say(ko, en) });
  };
  step(
    {},
    "라우터 B 가 하는 일은 둘입니다. 위에서 길을 정하고, 아래에서 패킷을 넘깁니다.",
    "Router B does two jobs. Above, it decides the way. Below, it moves the packets.",
  );
  step(
    { heard: { C: 20, D: 30 }, move: "news", tells: ["C", "D"] },
    "C 와 D 가 저마다 10.3.0.0/24 로 가는 길을 알려 옵니다. 소식은 위로 갑니다.",
    "C and D each announce a way to 10.3.0.0/24. The news goes up.",
  );
  step(
    { below: cheapest(p.heard), move: "write" },
    "위는 들은 둘을 적어 두고 싼 쪽을 고릅니다. 고른 줄만 아래에 내려 적습니다.",
    "Above, both are kept and the cheaper way chosen. Only that row goes below.",
  );
  step(
    { move: "packet" },
    "패킷이 오면 아래의 표만 보고 넘깁니다. 위에는 묻지 않습니다.",
    "When a packet comes, only the table below is read. Nobody asks above.",
  );
  step(
    { heard: { C: null, D: 30 }, move: "news", tells: ["C"] },
    "C 가 이제 그 길이 끊겼다고 알려 옵니다. 이 소식도 위로 갑니다.",
    "Now C announces that its way is broken. This news goes up as well.",
  );
  step(
    { below: cheapest(p.heard), move: "write" },
    "위가 다시 고르고 아래의 줄을 바꿉니다. 적어 둔 D 쪽 길이 있어 바로 됩니다.",
    "Above, the choice is made again and the row below changed. The way through D was on file.",
  );
  step(
    { move: "packet" },
    "다음 패킷부터 D 로 갑니다. 정하는 일은 가끔, 넘기는 일은 패킷마다 합니다.",
    "From the next packet on, D gets them. Deciding is rare, moving is done for every packet.",
  );

  const stop: Frame<JobState>[] = [];
  let t: StopState = {
    view: "stop",
    running: true,
    quiet: 0,
    route: true,
    through: true,
    hello: true,
  };
  const tick = (change: Partial<StopState>, ko: string, en: string) => {
    t = { ...t, ...change };
    stop.push({ state: t, caption: say(ko, en) });
  };
  tick(
    {},
    "A 의 패킷이 B 를 지나 C 로 갑니다. B 의 위쪽은 2초마다 A 에게 인사를 보냅니다.",
    "A's packets go through B to C. Above, B sends A a hello every 2 seconds.",
  );
  tick(
    { running: false, hello: false },
    "B 의 위쪽 프로그램을 멈춥니다. 아래의 표는 그대로라서 패킷은 계속 넘어갑니다.",
    "Stop the program above in B. The table below is still there, so packets keep flowing.",
  );
  tick(
    { quiet: 7 },
    "7초가 지나도 잘 넘어갑니다. 그동안 A 는 B 의 인사를 한 번도 듣지 못했습니다.",
    "After 7 seconds they still flow. In that time A has not heard a single hello from B.",
  );
  tick(
    { quiet: DEAD, route: false, through: false },
    "8초가 되자 A 는 B 가 죽었다고 보고 길을 지웁니다. 이제 패킷이 가지 못합니다.",
    "At 8 seconds A takes B for dead and removes the route. Now the packets cannot go.",
  );
  tick(
    { running: true, quiet: 0, hello: true, route: true, through: true },
    "프로그램을 다시 돌리면 인사가 오가고, A 가 길을 다시 적고, 패킷이 흐릅니다.",
    "Run the program again: hellos are exchanged, A writes the route back, packets flow.",
  );

  const lift: Frame<JobState>[] = [];
  const lifted = (state: Omit<LiftState, "view">, ko: string, en: string) =>
    lift.push({ state: { view: "lift", ...state }, caption: say(ko, en) });
  lifted(
    { kind: "pass", up: false, limit: false },
    "C 로 가는 패킷은 아래로만 지나갑니다. 큰 라우터는 이 일을 전용 칩이 합니다.",
    "A packet for C only passes below. In big routers a dedicated chip does this.",
  );
  lifted(
    { kind: "mine", up: true, limit: false },
    "큰 라우터에서는 B 자신에게 온 핑이 위로 올라갑니다. 답장은 위의 프로그램이 만듭니다.",
    "In big routers, a ping sent to B itself goes up. A program there has to make the reply.",
  );
  lifted(
    { kind: "flood", up: true, limit: false },
    "위는 패킷을 빨리 다루도록 만들지 않았습니다. 몰려들면 이웃과의 인사도 놓칠 수 있습니다.",
    "Above is not built to handle packets fast. In a flood, hellos to and from neighbors can get lost too.",
  );
  lifted(
    { kind: "flood", up: true, limit: true },
    "그래서 올라가는 수를 제한합니다. 핑의 답이 늦거나 빠져도 지나는 패킷은 멀쩡합니다.",
    "So the number going up is limited. Ping replies may be late or missing, passing packets are fine.",
  );

  return [
    { label: say("정하고 넘기기", "Decide and move"), frames: plan },
    { label: say("위가 멈추면", "When above stops"), frames: stop },
    { label: say("위로 가는 것", "What goes up"), frames: lift },
  ];
}
