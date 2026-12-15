import { describe, expect, it } from "vitest";
import { PROCESS_PRESETS, processStatesFrames, type ProcessStatesState } from "./frames";

const preset = (id: string) => PROCESS_PRESETS.find((p) => p.id === id)!.scenario;
const moves = (frames: { state: ProcessStatesState }[]) =>
  frames
    .slice(1)
    .map(({ state: { time, transition: tr } }) => `${time} ${tr!.proc} ${tr!.from}>${tr!.to}`);

describe("processStatesFrames", () => {
  it("입출력 대기: 입출력이 끝나도 Ready 를 거쳐 다시 실행된다 (CASE-009 정상 흐름)", () => {
    expect(moves(processStatesFrames(preset("io")))).toEqual([
      "0 P1 new>ready",
      "0 P2 new>ready",
      "0 P1 ready>running",
      "3 P1 running>waiting",
      "3 P2 ready>running",
      "5 P1 waiting>ready",
      "6 P2 running>terminated",
      "6 P1 ready>running",
      "7 P1 running>terminated",
    ]);
  });

  it("시간 할당 만료: 라운드 로빈으로 번갈아 실행한다", () => {
    const frames = processStatesFrames(preset("timeout"));
    expect(moves(frames)).toEqual([
      "0 P1 new>ready",
      "0 P2 new>ready",
      "0 P1 ready>running",
      "2 P1 running>ready",
      "2 P2 ready>running",
      "4 P2 running>ready",
      "4 P1 ready>running",
      "6 P1 running>ready",
      "6 P2 ready>running",
      "7 P2 running>terminated",
      "7 P1 ready>running",
      "8 P1 running>terminated",
    ]);
    expect(frames.filter((f) => f.state.transition?.reason === "timeout")).toHaveLength(3);
  });

  it("섞어서: 입출력 완료가 같은 줄의 시간 할당 만료보다 먼저 큐에 선다", () => {
    expect(moves(processStatesFrames(preset("mixed")))).toEqual([
      "0 P1 new>ready",
      "0 P2 new>ready",
      "0 P1 ready>running",
      "1 P1 running>waiting",
      "1 P2 ready>running",
      "2 P1 waiting>ready",
      "3 P2 running>ready",
      "3 P1 ready>running",
      "5 P1 running>terminated",
      "5 P2 ready>running",
      "7 P2 running>terminated",
    ]);
  });

  it("모든 시나리오의 불변조건 (OS-001)", () => {
    for (const { id, scenario } of PROCESS_PRESETS) {
      for (const locale of ["ko", "en"] as const) {
        const frames = processStatesFrames(scenario, locale);
        frames.forEach((frame, i) => {
          const { procs, running, readyQueue, transition } = frame.state;
          const runningProcs = procs.filter((p) => p.state === "running");
          // CPU 하나: Running 은 많아야 1개이고 running 칸과 같다
          expect(runningProcs.length, `${id} #${i}`).toBeLessThanOrEqual(1);
          expect(runningProcs[0]?.name ?? null, `${id} #${i}`).toBe(running);
          // 준비 큐에는 Ready 인 프로세스만
          const ready = procs.filter((p) => p.state === "ready").map((p) => p.name);
          expect([...readyQueue].sort(), `${id} #${i}`).toEqual(ready.sort());
          if (i === 0) {
            expect(transition).toBeNull();
            return;
          }
          // Waiting 에서 Running 으로 바로 가지 않는다 (CASE-009)
          expect(transition!.from === "waiting" && transition!.to === "running").toBe(false);
          // 프레임마다 정확히 한 프로세스만 바뀐다
          const prev = frames[i - 1].state.procs;
          const changed = procs.filter((p, k) => p.state !== prev[k].state);
          expect(
            changed.map((p) => p.name),
            `${id} #${i}`,
          ).toEqual([transition!.proc]);
          expect(frame.caption).not.toBe("");
        });
        expect(frames.at(-1)!.state.procs.every((p) => p.state === "terminated")).toBe(true);
      }
    }
  });

  it("빈 시나리오는 시작 프레임 하나", () => {
    expect(processStatesFrames({ procs: [], quantum: null })).toHaveLength(1);
  });

  it("기다리는 프로세스가 없으면 시간 할당이 끝나도 선점하지 않는다", () => {
    const frames = processStatesFrames({ procs: [{ name: "P1", bursts: [5] }], quantum: 2 });
    expect(moves(frames)).toEqual([
      "0 P1 new>ready",
      "0 P1 ready>running",
      "5 P1 running>terminated",
    ]);
  });

  it("영어 설명은 값이 같고 글만 다르다", () => {
    const ko = processStatesFrames(preset("io"), "ko");
    const en = processStatesFrames(preset("io"), "en");
    expect(en.map((f) => f.state)).toEqual(ko.map((f) => f.state));
    expect(en[4].caption).toBe(
      "t=3  P1 requests I/O: Running -> Waiting. The I/O takes 2 and the CPU is given up meanwhile",
    );
  });
});
