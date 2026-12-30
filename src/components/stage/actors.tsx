"use client";

// 장면에 서는 물건들: 상자(Block), 받침판(Shelf), 이름표(Pointer), 선(Wire), 구역(Zone), 글자(Say), 알약(Pill),
// 가위표(Cross), 눈금(Gauge). 좌표는 모두 물건의 가운데다.
// 단계가 바뀌면 같은 key 의 물건이 새 자리로 이어서 간다. 자리와 색의 전환은 stage.css 가 맡는다.
// 색은 Tone 으로만 고른다. 색마다 앞면, 앞면 위의 글자, 무대 위의 글자와 선의 색이 정해져 있다(stage.css 의 .t-*).
import { useRef, type CSSProperties, type ReactNode } from "react";
import { clearOf, minText, useCanvas, useSwaps, type Phase } from "./canvas";
import {
  SLOT_INSET,
  arrowhead,
  boxRadius,
  pathOf,
  ringInset,
  jointsOf,
  swayOf,
  swayPath,
  type Solid,
  type Sway,
} from "./geometry";
import { nearerEnds, useTravel, useTween } from "./motion";
import type { Tone } from "./tone";
import { fitSize, textUnits, type Point } from "./view";

const n1 = (v: number) => Math.round(v * 10) / 10;

/** 글자의 세로 가운데를 y 에 맞추려고 밑줄을 내리는 양 (대문자 높이의 절반) */
export const DROP = 0.354;

/** 자리와, 몇 박자 늦게 움직이나. 값이 바뀌면 stage.css 의 전환이 이어서 옮긴다 */
export const place = (x: number, y: number, after = 0): CSSProperties =>
  ({
    transform: `translate(${n1(x)}px, ${n1(y)}px)`,
    ...(after ? { "--after": after } : null),
  }) as CSSProperties;

const late = (after: number) => (after ? ({ "--after": after } as CSSProperties) : undefined);

/** 있는 이름만 이어 붙인다 */
export const names = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

/** 무대가 물건에 붙여 주는 것. 장면은 쓰지 않는다 */
export interface Staged {
  phase?: Phase;
}

/** 가운데가 (0, 0) 인 둥근 네모. inset 만큼 안으로 들인다 */
const boxOf = (w: number, h: number, inset = 0) => ({
  x: n1(-w / 2 + inset),
  y: n1(-h / 2 + inset),
  width: n1(w - inset * 2),
  height: n1(h - inset * 2),
  rx: n1(Math.max(2, boxRadius(w, h) - inset)),
});

/** 글자 한 줄. y 는 글자의 세로 가운데다. 글이 바뀌면 새 글이 떠오른다 */
export function Letters({
  x = 0,
  y = 0,
  size,
  text,
  mono = false,
  anchor = "middle",
  className = "st-ink",
}: {
  x?: number;
  y?: number;
  size: number;
  text: string;
  mono?: boolean;
  anchor?: "start" | "middle" | "end";
  className?: string;
}) {
  const swaps = useSwaps(text);
  return (
    <text
      key={swaps}
      className={names(className, mono && "st-mono", swaps > 0 && "st-swap")}
      x={n1(x)}
      y={n1(y + size * DROP)}
      fontSize={size}
      textAnchor={anchor}
    >
      {text}
    </text>
  );
}

/** 글자의 대문자 높이 (크기의 몫) */
const CAP = 0.72;

/** 아랫줄 밑으로 내려오는 g, p, y 의 꼬리에 내주는 높이 (작은 글자 크기의 몫) */
const TAIL = 0.1;

/**
 * 상자 안 글자의 크기와 자리. 두 줄은 함께 가운데에 놓고, 남는 높이의 반은 줄 사이에, 나머지는 위아래에 둔다.
 * 높이는 흰 테를 둘렀을 때의 앞면으로 셈한다. 테를 두르거나 벗을 때 글자가 움직이지 않는다.
 */
