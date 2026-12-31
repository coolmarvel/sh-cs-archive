// 서버가 빠져도 자리를 지키는 셈 (NET-023): 같은 그림 열두 장을 나머지로, 그리고 고리로 나눠 두고 서버 하나를 뺐을 때 몇 장이 옮기는지 센다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ServerId = "s1" | "s2" | "s3" | "s4";
export const SERVERS: readonly ServerId[] = ["s1", "s2", "s3", "s4"];
export const GONE: ServerId = "s4";
/** 셈한 값은 0 부터 23 까지다 */
export const RING = 24;
/** 그림 열두 장의 이름을 셈한 값 */
export const ITEMS: readonly number[] = [1, 3, 5, 6, 8, 10, 11, 12, 14, 16, 19, 21];

/** 서버의 이름을 셈해 얻은 고리 위의 자리. 앞의 하나만 쓰거나 셋을 모두 쓴다 */
const MARKS: Record<ServerId, readonly number[]> = {
  s1: [7, 0, 15],
  s2: [9, 2, 22],
  s3: [13, 18, 23],
  s4: [20, 4, 17],
};

export type Marks = ReadonlyMap<number, ServerId>;
export const marksOf = (servers: readonly ServerId[], each: number): Marks =>
  new Map(servers.flatMap((id) => MARKS[id].slice(0, each).map((at) => [at, id] as const)));

/** 나머지로: 서버의 수로 나눈 나머지가 서버의 차례다 */
export const byRemainder = (value: number, servers: readonly ServerId[]): ServerId =>
  servers[value % servers.length];

/** 고리로: 제자리에서 시계 방향으로 가다 처음 만나는 서버다 */
export function onRing(value: number, marks: Marks): ServerId {
  for (let k = 0; k < RING; k++) {
    const found = marks.get((value + k) % RING);
    if (found) return found;
  }
  throw new Error("고리에 서버가 없다");
}

export type Owners = Readonly<Record<number, ServerId>>;
const owners = (give: (value: number) => ServerId): Owners =>
  Object.fromEntries(ITEMS.map((value) => [value, give(value)]));

export const remainder = (servers: readonly ServerId[]) =>
  owners((value) => byRemainder(value, servers));
export const ringed = (servers: readonly ServerId[], each: number) => {
  const marks = marksOf(servers, each);
  return owners((value) => onRing(value, marks));
};

export const moved = (before: Owners, after: Owners): readonly number[] =>
  ITEMS.filter((value) => before[value] !== after[value]);
export const countOf = (all: Owners, id: ServerId) =>
  ITEMS.filter((value) => all[value] === id).length;

export interface HashState {
  view: "boxes" | "ring";
  servers: readonly ServerId[];
  /** 고리에 서버마다 두는 표시의 수 */
  each: number;
  /** 지금 맡은 서버. 빠진 서버의 것은 아직 옮기기 전일 수 있다 */
  owner: Owners;
  /** 아직 자리를 찾지 않은 그림은 회색으로 둔다 */
  placed: boolean;
  /** 방금 옮긴 그림 */
  moved: readonly number[];
  /** 이 단계에서 따라가 보는 그림 */
  follow: number | null;
  /** 다시 가져와야 하는 그림의 수를 보인다 */
  fetch: boolean;
  done: boolean;
}

