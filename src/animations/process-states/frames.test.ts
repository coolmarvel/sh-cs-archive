import { describe, expect, it } from "vitest";
import { PROCESS_PRESETS, processStatesFrames, type ProcessStatesState } from "./frames";
import { NARROW, TOKEN_H, TOKEN_W, WIDE } from "./layout";
import { tokenPosition } from "./process-states-demo";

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

describe("프로세스 상태도 배치 (넓은 640, 좁은 400, ADR-0008)", () => {
  // 글자 폭 어림: 한글 1em, 그 밖 0.6em
  const textW = (s: string, px: number) =>
    [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
  const LABELS = {
    ko: ["승인", "디스패치", "인터럽트", "입출력 대기", "입출력 완료", "종료"],
    en: ["admit", "dispatch", "interrupt", "I/O wait", "I/O done", "exit"],
  };
  type Box = { x0: number; y0: number; x1: number; y1: number };
  const labelBox = (x: number, y: number, anchor: string, w: number): Box => {
    const x0 = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
    return { x0, y0: y - 10, x1: x0 + w, y1: y + 2 };
  };
  const hitsSegment = (b: Box, a: [number, number], c: [number, number]) => {
    for (let t = 0; t <= 1; t += 0.02) {
      const x = a[0] + (c[0] - a[0]) * t;
      const y = a[1] + (c[1] - a[1]) * t;
      if (x > b.x0 - 2 && x < b.x1 + 2 && y > b.y0 - 2 && y < b.y1 + 2) return true;
    }
    return false;
  };

  it("상자, 화살표 이름, 맨 위 세 줄이 그림 안에 있고 이름은 어느 화살표와도 닿지 않는다", () => {
    for (const l of [WIDE, NARROW]) {
      const boxes = Object.values(l.center).map(([cx, cy]) => ({
        x0: cx - l.boxW / 2,
        y0: cy - l.boxH / 2,
        x1: cx + l.boxW / 2,
        y1: cy + l.boxH / 2,
      }));
      for (const b of boxes) {
        expect(b.x0).toBeGreaterThanOrEqual(4);
        expect(b.x1).toBeLessThanOrEqual(l.w - 4);
        expect(b.y1).toBeLessThanOrEqual(l.h - 4);
        // 맨 위 세 줄(마지막 줄 기준선 + 4)보다 아래, 단 넓은 배치의 New, Terminated 는 세 줄 옆
        if (l === NARROW) expect(b.y0).toBeGreaterThan(l.infoY[2] + 4);
      }
      for (const loc of ["ko", "en"] as const)
        l.edges.forEach((e, i) => {
          const b = labelBox(e.label[0], e.label[1], e.label[2], textW(LABELS[loc][i], 12));
          expect(b.x0, `${l.w} ${loc} ${e.reason}`).toBeGreaterThanOrEqual(2);
          expect(b.x1, `${l.w} ${loc} ${e.reason}`).toBeLessThanOrEqual(l.w - 2);
          for (const other of l.edges)
            expect(
              hitsSegment(b, other.from, other.to),
              `${l.w} ${loc} ${e.reason} x ${other.reason}`,
            ).toBe(false);
          for (const box of boxes)
            expect(
              b.x1 < box.x0 || b.x0 > box.x1 || b.y1 < box.y0 || b.y0 > box.y1,
              `${l.w} ${loc} ${e.reason} box`,
            ).toBe(true);
        });
    }
  });

  it("좁은 배치의 화살표: 승인과 종료는 세로, 디스패치와 인터럽트는 가로, 입출력 둘은 좌우 대칭", () => {
    const e = Object.fromEntries(NARROW.edges.map((x) => [x.reason, x]));
    expect(e.admit.from[0]).toBe(e.admit.to[0]);
    expect(e.exit.from[0]).toBe(e.exit.to[0]);
    expect(e.dispatch.from[1]).toBe(e.dispatch.to[1]);
    expect(e.timeout.from[1]).toBe(e.timeout.to[1]);
    expect(e["io-request"].from[0] + e["io-done"].to[0]).toBe(NARROW.w);
    expect(e["io-request"].to[0] + e["io-done"].from[0]).toBe(NARROW.w);
    // 화살표 끝은 상자 테두리에서 2px 안쪽까지 (화살촉이 상자를 뚫지 않는다)
    const [, ry] = NARROW.center.ready;
    expect(e.admit.to[1]).toBeLessThanOrEqual(ry - NARROW.boxH / 2);
  });

  it("준비 큐가 가장 길 때도 표가 상자 안에 든다", () => {
    for (const l of [WIDE, NARROW])
      for (const { scenario } of PROCESS_PRESETS)
        for (const f of processStatesFrames(scenario, "ko")) {
          for (const p of f.state.procs) {
            const [x, y] = tokenPosition(f.state, p.name, l);
            const [cx, cy] = l.center[p.state];
            expect(x).toBeGreaterThanOrEqual(cx - l.boxW / 2 + 2);
            expect(x + TOKEN_W).toBeLessThanOrEqual(cx + l.boxW / 2 - 2);
            expect(y + TOKEN_H).toBeLessThanOrEqual(cy + l.boxH / 2);
          }
        }
  });
});
