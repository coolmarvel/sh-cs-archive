"use client";

// 장비와 물건 그림. 공개 아이콘 묶음(art.ts)의 선 그림을 tone 의 색으로 긋는다.
// 그림마다 한 칸(24 칸 가운데 하나)의 크기가 같아 선의 굵기와 모서리가 고르다.
import type { CSSProperties } from "react";
import { DROP, Letters, names, place, type Body, type Staged } from "./actors";
import { ART, PEN, type Art } from "./art";
import { textSink } from "./letters";
import type { Tone } from "./tone";
import { textUnits } from "./view";

export type DeviceKind = keyof typeof ART;

export interface DeviceProps extends Staged {
  kind: DeviceKind;
  x: number;
  y: number;
  size?: number;
  tone?: Tone;
  label?: string;
  sub?: string;
  labelSize?: number;
  mono?: boolean;
  lift?: boolean;
  dim?: boolean;
  /** 시계가 가리키는 시각 (자정부터 몇 분) */
  minutes?: number;
  after?: number;
  /** 이름을 적을 높이. 무대가 같은 줄의 장비끼리 맞춘다 */
  foot?: number;
}

/** 그림 한 칸의 크기 */
const unit = (size: number) => size * 0.046;
/** 쌓은 장비 사이의 틈. 서버 그림 안의 두 대 사이와 같다 */
export const stackGap = (size: number) => (2.5 - PEN) * unit(size);
const artOf = (kind: DeviceKind): Art => ART[kind];
/** 겉모양의 가로 가운데 */
const middle = ({ box }: Art) => (box[0] + box[2]) / 2;

const Hands = ({ minutes }: { minutes: number }) => (
  <g transform="translate(12 12)">
    <path
      className="st-hand"
      d="M0 0V-3.6"
      style={{ transform: `rotate(${120 + minutes * 0.5}deg)` }}
    />
    <path className="st-hand" d="M0 0V-5.6" style={{ transform: `rotate(${minutes * 6}deg)` }} />
  </g>
);

export function Device({
  kind,
  x,
  y,
  size = 100,
  tone = "active",
  label,
  sub,
  labelSize = 20,
  mono = false,
  lift = false,
  dim = false,
  minutes = 0,
  after = 0,
  foot = deviceFoot({ kind, x, y, size }),
  phase,
}: DeviceProps) {
  const drawing = artOf(kind);
  const { art, shell = art, cy } = drawing;
  const k = unit(size);
  return (
    <g
      className={names("st-device", `t-${tone}`, dim && "st-dim", phase && `st-${phase}`)}
      style={place(x, y, after)}
    >
      <g className="st-body">
        <g transform={`scale(${k.toFixed(3)}) translate(${-middle(drawing)} ${-cy})`}>
          {lift ? (
            <g className="st-halo" style={{ "--px": 1 / k } as CSSProperties}>
              <g dangerouslySetInnerHTML={{ __html: shell }} />
              <g dangerouslySetInnerHTML={{ __html: shell }} />
            </g>
          ) : null}
          <g className="st-art" dangerouslySetInnerHTML={{ __html: art }} />
          {kind === "clock" ? <Hands minutes={minutes} /> : null}
        </g>
        {label ? (
          <Letters
            y={foot + labelSize * 1.15}
            size={labelSize}
            text={label}
            mono={mono}
            className="st-say"
          />
        ) : null}
        {sub ? (
          <Letters
            y={foot + labelSize * (label ? 2.4 : 1.1)}
            size={labelSize * 0.84}
            text={sub}
            mono
            className="st-say st-say--dim"
          />
        ) : null}
      </g>
    </g>
  );
}

// ---- 무대가 배치를 셈할 때 쓰는 몸

/** 선이 닿는 몸: 그림과, 그 밑의 이름 */
export const deviceBody = (props: DeviceProps): Body[] => {
  const { kind, x, y, size = 100 } = props;
  const drawing = artOf(kind);
  const [l, t, r, b] = drawing.core ?? drawing.box;
  const k = unit(size);
  return [
    {
      x: x + ((l + r) / 2 - middle(drawing)) * k,
      y: y + ((t + b) / 2 - drawing.cy) * k,
      w: (r - l) * k,
      h: (b - t) * k,
    },
    ...deviceName(props),
  ];
};
/** 가운데에서 발까지, 이름과의 틈을 더해 */
export const deviceFoot = ({ kind, size = 100 }: DeviceProps) =>
  (ART[kind].box[3] - ART[kind].cy) * unit(size) + size * 0.02;
/** 이름의 맨 아래와, 거기서 나가는 선 사이의 틈 (글자 크기의 몫) */
const UNDER = 0.36;
/** 이름과 작은 글자가 함께 차지하는 자리 */
function deviceName(props: DeviceProps): Body[] {
  const { x, y, label, sub, labelSize = 20, mono, foot = deviceFoot(props) } = props;
  if (!label && !sub) return [];
  const small = labelSize * 0.84;
  const width = Math.max(
    label ? textUnits(label, mono) * labelSize : 0,
    sub ? textUnits(sub, true) * small : 0,
  );
  const last = sub ? { y: label ? 2.4 : 1.1, size: small } : { y: 1.15, size: labelSize };
  const low = labelSize * last.y + last.size * (DROP + textSink(sub || label || "") + UNDER);
  return [{ x, y: y + foot + low / 2, w: width + 4, h: low }];
}
/** 발이 floor 에 닿는 자리의 y */
export const standOn = (kind: DeviceKind, size: number, floor: number) =>
  floor - (ART[kind].box[3] - ART[kind].cy) * unit(size);
/** 머리의 높이. 여기에 다른 물건을 얹는다 */
export const headOf = (kind: DeviceKind, size: number, y: number) =>
  y + (ART[kind].box[1] - ART[kind].cy) * unit(size);