function twoLines({
  w,
  h,
  label,
  sub,
  size,
  min,
  mono,
  pad,
  clear,
  top,
}: Pick<BlockProps, "w" | "h" | "label" | "sub"> & {
  size: number;
  min: number;
  mono: boolean;
  /** 큰 글자의 옆에 비우는 폭 */
  pad: number;
  /** 작은 글자의 옆에 적어도 비우는 폭 */
  clear: number;
  top: boolean;
}) {
  const inner = h - 2 * ringInset(w, h);
  const room = inner - 8;
  const fit = (cap: number) => Math.max(min, Math.min(cap, size));
  let main = label ? fitSize(label, w - pad * 2, fit(room / CAP), min, mono) : size;
  const small = sub
    ? fitSize(sub, w - 2 * Math.max(clear, pad * 0.6), Math.max(min, size * 0.6), min, mono)
    : 0;
  if (!label || !sub || top)
    return { main, small, labelY: top ? -h / 2 + main * 1.1 : 0, subY: label ? main * 0.64 : 0 };
  main = Math.max(small, Math.min(main, (inner * 0.62) / CAP - small));
  const words = (main + small) * CAP;
  const tail = small * TAIL;
  const free = inner - words - tail;
  // 낮은 상자에서는 두 줄이 붙어 보이지 않을 만큼을 먼저 떼어 놓는다
  const gap = Math.max(
    Math.min(small * 0.36 + main * 0.34, free * 0.5),
    Math.min(small * 0.63, free * 0.66),
  );
  const all = words + gap;
  return {
    main,
    small,
    labelY: (main * CAP - all - tail) / 2,
    subY: (all - small * CAP - tail) / 2,
  };
}

export interface BlockProps extends Staged {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  /** 앞면 가운데 글자 */
  label?: string;
  /** 글자 아래 작은 글자 */
  sub?: string;
  /** 글자 크기. 폭에 넘치면 저절로 준다 */
  size?: number;
  /** 값, 주소, 코드는 고정폭 (기본). 한국어 이름은 false */
  mono?: boolean;
  /** 지금 보는 상자: 흰 테를 두른다 */
  lift?: boolean;
  /** 어둡게 (이 단계와 상관없는 물건) */
  dim?: boolean;
  /** 몇 박자 뒤에 움직이나 */
  after?: number;
  /** 지나갈 자리들. 선을 따라 갈 때 (마지막이 도착점이고 x, y 와 같아야 한다) */
  via?: readonly Point[];
  /** via 를 굽은 선에 맞춘 길. 무대가 채운다 */
  track?: readonly Point[];
  /** 처음 나타날 때 출발하는 자리 */
  from?: Point;
  /** 글자를 왼쪽에 붙인다 */
  align?: "center" | "left";
  /** 다른 물건을 담는 상자는 이름을 위쪽에 적는다(top). 담긴 물건은 이 상자 뒤에 그린다 */
  labelAt?: "center" | "top";
  /** 다른 목록에 있던 앞 모습. 그 크기에서 이어 간다. 무대가 채운다 */
  was?: Sized;
  children?: ReactNode;
}

type Sized = Pick<BlockProps, "w" | "h" | "tone" | "lift">;

/** 상자의 폭과 높이, 앞면을 테 안으로 들인 폭 */
const sizeOf = ({ w, h, tone, lift }: Sized) => [
  w,
  h,
  tone === "ghost" ? SLOT_INSET : lift ? ringInset(w, h) : 0,
];

