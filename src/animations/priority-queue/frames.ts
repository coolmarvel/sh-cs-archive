// 우선순위 큐 (DSA-004). 온 차례대로 부르는 줄과 급한 것부터 부르는 줄에 같은 사람들을 세운다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface Person {
  id: string;
  /** 작을수록 급하다 */
  key: number;
  /** 몇 번째로 왔나 */
  came: number;
  label: string;
}

export interface QueueState {
  waiting: readonly Person[];
  called: readonly Person[];
  /** 다음에 부를 사람 */
  next: string | null;
  /** 방금 온 사람 */
  fresh: string | null;
  /** 온 차례를 상자에 함께 적는다 */
  order: boolean;
}

export const people = (keys: readonly number[], names?: readonly string[]): Person[] =>
  keys.map((key, i) => ({
    id: `p${i}`,
    key,
    came: i + 1,
    label: `${key}${names?.[i] ?? ""}`,
  }));

/** a 를 b 보다 먼저 불러야 하나 */
export type Before = (a: Person, b: Person) => boolean;
export const cameFirst: Before = (a, b) => a.came < b.came;
export const moreUrgent: Before = (a, b) => a.key < b.key;
export const urgentThenCame: Before = (a, b) =>
  a.key < b.key || (a.key === b.key && a.came < b.came);

/** 다음에 부를 사람. 기준으로 가릴 수 없으면 앞에 적힌 사람 */
export const nextOf = (waiting: readonly Person[], before: Before): Person =>
  waiting.reduce((best, p) => (before(p, best) ? p : best));

/** times 명을 부른 뒤의 두 줄 */
export function call(waiting: readonly Person[], times: number, before: Before) {
  let left = [...waiting];
  const called: Person[] = [];
  for (let i = 0; i < times; i++) {
    const p = nextOf(left, before);
    called.push(p);
    left = left.filter((x) => x.id !== p.id);
  }
  return { waiting: left, called };
}

export const FOUR = [3, 5, 2, 4] as const;
export const LATE = 1;

/** 둘을 부른 뒤에 급한 1 이 온다. 다섯을 모두 부른 차례까지 */
export function day(before: Before) {
  const all = people([...FOUR, LATE]);
  const late = all[4];
  const start = call(all.slice(0, 4), 2, before);
  const joined = [...start.waiting, late];
  return { late, start, joined, then: (n: number) => call(joined, n, before) };
}

