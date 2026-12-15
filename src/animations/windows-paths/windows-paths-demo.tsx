"use client";

// 윈도우 경로 장면: 위 띠에 경로 두 줄(전, 후. 붙인 글자는 파랑, 지운 글자는 빨강 + 취소선),
// 왼쪽에 정규화 5단계(GetFullPathName)와 볼륨 찾기 목록, 오른쪽에 예시 시스템의 현재 디렉터리,
// 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 표. 붙인 글자가 어디서 왔는지 오른쪽 줄에서 띠까지 점선으로 잇는다.
// 지금 단계 막대만 Motion 으로 움직인다.
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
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
  CH,
  CWD_LABEL_Y,
  CWD_Y,
  DEVICE_COL,
  DRIVES_LABEL_Y,
  DRIVES_TOP,
  DRIVE_COL,
  GROUP_H,
  GROUP_W,
  GROUP_X,
  GROUP_Y,
  HL_H,
  LABEL_X,
  LINE1_BASE,
  LINE2_BASE,
  NAME_X,
  PANEL_X,
  STEP_H,
  TABLE_ROW,
  VIEW_H,
  VIEW_W,
  VOLUMES_HEAD_Y,
  VOLUMES_LABEL_Y,
  VOLUMES_TOP,
  charX,
  charXs,
  linkPath,
  stepTop,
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
  label,
  text,
  y,
  marks,
  mode,
  decided,
}: {
  label: string;
  text: string;
  y: number;
  marks: readonly Range[];
  mode: "insert" | "remove";
  decided?: Range | null;
}) {
  const top = y - 13;
  return (
    <g>
      <text className="stage-label stage-label--small" x={LABEL_X} y={y}>
        {label}
      </text>
      {mergeRanges(marks).map((r) => (
        <rect
          key={`${mode}-${r.start}`}
          className={mode === "insert" ? "stage-path-insert" : "stage-path-remove"}
          x={charX(r.start) - 1}
          y={top}
          width={(r.end - r.start) * CH + 2}
          height={HL_H}
        />
      ))}
      {decided && decided.end > decided.start ? (
        <rect
          className="stage-path-decided"
          x={charX(decided.start) - 2}
          y={top - 1}
          width={(decided.end - decided.start) * CH + 4}
          height={HL_H + 2}
        />
      ) : null}
      <text className="stage-path" x={charXs(text)} y={y}>
        {text}
      </text>
      {mode === "remove"
        ? mergeRanges(marks).map((r) => (
            <line
              key={`strike-${r.start}`}
              className="stage-path-strike"
              x1={charX(r.start)}
              x2={charX(r.end)}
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
  state,
  label,
  locale,
}: {
  state: WinState;
  label: string;
  locale: Locale;
}) {
  const t = SCENE_TEXT[locale];
  const names = STAGE_NAMES[locale];
  const twoLines = state.before !== null;

  // 오른쪽 칸의 지금 줄 (현재 디렉터리 또는 볼륨)과 연결선
  const cwdRowY =
    state.cwdRow === "process"
      ? CWD_Y
      : state.cwdRow === "C"
        ? DRIVES_TOP
        : state.cwdRow === "D"
          ? DRIVES_TOP + TABLE_ROW
          : null;
  const volumeIndex = state.volumeRow ? VOLUMES.findIndex((v) => v.id === state.volumeRow) : -1;
  const volumeRowY = volumeIndex >= 0 ? VOLUMES_TOP + volumeIndex * TABLE_ROW : null;
  const activeRowY = cwdRowY ?? volumeRowY;
  const target = state.inserted[0] ?? state.decided;
  const link =
    activeRowY !== null && target && target.end > target.start
      ? linkPath(activeRowY, charX((target.start + target.end) / 2))
      : null;

  const barTop = state.stage >= 1 ? stepTop(Math.min(state.stage, 6)) : null;

  return (
    <svg className="stage-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={label}>
      {/* 위 띠: 경로 두 줄 */}
      {twoLines ? (
        <PathLine
          label={t.before}
          text={state.before ?? ""}
          y={LINE1_BASE}
          marks={state.removed}
          mode="remove"
        />
      ) : null}
      <PathLine
        label={twoLines ? t.after : t.input}
        text={state.path}
        y={LINE2_BASE}
        marks={state.inserted}
        mode="insert"
        decided={state.decided}
      />

      {/* 왼쪽: 정규화 단계 묶음 틀 + 볼륨 찾기 */}
      <rect className="stage-step-group" x={GROUP_X} y={GROUP_Y} width={GROUP_W} height={GROUP_H} />
      <text className="stage-step-group-label" x={GROUP_X + 8} y={GROUP_Y + 15}>
        {t.group}
      </text>
      {barTop !== null ? (
        <motion.rect
          className="stage-step-bar"
          x={GROUP_X + 4}
          width={GROUP_W - 8}
          height={STEP_H - 4}
          initial={false}
          animate={{ y: barTop + 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        />
      ) : null}
      {[1, 2, 3, 4, 5, 6].map((i) => {
        const top = stepTop(i);
        const cls = stepClass(state, i);
        return (
          <g key={i}>
            {i <= 5 ? (
              <>
                <rect
                  className={`stage-step-num stage-step-num--${cls}`}
                  x={GROUP_X + 10}
                  y={top + 9}
                  width={18}
                  height={18}
                />
                <text className="stage-step-num-label" x={GROUP_X + 19} y={top + 22}>
                  {i}
                </text>
              </>
            ) : null}
            <text className={`stage-step-name stage-step-name--${cls}`} x={NAME_X} y={top + 17}>
              {names[i]}
            </text>
            {state.notes[i] ? (
              <text
                className={`stage-step-note stage-step-note--${cls === "current" ? "current" : state.marks[i]}`}
                x={NAME_X}
                y={top + 32}
              >
                {state.notes[i]}
              </text>
            ) : null}
          </g>
        );
      })}

      {link ? <path className="stage-mount-link" d={link} /> : null}

      {/* 오른쪽: 현재 디렉터리, 드라이브별 현재 디렉터리, 드라이브 문자와 볼륨 */}
      {activeRowY !== null ? (
        <rect
          className="stage-mount-active"
          x={PANEL_X - 6}
          y={activeRowY - 15}
          width={VIEW_W - PANEL_X + 2}
          height={TABLE_ROW - 1}
        />
      ) : null}
      <text className="stage-label stage-label--small" x={PANEL_X} y={CWD_LABEL_Y}>
        {t.cwd}
      </text>
      <text className="stage-table-cell" x={PANEL_X} y={CWD_Y}>
        {PROCESS_CWD}
      </text>
      <text className="stage-label stage-label--small" x={PANEL_X} y={DRIVES_LABEL_Y}>
        {t.drives}
      </text>
      {Object.entries(DRIVE_CWD).map(([letter, dir], i) => (
        <g key={letter}>
          <text className="stage-table-cell" x={PANEL_X} y={DRIVES_TOP + i * TABLE_ROW}>
            {letter}:
          </text>
          <text className="stage-table-cell" x={DRIVE_COL} y={DRIVES_TOP + i * TABLE_ROW}>
            {dir}
          </text>
        </g>
      ))}
      <text className="stage-label stage-label--small" x={PANEL_X} y={VOLUMES_LABEL_Y}>
        {t.volumes}
      </text>
      <text className="stage-table-head" x={PANEL_X} y={VOLUMES_HEAD_Y}>
        {t.name}
      </text>
      <text className="stage-table-head" x={DEVICE_COL} y={VOLUMES_HEAD_Y}>
        {t.device}
      </text>
      {VOLUMES.map((v, i) => (
        <g key={v.id}>
          <text className="stage-table-cell" x={PANEL_X} y={VOLUMES_TOP + i * TABLE_ROW}>
            {v.name}
          </text>
          <text className="stage-table-cell" x={DEVICE_COL} y={VOLUMES_TOP + i * TABLE_ROW}>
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
  const [preset, setPreset] = useState(0);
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
        return (
          <WindowsStage
            state={s}
            locale={locale}
            label={`${STAGE_NAMES[locale][s.stage]}: ${s.path}`}
          />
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