export function Block({
  x,
  y,
  w,
  h,
  tone = "idle",
  label,
  sub,
  size = 26,
  mono = true,
  lift = false,
  dim = false,
  after = 0,
  via,
  from,
  align = "center",
  labelAt = "center",
  children,
  phase,
  track,
  was,
}: BlockProps) {
  const { view, turn } = useCanvas();
  const ref = useRef<SVGGElement>(null);
  const min = minText(view);
  const sizes = sizeOf({ w, h, tone, lift });
  const inset = sizes[2];
  useTravel(ref, via, track ?? via, after, turn);
  useTween(
    ref,
    sizes,
    ([nw, nh, ni]) => {
      const next = { ring: boxOf(nw, nh), face: boxOf(nw, nh, ni) };
      for (const el of ref.current?.firstElementChild?.children ?? []) {
        const part = (el as SVGElement).dataset?.part as keyof typeof next | undefined;
        if (part)
          for (const [name, value] of Object.entries(next[part]))
            el.setAttribute(name, String(value));
      }
    },
    after,
    { start: was && sizeOf(was) },
  );
  const clear = clearOf(w, h, view);
  const pad = Math.max(clear, Math.min(14, w * 0.08));
  const words = twoLines({ w, h, label, sub, size, min, mono, pad, clear, top: labelAt === "top" });
  const { main, small } = words;
  const left = align === "left";
  const tx = left ? -w / 2 + pad : 0;
  const start = from && phase === "in";
  return (
    <g
      ref={ref}
      className={names(
        "st-block",
        `t-${tone}`,
        dim && "st-dim",
        start ? "st-from" : phase && `st-${phase}`,
      )}
      style={
        {
          ...place(x, y, after),
          ...(start ? { "--fx": `${n1(from.x)}px`, "--fy": `${n1(from.y)}px` } : null),
        } as CSSProperties
      }
    >
      <g className="st-body">
        {lift ? <rect data-part="ring" className="st-ring" {...boxOf(w, h)} /> : null}
        <rect
          data-part="face"
          className={tone === "ghost" ? "st-ghost" : "st-face"}
          {...boxOf(w, h, inset)}
        />
        {label ? (
          <Letters
            x={tx}
            y={words.labelY}
            size={main}
            text={label}
            mono={mono}
            anchor={left ? "start" : "middle"}
          />
        ) : null}
        {sub ? (
          <Letters
            x={tx}
            y={words.subY}
            size={small}
            text={sub}
            mono={mono}
            anchor={left ? "start" : "middle"}
            className="st-ink st-ink--sub"
          />
        ) : null}
        {children}
      </g>
    </g>
  );
}

/** 받침판의 높이 */
export const SHELF = 9;
/** 상자의 바닥에서 받침의 가운데까지. 모든 장면의 상자가 받침에 똑같이 앉는다 */
export const SEAT = SHELF / 2 + 1;

/** 칸 줄이 올라앉는 받침판. 배열, 큐, 메모리처럼 이어진 칸을 한 덩어리로 보이게 한다 */
export function Shelf({
  tone = "dark",
  ...rest
}: Pick<BlockProps, "x" | "y" | "w" | "tone" | "after" | "phase">) {
  return <Block {...rest} h={SHELF} tone={tone} />;
}

