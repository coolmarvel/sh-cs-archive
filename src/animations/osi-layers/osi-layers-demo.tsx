"use client";

// OSI 7계층 장면: 왼쪽 보내는 쪽, 오른쪽 받는 쪽 계층 더미, 아래 매체.
// 계층 더미는 TCP/IP 4계층 묶음 틀 안에 OSI 칸(계층 이름 + 대표 예)을 넣어 두 모델의 대응을 보인다.
// 가운데 PDU 는 "상자 안의 상자"로 그린다. 계층이 헤더를 붙이면 안쪽 PDU 를 감싸는 상자가 하나 생기고,
// 받는 쪽은 바깥 상자부터 하나씩 벗긴다. 6계층부터 데이터는 글자가 아니라 UTF-8 바이트로 보인다.
// PDU 위 말풍선은 이 계층이 실제로 보는 값(헤더 필드), 6계층에서는 글자 -> 바이트 표다.
// 상자의 위치, 크기 변화와 PDU 높이 이동만 Motion 으로 움직인다.
// 넓은 배치(688)와 좁은 배치(400: 두 더미를 위에 나란히, PDU 는 매체 선 아래 띠)를 함께 그리고 재생기 폭으로
// 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { Locale } from "@/lib/i18n/config";
import {
  LAYER_EXAMPLES,
  LAYER_NAMES,
  OSI_SCENARIOS,
  PDU_NAMES,
  TCPIP_LAYERS,
  osiFrames,
  utf8Hex,
  type OsiState,
} from "./frames";
import {
  CALLOUT_GAP,
  CALLOUT_H,
  CAPTION_LINE,
  DATA_H,
  DATA_LINE,
  GROUP_PAD,
  LEGEND_ROW,
  NARROW,
  ROW_H,
  STRIP_CELL_W,
  STRIP_H,
  STRIP_ROW_H,
  WIDE,
  calloutLeft,
  calloutWidth,
  groupSpan,
  placePdu,
  rowY,
  stripWidth,
  type NestBox,
  type OsiLayout,
} from "./layout";

const SPRING = { type: "spring", stiffness: 260, damping: 30 } as const;

function groupOf(layer: number | null): string | null {
  if (layer === null) return null;
  return TCPIP_LAYERS.find((g) => layer <= g.from && layer >= g.to)?.id ?? null;
}

function Stack({
  x,
  w,
  title,
  align,
  active,
  peer,
  locale,
}: {
  x: number;
  /** 칸 폭 */
  w: number;
  title: string;
  /** 제목을 더미의 바깥쪽 끝에 맞춘다 (긴 제목이 그림 밖으로 나가지 않게) */
  align: "start" | "end";
  active: number | null;
  /** 같은 계층(상대편)으로 표시할 계층 */
  peer: number | null;
  locale: Locale;
}) {
  const activeGroup = groupOf(active);
  return (
    <g>
      <text
        className="stage-label stage-label--small"
        x={align === "start" ? x : x + w}
        y={24}
        textAnchor={align}
      >
        {title}
      </text>
      {TCPIP_LAYERS.map((g) => {
        const span = groupSpan(g.id);
        return (
          <g key={g.id}>
            <rect
              className={`stage-group stage-group--${g.id}${g.id === activeGroup ? " stage-group--active" : ""}`}
              x={x - GROUP_PAD}
              y={span.top}
              width={w + GROUP_PAD * 2}
              height={span.bottom - span.top}
            />
            <text
              className={`stage-group-label stage-group-label--${g.id}`}
              x={x}
              y={span.top + 11}
            >
              {locale === "ko" ? `TCP/IP ${g.name.ko} 계층` : `TCP/IP ${g.name.en}`}
            </text>
          </g>
        );
      })}
      {[7, 6, 5, 4, 3, 2, 1].map((layer) => (
        <g key={layer}>
          <rect
            className={
              active === layer
                ? "stage-cell stage-cell--target"
                : peer === layer
                  ? "stage-cell stage-cell--peer"
                  : "stage-cell"
            }
            x={x}
            y={rowY(layer)}
            width={w}
            height={ROW_H}
          />
          <text className="stage-layer-name" x={x + 8} y={rowY(layer) + 13}>
            {layer} {LAYER_NAMES[layer][locale]}
          </text>
          <text className="stage-layer-example" x={x + 8} y={rowY(layer) + 29}>
            {LAYER_EXAMPLES[layer][locale]}
          </text>
        </g>
      ))}
    </g>
  );
}

