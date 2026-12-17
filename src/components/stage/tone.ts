// 장면 색의 뜻 (DESIGN.md 17.4). 색은 뜻으로만 고르고 값은 stage.css 의 --tone-* 이 정한다.

/**
 * idle 아직 안 본 것, active 지금 보는 것, done 끝난 것, focus 가리키는 것이나 바뀐 값, danger 막히거나 버려진 것,
 * violet, teal 두 무리를 구별할 때, dark 배경 물건(글자가 밝다), ghost 빈 자리
 */
export type Tone =
  "idle" | "active" | "done" | "focus" | "danger" | "violet" | "teal" | "dark" | "ghost";

export const TONES: readonly Tone[] = [
  "idle",
  "active",
  "done",
  "focus",
  "danger",
  "violet",
  "teal",
  "dark",
  "ghost",
];
