"use client";

// OSI 7계층 장면: 왼쪽 보내는 쪽, 오른쪽 받는 쪽 계층 더미, 아래 매체.
// 가운데 PDU(헤더 + 데이터 + 트레일러 조각)가 지금 계층 높이로 Motion 으로 오르내린다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import {
  LAYER_NAMES,
  OSI_SCENARIOS,
  PDU_NAMES,
  osiFrames,
  type OsiState,
  type Part,
} from "./frames";

const STACK_W = 128;
const ROW_H = 32;
const TOP = 40;
const LEFT_X = 8;
const RIGHT_X = 504;
const MID_X = 320;
const PART_H = 24;
const WIRE_Y = 300;

function rowY(layer: number): number {
  return TOP + (7 - layer) * ROW_H;
}

function partWidth(part: Part): number {
  if (part.kind === "data") return Math.max(56, Math.round(part.label.length * 7.4) + 16);
  return part.kind === "trailer" ? 36 : 40;
}

function Stack({
  x,
  title,
  active,
  locale,
}: {
  x: number;
  title: string;
  active: number | null;
  locale: "ko" | "en";
}) {
  return (
    <g>
      <text
        className="stage-label stage-label--small"
        x={x + STACK_W / 2}
        y={26}
        textAnchor="middle"
      >
        {title}
      </text>
      {[7, 6, 5, 4, 3, 2, 1].map((layer) => (
        <g key={layer}>
          <rect
            className={active === layer ? "stage-cell stage-cell--target" : "stage-cell"}
            x={x}
            y={rowY(layer)}
            width={STACK_W}
            height={ROW_H}
          />
          <text className="stage-layer-name" x={x + 10} y={rowY(layer) + 21}>
            {layer} {LAYER_NAMES[layer][locale]}
          </text>
        </g>
      ))}
    </g>
  );
}

function OsiStage({ state, label, sample }: { state: OsiState; label: string; sample: string }) {
  const locale = useLocale();
  const ko = locale === "ko";
  const pduY =
    state.layer === null ? WIRE_Y - PART_H / 2 : rowY(state.layer) + (ROW_H - PART_H) / 2;
  const widths = state.parts.map(partWidth);
  const total = widths.reduce((a, b) => a + b, 0);
  let cursor = MID_X - total / 2;
  const xs = widths.map((w) => {
    const x = cursor;
    cursor += w;
    return x;
  });
  const pduName = state.layer === null ? PDU_NAMES[1][locale] : PDU_NAMES[state.layer][locale];
  const pduCaption =
    state.layer === null
      ? ko
        ? `매체 위: ${pduName}`
        : `On the medium: ${pduName}`
      : ko
        ? `${state.layer}계층 PDU: ${pduName}`
        : `Layer ${state.layer} PDU: ${pduName}`;

  return (
    <svg className="stage-svg" viewBox="0 0 640 330" role="img" aria-label={label}>
      <Stack
        x={LEFT_X}
        title={ko ? "보내는 쪽 (캡슐화)" : "Sender (encapsulate)"}
        active={state.side === "sender" ? state.layer : null}
        locale={locale}
      />
      <Stack
        x={RIGHT_X}
        title={ko ? "받는 쪽 (역캡슐화)" : "Receiver (decapsulate)"}
        active={state.side === "receiver" ? state.layer : null}
        locale={locale}
      />
      <path
        d={`M${LEFT_X + STACK_W / 2} ${rowY(1) + ROW_H} V${WIRE_Y} H${RIGHT_X + STACK_W / 2} V${rowY(1) + ROW_H}`}
        className={state.side === "wire" ? "stage-edge stage-edge--active" : "stage-edge"}
      />
      <text className="stage-edge-label" x={MID_X} y={WIRE_Y + 24} textAnchor="middle">
        {ko ? "매체 (케이블, 광섬유, 전파)" : "Medium (cable, fiber, radio)"}
      </text>

      <motion.g
        initial={false}
        animate={{ y: pduY }}
        transition={{ type: "spring", stiffness: 240, damping: 28 }}
      >
        {state.bits ? (
          <g>
            <rect
              className="stage-pdu stage-pdu--bits"
              x={MID_X - total / 2}
              y={0}
              width={total}
              height={PART_H}
            />
            <text className="stage-pdu-label" x={MID_X} y={16}>
              {sample}
            </text>
          </g>
        ) : (
          state.parts.map((part, i) => {
            const changed = state.changed.includes(part.id);
            const tone = part.kind === "data" ? "data" : `l${part.layer}`;
            const mark = !changed
              ? ""
              : state.side === "receiver"
                ? " stage-pdu--removing"
                : " stage-pdu--added";
            return (
              <motion.g
                key={part.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x: xs[i] }}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
              >
                <rect
                  className={`stage-pdu stage-pdu--${tone}${mark}`}
                  width={widths[i]}
                  height={PART_H}
                />
                <text className="stage-pdu-label" x={widths[i] / 2} y={16}>
                  {part.label}
                </text>
              </motion.g>
            );
          })
        )}
        <text
          className="stage-label stage-label--small"
          x={MID_X}
          y={PART_H + 18}
          textAnchor="middle"
        >
          {pduCaption}
        </text>
      </motion.g>
    </svg>
  );
}

const PRESET_LABELS = {
  ko: { web: "웹 요청 (TCP/IP)", osi: "OSI 모델 그대로" },
  en: { web: "Web request (TCP/IP)", osi: "Pure OSI model" },
} as const;

export function OsiLayersDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const ko = locale === "ko";
  const [preset, setPreset] = useState(0);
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
        return (
          <OsiStage
            sample={scenario.bitsSample}
            state={s}
            label={`${where}: ${s.parts.map((p) => p.label).join(" | ")}`}
          />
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
                {PRESET_LABELS[locale][s.id]}
              </button>
            ))}
          </div>
          <code className="anim__input">data = &quot;{scenario.data}&quot;</code>
        </>
      }
    />
  );
}