export function describe(s: HashState): string {
  return [
    s.view,
    `servers ${s.servers.join(",")}`,
    s.view === "ring" ? `${s.each} mark${s.each > 1 ? "s" : ""} each` : "",
    s.placed ? SERVERS.map((id) => `${id}:${countOf(s.owner, id)}`).join(" ") : "not placed",
    s.moved.length ? `moved ${s.moved.join(" ")}` : "",
    s.follow === null ? "" : `following ${s.follow}`,
    s.fetch ? "fetched again" : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<HashState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const left = SERVERS.filter((id) => id !== GONE);

  const story = (start: Partial<HashState>) => {
    const frames: Frame<HashState>[] = [];
    const base: HashState = {
      view: "ring",
      servers: SERVERS,
      each: 1,
      owner: ringed(SERVERS, 1),
      placed: true,
      moved: [],
      follow: null,
      fetch: false,
      done: false,
      ...start,
    };
    return {
      frames,
      show: (change: Partial<HashState>, ko: string, en: string) =>
        frames.push({ state: { ...base, ...change }, caption: say(ko, en) }),
    };
  };

  const four = remainder(SERVERS);
  const three = remainder(left);
  const boxes = story({ view: "boxes", owner: four });
  boxes.show(
    {},
    "그림 열두 장을 서버 넷이 나눠 둡니다. 이름을 셈한 값을 4로 나눈 나머지로 고릅니다.",
    "Four servers share twelve pictures. Each name gives a value; its remainder by 4 picks one.",
  );
  boxes.show(
    { follow: 11 },
    "값이 11 이면 나머지가 3 이라 s4 입니다. 누가 셈해도 같으니 적어 둘 표가 없습니다.",
    "For the value 11 the remainder is 3, so s4. Anyone gets the same, so no table is needed.",
  );
  boxes.show(
    { servers: left, owner: three, moved: moved(four, three) },
    "s4 가 빠져 이제 3으로 나눕니다. s4 의 셋만이 아니라 여섯이 더 자리를 옮깁니다.",
    "s4 is gone, so now it is the remainder by 3. Not only its three move, but six more as well.",
  );
  boxes.show(
    { servers: left, owner: three, moved: moved(four, three), fetch: true },
    "옮긴 곳에는 그 그림이 없습니다. 열두 장 가운데 아홉을 한꺼번에 다시 가져와야 합니다.",
    "The new places do not have them. Nine of the twelve must be fetched again, all at once.",
  );

  const one = ringed(SERVERS, 1);
  const oneLeft = ringed(left, 1);
  const ring = story({});
  ring.show(
    { servers: [], placed: false },
    "셈한 값 0부터 23까지를 고리로 놓습니다. 23 다음은 다시 0 입니다.",
    "The values from 0 to 23 are laid out as a ring. After 23 comes 0 again.",
  );
  ring.show(
    { placed: false },
    "서버도 이름을 셈해 고리에 앉힙니다. s1 은 7, s2 는 9, s3 는 13, s4 는 20 입니다.",
    "Servers are seated by the value of their names too: s1 at 7, s2 at 9, s3 at 13, s4 at 20.",
  );
  ring.show(
    { placed: false, follow: 16 },
    "값이 16 인 그림은 거기서 시계 방향으로 갑니다. 처음 만나는 s4 가 맡습니다.",
    "The picture with the value 16 goes clockwise from there. The first server it meets is s4.",
  );
  ring.show(
    {},
    "열두 장이 모두 이렇게 제 서버를 찾습니다. s4 가 맡은 것은 14, 16, 19 입니다.",
    "All twelve find their servers this way. s4 holds 14, 16 and 19.",
  );
  ring.show(
    { servers: left, owner: oneLeft, moved: moved(one, oneLeft), done: true },
    "s4 가 빠지면 그 셋만 더 가서 s1 을 만납니다. 나머지 아홉은 그대로입니다.",
    "When s4 leaves, only those three go on, until they meet s1. The other nine stay put.",
  );

  const many = ringed(SERVERS, 3);
  const manyLeft = ringed(left, 3);
  const marks = story({ servers: left, owner: oneLeft });
  marks.show(
    { servers: SERVERS, owner: one },
    "자리가 하나씩이면 고르지 않습니다. s1 은 다섯을 맡는데 s2 는 하나뿐입니다.",
    "With one seat each the shares are uneven. s1 holds five, while s2 holds only one.",
  );
  marks.show(
    { moved: moved(one, oneLeft) },
    "s4 가 빠지면 그 몫 셋이 모두 s1 에 얹힙니다. s1 이 여덟을 맡게 됩니다.",
    "And when s4 leaves, its whole share lands on s1, which now holds eight.",
  );
  marks.show(
    { servers: SERVERS, each: 3, owner: many },
    "그래서 서버마다 자리를 셋씩 둡니다. 이제 넷이 셋씩 고르게 맡습니다.",
    "So each server gets three seats on the ring. Now all four hold three each.",
  );
  marks.show(
    { each: 3, owner: manyLeft, moved: moved(many, manyLeft), done: true },
    "s4 가 빠져도 그 셋이 s1, s2, s3 로 하나씩 흩어집니다. 한 곳만 바빠지지 않습니다.",
    "When s4 leaves, its three scatter, one each to s1, s2 and s3. No single server is swamped.",
  );

  return [
    { label: say("나머지로 고르면", "By remainder"), frames: boxes.frames },
    { label: say("고리에 놓으면", "On a ring"), frames: ring.frames },
    { label: say("자리를 여럿 두면", "Several seats"), frames: marks.frames },
  ];
}
