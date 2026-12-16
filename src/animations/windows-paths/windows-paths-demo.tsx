"use client";

// 윈도우 경로 장면: 위 띠에 경로 두 줄(전, 후. 붙인 글자는 파랑, 지운 글자는 빨강 + 취소선),
// 왼쪽에 정규화 5단계(GetFullPathName)와 볼륨 찾기 목록, 오른쪽에 예시 시스템의 현재 디렉터리,
// 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표. 붙인 글자가 어디서 왔는지 오른쪽 줄에서 띠까지 점선으로 잇는다.
// 지금 단계 막대만 Motion 으로 움직인다. 넓은 배치와 좁은 배치를 함께 그리고 CSS 가 하나만 보인다(ADR-0008).
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  DRIVE_CWD,
  PROCESS_CWD,
  SCENARIO_LABELS,
  SCENE_TEXT,
  STAGE_NAMES,
  VOLUMES,
  WIN_SCENARIOS,
  mergeRanges,
  winFrames,
  type Range,
  type WinScenarioId,
  type WinState,
} from "./frames";
import {
  DEVICE_DX,
  DRIVE_DX,
  NARROW,
  STEP_H,
  TABLE_ROW,
  WIDE,
  charX,
  charXs,
  linkPath,
  rowBox,
  stepTop,
  type WinLayout,
} from "./layout";

const CODE: Record<WinScenarioId, string> = {
  relative: 'cwd = "C:\\Users\\sh"; open("..\\Public//notes.txt.")',
  drive: 'cwd = "C:\\Users\\sh", D: = "D:\\data"; open("D:report.txt")',
  rooted: 'cwd = "C:\\Users\\sh"; open("\\temp\\log.txt")',
  unc: 'open("\\\\server\\share\\docs\\..\\..\\x.txt")',
  device: 'open("\\\\?\\C:\\temp\\hidden.")',
  mounted: 'open("C:\\Mnt\\DDrive\\photos\\cat.jpg")',
};

/** 경로 한 줄: 이름표 + 글자(고정 간격) + 강조 칸 */
function PathLine({
  l,
  label,
  labelY,
  text,
  y,
  marks,
  mode,
  decided,
}: {
  l: WinLayout;
  label: string;
  labelY: number;
  text: string;
  y: number;
  marks: readonly Range[];
  mode: "insert" | "remove";
  decided?: Range | null;
}) {
  const top = y - l.pathSize;
  return (
    <g>
      <text className="stage-label stage-label--small" x={l.labelX} y={labelY}>
        {label}
      </text>
      {mergeRanges(marks).map((r) => (
        <rect
          key={`${mode}-${r.start}`}
          className={mode === "insert" ? "stage-path-insert" : "stage-path-remove"}
          x={charX(l, r.start) - 1}
          y={top}
          width={(r.end - r.start) * l.ch + 2}
          height={l.hlH}
        />
      ))}
      {decided && decided.end > decided.start ? (
        <rect
          className="stage-path-decided"
          x={charX(l, decided.start) - 2}
          y={top - 1}
          width={(decided.end - decided.start) * l.ch + 4}
          height={l.hlH + 2}
        />
      ) : null}
      <text
        className={l.narrow ? "stage-path stage-path--narrow" : "stage-path"}
        x={charXs(l, text)}
        y={y}
      >
        {text}
      </text>
      {mode === "remove"
        ? mergeRanges(marks).map((r) => (
            <line
              key={`strike-${r.start}`}
              className="stage-path-strike"
              x1={charX(l, r.start)}
              x2={charX(l, r.end)}
              y1={y - 4}
              y2={y - 4}
            />
          ))
        : null}
    </g>
  );
}

function stepClass(state: WinState, i: number): string {
  if (i === state.stage) return "current";
  if (state.marks[i] === "skipped") return "skipped";
  if (i < state.stage) return "done";
  return "todo";
}