/** 상자 하나. 처음 나타날 때는 제자리에서 흐려졌다가 보이고, 이후에는 새 위치와 크기로 옮겨 간다 */
function Box({ box, x0, className }: { box: NestBox; x0: number; className: string }) {
  const geo = { x: x0 + box.x, y: box.y, width: box.w, height: box.h };
  return (
    <motion.rect
      className={className}
      initial={{ ...geo, opacity: 0 }}
      animate={{ ...geo, opacity: 1 }}
      transition={SPRING}
    />
  );
}

/**
 * 상자 안 글자. Motion 의 x, y 는 SVG 에서도 transform 이라 글자 자체의 x 는 0 이고,
 * 두 줄(바이트 데이터)은 tspan x=0 으로 같은 가운데에 맞춘다.
 */
function BoxLabel({ box, x0 }: { box: NestBox; x0: number }) {
  const first = box.h / 2 + 4 - ((box.lines.length - 1) * DATA_LINE) / 2;
  const pos = { x: x0 + box.x + box.w / 2, y: box.y + first };
  return (
    <motion.text
      className="stage-pdu-label"
      initial={{ ...pos, opacity: 0 }}
      animate={{ ...pos, opacity: 1 }}
      transition={SPRING}
    >
      {box.lines.map((line, i) => (
        <tspan key={i} x={0} dy={i === 0 ? 0 : DATA_LINE}>
          {line}
        </tspan>
      ))}
    </motion.text>
  );
}

/** PDU 위 말풍선: 이 계층이 실제로 보는 값. 이 계층 헤더가 있으면 그 헤더까지 지시선을 긋는다 */
function Callout({
  text,
  anchor,
  l,
}: {
  text: string;
  anchor: { x: number; y: number } | null;
  l: OsiLayout;
}) {
  const w = calloutWidth(text);
  const left = calloutLeft(text, anchor?.x ?? null, l);
  const y = -CALLOUT_GAP - CALLOUT_H;
  return (
    <motion.g
      key={text}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {anchor ? (
        <line
          className="stage-leader"
          x1={anchor.x}
          x2={anchor.x}
          y1={-CALLOUT_GAP}
          y2={anchor.y}
        />
      ) : null}
      <rect className="stage-callout" x={left} y={y} width={w} height={CALLOUT_H} />
      <text className="stage-callout-label" x={left + w / 2} y={y + 13}>
        {text}
      </text>
    </motion.g>
  );
}

/** 6계층 글자 -> UTF-8 바이트 표. 공백 칸은 글자 대신 받침 모양 기호를 그린다 */
function ByteStrip({ text, locale, l }: { text: string; locale: Locale; l: OsiLayout }) {
  const chars = Array.from(text);
  const hex = utf8Hex(text);
  const w = stripWidth(text);
  const left = l.midX - w / 2;
  const top = -CALLOUT_GAP - STRIP_H;
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <text className="stage-strip-rowname" x={left - 6} y={top + 11}>
        {locale === "ko" ? "글자" : "char"}
      </text>
      <text className="stage-strip-rowname" x={left - 6} y={top + STRIP_ROW_H + 11}>
        UTF-8
      </text>
      {chars.map((ch, i) => {
        const cx = left + i * STRIP_CELL_W;
        return (
          <g key={i}>
            <rect
              className="stage-strip-cell"
              x={cx}
              y={top}
              width={STRIP_CELL_W}
              height={STRIP_ROW_H}
            />
            {ch === " " ? (
              <path
                className="stage-strip-space"
                d={`M${cx + 7} ${top + 6} V${top + 10} H${cx + STRIP_CELL_W - 7} V${top + 6}`}
              />
            ) : (
              <text className="stage-strip-label" x={cx + STRIP_CELL_W / 2} y={top + 11}>
                {ch}
              </text>
            )}
            <rect
              className="stage-strip-cell stage-strip-cell--byte"
              x={cx}
              y={top + STRIP_ROW_H}
              width={STRIP_CELL_W}
              height={STRIP_ROW_H}
            />
            <text
              className="stage-strip-label"
              x={cx + STRIP_CELL_W / 2}
              y={top + STRIP_ROW_H + 11}
            >
              {hex[i]}
            </text>
          </g>
        );
      })}
    </motion.g>
  );
}

