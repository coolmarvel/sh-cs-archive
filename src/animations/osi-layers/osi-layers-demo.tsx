"use client";

// OSI 7계층 장면: 왼쪽 보내는 쪽, 오른쪽 받는 쪽 계층 더미, 아래 매체.
// 가운데 PDU 는 "상자 안의 상자"로 그린다. 계층이 헤더를 붙이면 안쪽 PDU 를 감싸는 상자가 하나 생기고,
// 받는 쪽은 바깥 상자부터 하나씩 벗긴다. 상자의 위치, 크기 변화와 PDU 높이 이동만 Motion 으로 움직인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import type { Locale } from "@/lib/i18n/config";
import { LAYER_NAMES, OSI_SCENARIOS, PDU_NAMES, osiFrames, type OsiState } from "./frames";
import {
  CAPTION_LINE,
  DATA_H,
  LEFT_X,
  MID_X,
  RIGHT_X,
  ROW_H,
  STACK_W,
  VIEW_H,
  VIEW_W,
  WIRE_LABEL_Y,
  WIRE_Y,
  bitsWidth,
  nestLayout,
  rowY,
  type NestBox,
} from "./layout";

/** 범례 첫 줄 견본의 위쪽 (세 줄이 그림 아래 끝 안에 들어가게) */
const LEGEND_TOP = VIEW_H - 50;

const SPRING = { type: "spring", stiffness: 260, damping: 30 } as const;

function Stack({
  x,
  title,
  align,
  active,
  peer,
  locale,
}: {
  x: number;
  title: string;
  /** 제목을 더미의 바깥쪽 끝에 맞춘다 (긴 제목이 그림 밖으로 나가지 않게) */
  align: "start" | "end";
  active: number | null;
  /** 같은 계층(상대편)으로 표시할 계층 */
  peer: number | null;
  locale: Locale;
}) {
  return (
    <g>
      <text
        className="stage-label stage-label--small"
        x={align === "start" ? x : x + STACK_W}
        y={26}
        textAnchor={align}
      >
        {title}
      </text>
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

function BoxLabel({ box, x0 }: { box: NestBox; x0: number }) {
  return (
    <motion.text
      className="stage-pdu-label"
      initial={{ x: x0 + box.x + box.w / 2, y: box.y + box.h / 2 + 4, opacity: 0 }}
      animate={{ x: x0 + box.x + box.w / 2, y: box.y + box.h / 2 + 4, opacity: 1 }}
      transition={SPRING}
    >
      {box.label}
    </motion.text>
  );
}

/** 무대 왼쪽 아래 범례: 흰 실선 = 이번에 붙인 상자, 흰 점선 = 이번에 떼는 상자, 파란 점선 칸 = 같은 계층 */
function Legend({ locale }: { locale: Locale }) {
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
          <rect className={r.cls} x={LEFT_X + 2} y={LEGEND_TOP + i * 18} width={16} height={10} />
          <text className="stage-legend" x={LEFT_X + 24} y={LEGEND_TOP + 9 + i * 18}>
            {r.text}
          </text>
        </g>
      ))}
    </g>
  );
}

function OsiStage({ state, label, sample }: { state: OsiState; label: string; sample: string }) {
  const locale = useLocale();
  const ko = locale === "ko";
  const nest = nestLayout(state.parts);
  const width = state.bits ? bitsWidth(state.parts, sample) : nest.w;
  const height = state.bits ? DATA_H : nest.h;
  const centerY = state.layer === null ? WIRE_Y : rowY(state.layer) + ROW_H / 2;
  const top = centerY - height / 2;
  const x0 = MID_X - width / 2;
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

  return (
    <svg className="stage-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={label}>
      {peerOn ? (
        <line
          className="stage-peer-line"
          x1={LEFT_X + STACK_W}
          x2={RIGHT_X}
          y1={centerY}
          y2={centerY}
        />
      ) : null}
      <Stack
        x={LEFT_X}
        title={ko ? "보내는 쪽 (캡슐화)" : "Sender: encapsulate"}
        align="start"
        active={state.side === "sender" ? state.layer : null}
        peer={peerOn && state.side === "receiver" ? state.layer : null}
        locale={locale}
      />
      <Stack
        x={RIGHT_X}
        title={ko ? "받는 쪽 (역캡슐화)" : "Receiver: decapsulate"}
        align="end"
        active={state.side === "receiver" ? state.layer : null}
        peer={peerOn && state.side === "sender" ? state.layer : null}
        locale={locale}
      />
      <path
        d={`M${LEFT_X + STACK_W / 2} ${rowY(1) + ROW_H} V${WIRE_Y} H${RIGHT_X + STACK_W / 2} V${rowY(1) + ROW_H}`}
        className={
          state.side === "wire" ? "stage-edge stage-edge--active stage-edge--flow" : "stage-edge"
        }
      />
      <text className="stage-edge-label" x={MID_X} y={WIRE_LABEL_Y} textAnchor="middle">
        {ko ? "매체 (케이블, 광섬유, 전파)" : "Medium (cable, fiber, radio)"}
      </text>
      <Legend locale={locale} />

      <motion.g initial={false} animate={{ y: top }} transition={SPRING}>
        {state.bits ? (
          <g>
            <rect
              className="stage-pdu stage-pdu--bits"
              x={x0}
              y={0}
              width={width}
              height={DATA_H}
            />
            <text className="stage-pdu-label" x={MID_X} y={DATA_H / 2 + 4}>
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
          x={MID_X}
          y={height + CAPTION_LINE}
          textAnchor="middle"
        >
          {nameLine}
        </text>
        <text className="stage-formula" x={MID_X} y={height + CAPTION_LINE * 2} textAnchor="middle">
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
