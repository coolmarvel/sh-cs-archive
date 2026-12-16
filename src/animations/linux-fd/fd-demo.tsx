"use client";

// 파일 서술자 표 장면 (OS-006). 코드 패널에는 셸이 하는 시스템 호출(C), 장면에는 프로세스마다 서술자 표와
// 출력 상자(터미널, out.txt 또는 파이프). 색과 글자는 globals.css 의 stage-fd-*.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  COMMAND,
  FD_COUNT,
  fdFrames,
  type FdScenario,
  type FdState,
  type Target,
} from "./frames";
import {
  BOX_H,
  BOX_LINE_H,
  BOX_W,
  BOX_X,
  BOX_Y,
  CELL_H,
  CMD_Y,
  NUM_W,
  PROC_SLOTS,
  STRIPE_W,
  TARGET_W,
  TITLE_Y,
  VIEW_H,
  VIEW_W,
  rowY,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    target: { tty: "터미널", out: "out.txt", pipeR: "파이프 읽기", pipeW: "파이프 쓰기" },
    terminal: "터미널 화면",
    outFile: "out.txt 내용",
    pipe: "파이프 안 (아직 안 읽음)",
    empty: "(비었음)",
    missing: "(없음)",
    child: "sh 자식",
  },
  en: {
    target: { tty: "terminal", out: "out.txt", pipeR: "pipe read", pipeW: "pipe write" },
    terminal: "terminal screen",
    outFile: "out.txt contents",
    pipe: "inside the pipe (unread)",
    empty: "(empty)",
    missing: "(none)",
    child: "sh child",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<FdScenario, string>> = {
  ko: { outErr: "> out.txt 2>&1", errOut: "2>&1 > out.txt", pipe: "ls | wc -l" },
  en: { outErr: "> out.txt 2>&1", errOut: "2>&1 > out.txt", pipe: "ls | wc -l" },
};

const CODE_OF: Record<Target, string> = { tty: "T", out: "O", pipeR: "R", pipeW: "W" };

function Box({
  x,
  title,
  lines,
  empty,
}: {
  x: number;
  title: string;
  lines: string[];
  empty: string;
}) {
  return (
    <g>
      <rect className="stage-fd-box" x={x} y={BOX_Y} width={BOX_W} height={BOX_H} />
      <text className="stage-fd-box-title" x={x + 8} y={BOX_Y + 16}>
        {title}
      </text>
      {(lines.length ? lines : [empty]).map((line, i) => (
        <text
          key={i}
          className={`stage-fd-box-line${lines.length ? "" : " stage-fd-box-line--empty"}`}
          x={x + 8}
          y={BOX_Y + 36 + i * BOX_LINE_H}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function FdStage({ state, locale, label }: { state: FdState; locale: Locale; label: string }) {
  const t = SCENE_TEXT[locale];
  const pipe = state.scenario === "pipe";
  return (
    <svg
      className="stage-svg stage-svg--tall"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-fd-cmd" x={8} y={CMD_Y}>
        {COMMAND[state.scenario]}
      </text>
      {state.procs.map((p, k) => {
        const x = PROC_SLOTS[k];
        const active = state.active === k;
        return (
          <g key={k}>
            {active ? (
              <rect className="stage-fd-active" x={x} y={TITLE_Y - 12} width={4} height={16} />
            ) : null}
            <text
              className={`stage-fd-title${active ? " stage-fd-title--active" : ""}`}
              x={x + 8}
              y={TITLE_Y}
            >
              {k > 0 && p.name === "sh" ? t.child : p.name}
            </text>
            {Array.from({ length: FD_COUNT }, (_, fd) => {
              const target = p.fds[fd];
              const changed = active && state.changed.includes(fd);
              const y = rowY(fd);
              return (
                <g key={fd}>
                  <text className="stage-fd-num" x={x + NUM_W / 2} y={y + 15}>
                    {fd}
                  </text>
                  {target ? (
                    <rect
                      className={`stage-fd-stripe stage-fd-stripe--${target}`}
                      x={x + NUM_W}
                      y={y}
                      width={STRIPE_W}
                      height={CELL_H}
                    />
                  ) : null}
                  <rect
                    className={`stage-fd-cell${target ? "" : " stage-fd-cell--none"}${changed ? " stage-fd-cell--changed" : ""}`}
                    x={x + NUM_W + (target ? STRIPE_W : 0)}
                    y={y}
                    width={TARGET_W - (target ? STRIPE_W : 0)}
                    height={CELL_H}
                  />
                  <text
                    className={`stage-fd-label${target ? "" : " stage-fd-label--none"}`}
                    x={x + NUM_W + TARGET_W / 2 + 2}
                    y={y + 15}
                  >
                    {target ? t.target[target] : "-"}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      {pipe ? (
        <>
          <Box
            x={BOX_X[0]}
            title={t.pipe}
            lines={state.pipeBuf}
            empty={state.pipeExists ? t.empty : t.missing}
          />
          <Box x={BOX_X[1]} title={t.terminal} lines={state.terminal} empty={t.empty} />
        </>
      ) : (
        <>
          <Box x={BOX_X[0]} title={t.terminal} lines={state.terminal} empty={t.empty} />
          <Box
            x={BOX_X[1]}
            title={t.outFile}
            lines={state.outFile}
            empty={state.outExists ? t.empty : t.missing}
          />
        </>
      )}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "dup2 sh:TTT-- sh:TOO--", 끝에는 화면과 파일 내용 */
export function stageLabel(s: FdState): string {
  const tables = s.procs
    .map((p) => `${p.name}:${p.fds.map((f) => (f ? CODE_OF[f] : "-")).join("")}`)
    .join(" ");
  const out =
    s.event === "write" || s.event === "eof" || s.event === "done"
      ? ` | tty ${s.terminal.join(",") || "-"} | ${s.scenario === "pipe" ? `pipe ${s.pipeBuf.length}` : `out ${s.outFile.join(",") || "-"}`}`
      : "";
  return `${s.event} ${tables}${out}`;
}

export function FdTableDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: FdScenario[] = ["outErr", "errOut", "pipe"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => fdFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "리다이렉션과 파이프: 셸이 서술자 표를 고치는 순서"
      : "Redirection and pipes: how the shell edits descriptor tables");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      code={CODE[scenario]}
      renderStage={(frame) => (
        <FdStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
      )}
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
