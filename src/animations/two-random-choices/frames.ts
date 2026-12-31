// 둘만 뽑아 덜 바쁜 쪽으로 (NET-023): 같은 뽑기로 하나만 볼 때와 둘을 견줄 때를 나눠 보고, 모두가 늦은 소식을 볼 때 무엇이 다른지 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 서버의 수. 번호는 1 부터 적고 셈은 0 부터 한다 */
export const COUNT = 8;
const SEED = 74;

/** 씨앗이 같으면 늘 같은 차례로 뽑는다 (최소 표준 난수, 곱하는 수 48271) */
function* dice(seed: number) {
  for (let x = seed; ;) {
    x = (x * 48271) % 2147483647;
    yield x % COUNT;
  }
}

/** 요청 여덟이 저마다 뽑은 서로 다른 두 서버 */
export const DRAWS: readonly (readonly [number, number])[] = (() => {
  const roll = dice(SEED);
  const next = () => roll.next().value as number;
  return Array.from({ length: COUNT }, () => {
    const a = next();
    let b = next();
    while (b === a) b = next();
    return [a, b] as const;
  });
})();

export const NOBODY: readonly number[] = Array.from({ length: COUNT }, () => 0);
/** 소식에 적힌, 서버마다 들고 있는 요청 */
export const NEWS: readonly number[] = [2, 1, 3, 0, 2, 1, 2, 3];
export const BALANCERS = 4;

export type Way = "one" | "two" | "best";

/** 요청 하나가 갈 곳. seen 은 고르는 쪽이 알고 있는 바쁜 정도다 */
export function pick(way: Way, i: number, seen: readonly number[]): number {
  const [a, b] = DRAWS[i];
  if (way === "one") return a;
  if (way === "two") return seen[b] < seen[a] ? b : a;
  return seen.indexOf(Math.min(...seen));
}

/** 요청 count 개를 보낸다. 소식이 있으면 그것만 보고, 없으면 지금의 모습을 본다 */
export function send(way: Way, count: number, news?: readonly number[]): readonly number[] {
  const load = [...(news ?? NOBODY)];
  const to: number[] = [];
  for (let i = 0; i < count; i++) {
    const at = pick(way, i, news ?? load);
    load[at] += 1;
    to.push(at);
  }
  return to;
}

export interface SpreadState {
  way: Way;
  /** 소식. 장비 하나가 지금의 모습을 바로 볼 때는 null */
  news: readonly number[] | null;
  /** 요청마다 간 서버 */
  to: readonly number[];
  /** 이 단계에 보낸 것의 첫 차례 */
  since: number;
  /** 견준 두 서버를 보일 요청 */
  look: number | null;
  done: boolean;
}

/** 서버마다 쌓인 요청의 수 */
export const loads = (s: SpreadState): readonly number[] =>
  (s.news ?? NOBODY).map((n, k) => n + s.to.filter((at) => at === k).length);

