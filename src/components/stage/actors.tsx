"use client";

// 장면에 서는 물건들: 입체 상자(Block), 포인터(Pointer), 선(Wire), 구역(Zone), 글자(Say), 알약(Pill), 칸 줄(Shelf).
// 좌표는 모두 물건의 가운데다. 같은 key 의 물건은 단계가 바뀌면 새 자리로 이어서 움직인다.
// 색은 Tone 으로만 고른다. 앞면, 윗면, 옆면은 같은 색 위에 빛과 그늘을 겹쳐 만들어 색이 바뀔 때도 부드럽다.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { motion } from "motion/react";
import { useCalm, useStageMotion } from "./motion";
import { useCanvas } from "./stage";
import type { Tone } from "./tone";
import { MIN_TEXT, fitSize, type Point } from "./view";

const toneStyle = (tone: Tone) =>
  ({ "--tone": `var(--tone-${tone})`, "--ink": `var(--ink-${tone})` }) as CSSProperties;

function useMinText(): number {
  const { view } = useCanvas();
  return view.narrow ? MIN_TEXT.narrow : MIN_TEXT.wide;
}

export interface BlockProps {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  /** 앞면 가운데 글자. 바뀌면 새 글자가 떠오른다 */
  label?: string;
  /** 글자 아래 작은 글자 */
  sub?: string;
  /** 글자 크기. 폭에 넘치면 저절로 준다 */
  size?: number;
  /** 값, 주소, 코드는 고정폭 (기본). 한국어 이름은 false */
  mono?: boolean;
  /** 두께. 0 이면 납작한 판 */
  depth?: number;
  /** 지금 보는 상자: 떠오르고 뒤에 빛이 번진다 */
  lift?: boolean;
  /** 흐리게 (이 단계와 상관없는 물건) */
  dim?: boolean;
  /** 몇 박자 뒤에 움직이나 */
  after?: number;
  /** 지나갈 자리들. 선을 따라 갈 때 (마지막이 도착점이고 x, y 와 같아야 한다) */
  via?: readonly Point[];
  /** 처음 나타날 때 출발하는 자리 */
  from?: Point;
  /** 글자를 왼쪽에 붙인다 */
  align?: "center" | "left";
  /** 다른 물건을 담는 상자는 이름을 위쪽에 적는다(top). 담긴 물건은 이 상자 뒤에 그린다 */
  labelAt?: "center" | "top";
  children?: ReactNode;
}