export function scenarios(locale: Locale): Scenario<QueueState>[] {
  const ko = locale === "ko";
  const f = (s: Partial<QueueState>, caption: string): Frame<QueueState> => ({
    state: { waiting: [], called: [], next: null, fresh: null, order: false, ...s },
    caption,
  });
  const four = people([...FOUR, LATE]).slice(0, 4);
  const line = day(cameFirst);
  const urgent = day(moreUrgent);
  const one = urgent.then(1);
  const twins = people([2, 3, 2], ["A", "", "B"]);
  // 순위만 보면 가릴 수 없으니 뒤에 적힌 B 가 나올 수도 있다
  const careless = call([...twins].reverse(), 1, moreUrgent);
  const fair = call(twins, 2, urgentThenCame);
  return [
    {
      label: ko ? "온 차례대로" : "First come first",
      frames: [
        f(
          { waiting: four },
          ko
            ? "응급실에 네 사람이 기다립니다. 적힌 수가 작을수록 급합니다."
            : "Four people wait in an emergency room. The smaller the number, the more urgent.",
        ),
        f(
          {
            waiting: line.start.waiting,
            called: line.start.called,
            next: line.start.waiting[0].id,
          },
          ko
            ? "온 차례대로 부르니 3 과 5 가 먼저입니다. 더 급한 2 는 아직 기다립니다."
            : "Called in the order they came, 3 and 5 go first. The 2, more urgent, is still waiting.",
        ),
        f(
          { waiting: line.joined, called: line.start.called, fresh: line.late.id },
          ko
            ? "가장 급한 1 이 방금 왔습니다. 그런데 맨 뒤에 섭니다."
            : "The most urgent of all, a 1, has just come in. And it has to stand at the back.",
        ),
        f(
          { called: [...line.start.called, ...line.then(3).called] },
          ko
            ? "2 와 4 가 끝나고서야 1 의 차례가 왔습니다. 가장 급한 사람이 맨 나중입니다."
            : "Only after the 2 and the 4 is it the 1's turn. The most urgent one came last.",
        ),
      ],
    },
    {
      label: ko ? "급한 것부터" : "Most urgent first",
      frames: [
        f(
          { waiting: four, next: nextOf(four, moreUrgent).id },
          ko
            ? "이번에는 기다리는 사람 가운데 가장 작은 수를 먼저 부릅니다. 2 입니다."
            : "This time the smallest number among those waiting is called first. That is the 2.",
        ),
        f(
          {
            waiting: urgent.start.waiting,
            called: urgent.start.called,
            next: nextOf(urgent.start.waiting, moreUrgent).id,
          },
          ko
            ? "2 다음은 3 입니다. 이대로라면 다음은 4 입니다."
            : "After the 2 comes the 3. As things stand, the 4 would be next.",
        ),
        f(
          { waiting: urgent.joined, called: urgent.start.called, fresh: urgent.late.id },
          ko
            ? "그런데 1 이 왔습니다. 남은 둘보다 급합니다."
            : "But now a 1 comes in. It is more urgent than the two who are left.",
        ),
        f(
          { waiting: one.waiting, called: [...urgent.start.called, ...one.called] },
          ko
            ? "그래서 1 을 바로 부릅니다. 다섯째로 왔는데 셋째로 불렸습니다."
            : "So the 1 is called at once. It came in fifth and was called third.",
        ),
        f(
          { called: [...urgent.start.called, ...urgent.then(3).called] },
          ko
            ? "남은 4 와 5 도 작은 것부터입니다. 부를 때마다 그때 가장 급한 사람이 나왔습니다."
            : "Then the 4 and the 5. Each call brought whoever was the most urgent at that moment.",
        ),
      ],
    },
    {
      label: ko ? "순위가 같으면" : "Equal numbers",
      frames: [
        f(
          { waiting: twins },
          ko
            ? "2 가 둘입니다. A 가 먼저 왔고 B 가 나중에 왔습니다."
            : "There are two with the number 2. A came first, and B came later.",
        ),
        f(
          { waiting: twins.filter((p) => p.id !== careless.called[0].id), called: careless.called },
          ko
            ? "순위만 보면 둘은 같습니다. B 가 먼저 나와도 규칙을 어긴 것이 아닙니다."
            : "By their number they are equal. If B comes out first, no rule is broken.",
        ),
        f(
          { waiting: twins, order: true, next: nextOf(twins, urgentThenCame).id },
          ko
            ? "그래서 온 차례도 함께 적습니다. 순위가 같으면 온 차례가 앞선 쪽이 먼저입니다."
            : "So note when each one came as well. With equal numbers, the earlier one goes first.",
        ),
        f(
          { waiting: fair.waiting, called: fair.called, order: true },
          ko
            ? "이제 A 가 먼저, 그다음이 B 입니다. 순위가 같은 둘은 온 차례대로 나왔습니다."
            : "Now A goes first, and then B. The two with equal numbers came out in the order they arrived.",
        ),
      ],
    },
  ];
}

export function describe(s: QueueState): string {
  const names = (list: readonly Person[]) =>
    list.map((p) => p.label + (s.order ? `#${p.came}` : "")).join(" ") || "nobody";
  const find = (id: string | null) => s.waiting.find((p) => p.id === id)?.label;
  const next = find(s.next);
  const fresh = find(s.fresh);
  return `waiting ${names(s.waiting)}, called ${names(s.called)}${next ? `, next ${next}` : ""}${fresh ? `, just came ${fresh}` : ""}`;
}
