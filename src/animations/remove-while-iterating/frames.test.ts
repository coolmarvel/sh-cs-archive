import { describe as suite, expect, it } from "vitest";
import { START, TARGET, scenarios, sweepBack, sweepCopy, sweepFront, type Item } from "./frames";

const values = (items: readonly Item[]) => items.map((x) => x.value);
const make = (list: readonly number[]): Item[] => list.map((value, i) => ({ id: `v${i}`, value }));

suite("훑으면서 빼기 (CASE-544)", () => {
  it("앞에서부터 빼면 바로 뒤에 있던 8 을 건너뛴다", () => {
    const steps = sweepFront();
    expect(values(steps.at(-1)!.items)).toEqual([5, 8, 3, 1]);
    expect(steps[2]).toMatchObject({ read: 2, skipped: ["v2"] });
    // 건너뛴 값은 그 뒤로도 건너뛴 값이다
    expect(steps[3]).toMatchObject({ read: 3, removed: "v4", skipped: ["v2"] });
    // 둘째로 뺀 뒤에는 1 이 당겨져 보지 않은 채 끝난다
    expect(steps[4]).toMatchObject({ read: null, skipped: ["v2", "v5"] });
    expect(steps.at(-1)).toMatchObject({ done: true, skipped: ["v2", "v5"], moves: 5 });
  });

  it("뒤에서부터 빼면 모두 빠지고 옮긴 것은 다섯이다", () => {
    const last = sweepBack().at(-1)!;
    expect(values(last.items)).toEqual([5, 3, 1]);
    expect(last.moves).toBe(5);
  });

  it("남길 것만 옮겨 적으면 모두 빠지고 옮긴 것은 둘이다", () => {
    const steps = sweepCopy();
    expect(values(steps.at(-1)!.items)).toEqual([5, 3, 1]);
    expect(steps.at(-1)).toMatchObject({ moves: 2, length: 3 });
    expect(steps.map((s) => s.write)).toEqual([1, 1, 1, 2, 2, 3, null]);
  });

  it("어떤 입력에서도 뒤에서부터와 옮겨 적기는 답이 같다", () => {
    for (let n = 0; n < 200; n++) {
      const list = Array.from({ length: n % 9 }, (_, i) =>
        (n * 7 + i * i * 3) % 4 === 0 ? TARGET : i,
      );
      const want = list.filter((x) => x !== TARGET);
      expect(values(sweepBack(make(list)).at(-1)!.items)).toEqual(want);
      expect(values(sweepCopy(make(list)).at(-1)!.items)).toEqual(want);
    }
  });

  it("본문의 표: 세 방법이 옮기는 횟수", () => {
    const count = (n: number, drop: (i: number) => boolean) => {
      let stay = 0;
      let back = 0;
      let copy = 0;
      let kept = 0;
      let removed = 0;
      for (let i = n - 1; i >= 0; i--) {
        if (drop(i)) {
          stay += n - 1 - i;
          back += kept;
        } else kept++;
      }
      for (let i = 0; i < n; i++) {
        if (drop(i)) removed++;
        else if (removed > 0) copy++;
      }
      return [stay, back, copy];
    };
    expect(count(6, (i) => START[i].value === TARGET)).toEqual([8, 5, 2]);
    expect(count(100_000, (i) => i % 2 === 1)).toEqual([2_499_950_000, 1_249_975_000, 49_999]);
  });

  it("8 이 붙어 있지 않으면 앞에서부터도 맞아 보인다", () => {
    expect(values(sweepFront(make([5, 8, 3, 8, 1])).at(-1)!.items)).toEqual([5, 3, 1]);
    expect(scenarios("ko")[0].frames[0].state.items).toEqual(START);
  });
});