/** 가리키는 이름표. 상자와 꼬리가 한 도형이다. side 는 이름표가 놓이는 쪽 */
export function Pointer({
  x,
  y,
  label,
  tone = "focus",
  side = "below",
  stem = 0,
  size = 20,
  mono = true,
  after = 0,
  phase,
}: Staged & {
  /** 화살표 끝이 닿는 자리 */
  x: number;
  y: number;
  label: string;
  tone?: Tone;
  side?: "above" | "below";
  /** 화살표와 이름표 사이 막대 길이. 이름표가 겹칠 때 늘린다 */
  stem?: number;
  size?: number;
  mono?: boolean;
  after?: number;
}) {
  const w = Math.max(size * 1.7, textUnits(label, mono) * size + size * 1.1);
  const h = size * 1.6;
  const s = side === "below" ? 1 : -1;
  const y0 = s * (16 + stem);
  const y1 = y0 + s * h;
  const r = Math.min(7, h * 0.26);
  const half = w / 2;
  // 꼬리: 막대가 있으면 촉과 막대, 없으면 이름표에서 바로 나온 세모
  const out = stem > 0 ? `L9 ${s * 12} H2 V${n1(y0)}` : `L12 ${n1(y0)}`;
  const back = stem > 0 ? `H-2 V${s * 12} H-9` : `H-12`;
  const d = `M0 0 ${out} H${n1(half - r)} Q${n1(half)} ${n1(y0)} ${n1(half)} ${n1(y0 + s * r)} V${n1(y1 - s * r)} Q${n1(half)} ${n1(y1)} ${n1(half - r)} ${n1(y1)} H${n1(r - half)} Q${n1(-half)} ${n1(y1)} ${n1(-half)} ${n1(y1 - s * r)} V${n1(y0 + s * r)} Q${n1(-half)} ${n1(y0)} ${n1(r - half)} ${n1(y0)} ${back} Z`;
  return (
    <g
      className={names("st-pointer", `t-${tone}`, phase && `st-${phase}`)}
      style={place(x, y, after)}
    >
      <path className="st-tag" d={d} />
      <Letters y={(y0 + y1) / 2} size={size} text={label} mono={mono} />
    </g>
  );
}

/** 두 자리를 잇는 선. 끝이 물건에 닿으면 겉모양 앞에서 멈춘다. active 면 빛이 from 에서 to 로 지나간다 */
export function Wire({
  from,
  to,
  bend,
  tone = "active",
  active = false,
  arrow = false,
  broken = false,
  free = false,
  dim = false,
  after = 0,
  phase,
  route,
  curve,
  over = false,
}: Staged & {
  from: Point;
  to: Point;
  /** 꺾이는 자리들 */
  bend?: readonly Point[];
  /** 켜진 선의 색. 꺼진 선은 회색이다 */
  tone?: Tone;
  active?: boolean;
  arrow?: boolean;
  /** 점선: 끊겼거나 아직 없는 길 */
  broken?: boolean;
  /** 비스듬해도 굽히지 않는다. 한 점에서 여러 쪽으로 뻗는 그래프의 간선 */
  straight?: boolean;
  /** 아무 물건도 겨누지 않는 선: 시간 축, 눈금, 기준선, 지나가는 길. 적은 자리에 그대로 긋는다 */
  free?: boolean;
  dim?: boolean;
  after?: number;
  /** 물건 앞에서 자른 점들. 무대가 채운다 */
  route?: readonly Point[];
  /** 꺾지 않은 선의 모양. 무대가 채운다 */
  curve?: Sway;
  /** 먼저 그린 선이나 물건을 넘어간다. 넘는 자리를 무대색으로 띄운다. 무대가 채운다 */
  over?: boolean;
}) {
  const { view, turn } = useCanvas();
  const ref = useRef<SVGGElement>(null);
  const joints = curve ? jointsOf(curve) : (route ?? [from, ...(bend ?? []), to]);
  const size = arrow ? (view.narrow ? 12 : 15) : 0;
  const shape = (p: readonly Point[]) => {
    if (curve) return swayPath(swayOf(p), size);
    if (!arrow) return { line: pathOf(p), head: "" };
    const { head, line } = arrowhead(p, size);
    return { line: pathOf(line), head };
  };
  const { line, head } = shape(joints);
  useTween(
    ref,
    joints.flatMap((p) => [p.x, p.y]),
    (v) => {
      const now = shape(
        Array.from({ length: v.length / 2 }, (_, i) => ({ x: v[i * 2], y: v[i * 2 + 1] })),
      );
      for (const el of ref.current?.children ?? [])
        el.setAttribute("d", el.classList.contains("st-wire__head") ? now.head : now.line);
    },
    after,
    { begin: nearerEnds },
  );
  return (
    <g
      ref={ref}
      className={names(
        "st-wire",
        `t-${tone}`,
        active && "st-wire--on",
        broken && "st-wire--broken",
        free && "st-wire--free",
        dim && "st-dim",
        phase && `st-${phase}`,
      )}
      style={late(after)}
    >
      {over ? <path className="st-wire__case" d={line} pathLength={100} /> : null}
      {/* pathLength 100: 새 선이 처음부터 끝까지 그어지는 움직임과 지나가는 빛을 길이와 상관없이 적는다 */}
      <path className="st-wire__line" d={line} pathLength={broken ? undefined : 100} />
      {active && turn > 0 ? (
        <path key={turn} className="st-wire__flow" d={line} pathLength={100} />
      ) : null}
      {arrow ? <path className="st-wire__head" d={head} /> : null}
    </g>
  );
}