/** 무대 왼쪽 아래 범례: 흰 실선 = 이번에 붙인 상자, 흰 점선 = 이번에 떼는 상자, 파란 점선 칸 = 같은 계층 */
function Legend({ locale, l }: { locale: Locale; l: OsiLayout }) {
  const ko = locale === "ko";
  const rows = [
    { cls: "stage-outline stage-outline--added", text: ko ? "이번에 붙인 상자" : "Just added" },
    {
      cls: "stage-outline stage-outline--removing",
      text: ko ? "이번에 떼는 상자" : "Being removed",
    },
    {
      cls: "stage-cell stage-cell--peer",
      text: ko ? "같은 계층(이 헤더를 읽는 쪽)" : "Peer layer (reads this header)",
    },
  ];
  return (
    <g>
      {rows.map((r, i) => (
        <g key={r.cls}>
          <rect
            className={r.cls}
            x={l.legendX + 2}
            y={l.legendTop + i * LEGEND_ROW}
            width={16}
            height={10}
          />
          <text className="stage-legend" x={l.legendX + 24} y={l.legendTop + 9 + i * LEGEND_ROW}>
            {r.text}
          </text>
        </g>
      ))}
    </g>
  );
}

function OsiStage({
  state,
  label,
  sample,
  data,
  l,
  className,
}: {
  state: OsiState;
  label: string;
  sample: string;
  data: string;
  l: OsiLayout;
  className: string;
}) {
  const locale = useLocale();
  const ko = locale === "ko";
  const place = placePdu(state, sample, l);
  const { nest, w: width, h: height, x0, top } = place;
  const rowCenter = state.layer === null ? l.wireY : rowY(state.layer) + ROW_H / 2;
  const peerOn = state.layer !== null && state.changed.length > 0;
  const changedLayer = state.changed.length > 0 ? state.layer : null;
  const mark = state.side === "receiver" ? "removing" : "added";

  const pduName = state.layer === null ? PDU_NAMES[1][locale] : PDU_NAMES[state.layer][locale];
  const nameLine =
    state.layer === null
      ? ko
        ? `매체 위: ${pduName}`
        : `On the medium: ${pduName}`
      : ko
        ? `${state.layer}계층 PDU: ${pduName}`
        : `Layer ${state.layer} PDU: ${pduName}`;

  const wraps = nest.boxes.filter((b) => b.kind === "wrap").sort((a, b) => a.depth - b.depth);
  const blocks = nest.boxes.filter((b) => b.kind !== "wrap");
  // 이번 단계의 강조 테두리: 감싸는 상자(헤더가 있는 계층) 또는 데이터 상자(7계층에서 처음 만들 때)
  const outlined = nest.boxes.filter((b) =>
    b.kind === "wrap"
      ? b.layer === changedLayer
      : b.kind === "data" && state.changed.includes(b.id),
  );
  // 말풍선 지시선은 이 계층 헤더 칸 가운데 위로
  const header = state.bits
    ? undefined
    : nest.boxes.find((b) => b.kind === "header" && b.layer === state.layer);
  const anchor = header ? { x: x0 + header.x + header.w / 2, y: header.y } : null;

  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {peerOn ? (
        <line
          className="stage-peer-line"
          x1={l.leftX + l.stackW}
          x2={l.rightX}
          y1={rowCenter}
          y2={rowCenter}
        />
      ) : null}
      <Stack
        x={l.leftX}
        w={l.stackW}
        title={ko ? "보내는 쪽 (캡슐화)" : "Sender: encapsulate"}
        align="start"
        active={state.side === "sender" ? state.layer : null}
        peer={peerOn && state.side === "receiver" ? state.layer : null}
        locale={locale}
      />
      <Stack
        x={l.rightX}
        w={l.stackW}
        title={ko ? "받는 쪽 (역캡슐화)" : "Receiver: decapsulate"}
        align="end"
        active={state.side === "receiver" ? state.layer : null}
        peer={peerOn && state.side === "sender" ? state.layer : null}
        locale={locale}
      />
      <path
        d={`M${l.leftX + l.stackW / 2} ${groupSpan("link").bottom} V${l.wireY} H${l.rightX + l.stackW / 2} V${groupSpan("link").bottom}`}
        className={
          state.side === "wire" ? "stage-edge stage-edge--active stage-edge--flow" : "stage-edge"
        }
      />
      <text className="stage-edge-label" x={l.midX} y={l.wireLabelY} textAnchor="middle">
        {ko ? "매체 (케이블, 광섬유, 전파)" : "Medium (cable, fiber, radio)"}
      </text>
      <Legend locale={locale} l={l} />

      <motion.g initial={false} animate={{ y: top }} transition={SPRING}>
        {state.layer === 6 ? (
          <ByteStrip text={data} locale={locale} l={l} />
        ) : (
          <Callout text={state.detail} anchor={anchor} l={l} />
        )}
        {state.bits ? (
          <g>
            <rect
              className="stage-pdu stage-pdu--bits"
              x={x0}
              y={0}
              width={width}
              height={DATA_H}
            />
            <text className="stage-pdu-label" x={l.midX} y={DATA_H / 2 + 4}>
              {sample}
            </text>
          </g>
        ) : (
          <g>
            {wraps.map((b) => (
              <Box key={b.id} box={b} x0={x0} className={`stage-wrap stage-wrap--l${b.layer}`} />
            ))}
            {blocks.map((b) => (
              <g key={b.id}>
                <Box
                  box={b}
                  x0={x0}
                  className={`stage-pdu stage-pdu--${b.kind === "data" ? "data" : `l${b.layer}`}`}
                />
                <BoxLabel box={b} x0={x0} />
              </g>
            ))}
            {/* 강조 테두리는 맨 위에 따로 그린다 (옆 상자가 테두리 절반을 덮지 않게) */}
            {outlined.map((b) => (
              <Box
                key={`o-${b.id}-${mark}`}
                box={b}
                x0={x0}
                className={`stage-outline stage-outline--${mark}`}
              />
            ))}
          </g>
        )}
        <text
          className="stage-label stage-label--small"
          x={l.midX}
          y={height + CAPTION_LINE}
          textAnchor="middle"
        >
          {nameLine}
        </text>
        <text
          className="stage-formula"
          x={l.midX}
          y={height + CAPTION_LINE * 2}
          textAnchor="middle"
        >
          {state.formula}
        </text>
      </motion.g>
    </svg>
  );
}

