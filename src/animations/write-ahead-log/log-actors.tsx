// 로그와 장애 복구 묶음의 장면들이 함께 쓰는 그림: 위의 메모리와 아래의 디스크, 페이지와 로그 (DB-007).
import {
  Block,
  Say,
  SEAT,
  Shelf,
  Zone,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";

/** 메모리와 디스크 두 층의 자리. 넓은 화면은 페이지가 왼쪽, 로그가 오른쪽이고 좁은 화면은 위아래다 */
export function floors(v: StageView, logged: boolean, pages: number) {
  const memory = v.pick(186, 142);
  const disk = v.pick(410, 338);
  const zone = { w: v.pick(880, 376), h: v.pick(184, 178) };
  const page = { w: v.pick(100, 84), h: v.pick(76, 50) };
  const record = { w: v.pick(70, 54), h: v.pick(62, 44) };
  const row = (base: number) => base + v.pick(14, logged ? -24 : 12);
  const tape = (base: number) => base + v.pick(14, 46);
  return {
    memory,
    disk,
    zone,
    page,
    record,
    pageX: (i: number) =>
      logged
        ? spread(v.pick(234, v.cx), pages, v.pick(130, 112), i)
        : spread(v.cx, pages, v.pick(250, 118), i),
    recordX: (i: number) => v.pick(484, 48) + i * v.pick(76, 59),
    pageY: { memory: row(memory), disk: row(disk) },
    recordY: { memory: tape(memory), disk: tape(disk) },
    shelf: { x: v.pick(674, 196), w: v.pick(456, 352), drop: record.h / 2 + SEAT },
  };
}

export type Floors = ReturnType<typeof floors>;

export function drawFloors(
  v: StageView,
  L: Floors,
  ko: boolean,
  opts: { alive: boolean; logged: boolean; pages: number; diskOn?: boolean },
) {
  const size = v.pick(18, 13);
  const memory = ko ? "메모리" : "memory";
  return [
    <Zone
      key="memory"
      x={v.cx}
      y={L.memory}
      {...L.zone}
      size={size}
      label={opts.alive ? memory : `${memory}${ko ? ": 꺼짐" : ": off"}`}
      on={!opts.alive}
      tone={opts.alive ? undefined : "danger"}
    />,
    <Zone
      key="disk"
      x={v.cx}
      y={L.disk}
      {...L.zone}
      size={size}
      label={ko ? "디스크" : "disk"}
      on={opts.diskOn}
      tone={opts.diskOn ? "active" : undefined}
    />,
    ...(opts.logged
      ? (["memory", "disk"] as const).flatMap((at) => [
          <Shelf
            key={`shelf-${at}`}
            x={L.shelf.x}
            y={L.recordY[at] + L.shelf.drop}
            w={L.shelf.w}
          />,
          // 좁은 화면은 자리가 모자라 이름을 적지 않는다. 레슨의 안내가 대신한다
          ...(v.narrow
            ? []
            : [
                <Say
                  key={`pages-${at}`}
                  x={L.pageX(0) + (L.pageX(1) - L.pageX(0)) * ((opts.pages - 1) / 2)}
                  y={L[at] + 74}
                  size={15}
                  dim
                  text={ko ? "페이지" : "pages"}
                />,
                <Say
                  key={`log-${at}`}
                  x={L.shelf.x}
                  y={L[at] + 74}
                  size={15}
                  dim
                  text={ko ? "로그" : "log"}
                />,
              ]),
        ])
      : []),
  ];
}

/** 페이지 하나. 메모리에만 있는 값은 주황, 디스크로 내려간 새 값은 초록이다 */
export function drawPage(
  v: StageView,
  key: string,
  at: { x: number; y: number },
  size: { w: number; h: number },
  text: { name: string; value: string },
  look: {
    tone: Tone;
    lift?: boolean;
    dim?: boolean;
    from?: { x: number; y: number };
    mono?: boolean;
  },
) {
  return (
    <Block
      key={key}
      {...at}
      {...size}
      size={v.pick(26, 18)}
      mono={look.mono ?? true}
      tone={look.tone}
      lift={look.lift}
      dim={look.dim}
      from={look.from}
      label={text.value}
      sub={text.name}
    />
  );
}
