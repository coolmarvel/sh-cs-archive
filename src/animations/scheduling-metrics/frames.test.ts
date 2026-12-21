// 스케줄러가 재는 세 가지 시간 장면의 값 (OS-018, CASE-240). 단계 수, 설명 길이, 금지 글자는 scenes.test.ts 가 본다.
import { describe, expect, it } from "vitest";
import { IO_PAIR, THREE, scenarios } from "./frames";
import { pictures } from "./model";

const last = <T>(xs: readonly T[]) => xs[xs.length - 1];

describe("입출력과 겹치기", () => {
  const pics = pictures("fcfs", IO_PAIR, 10);
  it("시각 0, 2, 5, 8, 10 과 평균 단계, CPU 는 놀지 않는다", () => {
    expect(pics.map((p) => p.t)).toEqual([0, 2, 5, 8, 10, 10]);
    expect(last(pics).gantt.every((g) => g.job !== null)).toBe(true);
  });
  it("시각 2 에 A 가 입출력으로 가고 B 가 돈다, 시각 5 에 A 가 준비 큐로 돌아온다", () => {
    expect(pics[1].io).toEqual([0]);
    expect(pics[1].running).toBe(1);
    expect(pics[2].io).toEqual([]);
    expect(pics[2].queue).toEqual([0]);
  });
  it("반환 10, 8, 대기 3, 2, 응답 0, 2, 평균 9 / 2.5 / 1", () => {
    const p = last(pics);
    expect(p.finish).toEqual([10, 8]);
    expect(p.waited).toEqual([3, 2]);
    expect(p.firstRun).toEqual([0, 2]);
    expect(p.avg).toEqual({ waiting: 2.5, turnaround: 9, response: 1 });
    expect(p.withIo).toBe(true);
  });
});

describe("하나씩 끝까지와 1 씩 번갈아", () => {
  it("FCFS: 반환 3, 6, 9, 응답 0, 3, 6, 평균 반환 6, 평균 응답 3", () => {
    const p = last(pictures("fcfs", THREE, 9));
    expect(p.finish).toEqual([3, 6, 9]);
    expect(p.firstRun).toEqual([0, 3, 6]);
    expect(p.avg).toMatchObject({ turnaround: 6, response: 3 });
  });
  it("RR 퀀텀 1: 반환 7, 8, 9, 응답 0, 1, 2, 평균 반환 8, 평균 응답 1, 단계 11개", () => {
    const pics = pictures("rr", THREE, 9, { quantum: 1 });
    const p = last(pics);
    expect(p.finish).toEqual([7, 8, 9]);
    expect(p.firstRun).toEqual([0, 1, 2]);
    expect(p.avg).toMatchObject({ turnaround: 8, response: 1 });
    expect(pics).toHaveLength(11);
  });
  it("끝나는 시각이 가장 늦은 C 는 두 정책에서 같다", () => {
    expect(last(pictures("fcfs", THREE, 9)).finish[2]).toBe(
      last(pictures("rr", THREE, 9, { quantum: 1 })).finish[2],
    );
  });
});

describe("문구", () => {
  it("두 언어의 시나리오 이름과 단계 수", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko.map((s) => s.label)).toEqual(["입출력과 겹치기", "하나씩 끝까지", "1 씩 번갈아"]);
    expect(en.map((s) => s.label)).toEqual(["Overlapping I/O", "One at a time", "Taking turns"]);
    expect(ko.map((s) => s.frames.length)).toEqual([6, 5, 11]);
  });
  it("설명이 그림의 숫자를 그대로 말한다", () => {
    const [io, fcfs, rr] = scenarios("ko");
    expect(io.frames[3].caption).toContain("3 을 기다린 A");
    expect(io.frames[5].caption).toBe("평균 반환 9, 평균 대기 2.5, 평균 응답 1 입니다.");
    expect(fcfs.frames[2].caption).toContain("C 가 6 을 기다린 끝에");
    expect(rr.frames[10].caption).toBe("평균 응답은 1 로 줄었지만 평균 반환은 8 로 늘었습니다.");
  });
});
