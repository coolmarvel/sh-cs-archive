// 순위가 바뀌면 (DSA-004). 힙에 든 값을 고치고 올리기, 자리를 적은 표, 새로 넣고 낡은 것 버리기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { firstBroken, keysOf, pop, push, siftUp, type Item } from "../heap-in-an-array/heap";

export interface ChangeState {
  items: readonly Item[];
  /** 이름마다 적어 둔 칸 번호. 표를 쓰는 시나리오에서만 */
  places: Readonly<Record<string, number>> | null;
  /** 순위가 바뀐 이름 */
  who: string | null;
  /** 규칙을 어긴 칸 */
  bad: number | null;
  /** 이번에 꺼내게 될 칸 */
  taking: number | null;
  /** 꺼낸 것들. 낡아서 버린 것도 함께 */
  out: readonly { item: Item; stale: boolean }[];
  /** 표에서 이번에 고친 이름 */
  noted: readonly string[];
  done: boolean;
}

const named = (name: string, key: number, id = name): Item => ({
  id,
  key,
  label: `${name}${key}`,
});
export const nameOf = (x: Item) => (x.label ?? "").slice(0, 1);
export const START: readonly Item[] = [
  named("A", 1),
  named("B", 3),
  named("C", 2),
  named("D", 7),
  named("E", 4),
];
export const WHO = "D";

/** 이름마다 지금 있는 칸의 번호 */
export const placesOf = (items: readonly Item[]) =>
  Object.fromEntries(items.map((x, i) => [nameOf(x), i]));

/** 칸은 그대로 두고 적힌 순위만 고친 배열 */
export const rewritten = (items: readonly Item[], who: string, key: number): Item[] =>
  items.map((x) => (nameOf(x) === who ? { ...named(who, key), id: x.id } : x));

/** 낡은 것을 버리며 끝까지 꺼낸다. 처음 나온 것만 쓴다 */
export function drain(start: readonly Item[]) {
  const items = [...start];
  const seen = new Set<string>();
  const rounds: { items: Item[]; out: { item: Item; stale: boolean }[] }[] = [];
  const out: { item: Item; stale: boolean }[] = [];
  while (items.length) {
    const item = pop(items).out;
    const stale = seen.has(nameOf(item));
    seen.add(nameOf(item));
    out.push({ item, stale });
    rounds.push({ items: [...items], out: [...out] });
  }
  return rounds;
}