/** 입체 상자. 값 하나, 패킷 하나, 프로세스 하나처럼 움직이는 것은 모두 이것으로 그린다 */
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
  depth,
  lift = false,
  dim = false,
  after = 0,
  via,
  from,
  align = "center",
  labelAt = "center",
  children,
}: BlockProps) {
  const { paint } = useCanvas();
  const t = useStageMotion();
  const calm = useCalm();
  const min = useMinText();
  const d = depth ?? Math.max(6, Math.min(14, Math.min(w, h) * 0.2));
  const dx = d;
  const dy = -d * 0.62;
  const l = -w / 2;
  const r = w / 2;
  const top = -h / 2;
  const bottom = h / 2;
  const up = lift ? -Math.min(8, Math.max(3, h * 0.08)) : 0;
  // 선을 따라 가는 길: 자리 사이 거리에 비례해 시간을 나눈다. 움직이지 않을 때는 도착점만 쓴다
  const path = !calm && via && via.length > 1 ? via : null;
  const gaps = path?.map((p, i) => (i ? Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y) : 0));
  const total = gaps?.reduce((a, b) => a + b, 0) || 1;
  let run = 0;
  const times = gaps?.map((g) => (run += g) / total);
  const pad = Math.min(14, w * 0.08);
  const main = label ? fitSize(label, w - pad * 2, size, min, mono) : size;
  const small = sub ? fitSize(sub, w - pad * 1.2, Math.max(min, size * 0.6), min, mono) : 0;
  const anchor = align === "left" ? "start" : "middle";
  const tx = align === "left" ? l + pad : 0;
  return (
    <motion.g
      className={`st-block${tone === "ghost" ? " st-block--ghost" : ""}${dim ? " st-dim" : ""}`}
      style={toneStyle(tone)}
      initial={
        from ? { x: from.x, y: from.y, opacity: 0, scale: 0.7 } : { x, y, opacity: 0, scale: 0.6 }
      }
      animate={
        path
          ? { x: path.map((p) => p.x), y: path.map((p) => p.y), opacity: 1, scale: 1 }
          : { x, y, opacity: 1, scale: 1 }
      }
      exit={{ opacity: 0, scale: 0.7, transition: calm ? { duration: 0 } : { duration: 0.28 } }}
      transition={
        path
          ? { ...t("travel", after), times, opacity: t("fade", after), scale: t("move", after) }
          : { ...t("move", after), opacity: t("fade", after) }
      }
    >
      {tone !== "ghost" && d > 0 ? (
        <ellipse
          className="st-shadow"
          cx={dx * 0.6}
          cy={bottom + d * 0.5}
          rx={w * 0.58}
          ry={Math.max(5, h * 0.1)}
          fill={paint("shade")}
        />
      ) : null}
      <motion.g initial={false} animate={{ y: up }} transition={t("move", after)}>
        <rect
          className={`st-halo${lift ? " st-halo--on" : ""}`}
          x={l - 4}
          y={top - 4}
          width={w + 8 + dx}
          height={h + 8}
          rx={10}
        />
        {tone === "ghost" ? (
          <rect className="st-ghost" x={l} y={top} width={w} height={h} rx={6} />
        ) : (
          <>
            {d > 0 ? (
              <>
                <path
                  className="st-face st-face--side"
                  d={`M${r - 2} ${top + 2} L${r + dx} ${top + dy + 1} L${r + dx} ${bottom + dy} L${r - 2} ${bottom - 2} Z`}
                />
                <path
                  className="st-face-over st-face-over--side"
                  d={`M${r - 2} ${top + 2} L${r + dx} ${top + dy + 1} L${r + dx} ${bottom + dy} L${r - 2} ${bottom - 2} Z`}
                />
                <path
                  className="st-face st-face--top"
                  d={`M${l + 2} ${top + 2} L${l + dx} ${top + dy} L${r + dx} ${top + dy} L${r - 1} ${top + 2} Z`}
                />
                <path
                  className="st-face-over st-face-over--top"
                  d={`M${l + 2} ${top + 2} L${l + dx} ${top + dy} L${r + dx} ${top + dy} L${r - 1} ${top + 2} Z`}
                />
              </>
            ) : null}
            <rect className="st-face" x={l} y={top} width={w} height={h} rx={5} />
            <rect x={l} y={top} width={w} height={h} rx={5} fill={paint("gloss")} />
            <path className="st-edge" d={`M${l + 5} ${top + 0.75} H${r - 5}`} />
          </>
        )}
        {label ? (
          <motion.text
            key={label}
            className={`st-ink${mono ? " st-mono" : ""}`}
            x={tx}
            y={labelAt === "top" ? top + main * 1.1 : sub ? -small * 0.56 : 0}
            fontSize={main}
            textAnchor={anchor}
            dominantBaseline="central"
            initial={calm ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={t("move", after)}
          >
            {label}
          </motion.text>
        ) : null}
        {sub ? (
          <text
            className={`st-ink st-ink--sub${mono ? " st-mono" : ""}`}
            x={tx}
            y={label ? main * 0.66 : 0}
            fontSize={small}
            textAnchor={anchor}
            dominantBaseline="central"
          >
            {sub}
          </text>
        ) : null}
        {children}
      </motion.g>
    </motion.g>
  );
}

/** 칸 줄이 올라앉는 받침판. 배열, 큐, 메모리처럼 이어진 칸을 한 덩어리로 보이게 한다 */
export function Shelf({
  x,
  y,
  w,
  tone = "dark",
  after = 0,
}: {
  x: number;
  y: number;
  w: number;
  tone?: Tone;
  after?: number;
}) {
  return <Block x={x} y={y} w={w} h={10} depth={14} tone={tone} after={after} />;
}

