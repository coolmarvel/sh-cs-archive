"use client";

// 장비와 물건 그림. 100 x 100 칸에 그려 size 로 키운다. 몸은 어두운 금속색, 화면과 불빛은 tone 색이다.
// 새 그림을 더할 때도 빛은 왼쪽 위, 두께는 오른쪽 위로 맞춘다.
import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { useStageMotion } from "./motion";
import { useCanvas } from "./stage";
import type { Tone } from "./tone";

export type DeviceKind =
  | "pc"
  | "phone"
  | "server"
  | "router"
  | "switch"
  | "hub"
  | "balancer"
  | "cloud"
  | "db"
  | "doc"
  | "folder"
  | "chip"
  | "memory"
  | "gear"
  | "lock"
  | "key"
  | "terminal"
  | "clock"
  | "person";

type Paint = (name: "gloss" | "shade" | "cone") => string;

/** 두께가 있는 판: 오른쪽 위로 d 만큼 */
function Slab({
  x,
  y,
  w,
  h,
  d = 8,
  r = 5,
  paint,
  className = "st-metal",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  r?: number;
  paint: Paint;
  className?: string;
}) {
  const up = d * 0.62;
  const side = `M${x + w - 2} ${y + 2} L${x + w + d} ${y - up + 1} L${x + w + d} ${y + h - up} L${x + w - 2} ${y + h - 2} Z`;
  const top = `M${x + 2} ${y + 2} L${x + d} ${y - up} L${x + w + d} ${y - up} L${x + w - 1} ${y + 2} Z`;
  return (
    <g>
      <path className={className} d={side} />
      <path className="st-face-over st-face-over--side" d={side} />
      <path className={className} d={top} />
      <path className="st-face-over st-face-over--top" d={top} />
      <rect className={className} x={x} y={y} width={w} height={h} rx={r} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={paint("gloss")} />
      <path className="st-edge" d={`M${x + r} ${y + 0.75} H${x + w - r}`} />
    </g>
  );
}

