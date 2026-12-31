import { describe as group, expect, it } from "vitest";
import {
  FOUR,
  SIZES,
  THREE,
  heldBy,
  holding,
  scenarios,
  share,
  welcome,
  type FreshState,
  type ServerId,
} from "./frames";

const work = (jobs: ReturnType<typeof share>, id: ServerId) =>
  jobs.filter((job) => job.to === id).reduce((sum, job) => sum + job.until - job.from, 0);
const waited = (jobs: ReturnType<typeof share>) => jobs.map((job) => job.from - job.came);

group("다음 손님은 누구에게", () => {
  it("차례대로면 셋씩 받지만 긴 일이 s1 에 몰리고 기다림이 늘어난다", () => {
    const jobs = share("turns");
    expect(THREE.map((id) => jobs.filter((job) => job.to === id).length)).toEqual([3, 3, 3]);
    expect(THREE.map((id) => work(jobs, id))).toEqual([18, 3, 3]);
    expect(waited(jobs)).toEqual([0, 0, 0, 3, 0, 0, 6, 0, 0]);
    expect(Math.max(...jobs.map((job) => job.until))).toBe(18);
  });

  it("연결이 적은 쪽이면 받은 수는 달라도 아무도 기다리지 않는다", () => {
    const jobs = share("fewest");
    expect(THREE.map((id) => jobs.filter((job) => job.to === id).length)).toEqual([2, 2, 5]);
    expect(THREE.map((id) => work(jobs, id))).toEqual([12, 7, 5]);
    expect(waited(jobs).every((w) => w === 0)).toBe(true);
    expect(Math.max(...jobs.map((job) => job.until))).toBe(12);
  });

  it("들고 있는 연결은 하는 중인 것과 기다리는 것을 모두 센다", () => {
    const jobs = share("turns", 7);
    expect(THREE.map((id) => holding(jobs, id, 6))).toEqual([2, 0, 0]);
    expect(share("turns", 0)).toEqual([]);
    expect(SIZES.reduce((a, b) => a + b)).toBe(24);
  });

  it("새 서버는 그냥 두면 연달아 받고, 몫을 늘려 가면 섞여서 받는다", () => {
    expect(welcome(4, false)).toEqual(["s4", "s4", "s4", "s4"]);
    expect(welcome(8, true)).toEqual(["s4", "s1", "s2", "s3", "s4", "s4", "s4", "s1"]);
    const last = scenarios("ko")[2].frames.at(-1)!.state as FreshState;
    expect(FOUR.map((id) => heldBy(last, id))).toEqual([6, 5, 5, 4]);
  });
});