/** 가리키는 이름표: 원뿔 화살표와 작은 상자. side 는 이름표가 놓이는 쪽 */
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
}: {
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
  const { paint } = useCanvas();
  const t = useStageMotion();
  const units = Math.max(1, [...label].length);
  const w = Math.max(size * 1.7, units * size * (mono ? 0.62 : 1) + size * 0.9);
  const h = size * 1.6;
  const s = side === "below" ? 1 : -1;
  const cone = 14;
  const cy = s * (cone + stem + h / 2 + 2);
  return (
    <motion.g
      className="st-pointer"
      style={toneStyle(tone)}
      initial={{ x, y: y + s * 18, opacity: 0 }}
      animate={{ x, y, opacity: 1 }}
      exit={{ opacity: 0, transition: t("fade") }}
      transition={{ ...t("move", after), opacity: t("fade", after) }}
    >
      {stem > 0 ? (
        <line className="st-stem" x1={0} y1={s * cone} x2={0} y2={s * (cone + stem + 3)} />
      ) : null}
      <path className="st-face" d={`M0 0 L11 ${s * cone} L-11 ${s * cone} Z`} />
      <path d={`M0 0 L11 ${s * cone} L-11 ${s * cone} Z`} fill={paint("cone")} />
      <rect className="st-face" x={-w / 2} y={cy - h / 2} width={w} height={h} rx={6} />
      <rect x={-w / 2} y={cy - h / 2} width={w} height={h} rx={6} fill={paint("gloss")} />
      <text
        className={`st-ink${mono ? " st-mono" : ""}`}
        x={0}
        y={cy}
        fontSize={size}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {label}
      </text>
    </motion.g>
  );
}

/** 두 자리를 잇는 선. active 면 빛이 from 에서 to 로 흐른다 */
export function Wire({
  from,
  to,
  bend,
  tone = "active",
  active = false,
  arrow = false,
  broken = false,
  dim = false,
  after = 0,
}: {
  from: Point;
  to: Point;
  /** 꺾이는 자리들 */
  bend?: readonly Point[];
  tone?: Tone;
  active?: boolean;
  arrow?: boolean;
  /** 점선: 끊겼거나 아직 없는 길 */
  broken?: boolean;
  dim?: boolean;
  after?: number;
}) {
  const t = useStageMotion();
  const points = [from, ...(bend ?? []), to];
  const prev = points[points.length - 2];
  const len = Math.hypot(to.x - prev.x, to.y - prev.y) || 1;
  const ux = (to.x - prev.x) / len;
  const uy = (to.y - prev.y) / len;
  const end = arrow ? { x: to.x - ux * 11, y: to.y - uy * 11 } : to;
  const d = [...points.slice(0, -1), end]
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  return (
    <motion.g
      className={`st-wire${active ? " st-wire--on" : ""}${broken ? " st-wire--broken" : ""}${dim ? " st-dim" : ""}`}
      style={toneStyle(tone)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: t("fade") }}
      transition={t("fade", after)}
    >
      <motion.path
        className="st-wire__case"
        initial={false}
        animate={{ d }}
        transition={t("move", after)}
      />
      <motion.path
        className="st-wire__core"
        initial={false}
        animate={{ d }}
        transition={t("move", after)}
      />
      <motion.path
        className="st-wire__flow"
        initial={false}
        animate={{ d }}
        transition={t("move", after)}
      />
      {arrow ? (
        <motion.path
          className="st-wire__head"
          initial={false}
          animate={{
            d: `M${to.x.toFixed(1)} ${to.y.toFixed(1)} L${(to.x - ux * 15 - uy * 8).toFixed(1)} ${(to.y - uy * 15 + ux * 8).toFixed(1)} L${(to.x - ux * 15 + uy * 8).toFixed(1)} ${(to.y - uy * 15 - ux * 8).toFixed(1)} Z`,
          }}
          transition={t("move", after)}
        />
      ) : null}
    </motion.g>
  );
}

/** 구역: 같은 망, 커널 안처럼 물건을 묶는 바탕 판과 이름 */
export function Zone({
  x,
  y,
  w,
  h,
  label,
  tone = "idle",
  on = false,
  size,
  after = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  tone?: Tone;
  on?: boolean;
  size?: number;
  after?: number;
}) {
  const t = useStageMotion();
  const min = useMinText();
  return (
    <motion.g
      className={`st-zone${on ? " st-zone--on" : ""}`}
      style={toneStyle(tone)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: t("fade") }}
      transition={t("fade", after)}
    >
      <motion.rect
        className="st-zone__body"
        initial={false}
        animate={{ x: x - w / 2, y: y - h / 2, width: w, height: h }}
        transition={t("move", after)}
        rx={16}
      />
      {label ? (
        <text
          className="st-zone__label"
          x={x}
          y={y - h / 2 + (size ?? min + 2) * 1.15}
          fontSize={size ?? min + 2}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {label}
        </text>
      ) : null}
    </motion.g>
  );
}