export function describe(s: SpreadState): string {
  return [
    s.way,
    s.news ? `news ${s.news.join(" ")}` : "",
    `loads ${loads(s).join(" ")}`,
    s.look === null ? "" : `drew ${DRAWS[s.look].map((k) => k + 1).join(" and ")}`,
    s.to.length > s.since ? `sent ${s.to.length - s.since}` : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<SpreadState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const board = (way: Way, news: readonly number[] | null = null) => {
    const frames: Frame<SpreadState>[] = [];
    let sent = 0;
    return {
      frames,
      show: (count: number, ko: string, en: string, more: Partial<SpreadState> = {}) => {
        const rule = more.way ?? way;
        frames.push({
          state: {
            way: rule,
            news,
            to: send(rule, count, news ?? undefined),
            since: sent,
            look: null,
            done: false,
            ...more,
          },
          caption: say(ko, en),
        });
        sent = count;
      },
    };
  };

  const one = board("one");
  one.show(
    0,
    "서버 여덟에 요청 여덟을 나눕니다. 누가 바쁜지 보지 않고 아무 데나 하나를 뽑습니다.",
    "Eight requests for eight servers. Each picks one at random, without asking who is busy.",
  );
  one.show(
    3,
    "처음 셋은 7번, 1번, 2번으로 갔습니다. 아직은 겹치지 않았습니다.",
    "The first three went to 7, 1 and 2. So far no server was picked twice.",
  );
  one.show(
    5,
    "넷째와 다섯째가 다시 1번과 2번을 뽑았습니다. 노는 서버가 다섯이나 있는데도요.",
    "The fourth and fifth picked 1 and 2 again, although five servers had nothing to do.",
  );
  one.show(
    8,
    "여덟을 다 나누니 2번은 셋을 받았고, 3번과 4번과 8번은 하나도 받지 못했습니다.",
    "With all eight handed out, server 2 has three, while 3, 4 and 8 got nothing.",
    { done: true },
  );

  const two = board("two");
  two.show(
    0,
    "이번에는 둘을 뽑아 더 적게 든 쪽에 줍니다. 여덟을 모두 살피지는 않습니다.",
    "Now each request draws two servers and takes the one holding less. It never looks at all eight.",
  );
  two.show(
    3,
    "처음 셋은 뽑은 둘이 모두 비어 있었습니다. 그럴 때는 먼저 뽑은 쪽으로 갑니다.",
    "For the first three, both servers drawn were empty. Then the one drawn first gets it.",
  );
  two.show(
    4,
    "넷째는 1번과 8번을 뽑았습니다. 1번은 이미 하나를 들고 있으니 8번으로 갑니다.",
    "The fourth drew 1 and 8. Server 1 already holds one, so it goes to 8.",
    { look: 3 },
  );
  two.show(
    5,
    "다섯째는 2번과 6번을 뽑았습니다. 이번에도 비어 있는 6번으로 갑니다.",
    "The fifth drew 2 and 6. Again it goes to the empty one, 6.",
    { look: 4 },
  );
  two.show(
    8,
    "여덟을 다 나누니 가장 많이 받은 서버가 둘입니다. 노는 서버는 3번 하나뿐입니다.",
    "With all eight handed out, no server has more than two. Only server 3 got nothing.",
    { done: true },
  );

  const stale = board("best", NEWS);
  stale.show(
    0,
    "분산 장비 넷이 같은 소식을 봅니다. 서버마다 든 요청의 수이고, 가끔만 새로 옵니다.",
    "Four balancers read the same news: how many requests each server holds. It comes rarely.",
  );
  stale.show(
    4,
    "저마다 가장 적은 곳을 고르니 모두 4번입니다. 요청 넷이 한 곳으로 몰렸습니다.",
    "Each picks the server with the fewest, and that is 4 for all of them. Four requests, one place.",
  );
  stale.show(
    8,
    "새 소식은 아직입니다. 소식에는 4번이 여전히 0 이라 다음 넷도 4번으로 갑니다.",
    "No fresh news yet. It still says 0 for server 4, so the next four go there too.",
  );
  stale.show(
    0,
    "처음으로 돌아가, 이번에는 장비마다 둘을 뽑아 소식에 더 적게 적힌 쪽을 고릅니다.",
    "Back to the start. This time each balancer draws two and picks the one with less in the news.",
    { way: "two" },
  );
  stale.show(
    8,
    "소식은 똑같이 늦었지만 뽑은 둘이 저마다 달라 흩어집니다. 가장 많은 곳이 넷입니다.",
    "The news is just as old, but everyone drew different pairs. The busiest server holds four.",
    { way: "two", done: true },
  );

  return [
    { label: say("하나만 뽑으면", "Pick one"), frames: one.frames },
    { label: say("둘을 뽑으면", "Pick two"), frames: two.frames },
    { label: say("소식이 늦으면", "When news is late"), frames: stale.frames },
  ];
}