/** 구역: 같은 망, 커널 안처럼 물건을 묶는 바탕 판과 이름 */
export function Zone({
  x,
  y,
  w,
  h,
  label,
  labelAt = "center",
  under = false,
  tone = "idle",
  on = false,
  size,
  after = 0,
  phase,
}: Staged & {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  /** 이름의 자리. 가운데로 선이 지나가면 옆으로 비킨다 */
  labelAt?: "left" | "center" | "right";
  /** 이름을 아래쪽에 적는다. 위에서 선이 들어오는 구역 */
  under?: boolean;
  tone?: Tone;
  on?: boolean;
  size?: number;
  after?: number;
}) {
  const { view } = useCanvas();
  const letter = size ?? minText(view) + 2;
  const side = labelAt === "left" ? -1 : labelAt === "right" ? 1 : 0;
  return (
    <g
      className={names("st-zone", `t-${tone}`, on && "st-zone--on", phase && `st-${phase}`)}
      style={late(after)}
    >
      <rect
        className="st-zone__body"
        x={n1(x - w / 2)}
        y={n1(y - h / 2)}
        width={n1(w)}
        height={n1(h)}
        rx={14}
      />
      {label ? (
        <g
          className="st-words"
          style={place(x + side * (w / 2 - letter), y + (under ? 1 : -1) * (h / 2 - letter * 1.15))}
        >
          <Letters
            size={letter}
            text={label}
            anchor={side < 0 ? "start" : side > 0 ? "end" : "middle"}
            className="st-zone__label"
          />
        </g>
      ) : null}
    </g>
  );
}

export interface SayProps extends Staged {
  x: number;
  y: number;
  text: string;
  size?: number;
  tone?: Exclude<Tone, "ghost" | "dark">;
  mono?: boolean;
  anchor?: "start" | "middle" | "end";
  after?: number;
  dim?: boolean;
}

/** 상자 밖의 글자. tone 을 주면 그 색으로 쓴다 */
export function Say({
  x,
  y,
  text,
  size = 20,
  tone,
  mono = false,
  anchor = "middle",
  after = 0,
  dim = false,
  phase,
}: SayProps) {
  return (
    <g
      className={names("st-words", tone && `t-${tone}`, phase && `st-${phase}`)}
      style={place(x, y, after)}
    >
      <Letters
        size={size}
        text={text}
        mono={mono}
        anchor={anchor}
        className={names("st-say", tone && "st-say--tone", dim && "st-say--dim")}
      />
    </g>
  );
}

/** 글자가 차지하는 자리 */
export const sayBox = ({ x, y, text, size = 20, mono = false, anchor = "middle" }: SayProps) => {
  const w = textUnits(text, mono) * size;
  return { x: anchor === "start" ? x + w / 2 : anchor === "end" ? x - w / 2 : x, y, w, h: size };
};

/** 알약의 크기 */
export const pillSize = (text: string, size: number, mono: boolean) => ({
  w: textUnits(text, mono) * size + size * 1.5,
  h: size * 1.75,
});

