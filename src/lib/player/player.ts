// 단계 재생기의 데이터 모델과 상태 전이.
// 애니메이션은 "단계별 상태 스냅샷(Frame) 배열"로 미리 만들고, 재생기는 그 배열의 위치만 옮긴다.
// 자바로 치면 Frame<S> 는 제네릭 불변 DTO, playerReducer 는 부수효과 없는 상태 머신의 transition 메서드다.

/** 애니메이션 한 단계의 스냅샷. S 는 장면마다 다른 상태 타입. */
export interface Frame<S> {
  /** 이 단계에서 화면에 그릴 상태 (불변으로 다룬다) */
  state: S;
  /** 무대 아래에 보여 줄 한 줄 설명 */
  caption: string;
}

export const SPEEDS = [0.5, 1, 1.5, 2] as const;
export type PlaybackSpeed = (typeof SPEEDS)[number];

/**
 * 1배속에서 한 단계를 보여 주는 시간. 움직임을 보고 설명까지 읽을 수 있게 설명이 길면 더 머문다
 * (피드백 2026-12-17: 단계마다 1.2초는 너무 빠르다). 하한 2.4초, 상한 5.5초.
 */
export const STEP_MS = { base: 1400, perUnit: 45, min: 2400, max: 5500 } as const;

/** 설명을 읽는 양. 한글 한 자가 1, 그 밖의 글자는 0.5 (영어는 낱말 단위로 빨리 읽는다) */
export function readingUnits(text: string): number {
  let units = 0;
  for (const ch of text) units += ch.codePointAt(0)! >= 0x1100 ? 1 : 0.5;
  return units;
}

export interface PlayerState {
  /** 현재 단계 위치. 0 은 시작 상태 */
  index: number;
  /** 전체 프레임 수 */
  total: number;
  playing: boolean;
  speed: PlaybackSpeed;
}

export type PlayerAction =
  | { type: "next" }
  | { type: "prev" }
  | { type: "reset" }
  | { type: "seek"; index: number }
  | { type: "play" }
  | { type: "pause" }
  | { type: "toggle" }
  /** 한 단계를 다 보였다. hold 면 마지막 단계에 닿아도 멈추지 않고 그 단계를 제 시간만큼 보인다 (애니메이션 모음) */
  | { type: "tick"; hold?: boolean }
  | { type: "speed"; speed: PlaybackSpeed }
  /** 새 단계들이 왔다. 처음 단계로 가서, playing 이면 바로 재생하고(애니메이션 모음) 아니면 기다린다 */
  | { type: "load"; total: number; playing?: boolean };

export function initPlayer(total: number, speed: PlaybackSpeed = 1, playing = false): PlayerState {
  return { index: 0, total: Math.max(0, total), playing: playing && total > 1, speed };
}

/** 마지막 단계 위치 (프레임이 없으면 0) */
export function lastIndex(state: PlayerState): number {
  return Math.max(0, state.total - 1);
}

export function stepIntervalMs(speed: PlaybackSpeed, caption = ""): number {
  const ms = STEP_MS.base + STEP_MS.perUnit * readingUnits(caption);
  return clamp(ms, STEP_MS.min, STEP_MS.max) / speed;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  const last = lastIndex(state);
  switch (action.type) {
    case "next":
      return { ...state, index: Math.min(last, state.index + 1), playing: false };
    case "prev":
      return { ...state, index: Math.max(0, state.index - 1), playing: false };
    case "reset":
      return { ...state, index: 0, playing: false };
    case "seek":
      return { ...state, index: clamp(Math.round(action.index), 0, last), playing: false };
    case "play":
      // 끝에서 재생을 누르면 처음부터 다시 재생한다
      if (state.total <= 1) return state;
      return { ...state, playing: true, index: state.index >= last ? 0 : state.index };
    case "pause":
      return { ...state, playing: false };
    case "toggle":
      return playerReducer(state, { type: state.playing ? "pause" : "play" });
    case "tick": {
      if (!state.playing) return state;
      const index = Math.min(last, state.index + 1);
      return { ...state, index, playing: index < last || action.hold === true };
    }
    case "speed":
      return { ...state, speed: action.speed };
    case "load":
      return initPlayer(action.total, state.speed, action.playing);
  }
}