function Led({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return <circle className="st-led" cx={x} cy={y} r={r} />;
}

const DRAW: Record<DeviceKind, (paint: Paint) => ReactNode> = {
  pc: (paint) => (
    <>
      <path className="st-metal" d="M-9 22 H9 L13 38 H-13 Z" />
      <path className="st-face-over st-face-over--side" d="M-9 22 H9 L13 38 H-13 Z" />
      <Slab x={-26} y={36} w={52} h={7} d={7} r={3} paint={paint} />
      <Slab x={-46} y={-40} w={92} h={62} d={8} paint={paint} />
      <rect className="st-screen" x={-39} y={-33} width={78} height={48} rx={3} />
      <path className="st-glare" d="M-39 -30 a3 3 0 0 1 3 -3 H4 L-20 15 H-36 a3 3 0 0 1 -3 -3 Z" />
    </>
  ),
  phone: (paint) => (
    <>
      <Slab x={-25} y={-46} w={50} h={92} d={7} r={9} paint={paint} />
      <rect className="st-screen" x={-19} y={-37} width={38} height={70} rx={3} />
      <path className="st-glare" d="M-19 -34 a3 3 0 0 1 3 -3 H6 L-12 33 H-16 a3 3 0 0 1 -3 -3 Z" />
      <path className="st-edge" d="M-5 -41.5 H5" />
    </>
  ),
  server: (paint) => (
    <>
      {[-46, -14, 18].map((y) => (
        <g key={y}>
          <Slab x={-36} y={y} w={72} h={28} d={9} paint={paint} />
          <path className="st-slot" d={`M-26 ${y + 10} H4 M-26 ${y + 18} H4`} />
          <Led x={16} y={y + 14} />
          <Led x={25} y={y + 14} />
        </g>
      ))}
    </>
  ),
  router: (paint) => (
    <>
      <path className="st-antenna" d="M-28 -2 V-40 M28 -2 V-40" />
      <circle className="st-led" cx={-28} cy={-42} r={3.4} />
      <circle className="st-led" cx={28} cy={-42} r={3.4} />
      <Slab x={-48} y={0} w={96} h={32} d={10} r={7} paint={paint} />
      <Led x={-32} y={16} r={3.2} />
      <Led x={-20} y={16} r={3.2} />
      <Led x={-8} y={16} r={3.2} />
      <path className="st-slot" d="M12 16 H36" />
    </>
  ),
  switch: (paint) => (
    <>
      <Slab x={-50} y={-14} w={100} h={34} d={11} r={5} paint={paint} />
      {[-38, -20, -2, 16].map((x) => (
        <g key={x}>
          <rect className="st-port" x={x} y={-4} width={13} height={12} rx={2} />
          <circle className="st-led" cx={x + 6.5} cy={13.5} r={1.9} />
        </g>
      ))}
      <Led x={40} y={2} r={3.2} />
    </>
  ),
  // 허브: 위로 번지는 신호 물결. 읽지 않고 되풀이하는 장비다
  hub: (paint) => (
    <>
      <path
        className="st-tone-line"
        d="M-13 -24 a18 18 0 0 1 26 0 M-25 -35 a35 35 0 0 1 50 0"
        transform="translate(5 0)"
      />
      <Slab x={-42} y={-10} w={84} h={30} d={12} r={5} paint={paint} />
      {[-34, -15, 4, 23].map((x) => (
        <rect key={x} className="st-port" x={x} y={-1} width={12} height={12} rx={2} />
      ))}
    </>
  ),
  // 부하 분산 장비: 앞면 화면에 한 줄이 세 갈래로 나뉜다
  balancer: (paint) => (
    <>
      <Slab x={-46} y={-32} w={92} h={60} d={10} r={5} paint={paint} />
      <rect className="st-port" x={-39} y={-25} width={78} height={46} rx={3} />
      <path className="st-tone-line" d="M-30 -2 H-8 L18 -16 M-8 -2 H18 M-8 -2 L18 12" />
      <Led x={26} y={-16} r={4} />
      <Led x={26} y={-2} r={4} />
      <Led x={26} y={12} r={4} />
    </>
  ),
  cloud: (paint) => (
    <>
      <path
        className="st-cloud"
        d="M-32 28 a20 20 0 0 1 -3 -39.500 a25 25 0 0 1 46 -11 a19 19 0 0 1 27 17 a17.500 17.500 0 0 1 -4 33.500 Z"
      />
      <path
        d="M-32 28 a20 20 0 0 1 -3 -39.500 a25 25 0 0 1 46 -11 a19 19 0 0 1 27 17 a17.500 17.500 0 0 1 -4 33.500 Z"
        fill={paint("gloss")}
      />
    </>
  ),
  db: (paint) => (
    <>
      <path className="st-metal" d="M-36 -30 V30 a36 13 0 0 0 72 0 V-30 Z" />
      <path d="M-36 -30 V30 a36 13 0 0 0 72 0 V-30 Z" fill={paint("cone")} />
      <path className="st-tone-line" d="M-36 -8 a36 13 0 0 0 72 0 M-36 12 a36 13 0 0 0 72 0" />
      <ellipse className="st-screen" cx={0} cy={-30} rx={36} ry={13} />
      <ellipse cx={0} cy={-30} rx={36} ry={13} fill={paint("gloss")} />
    </>
  ),
  doc: (paint) => (
    <>
      <path className="st-paper" d="M-30 -44 H14 L32 -26 V44 H-30 Z" />
      <path d="M-30 -44 H14 L32 -26 V44 H-30 Z" fill={paint("gloss")} />
      <path className="st-paper-fold" d="M14 -44 V-26 H32 Z" />
      <path className="st-tone-line" d="M-19 -14 H20 M-19 0 H20 M-19 14 H20 M-19 28 H4" />
    </>
  ),
  folder: (paint) => (
    <>
      <path className="st-face" d="M-44 -30 h28 l8 10 h52 v12 h-88 Z" />
      <path className="st-face-over st-face-over--side" d="M-44 -30 h28 l8 10 h52 v12 h-88 Z" />
      <Slab x={-44} y={-14} w={88} h={50} d={6} paint={paint} className="st-face" />
    </>
  ),
  chip: (paint) => (
    <>
      <path
        className="st-pins"
        d="M-24 -46 V46 M-8 -46 V46 M8 -46 V46 M24 -46 V46 M-46 -24 H46 M-46 -8 H46 M-46 8 H46 M-46 24 H46"
      />
      <Slab x={-34} y={-34} w={68} h={68} d={8} paint={paint} />
      <rect className="st-screen" x={-19} y={-19} width={38} height={38} rx={4} />
    </>
  ),
  memory: (paint) => (
    <>
      <path
        className="st-pins"
        d="M-40 24 V34 M-28 24 V34 M-16 24 V34 M-4 24 V34 M8 24 V34 M20 24 V34 M32 24 V34 M42 24 V34"
      />
      <Slab x={-50} y={-20} w={100} h={44} d={8} paint={paint} />
      {[-42, -18, 6, 30].map((x) => (
        <rect key={x} className="st-screen" x={x - 2} y={-10} width={17} height={24} rx={2} />
      ))}
    </>
  ),
  gear: (paint) => (
    <>
      {[0, 45, 90, 135].map((a) => (
        <rect
          key={a}
          className="st-face"
          x={-9}
          y={-46}
          width={18}
          height={92}
          rx={4}
          transform={`rotate(${a})`}
        />
      ))}
      <circle className="st-face" r={34} />
      <circle r={34} fill={paint("gloss")} />
      <circle className="st-hole" r={14} />
    </>
  ),
  lock: (paint) => (
    <>
      <path className="st-shackle" d="M-18 -4 V-22 a18 18 0 0 1 36 0 V-4" />
      <Slab x={-32} y={-6} w={64} h={48} d={8} r={7} paint={paint} className="st-face" />
      <path className="st-keyhole" d="M0 9 a6 6 0 0 1 3 11 l3 11 h-12 l3 -11 a6 6 0 0 1 3 -11 Z" />
    </>
  ),
  key: (paint) => (
    <>
      <path className="st-face" d="M-4 -7 H46 V7 H38 V17 H30 V7 H22 V14 H15 V7 H-4 Z" />
      <circle className="st-face" cx={-22} cy={0} r={22} />
      <circle cx={-22} cy={0} r={22} fill={paint("gloss")} />
      <circle className="st-hole" cx={-27} cy={0} r={8} />
    </>
  ),
  terminal: (paint) => (
    <>
      <Slab x={-48} y={-36} w={96} h={74} d={8} paint={paint} />
      <rect className="st-port" x={-42} y={-22} width={84} height={54} rx={3} />
      <path className="st-prompt" d="M-32 -11 L-21 -1 L-32 9 M-13 11 H6" />
      <Led x={-37} y={-29} />
      <Led x={-28} y={-29} />
    </>
  ),
  clock: (paint) => (
    <>
      <circle className="st-metal" r={42} />
      <circle r={42} fill={paint("gloss")} />
      <circle className="st-dial" r={33} />
    </>
  ),
  person: (paint) => (
    <>
      <path className="st-face" d="M-36 44 a36 34 0 0 1 72 0 Z" />
      <path d="M-36 44 a36 34 0 0 1 72 0 Z" fill={paint("gloss")} />
      <circle className="st-face" cx={0} cy={-20} r={21} />
      <circle cx={0} cy={-20} r={21} fill={paint("gloss")} />
    </>
  ),
};

/** 시계의 두 바늘. 흐른 시간이 바뀌면 그만큼 돌아간다(시침 30도, 분침 한 바퀴가 한 시간) */
function Hands({ minutes, after }: { minutes: number; after: number }) {
  const t = useStageMotion();
  return [
    { name: "hour", length: 16, rotate: 120 + minutes * 0.5 },
    { name: "minute", length: 23, rotate: minutes * 6 },
  ].map(({ name, length, rotate }) => (
    <motion.g key={name} initial={false} animate={{ rotate }} transition={t("travel", after)}>
      {/* 보이지 않는 원: motion 은 묶음의 가운데를 축으로 돌리므로 축이 시계 가운데에 오게 한다 */}
      <circle r={33} fill="none" />
      <path className="st-hands" d={`M0 0 V${-length}`} />
    </motion.g>
  ));
}

/** 장비 하나와 그 아래 이름. y 는 그림의 가운데다 */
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
}: {
  kind: DeviceKind;
  x: number;
  y: number;
  size?: number;
  tone?: Tone;
  label?: string;
  /** 이름 아래 주소 같은 값 (고정폭) */
  sub?: string;
  labelSize?: number;
  mono?: boolean;
  lift?: boolean;
  dim?: boolean;
  /** 시계(kind="clock")에서 흐른 시간(분). 바뀌면 바늘이 돈다 */
  minutes?: number;
  after?: number;
}) {
  const { paint } = useCanvas();
  const t = useStageMotion();
  const k = size / 100;
  const flat = ["router", "switch", "memory", "hub", "balancer"].includes(kind);
  const foot = (flat ? 34 : kind === "cloud" ? 32 : 48) * k;
  return (
    <motion.g
      className={`st-device${dim ? " st-dim" : ""}`}
      style={{ "--tone": `var(--tone-${tone})`, "--ink": `var(--ink-${tone})` } as CSSProperties}
      initial={{ x, y, opacity: 0, scale: 0.7 }}
      animate={{ x, y, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: t("fade") }}
      transition={{ ...t("move", after), opacity: t("fade", after) }}
    >
      <ellipse
        className="st-shadow"
        cx={4 * k}
        cy={foot + 1}
        rx={54 * k}
        ry={9 * k}
        fill={paint("shade")}
      />
      <circle className={`st-halo st-halo--round${lift ? " st-halo--on" : ""}`} r={50 * k} />
      <g transform={`scale(${k})`}>
        {DRAW[kind](paint)}
        {kind === "clock" ? <Hands minutes={minutes} after={after} /> : null}
      </g>
      {label ? (
        <text
          className={`st-say${mono ? " st-mono" : ""}`}
          y={foot + labelSize * 1.15}
          fontSize={labelSize}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {label}
        </text>
      ) : null}
      {sub ? (
        <text
          className="st-say st-say--dim st-mono"
          y={foot + labelSize * (label ? 2.4 : 1.1)}
          fontSize={labelSize * 0.84}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {sub}
        </text>
      ) : null}
    </motion.g>
  );
}