function WindowsStage({
  l,
  state,
  label,
  locale,
  className,
}: {
  l: WinLayout;
  state: WinState;
  label: string;
  locale: Locale;
  className: string;
}) {
  const t = SCENE_TEXT[locale];
  const names = STAGE_NAMES[locale];
  const twoLines = state.before !== null;

  // 오른쪽 칸의 지금 줄 (현재 디렉터리 또는 볼륨)과 연결선
  const volumeIndex = state.volumeRow ? VOLUMES.findIndex((v) => v.id === state.volumeRow) : -1;
  const active = state.cwdRow
    ? rowBox(l, state.cwdRow)
    : volumeIndex >= 0
      ? rowBox(l, volumeIndex)
      : null;
  const target = state.inserted[0] ?? state.decided;
  const link =
    active && target && target.end > target.start
      ? linkPath(l, active, charX(l, (target.start + target.end) / 2))
      : null;

  const barTop = state.stage >= 1 ? stepTop(l, Math.min(state.stage, 6)) : null;

  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 위 띠: 경로 두 줄 */}
      {twoLines ? (
        <PathLine
          l={l}
          label={t.before}
          labelY={l.label1}
          text={state.before ?? ""}
          y={l.line1}
          marks={state.removed}
          mode="remove"
        />
      ) : null}
      <PathLine
        l={l}
        label={twoLines ? t.after : t.input}
        labelY={l.label2}
        text={state.path}
        y={l.line2}
        marks={state.inserted}
        mode="insert"
        decided={state.decided}
      />

      {/* 왼쪽: 정규화 단계 묶음 틀 + 볼륨 찾기 */}
      <rect
        className="stage-step-group"
        x={l.groupX}
        y={l.groupY}
        width={l.groupW}
        height={l.groupH}
      />
      <text className="stage-step-group-label" x={l.groupX + 8} y={l.groupY + 15}>
        {t.group}
      </text>
      {barTop !== null ? (
        <motion.rect
          className="stage-step-bar"
          x={l.groupX + 4}
          width={l.groupW - 8}
          height={STEP_H - 4}
          initial={false}
          animate={{ y: barTop + 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        />
      ) : null}
      {[1, 2, 3, 4, 5, 6].map((i) => {
        const top = stepTop(l, i);
        const cls = stepClass(state, i);
        return (
          <g key={i}>
            {i <= 5 ? (
              <>
                <rect
                  className={`stage-step-num stage-step-num--${cls}`}
                  x={l.groupX + 10}
                  y={top + 9}
                  width={18}
                  height={18}
                />
                <text className="stage-step-num-label" x={l.groupX + 19} y={top + 22}>
                  {i}
                </text>
              </>
            ) : null}
            <text
              className={`stage-step-name stage-step-name--${cls}`}
              x={l.nameX}
              y={top + l.nameDy}
            >
              {names[i]}
            </text>
            {state.notes[i] ? (
              <text
                className={`stage-step-note stage-step-note--${cls === "current" ? "current" : state.marks[i]}`}
                x={l.nameX}
                y={top + l.noteDy}
              >
                {state.notes[i]}
              </text>
            ) : null}
          </g>
        );
      })}

      {link ? <path className="stage-mount-link" d={link} /> : null}

      {/* 오른쪽: 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 */}
      {active ? (
        <rect
          className="stage-mount-active"
          x={active.x}
          y={active.y - 15}
          width={active.w}
          height={TABLE_ROW - 1}
        />
      ) : null}
      <text className="stage-label stage-label--small" x={l.cwdX} y={l.cwdLabelY}>
        {t.cwd}
      </text>
      <text className="stage-table-cell" x={l.cwdX} y={l.cwdY}>
        {PROCESS_CWD}
      </text>
      <text className="stage-label stage-label--small" x={l.drivesX} y={l.drivesLabelY}>
        {t.drives}
      </text>
      {Object.entries(DRIVE_CWD).map(([letter, dir], i) => (
        <g key={letter}>
          <text className="stage-table-cell" x={l.drivesX} y={l.drivesTop + i * TABLE_ROW}>
            {letter}:
          </text>
          <text
            className="stage-table-cell"
            x={l.drivesX + DRIVE_DX}
            y={l.drivesTop + i * TABLE_ROW}
          >
            {dir}
          </text>
        </g>
      ))}
      <text className="stage-label stage-label--small" x={l.panelX} y={l.volumesLabelY}>
        {t.volumes}
      </text>
      <text className="stage-table-head" x={l.panelX} y={l.volumesHeadY}>
        {t.name}
      </text>
      <text className="stage-table-head" x={l.panelX + DEVICE_DX} y={l.volumesHeadY}>
        {t.device}
      </text>
      {VOLUMES.map((v, i) => (
        <g key={v.id}>
          <text className="stage-table-cell" x={l.panelX} y={l.volumesTop + i * TABLE_ROW}>
            {v.name}
          </text>
          <text
            className="stage-table-cell"
            x={l.panelX + DEVICE_DX}
            y={l.volumesTop + i * TABLE_ROW}
          >
            {v.device[locale]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function WindowsPathsDemo({
  scenarios = ["relative", "drive", "rooted", "unc", "device", "mounted"],
  title,
}: {
  scenarios?: WinScenarioId[];
  title?: { ko: string; en: string };
}) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const id = scenarios[preset];
  const scenario = WIN_SCENARIOS.find((s) => s.id === id)!;
  const frames = useMemo(() => winFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "윈도우 경로 정규화와 볼륨 찾기 (예시 시스템)"
      : "Windows path normalization and volume lookup (example system)");

  return (
    <StepPlayer
      key={id}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const s = frame.state;
        const label = `${STAGE_NAMES[locale][s.stage]}: ${s.path}`;
        return (
          <>
            <WindowsStage
              l={WIDE}
              state={s}
              locale={locale}
              label={label}
              className="stage-only-wide"
            />
            <WindowsStage
              l={NARROW}
              state={s}
              locale={locale}
              label={label}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          {scenarios.length > 1 ? (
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
          ) : null}
          <code className="anim__input">{keepText(CODE[id])}</code>
        </>
      }
    />
  );
}
