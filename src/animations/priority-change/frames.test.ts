import { describe as suite, expect, it } from "vitest";
import {
  firstBroken,
  itemsOf,
  keysOf,
  pop,
  push,
  siftDown,
  siftUp,
} from "../heap-in-an-array/heap";
import { START, WHO, drain, nameOf, placesOf, rewritten, scenarios } from "./frames";

const labels = (list: readonly { label?: string }[]) => list.map((x) => x.label);

suite("순위가 바뀌면 (CASE-566)", () => {
  it("고쳐 적기만 하면 규칙이 깨지고 덜 급한 A1 이 먼저 나온다", () => {
    expect(firstBroken(keysOf(START))).toBe(-1);
    const quiet = rewritten(START, WHO, 0);
    expect(firstBroken(keysOf(quiet))).toBe(3);
    expect(pop([...quiet]).out.label).toBe("A1");
    siftUp(quiet, 3);
    expect(labels(quiet)).toEqual(["D0", "A1", "C2", "B3", "E4"]);
    expect(firstBroken(keysOf(quiet))).toBe(-1);
  });

  it("수가 커진 쪽은 아래로 내리면 규칙이 돌아온다", () => {
    const slow = rewritten(START, "A", 9);
    expect(firstBroken(keysOf(slow))).toBeGreaterThan(0);
    siftDown(slow, 0);
    expect(firstBroken(keysOf(slow))).toBe(-1);
    expect(labels(slow)).toEqual(["C2", "B3", "A9", "D7", "E4"]);
  });

  it("가운데를 지울 때 내리기만 하면 깨진 채 남을 수 있다. 올리기까지 해야 한다", () => {
    const items = itemsOf([1, 10, 2, 11, 12, 3, 4]);
    expect(firstBroken(keysOf(items))).toBe(-1);
    items[3] = items.pop() as (typeof items)[number];
    siftDown(items, 3);
    expect(firstBroken(keysOf(items))).toBe(3);
    siftUp(items, 3);
    expect(keysOf(items)).toEqual([1, 4, 2, 10, 12, 3]);
    expect(firstBroken(keysOf(items))).toBe(-1);
  });

  it("밀렸을 때는 낡은 것이 먼저 나온다. 지금의 순위와 견주면 가려진다", () => {
    const now: Record<string, number> = { A: 1, B: 3, C: 2, D: 7, E: 4 };
    const items = [...START];
    push(items, { id: "A2", key: 6, label: "A6" });
    now.A = 6;
    const kept: string[] = [];
    const first = pop([...items]).out;
    expect(first.label).toBe("A1");
    while (items.length) {
      const { out } = pop(items);
      if (now[nameOf(out)] === out.key) kept.push(out.label ?? "");
    }
    expect(kept).toEqual(["C2", "B3", "E4", "A6", "D7"]);
  });

  it("버리는 기준: 앞당겨지기만 하면 표시로, 밀리기만 하면 순위로 충분하고, 양쪽이면 둘 다 있어야 한다", () => {
    let seed = 5;
    const next = (m: number) => Math.floor(((seed = (seed * 48271) % 2147483647) / 2147483647) * m);
    /** 이름 넷의 순위를 여섯 번 바꾸고, 기준마다 틀린 적이 있는지 본다 */
    const wrong = (way: "sooner" | "later" | "both") => {
      const bad = { mark: 0, rank: 0, both: 0 };
      for (let round = 0; round < 400; round++) {
        const now = Array.from({ length: 4 }, () => 1 + next(9));
        const entries = now.map((key, name) => ({ name, key }));
        for (let i = 0; i < 6; i++) {
          const name = next(4);
          const old = now[name];
          const key =
            way === "sooner"
              ? old - 1 - next(3)
              : way === "later"
                ? old + 1 + next(3)
                : 1 + next(9);
          if (key === old) continue;
          now[name] = key;
          entries.push({ name, key });
        }
        const order = [...entries].sort((a, b) => a.key - b.key);
        const right = [...now].sort((a, b) => a - b).join();
        for (const rule of ["mark", "rank", "both"] as const) {
          const done = new Set<number>();
          const out = order.filter((e) => {
            const drop =
              (rule !== "rank" && done.has(e.name)) || (rule !== "mark" && e.key !== now[e.name]);
            if (!drop) done.add(e.name);
            return !drop;
          });
          if (out.map((e) => e.key).join() !== right) bad[rule] += 1;
        }
      }
      return [bad.mark > 0, bad.rank > 0, bad.both > 0];
    };
    expect(wrong("sooner")).toEqual([false, false, false]);
    expect(wrong("later")).toEqual([true, false, false]);
    expect(wrong("both")).toEqual([true, true, false]);
  });

  it("표의 번호는 단계마다 실제 칸과 같다", () => {
    const frames = scenarios("ko")[1].frames;
    for (const { state } of frames) expect(state.places).toEqual(placesOf(state.items));
    expect(frames.map((f) => f.state.places?.[WHO])).toEqual([3, 3, 1, 0]);
  });

  it("새로 넣고 낡은 것을 버려도 이름마다 한 번씩, 급한 것부터 나온다", () => {
    const items = [...START];
    push(items, { id: "D2", key: 0, label: "D0" });
    expect(labels(items)).toEqual(["D0", "B3", "A1", "D7", "E4", "C2"]);
    const out = drain(items).at(-1)?.out ?? [];
    expect(out.map((o) => o.item.label)).toEqual(["D0", "A1", "C2", "B3", "E4", "D7"]);
    expect(out.map((o) => o.stale)).toEqual([false, false, false, false, false, true]);
    const used = out.filter((o) => !o.stale).map((o) => nameOf(o.item));
    expect(used.sort()).toEqual(["A", "B", "C", "D", "E"]);
  });
});
