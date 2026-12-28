// 체크포인트와 되살리기 장면이 함께 쓰는 배치: 위의 메모리, 아래의 디스크, 디스크의 페이지 밑에 놓인 로그 한 줄 (DB-007).
import {
  Block,
  Pointer,
  Shelf,
  Zone,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";

/** 로그 한 줄에 놓이는 기록의 최대 수 */
const SLOTS = 6;

export function tapeFloors(v: StageView) {
  const left = v.pick(108, 57);
  const step = v.pick(124, 48.5);
  return {
    memory: { y: v.pick(108, 68), h: v.pick(152, 112) },
    disk: { y: v.pick(351, 292), h: v.pick(310, 312) },
    w: v.pick(880, 376),
    pageX: (i: number) => v.pick(128, 58) + i * v.pick(130, 86),
    page: { w: v.pick(108, 72), h: v.pick(68, 50) },
    at: { memory: v.pick(122, 84), disk: v.pick(272, 210) },
    tape: v.pick(404, 344),
    record: { w: v.pick(116, 45), h: v.pick(58, 46) },
    /** 앞에서 n 개를 지난 자리 */
    edge: (n: number) => left + n * step,
    shelf: { x: left + (step * SLOTS) / 2, w: step * SLOTS + 8 },
    /** 메모리 구역의 오른쪽 빈자리 */
    side: v.pick(742, 330),
  };
}

export type TapeFloors = ReturnType<typeof tapeFloors>;

export function drawTapeFloors(v: StageView, L: TapeFloors, ko: boolean, alive = true) {
  const size = v.pick(18, 13);
  const memory = ko ? "메모리" : "memory";
  return [
    <Zone
      key="memory"
      x={v.cx}
      y={L.memory.y}
      w={L.w}
      h={L.memory.h}
      size={size}
      on={!alive}
      tone={alive ? undefined : "danger"}
      label={alive ? memory : `${memory}${ko ? ": 꺼짐" : ": off"}`}
    />,
    <Zone
      key="disk"
      x={v.cx}
      y={L.disk.y}
      w={L.w}
      h={L.disk.h}
      size={size}
      label={ko ? "디스크" : "disk"}
    />,
    <Shelf key="shelf" x={L.shelf.x} y={L.tape + L.record.h / 2 + 5} w={L.shelf.w} />,
  ];
}

export function drawRecord(
  v: StageView,
  L: TapeFloors,
  id: number,
  text: { label: string; sub?: string },
  look: { tone: Tone; lift?: boolean; mono?: boolean; from?: Point },
) {
  return (
    <Block
      key={`log-${id}`}
      x={L.edge(id + 0.5)}
      y={L.tape}
      {...L.record}
      depth={v.pick(9, 5)}
      size={v.pick(20, 13)}
      mono={look.mono}
      tone={look.tone}
      lift={look.lift}
      from={look.from}
      {...text}
    />
  );
}

/** 디스크에 적혀 있는 '다시 할 곳' */
export function drawRedo(v: StageView, L: TapeFloors, ko: boolean, redo: number) {
  return (
    <Pointer
      key="redo"
      x={L.edge(redo)}
      y={L.tape + L.record.h / 2 + v.pick(16, 14)}
      side="below"
      size={v.pick(17, 12)}
      mono={!ko}
      tone="done"
      label={ko ? "다시 할 곳" : "redo from"}
    />
  );
}