export function scenarios(locale: Locale): Scenario<ChangeState>[] {
  const ko = locale === "ko";
  const f = (
    items: readonly Item[],
    s: Partial<ChangeState>,
    caption: string,
  ): Frame<ChangeState> => ({
    state: {
      items: [...items],
      places: null,
      who: null,
      bad: null,
      taking: null,
      out: [],
      noted: [],
      done: false,
      ...s,
    },
    caption,
  });
  const quiet = rewritten(START, WHO, 0);
  const work = [...quiet];
  const looks = siftUp(work, placesOf(quiet)[WHO]);
  const doubled = [...START];
  push(doubled, named(WHO, 0, "D2"));
  const rounds = drain(doubled);
  const last = rounds.length - 1;
  return [
    {
      label: ko ? "그냥 고치면" : "Just rewriting it",
      frames: [
        f(
          START,
          { who: WHO },
          ko
            ? "이름과 순위를 함께 담은 힙입니다. 순위가 7 인 D 가 갑자기 가장 급해졌습니다."
            : "A heap of names with their numbers. D had the number 7 and is suddenly the most urgent.",
        ),
        f(
          quiet,
          { who: WHO, bad: firstBroken(keysOf(quiet)) },
          ko
            ? "7 을 0 으로 고쳐 적기만 했습니다. 부모인 B3 보다 작으니 규칙이 깨졌습니다."
            : "We only wrote 0 over the 7. It is smaller than its parent B3, so the rule is broken.",
        ),
        f(
          quiet,
          { who: WHO, taking: 0 },
          ko
            ? "이대로 꺼내면 맨 위의 A1 이 나옵니다. 가장 급한 D0 은 아직 아래에 있습니다."
            : "Take one out now, and you get A1 from the top. D0, the most urgent, is still below.",
        ),
        f(
          work,
          { who: WHO, done: true },
          ko
            ? "고친 칸에서 위로 올리면 규칙이 돌아옵니다. 순위의 수가 커졌다면 아래로 내립니다."
            : "Move it up from its cell, and the rule holds again. A number that grew would move down.",
        ),
      ],
    },
    {
      label: ko ? "자리를 적어 두면" : "Noting the places",
      frames: [
        f(
          START,
          { who: WHO, places: placesOf(START) },
          ko
            ? "D 가 몇 번 칸에 있는지는 힙만 봐서는 모릅니다. 그래서 이름마다 번호를 적어 둡니다."
            : "The heap itself does not tell which cell D is in. So we note the number for each name.",
        ),
        f(
          quiet,
          { who: WHO, places: placesOf(quiet), noted: [WHO], bad: firstBroken(keysOf(quiet)) },
          ko
            ? "표를 보니 D 는 3번입니다. 훑지 않고 바로 가서 0 으로 고칩니다."
            : "The notes say that D is in number 3. We go straight there and write the 0.",
        ),
        f(
          looks[0].after,
          { who: WHO, places: placesOf(looks[0].after), noted: ["B", "D"] },
          ko
            ? "B 와 자리를 바꿉니다. 바꿀 때마다 표에 적은 두 번호도 함께 고칩니다."
            : "D swaps with B. At every swap, the two numbers in the notes have to change as well.",
        ),
        f(
          looks[1].after,
          { who: WHO, places: placesOf(looks[1].after), noted: ["A", "D"], done: true },
          ko
            ? "A 와도 바꿔 맨 위입니다. 표에도 D 가 0번입니다."
            : "One more swap, with A, and D is at the top. The notes say 0 for D as well.",
        ),
      ],
    },
    {
      label: ko ? "새로 넣고 버리면" : "Adding it again",
      frames: [
        f(
          doubled,
          { who: WHO },
          ko
            ? "D7 을 찾지 않고 D0 을 하나 더 넣었습니다. D 가 둘이 되었습니다."
            : "We do not look for D7. We just add a D0. Now D is in there twice.",
        ),
        f(
          rounds[0].items,
          { who: WHO, out: rounds[0].out },
          ko
            ? "D0 이 먼저 나옵니다. D 는 처리했다고 따로 적어 둡니다."
            : "D0 comes out first. We make a note that D has been dealt with.",
        ),
        f(
          rounds[last - 1].items,
          { who: WHO, out: rounds[last - 1].out, taking: 0 },
          ko
            ? "A, C, B, E 도 나왔습니다. 이제 맨 위에 옛 D7 이 남았습니다."
            : "A, C, B and E have come out too. Now the old D7 is left at the top.",
        ),
        f(
          rounds[last].items,
          { who: WHO, out: rounds[last].out, done: true },
          ko
            ? "D 는 이미 처리했으니 D7 은 버립니다. 낡은 것은 나올 때 가려냅니다."
            : "D has been dealt with already, so D7 is thrown away. Old entries are caught on the way out.",
        ),
      ],
    },
  ];
}

export function describe(s: ChangeState): string {
  const label = (x: Item) => x.label ?? String(x.key);
  const out = s.out.map((o) => label(o.item) + (o.stale ? " (thrown away)" : "")).join(" ");
  const places = s.places
    ? `, notes ${Object.entries(s.places)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([n, i]) => `${n}=${i}`)
        .join(" ")}`
    : "";
  return `heap ${s.items.map(label).join(" ") || "empty"}${s.who ? `, changed ${s.who}` : ""}${s.bad === null ? "" : `, broken at ${s.bad}`}${s.taking === null ? "" : `, next to come out ${s.taking}`}${places}${out ? `, taken ${out}` : ""}${s.done ? ", done" : ""}`;
}