/** 상자 밖의 글자. tone 을 주면 그 색으로 쓴다. 글이 바뀌면 새 글이 떠오른다 */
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
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  tone?: Exclude<Tone, "ghost" | "dark">;
  mono?: boolean;
  anchor?: "start" | "middle" | "end";
  after?: number;
  dim?: boolean;
}) {
  const t = useStageMotion();
  const calm = useCalm();
  return (
    <motion.text
      key={text}
      className={`st-say${tone ? " st-say--tone" : ""}${mono ? " st-mono" : ""}${dim ? " st-say--dim" : ""}`}
      style={tone ? toneStyle(tone) : undefined}
      fontSize={size}
      textAnchor={anchor}
      dominantBaseline="central"
      initial={calm ? false : { x, y: y + 8, opacity: 0 }}
      animate={{ x, y, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0 } }}
      transition={{ ...t("move", after), opacity: t("fade", after) }}
    >
      {text}
    </motion.text>
  );
}

/** 짧은 상태 알약: 통과, 거절, 시간 초과 같은 판정 하나 */
export function Pill({
  x,
  y,
  text,
  tone = "active",
  size = 18,
  after = 0,
  mono = false,
}: {
  x: number;
  y: number;
  text: string;
  tone?: Tone;
  size?: number;
  after?: number;
  mono?: boolean;
}) {
  const t = useStageMotion();
  const calm = useCalm();
  const ref = useRef<SVGTextElement>(null);
  const box = useRef<SVGRectElement>(null);
  // 알약 폭은 실제 글자 폭에 맞춘다. 서버가 그린 첫 화면은 어림값이다
  const guess = [...text].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0) * size;
  const w = guess + size * 1.5;
  const h = size * 1.75;
  useEffect(() => {
    const real = ref.current?.getComputedTextLength();
    if (!real || !box.current) return;
    const width = real + size * 1.5;
    box.current.setAttribute("width", String(width));
    box.current.setAttribute("x", String(-width / 2));
  }, [text, size]);
  return (
    <motion.g
      key={text}
      className="st-pill"
      style={toneStyle(tone)}
      initial={calm ? false : { x, y, opacity: 0, scale: 0.6 }}
      animate={{ x, y, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0 } }}
      transition={{ ...t("move", after), opacity: t("fade", after) }}
    >
      <rect
        ref={box}
        className="st-pill__body"
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={h / 2}
      />
      <text
        ref={ref}
        className={`st-pill__text${mono ? " st-mono" : ""}`}
        x={0}
        y={0}
        fontSize={size}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {text}
      </text>
    </motion.g>
  );
}

/** 막히거나 버려진 자리에 찍히는 X */
export function Cross({
  x,
  y,
  r = 18,
  after = 1,
}: {
  x: number;
  y: number;
  r?: number;
  after?: number;
}) {
  const t = useStageMotion();
  const calm = useCalm();
  return (
    <motion.g
      className="st-cross"
      style={toneStyle("danger")}
      initial={calm ? false : { x, y, opacity: 0, scale: 1.8 }}
      animate={{ x, y, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0 } }}
      transition={t("move", after)}
    >
      <circle className="st-cross__body" r={r} />
      <path
        className="st-cross__mark"
        d={`M${-r * 0.4} ${-r * 0.4} L${r * 0.4} ${r * 0.4} M${r * 0.4} ${-r * 0.4} L${-r * 0.4} ${r * 0.4}`}
      />
    </motion.g>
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
}: {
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
  const { paint } = useCanvas();
  const t = useStageMotion();
  const fill = Math.max(0, Math.min(1, value)) * (w - 6);
  return (
    <motion.g
      className="st-gauge"
      style={toneStyle(tone)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: t("fade") }}
      transition={t("fade", after)}
    >
      {label ? (
        <text
          className="st-say"
          x={x}
          y={y - h / 2 - size * 0.85}
          fontSize={size}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {label}
        </text>
      ) : null}
      <rect
        className="st-gauge__track"
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={h / 2}
      />
      {[true, false].map((base) => (
        <motion.rect
          key={String(base)}
          className={base ? "st-gauge__fill" : undefined}
          fill={base ? undefined : paint("gloss")}
          x={x - w / 2 + 3}
          y={y - h / 2 + 3}
          height={h - 6}
          rx={(h - 6) / 2}
          initial={false}
          animate={{ width: fill }}
          transition={t("travel", after)}
        />
      ))}
    </motion.g>
  );
}
