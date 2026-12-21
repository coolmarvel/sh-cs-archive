// 리눅스 실시간 정책 모형 (OS-018). sched(7) 의 줄 규칙과 fair 서버(1000 ms 마다 50 ms, 끝에서).
import { describe, expect, it } from "vitest";
import { simulate, type RtTask } from "./model";

const line = (tasks: readonly RtTask[], horizon = 20) =>
  simulate(tasks, horizon)
    .at(-1)!
    .gantt.map((g) => (g === null ? "-" : tasks[g].name))
    .join("");
const N: RtTask = { name: "N", policy: "other", prio: 0, arrival: 0 };

describe("실시간 정책", () => {
  it("FIFO 둘: 먼저 선 X 만 돌고, N 은 칸 19 (950 ms) 에만 돈다", () => {
    const tasks: RtTask[] = [
      { name: "X", policy: "fifo", prio: 10, arrival: 0 },
      { name: "Y", policy: "fifo", prio: 10, arrival: 0 },
      N,
    ];
    expect(line(tasks, 40)).toBe("XXXXXXXXXXXXXXXXXXXNXXXXXXXXXXXXXXXXXXXN");
  });
  it("RR 둘: 두 칸(100 ms) 씩 번갈아, 밀려난 Y 는 남은 한 칸을 마저 돈다", () => {
    const tasks: RtTask[] = [
      { name: "X", policy: "rr", prio: 10, arrival: 0 },
      { name: "Y", policy: "rr", prio: 10, arrival: 0 },
      N,
    ];
    expect(line(tasks, 24)).toBe("XXYYXXYYXXYYXXYYXXYNYXXY");
  });
  it("더 높은 우선순위가 깨어나면 바로 밀어내고, 밀려난 FIFO 는 줄 맨 앞에서 이어 돈다", () => {
    const tasks: RtTask[] = [
      { name: "X", policy: "fifo", prio: 10, arrival: 0 },
      { name: "Y", policy: "fifo", prio: 10, arrival: 2 },
      { name: "Z", policy: "fifo", prio: 20, arrival: 6, work: 4 },
      N,
    ];
    // Y 가 2 에 줄 끝에 섰어도 6 에 밀려난 X 가 맨 앞에 남아 Z 다음은 X 다
    expect(line(tasks)).toBe("XXXXXXZZZZXXXXXXXXXN");
  });
  it("실시간이 없으면 보통 태스크가 그냥 돌고, fair 서버는 켜지지 않는다", () => {
    const ms = simulate([N], 20);
    expect(ms.at(-1)!.gantt.every((g) => g === 0)).toBe(true);
    expect(ms.some((m) => m.server)).toBe(false);
  });
  it("실시간 대 보통의 몫은 1 초에 19 칸 대 1 칸, 95 대 5", () => {
    const tasks: RtTask[] = [{ name: "X", policy: "fifo", prio: 10, arrival: 0 }, N];
    const end = simulate(tasks, 200).at(-1)!;
    expect(end.cpu).toEqual([190, 10]);
  });
});
