// 끊긴 것을 아는 데 걸리는 시간 (NET-020). 곧장 이은 선은 카드가 바로 알고, 사이에 스위치가 있으면 인사가 끊긴 시간으로만 안다.
// 인사 10초, 기다림 40초는 RFC 2328 의 본보기 값이자 FRR 의 처음 값, 0.3초 셋은 FRR 의 BFD 처음 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 인사의 사이와 놓쳐도 되는 수. 모두 0.1초 단위 */
export const HELLO = { every: 100, limit: 400 };
export const BFD = { every: 3, limit: 9 };

export interface LinkState {
  view: "cable" | "switch" | "fast";
  cut: boolean;
  /** 마지막 인사를 들은 뒤 지난 시간. 0.1초 단위 */
  quiet: number;
  /** A 의 카드에 불이 켜져 있나 */
  light: boolean;
  /** A 의 표에 적힌 다음 홉. 길을 막 뺐으면 null */
  hop: "C" | "B" | null;
  /** 세 방법을 한자리에 놓고 견주나 */
  compare?: boolean;
}

export const rule = (view: LinkState["view"]) => (view === "fast" ? BFD : HELLO);

/** 지금까지 놓친 인사의 수 */
export const missed = (s: LinkState) => Math.floor(s.quiet / rule(s.view).every);
/** 몇 번을 놓치면 끊긴 것으로 보나 */
export const allowed = (view: LinkState["view"]) => rule(view).limit / rule(view).every;

export function describe(s: LinkState): string {
  return [
    s.compare ? "compare" : s.view,
    s.cut ? "cut" : "whole",
    `card ${s.light ? "on" : "off"}`,
    s.view === "cable" ? "" : `quiet ${s.quiet / 10}s, missed ${missed(s)} of ${allowed(s.view)}`,
    `next hop ${s.hop ?? "none"}`,
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<LinkState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const run = (view: LinkState["view"]) => {
    const frames: Frame<LinkState>[] = [];
    let s: LinkState = { view, cut: false, quiet: 0, light: true, hop: "C" };
    return {
      frames,
      show: (change: Partial<LinkState>, ko: string, en: string) => {
        s = { ...s, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };

  const cable = run("cable");
  cable.show(
    {},
    "A 와 C 가 선 하나로 곧장 이어져 있습니다. A 의 패킷은 C 로 갑니다.",
    "A and C are joined directly by one cable. A's packets go to C.",
  );
  cable.show(
    { cut: true, light: false },
    "선이 끊기면 A 의 카드에 신호가 오지 않습니다. 카드의 불이 바로 꺼집니다.",
    "When the cable breaks, no signal reaches A's card. Its light goes out at once.",
  );
  cable.show(
    { hop: null },
    "카드가 꺼졌으니 기다릴 것이 없습니다. 그 카드로 나가던 길을 표에서 바로 뺍니다.",
    "The card is down, so there is nothing to wait for. Routes out of it leave the table at once.",
  );
  cable.show(
    { hop: "B" },
    "A 는 알고 있던 B 쪽 길로 돌립니다. 끊기는 순간 선 위에 있던 패킷만 잃습니다.",
    "A turns to the way through B. Only packets on the wire at that very moment are lost.",
  );

  const via = run("switch");
  via.show(
    {},
    "이번에는 사이에 스위치가 있습니다. A 와 C 는 10초마다 서로 인사합니다.",
    "This time a switch sits in between. A and C greet each other every 10 seconds.",
  );
  via.show(
    { cut: true },
    "스위치와 C 사이가 끊겼습니다. A 와 스위치 사이는 멀쩡해서 A 의 카드는 켜져 있습니다.",
    "The link between the switch and C breaks. The one to A is fine, so A's card stays up.",
  );
  via.show(
    { quiet: 100 },
    "10초, 올 인사가 오지 않습니다. 하나쯤은 가다 사라질 수도 있으니 A 는 더 기다립니다.",
    "After 10 seconds a hello is missing. One can get lost on the way, so A keeps waiting.",
  );
  via.show(
    { quiet: 300 },
    "30초, 셋을 놓쳤습니다. 그동안 보낸 패킷은 모두 끊긴 C 쪽으로 가서 사라집니다.",
    "After 30 seconds three are missing. Every packet sent so far went toward C and was lost.",
  );
  via.show(
    { quiet: 400, hop: "B" },
    "40초가 되자 C 를 없는 이웃으로 치고 B 쪽으로 돌립니다.",
    "At 40 seconds A gives C up as a neighbor and turns to B.",
  );

  const fast = run("fast");
  fast.show(
    {},
    "그래서 살았는지만 묻는 작은 인사를 따로 둡니다. 0.3초마다 오갑니다.",
    "So there is a separate small message that only asks: alive? It goes out every 0.3 seconds.",
  );
  fast.show(
    { cut: true, quiet: 3 },
    "끊겼습니다. 마지막 인사를 듣고 0.3초, 다음 것이 오지 않습니다. 아직은 기다립니다.",
    "The link breaks. 0.3 seconds after the last one, the next is missing. A still waits.",
  );
  fast.show(
    { quiet: 6 },
    "0.6초, 둘째도 오지 않습니다. 셋까지는 기다리기로 정해 두었습니다.",
    "At 0.6 seconds the second one is missing too. The rule is to wait for three.",
  );
  fast.show(
    { quiet: 9, hop: "B" },
    "0.9초, 셋을 놓쳤습니다. 이 소식을 라우팅 쪽에 넘기고 바로 B 쪽으로 돌립니다.",
    "At 0.9 seconds three are missing. Routing is told, and A turns to B right away.",
  );
  fast.show(
    { compare: true },
    "카드가 알면 바로, 작은 인사로는 0.9초 안에, 라우팅의 인사로는 40초 안에 압니다.",
    "The card knows at once, the small messages within 0.9 seconds, routing hellos within 40.",
  );

  return [
    { label: say("선이 끊기면", "The cable breaks"), frames: cable.frames },
    { label: say("사이에 스위치", "A switch between"), frames: via.frames },
    { label: say("더 자주 묻기", "Asking more often"), frames: fast.frames },
  ];
}