const PRESET_LABELS = {
  ko: { tcpip: "TCP/IP 로 보내기", osi: "OSI 모델 그대로" },
  en: { tcpip: "Send over TCP/IP", osi: "Pure OSI model" },
} as const;

export function OsiLayersDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const ko = locale === "ko";
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = OSI_SCENARIOS[preset];
  const frames = useMemo(() => osiFrames(scenario, locale), [scenario, locale]);

  return (
    <StepPlayer
      key={preset}
      title={ko ? "OSI 7계층 캡슐화와 역캡슐화" : "OSI 7-layer encapsulation and decapsulation"}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const side = ko
          ? { sender: "보내는 쪽", receiver: "받는 쪽", wire: "매체" }[s.side]
          : { sender: "Sender", receiver: "Receiver", wire: "Medium" }[s.side];
        const where =
          s.layer === null ? side : ko ? `${side} ${s.layer}계층` : `${side} layer ${s.layer}`;
        const parts = s.parts
          .map((p) =>
            p.kind === "data" && s.view === "bytes" ? utf8Hex(p.label).join(" ") : p.label,
          )
          .join(" | ");
        return (
          <>
            <OsiStage
              sample={scenario.bitsSample}
              data={scenario.data}
              state={s}
              label={`${where}: ${parts}. ${s.detail}`}
              l={WIDE}
              className="stage-svg--wide stage-only-wide"
            />
            <OsiStage
              sample={scenario.bitsSample}
              data={scenario.data}
              state={s}
              label={`${where}: ${parts}. ${s.detail}`}
              l={NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {OSI_SCENARIOS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(PRESET_LABELS[locale][s.id])}
              </button>
            ))}
          </div>
          <code className="anim__input">data = &quot;{scenario.data}&quot;</code>
        </>
      }
    />
  );
}
