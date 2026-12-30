// 802.1D 의 기다림 (NET-017). 열기로 한 포트는 듣기와 배우기를 차례로 거치고,
// 옛 소식은 max age 가 지나야 버린다. 값은 모두 기본값이고 단위는 초다.
export const HELLO = 2;
export const FORWARD_DELAY = 15;
export const MAX_AGE = 20;

export type Phase = "blocked" | "listening" | "learning" | "forwarding";

/** 포트를 열기로 한 때(start)로부터 셈한 상태들. 앞에 기다림이 있으면 막힌 시간이 붙는다 */
export function planFrom(start: number): { from: number; to: number | null; phase: Phase }[] {
  const learn = start + FORWARD_DELAY;
  const open = learn + FORWARD_DELAY;
  return [
    ...(start > 0 ? [{ from: 0, to: start, phase: "blocked" as const }] : []),
    { from: start, to: learn, phase: "listening" },
    { from: learn, to: open, phase: "learning" },
    { from: open, to: null, phase: "forwarding" },
  ];
}

/** t 초의 상태가 표의 몇째 줄인가 */
export const rowAt = (start: number, t: number) =>
  planFrom(start).findIndex(({ to }) => to === null || t < to);
export const phaseAt = (start: number, t: number) => planFrom(start)[rowAt(start, t)].phase;