/** 짧은 상태 알약: 통과, 거절, 시간 초과 같은 판정 하나. 판정이 바뀌면 새 알약이 떠오른다 */
export function Pill({
  x,
  y,
  text,
  tone = "active",
  size = 18,
  after = 0,
  mono = false,
  phase,
}: Staged & {
  x: number;
  y: number;
  text: string;
  tone?: Tone;
  size?: number;
  after?: number;
  mono?: boolean;
}) {
  const swaps = useSwaps(text);
  const { w, h } = pillSize(text, size, mono);
  return (
    <g className={names("st-pill", `t-${tone}`, phase && `st-${phase}`)} style={place(x, y, after)}>
      <g key={swaps} className={names("st-body", swaps > 0 && "st-swap")}>
        <rect
          className="st-pill__body"
          x={n1(-w / 2)}
          y={n1(-h / 2)}
          width={n1(w)}
          height={n1(h)}
          rx={n1(h / 2)}
        />
        <Letters size={size} text={text} mono={mono} className="st-pill__text" />
      </g>
    </g>
  );
}

/** 막히거나 버려진 자리에 찍히는 가위표 */
export function Cross({
  x,
  y,
  r = 18,
  after = 1,
  phase,
}: Staged & { x: number; y: number; r?: number; after?: number }) {
  const k = n1(r * 0.34);
  return (
    <g className={names("st-cross", "t-danger", phase && `st-${phase}`)} style={place(x, y, after)}>
      <g className="st-body">
        <circle className="st-cross__body" r={r} />
        <path
          className="st-cross__mark"
          d={`M${-k} ${-k} L${k} ${k} M${k} ${-k} L${-k} ${k}`}
          strokeWidth={n1(Math.max(2.5, r * 0.22))}
        />
      </g>
    </g>
  );
}

/** 눈금 막대: 남은 시간, 찬 정도, 몫. value 는 0 ~ 1 이고 바뀌면 이어서 늘거나 준다 */
export function Gauge({
  x,
  y,
  w,
  h = 22,
  value,
  tone = "active",
  label,
  size = 18,
  after = 0,
  phase,
}: Staged & {
  x: number;
  y: number;
  w: number;
  h?: number;
  value: number;
  tone?: Tone;
  /** 막대 위 글자 */
  label?: string;
  size?: number;
  after?: number;
}) {
  const ref = useRef<SVGGElement>(null);
  const fill = Math.max(0, Math.min(1, value)) * (w - 6);
  useTween(
    ref,
    [fill],
    ([now]) => ref.current?.lastElementChild?.setAttribute("width", String(n1(now))),
    after,
  );
  return (
    <g
      ref={ref}
      className={names("st-gauge", `t-${tone}`, phase && `st-${phase}`)}
      style={late(after)}
    >
      {label ? (
        <Letters x={x} y={y - h / 2 - size * 0.85} size={size} text={label} className="st-say" />
      ) : null}
      <rect
        className="st-gauge__track"
        x={n1(x - w / 2)}
        y={n1(y - h / 2)}
        width={n1(w)}
        height={n1(h)}
        rx={n1(h / 2)}
      />
      <rect
        className="st-gauge__fill"
        x={n1(x - w / 2 + 3)}
        y={n1(y - h / 2 + 3)}
        width={n1(fill)}
        height={n1(h - 6)}
        rx={n1((h - 6) / 2)}
      />
    </g>
  );
}

// ---- 무대가 배치를 셈할 때 쓰는 몸 (stage.tsx). 선은 이 겉모양 앞에서 멈춘다

export type Body = Omit<Solid, "order">;

export const blockBody = (p: BlockProps): Body[] => [
  { x: p.x, y: p.y, w: p.w, h: p.h, ringed: p.lift },
];
export const shelfBody = (p: { x: number; y: number; w: number }): Body[] => [
  { x: p.x, y: p.y, w: p.w, h: SHELF },
];
export const pillBody = (p: Parameters<typeof Pill>[0]): Body[] => [
  { x: p.x, y: p.y, ...pillSize(p.text, p.size ?? 18, p.mono ?? false) },
];
