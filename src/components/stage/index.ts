// 장면 도구 모음. 레슨의 장면은 여기 있는 것만으로 그린다 (DESIGN.md 17.4, ADR-0015).
export { Stage } from "./stage";
export { Block, Cross, Gauge, Pill, Pointer, Say, Shelf, Wire, Zone } from "./actors";
export { Device, type DeviceKind } from "./devices";
export { Board, Card, cardHeight, type BoardRow, type CardRow } from "./boards";
export { ScenePlayer } from "./scene-player";
export type { Scenario } from "./scenario";
export { SAFE, VIEWS, spread, type Point, type StageView } from "./view";
export type { Tone } from "./tone";
