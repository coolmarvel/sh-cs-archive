// 프로세스 상태도의 배치 두 가지 (ADR-0008). 넓은 배치(640)는 v0.1 부터의 그림 그대로, 좁은 배치(400)는
// 위에 New, Terminated, 가운데 Ready, Running, 아래 Waiting 을 세로로 쌓는다. 승인과 종료는 세로 직선,
// 디스패치와 인터럽트는 가로 직선, 입출력 두 화살표는 좌우 대칭 사선이다(피드백 2026-12-15 "화살표는 직선으로").
import type { ProcState, Reason } from "./frames";

export interface PsEdge {
  reason: Reason;
  /** 시작점과 끝점 (직선) */
  from: [number, number];
  to: [number, number];
  label: [number, number, "start" | "middle" | "end"];
}

export interface PsLayout {
  w: number;
  h: number;
  boxW: number;
  boxH: number;
  center: Record<ProcState, [number, number]>;
  edges: readonly PsEdge[];
  /** 시각, CPU, 준비 큐 세 줄의 가운데 x 와 기준선 y */
  infoX: number;
  infoY: [number, number, number];
}

export const TOKEN_W = 28;
export const TOKEN_H = 16;

export const WIDE: PsLayout = {
  w: 640,
  h: 290,
  boxW: 120,
  boxH: 48,
  center: {
    new: [90, 46],
    terminated: [550, 46],
    ready: [190, 150],
    running: [450, 150],
    waiting: [320, 252],
  },
  edges: [
    { reason: "admit", from: [112, 70], to: [162, 124], label: [128, 104, "end"] },
    { reason: "dispatch", from: [250, 140], to: [388, 140], label: [320, 132, "middle"] },
    { reason: "timeout", from: [390, 162], to: [252, 162], label: [320, 180, "middle"] },
    { reason: "io-request", from: [436, 174], to: [380, 230], label: [420, 216, "start"] },
    { reason: "io-done", from: [260, 230], to: [204, 176], label: [220, 216, "end"] },
    { reason: "exit", from: [470, 126], to: [526, 72], label: [510, 104, "start"] },
  ],
  infoX: 320,
  infoY: [26, 48, 68],
};

export const NARROW: PsLayout = {
  w: 400,
  h: 384,
  boxW: 112,
  boxH: 48,
  center: {
    new: [70, 110],
    terminated: [330, 110],
    ready: [70, 230],
    running: [330, 230],
    waiting: [200, 350],
  },
  edges: [
    { reason: "admit", from: [70, 136], to: [70, 204], label: [78, 174, "start"] },
    { reason: "dispatch", from: [128, 220], to: [272, 220], label: [200, 212, "middle"] },
    { reason: "timeout", from: [272, 240], to: [128, 240], label: [200, 258, "middle"] },
    { reason: "io-request", from: [310, 256], to: [240, 324], label: [300, 296, "start"] },
    { reason: "io-done", from: [160, 324], to: [90, 256], label: [100, 296, "end"] },
    { reason: "exit", from: [330, 204], to: [330, 136], label: [322, 174, "end"] },
  ],
  infoX: 200,
  infoY: [24, 44, 62],
};

export const pathOf = (e: PsEdge) => `M${e.from[0]} ${e.from[1]} L${e.to[0]} ${e.to[1]}`;
