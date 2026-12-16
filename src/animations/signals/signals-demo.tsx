"use client";

// 리눅스 프로세스와 시그널 장면 (OS-007). 맨 위 터미널 줄, 프로세스 트리(PID 1, bash, 자식들), ps 모양 표
// (PID, PPID, STAT, CMD), 표 아래 시그널과 종료 상태 두 줄. 시그널은 보낸 쪽에서 받는 쪽으로 가는 주황 점선과
// 이름표로 그린다. 넓은 재생기에서는 트리 옆에 표(640), 좁은 재생기에서는 트리 아래에 표(400)를 둔다:
// 두 SVG 를 함께 그리고 globals.css 의 stage-only-wide, stage-only-narrow 가 재생기 폭으로 하나만 보인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { sigFrames, type ExitInfo, type SigScenario, type SigState } from "./frames";
import {
  BADGE,
  BOX_H,
  BOX_W,
  boxAt,
  CHIP_H,
  MARGIN,
  NARROW,
  ROW_H,
  signalGeometry,
  TERM_H,
  TERM_Y,
  WIDE,
  type SigLayout,
} from "./layout";

const HEADS = ["PID", "PPID", "STAT", "CMD"] as const;

export const SCENE_TEXT = {
  ko: {
    status: (e: ExitInfo) =>
      e.kind === "exit"
        ? `종료 상태: ${e.pid} = exit ${e.code}`
        : e.kind === "signal"
          ? `종료: ${e.pid} = 시그널 ${e.num}, $? = ${128 + e.num}`
          : `셸의 $? = ${e.code}`,
  },
  en: {
    status: (e: ExitInfo) =>
      e.kind === "exit"
        ? `exit status: ${e.pid} = exit ${e.code}`
        : e.kind === "signal"
          ? `ended: ${e.pid} = signal ${e.num}, $? = ${128 + e.num}`
          : `shell $? = ${e.code}`,
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<SigScenario, string>> = {
  ko: { reap: "만들기와 거두기", kill: "SIGTERM 과 SIGKILL", orphan: "고아" },
  en: { reap: "Create and reap", kill: "SIGTERM and SIGKILL", orphan: "Orphan" },
};

const SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

function Scene({
  state,
  layout,
  label,
  className,
  locale,
}: {
  state: SigState;
  layout: SigLayout;
  label: string;
  className: string;
  locale: Locale;
}) {
  const procs = state.procs;
  const at = (pid: number) => boxAt(layout, state, pid);
  const sig = state.signal;
  const colXs = layout.table.cols.map(
    (_, i) => layout.table.x + layout.table.cols.slice(0, i).reduce((a, b) => a + b, 0),
  );
  const t = SCENE_TEXT[locale];
  // 시그널: 트리 간선 위에 겹친 주황 점선, 끝에 화살촉, 간선 바깥쪽에 이름표 (layout.ts signalGeometry)
  const g = signalGeometry(layout, state);
  let signal = null;
  if (g) {
    const len = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
    const ux = (g.x2 - g.x1) / len;
    const uy = (g.y2 - g.y1) / len;
    signal = (
      <g>
        <line
          className="stage-sig-signal"
          x1={g.x1}
          y1={g.y1}
          x2={g.x2 - ux * 6}
          y2={g.y2 - uy * 6}
        />
        <polygon
          className="stage-sig-signal-head"
          points={`${g.x2},${g.y2} ${g.x2 - ux * 8 - uy * 4},${g.y2 - uy * 8 + ux * 4} ${g.x2 - ux * 8 + uy * 4},${g.y2 - uy * 8 - ux * 4}`}
        />
        <rect
          className="stage-sig-chip"
          x={g.chip.x}
          y={g.chip.y}
          width={g.chip.w}
          height={CHIP_H}
        />
        <text className="stage-sig-chip-label" x={g.chip.x + g.chip.w / 2} y={g.chip.y + 12}>
          {g.chip.text}
        </text>
      </g>
    );
  }
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${layout.w} ${layout.h}`}
      role="img"
      aria-label={label}
    >
      {/* 터미널 줄 */}
      <rect
        className="stage-sig-term"
        x={MARGIN}
        y={TERM_Y}
        width={layout.w - 2 * MARGIN}
        height={TERM_H}
      />
      <text className="stage-sig-term-text" x={MARGIN + 10} y={TERM_Y + 18}>
        {state.term}
      </text>

      {/* 트리 간선: 부모 상자 아래 가운데에서 자식 상자 위 가운데로 */}
      {procs
        .filter((p) => procs.some((q) => q.pid === p.ppid))
        .map((p) => {
          const parent = at(p.ppid);
          const child = at(p.pid);
          return (
            <motion.line
              key={`e${p.pid}`}
              className="stage-sig-edge"
              initial={false}
              animate={{
                x1: parent.x + BOX_W / 2,
                y1: parent.y + BOX_H,
                x2: child.x + BOX_W / 2,
                y2: child.y,
              }}
              transition={SPRING}
            />
          );
        })}

      {/* 프로세스 상자 */}
      {procs.map((p) => {
        const { x, y } = at(p.pid);
        const focus = state.focus === p.pid;
        return (
          <motion.g
            key={p.pid}
            className={focus ? "stage-sig-proc--focus" : undefined}
            initial={false}
            animate={{ x, y }}
            transition={SPRING}
          >
            <rect
              className={`stage-sig-box${focus ? " stage-sig-box--focus" : ""}${p.stat === "Z" ? " stage-sig-box--zombie" : ""}`}
              width={BOX_W}
              height={BOX_H}
            />
            <text className="stage-sig-name" x={8} y={17}>
              <tspan className="stage-sig-pid">{p.pid}</tspan> {p.name}
            </text>
            <rect
              className={`stage-sig-badge stage-sig-badge--${p.stat}`}
              x={BOX_W - BADGE - 4}
              y={4}
              width={BADGE}
              height={BADGE}
            />
            <text className="stage-sig-badge-label" x={BOX_W - BADGE / 2 - 4} y={17}>
              {p.stat}
            </text>
            <text className="stage-sig-note" x={8} y={33}>
              {p.note}
            </text>
          </motion.g>
        );
      })}

      {signal}

      {/* ps 표 */}
      {HEADS.map((h, i) => (
        <g key={`h${i}`}>
          <rect
            className="stage-join-head"
            x={colXs[i]}
            y={layout.table.y}
            width={layout.table.cols[i]}
            height={ROW_H}
          />
          <text
            className="stage-join-head-label"
            x={colXs[i] + layout.table.cols[i] / 2}
            y={layout.table.y + 16}
          >
            {h}
          </text>
        </g>
      ))}
      {procs.map((p, r) => {
        const y = layout.table.y + (r + 1) * ROW_H;
        const values = [String(p.pid), String(p.ppid), p.stat, p.cmd];
        const focus = state.focus === p.pid;
        return (
          <g key={`r${p.pid}`}>
            {values.map((v, i) => (
              <g key={i}>
                <rect
                  className={`stage-join-cell${focus ? " stage-sig-cell--focus" : ""}${i === 2 && p.stat === "Z" ? " stage-sig-cell--zombie" : ""}`}
                  x={colXs[i]}
                  y={y}
                  width={layout.table.cols[i]}
                  height={ROW_H}
                />
                <text
                  className="stage-join-value"
                  x={colXs[i] + layout.table.cols[i] / 2}
                  y={y + 16}
                >
                  {v}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      {/* 아래 두 줄: 시그널, 종료 상태 */}
      <text className="stage-bfs-label" x={layout.table.x} y={layout.infoY[0]}>
        {sig ? `${sig.name}(${sig.num}): ${sig.from} -> ${sig.to}` : ""}
      </text>
      <text className="stage-bfs-label" x={layout.table.x} y={layout.infoY[1]}>
        {state.status ? t.status(state.status) : ""}
      </text>
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "exit | 1/0:S 100/1:S 200/100:Z | SIGCHLD 200>100 | exit 200=0" */
export function stageLabel(s: SigState): string {
  const procs = s.procs.map((p) => `${p.pid}/${p.ppid}:${p.stat}`).join(" ");
  const sig = s.signal ? `${s.signal.name} ${s.signal.from}>${s.signal.to}` : "-";
  const e = s.status;
  const status = !e
    ? "-"
    : e.kind === "exit"
      ? `exit ${e.pid}=${e.code}`
      : e.kind === "signal"
        ? `signal ${e.pid}=${e.num}`
        : `$?=${e.code}`;
  return `${s.event} | ${procs} | ${sig} | ${status}`;
}

export function LinuxSignalsDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: SigScenario[] = ["reap", "kill", "orphan"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => sigFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "리눅스 프로세스와 시그널: 만들기, 거두기, 끝내기 (예시 PID)"
      : "Linux processes and signals: create, reap, terminate (example PIDs)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const label = stageLabel(frame.state);
        return (
          <>
            <Scene
              state={frame.state}
              layout={WIDE}
              label={label}
              locale={locale}
              className="stage-only-wide"
            />
            <Scene
              state={frame.state}
              layout={NARROW}
              label={label}
              locale={locale}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((s, i) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(SCENARIO_LABELS[locale][s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
