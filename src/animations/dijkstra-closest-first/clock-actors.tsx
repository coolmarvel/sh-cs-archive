// 시각 위에 도착을 놓는 그리기 (DSA-003). 가로가 시각이고, 받침에 내려앉은 것이 확정한 곳, 떠 있는 것이 아직 올 도착이다.
import { Block, Pill, Say, Shelf, Wire, type StageView, type Tone } from "@/components/stage";
import type { Id } from "../graph-dots-and-lines/graph";

export interface Arrival {
  id: Id;
  at: number;
  /** 확정해서 받침에 내려앉았나 */
  landed: boolean;
  tone: Tone;
  lift?: boolean;
  /** 당겨지기 전의 때. 점선으로 남긴다 */
  old?: number | null;
  /** 같은 곳이 두 번 나올 때 구별하는 이름 */
  name?: string;
}

export interface ClockLook {
  /** 받침의 가운데 높이 */
  y: number;
  /** 눈금의 끝. 0 부터 센다 */
  last: number;
  unit: number;
  now: number;
  nowLabel: string;
  nowTone?: Tone;
}

export function clockActors(v: StageView, look: ClockLook, arrivals: readonly Arrival[]) {
  const x = (at: number) => v.cx + (at - look.last / 2) * look.unit;
  const w = Math.min(look.unit - v.pick(8, 3), v.pick(64, 48));
  const h = v.pick(60, 46);
  const low = look.y - 5 - h / 2;
  const high = low - h - v.pick(54, 46);
  const tone = look.nowTone ?? "active";
  return [
    <Wire
      key="nowLine"
      from={{ x: x(look.now), y: look.y - 6 }}
      to={{ x: x(look.now), y: high - h / 2 - v.pick(24, 18) }}
      tone={tone}
      active
    />,
    <Shelf key="clock" x={v.cx} y={look.y} w={(look.last + 1) * look.unit} />,
    ...Array.from({ length: look.last + 1 }, (_, i) => (
      <Say
        key={`tick${i}`}
        x={x(i)}
        y={look.y + v.pick(28, 23)}
        size={v.pick(18, 13)}
        text={String(i)}
        tone={i === look.now && tone !== "ghost" && tone !== "dark" ? tone : undefined}
        mono
        dim={i !== look.now}
      />
    )),
    <Pill
      key="now"
      x={v.cx}
      y={look.y + v.pick(70, 58)}
      size={v.pick(20, 14)}
      text={look.nowLabel}
      tone={tone}
    />,
    ...arrivals.flatMap((a) =>
      a.old !== null && a.old !== undefined
        ? [<Block key={`old${a.id}`} x={x(a.old)} y={high} w={w} h={h} depth={0} tone="ghost" />]
        : [],
    ),
    ...arrivals.map((a) => (
      <Block
        key={a.name ?? a.id}
        x={x(a.at)}
        y={a.landed ? low : high}
        w={w}
        h={h}
        depth={v.pick(7, 3)}
        size={v.pick(25, 17)}
        label={a.id}
        tone={a.tone}
        lift={a.lift ?? false}
      />
    )),
  ];
}
