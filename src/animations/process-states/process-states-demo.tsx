"use client";

// 프로세스 상태도 장면. 상태 상자 다섯 개와 전이 화살표 여섯 개를 고정으로 그리고,
// 프로세스 표(P1, P2)만 상자 사이를 Motion 으로 옮긴다. 이번 단계의 전이 화살표는 강조한다.
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useId, useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { NARROW, TOKEN_H, TOKEN_W, WIDE, pathOf, type PsLayout } from "./layout";
import {
  PROCESS_PRESETS,
  STATE_NAMES,
  describeScenario,
  processStatesFrames,
  type ProcState,
  type ProcessStatesState,
  type Reason,
} from "./frames";

const EDGE_LABELS: Record<"ko" | "en", Record<Reason, string>> = {
  ko: {
    admit: "승인",
    dispatch: "디스패치",
    timeout: "인터럽트",
    "io-request": "입출력 대기",
    "io-done": "입출력 완료",
    exit: "종료",
  },
  en: {
    admit: "admit",
    dispatch: "dispatch",
    timeout: "interrupt",
    "io-request": "I/O wait",
    "io-done": "I/O done",
    exit: "exit",
  },
};

/** 상태 상자 안에서 프로세스 표가 놓일 자리. Ready 는 준비 큐 순서대로 */
export function tokenPosition(
  state: ProcessStatesState,
  name: string,
  l: PsLayout,
): [number, number] {
  const proc = state.procs.find((p) => p.name === name)!;
  const [cx, cy] = l.center[proc.state];
  const group =
    proc.state === "ready"
      ? [...state.readyQueue]
      : state.procs.filter((p) => p.state === proc.state).map((p) => p.name);
  const i = group.indexOf(name);
  const span = (group.length - 1) * (TOKEN_W + 4);
  return [cx - span / 2 + i * (TOKEN_W + 4) - TOKEN_W / 2, cy + 4];
}

function ProcessStage({
  state,
  label,
  l,
  className,
}: {
  state: ProcessStatesState;
  label: string;
  l: PsLayout;
  className: string;
}) {
  const locale = useLocale();
  const ko = locale === "ko";
  const markerId = `ps-arrow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const active = state.transition;

  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" className="stage-arrowhead" />
        </marker>
        <marker
          id={`${markerId}-on`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" className="stage-arrowhead stage-arrowhead--active" />
        </marker>
      </defs>

      <text className="stage-label" x={l.infoX} y={l.infoY[0]} textAnchor="middle">
        t = <tspan className="stage-sum">{state.time}</tspan>
      </text>
      <text
        className="stage-label stage-label--small"
        x={l.infoX}
        y={l.infoY[1]}
        textAnchor="middle"
      >
        CPU: {state.running ?? (ko ? "비어 있음" : "idle")}
      </text>
      <text
        className="stage-label stage-label--small"
        x={l.infoX}
        y={l.infoY[2]}
        textAnchor="middle"
      >
        {ko ? "준비 큐" : "Ready queue"}: [{state.readyQueue.join(", ")}]
      </text>

      {l.edges.map((edge) => {
        const on = active?.reason === edge.reason;
        return (
          <g key={edge.reason}>
            <path
              d={pathOf(edge)}
              className={on ? "stage-edge stage-edge--active" : "stage-edge"}
              markerEnd={`url(#${on ? `${markerId}-on` : markerId})`}
            />
            <text
              className={on ? "stage-edge-label stage-edge-label--active" : "stage-edge-label"}
              x={edge.label[0]}
              y={edge.label[1]}
              textAnchor={edge.label[2]}
            >
              {EDGE_LABELS[locale][edge.reason]}
            </text>
          </g>
        );
      })}

      {(Object.keys(l.center) as ProcState[]).map((s) => {
        const [cx, cy] = l.center[s];
        const on = active?.to === s;
        return (
          <g key={s}>
            <rect
              className={on ? "stage-cell stage-cell--target" : "stage-cell"}
              x={cx - l.boxW / 2}
              y={cy - l.boxH / 2}
              width={l.boxW}
              height={l.boxH}
            />
            <text className="stage-state-name" x={cx} y={cy - 6} textAnchor="middle">
              {STATE_NAMES[s]}
            </text>
          </g>
        );
      })}

      {state.procs.map((p, i) => {
        const [x, y] = tokenPosition(state, p.name, l);
        return (
          <motion.g
            key={p.name}
            initial={false}
            animate={{ x, y }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          >
            <rect
              className={`stage-token stage-token--${i % 2}`}
              width={TOKEN_W}
              height={TOKEN_H}
            />
            <text className="stage-token-label" x={TOKEN_W / 2} y={TOKEN_H - 4}>
              {p.name}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}

const PRESET_LABELS: Record<"ko" | "en", Record<string, string>> = {
  ko: { io: "입출력 대기", timeout: "시간 할당 만료", mixed: "섞어서" },
  en: { io: "I/O wait", timeout: "Time slice", mixed: "Mixed" },
};

export function ProcessStatesDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const ko = locale === "ko";
  const [preset, setPreset] = useState(useStillChoice());
  const { scenario } = PROCESS_PRESETS[preset];
  const frames = useMemo(() => processStatesFrames(scenario, locale), [scenario, locale]);
  const quantum =
    scenario.quantum === null
      ? ko
        ? "시간 할당 없음"
        : "no time slice"
      : ko
        ? `시간 할당 ${scenario.quantum}`
        : `time slice ${scenario.quantum}`;

  return (
    <StepPlayer
      key={preset}
      title={ko ? "프로세스 상태 전이 (CPU 1개)" : "Process state transitions (one CPU)"}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const where = s.procs.map((p) => `${p.name} ${STATE_NAMES[p.state]}`).join(", ");
        const label = `t=${s.time}, ${where}`;
        return (
          <>
            <ProcessStage state={s} label={label} l={WIDE} className="stage-only-wide" />
            <ProcessStage
              state={s}
              label={label}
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
            {PROCESS_PRESETS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(PRESET_LABELS[locale][p.id])}
              </button>
            ))}
          </div>
          <code className="anim__input">
            {describeScenario(scenario)} / {quantum}
          </code>
        </>
      }
    />
  );
}
