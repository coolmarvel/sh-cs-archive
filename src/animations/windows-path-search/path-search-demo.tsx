"use client";

// 윈도우 실행 파일 찾기 장면. 맨 위 명령 줄과 PATH, PATHEXT. 아래로 찾는 곳마다 한 줄:
// 순서, 역할(현재 디렉터리, PATH n, 부모 폴더 ...), 폴더, 붙여 보는 이름 칩(없음은 흐리게, 찾음은 파랑), 그 폴더에 있는 tool.* 파일.
// 끝 단계는 맨 아래에 실행할 파일. 좁은 배치는 찾는 곳마다 두 줄(위: 순서, 역할, 폴더. 아래: 이름 칩, 파일).
// 넓은 배치와 좁은 배치를 함께 그리고 CSS 가 하나만 보인다(ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  COMMAND,
  FILES,
  PATHEXT,
  PATH_DIRS,
  pathSearchFrames,
  roleLabel,
  type SearchScenario,
  type SearchState,
} from "./frames";
import {
  CHIP_H,
  CHIP_W,
  NARROW,
  WIDE,
  chipTop,
  chipX,
  rowTop,
  viewHeight,
  type PsLayout,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    head: { idx: "순서", where: "찾는 곳", names: "붙여 보는 이름", files: "있는 tool 파일" },
    namesRow: "별칭, 함수, cmdlet",
    skipped: "찾지 않음",
    none: "없음",
    exeOnly: "PATHEXT 는 쓰지 않음 (.exe 만)",
    run: "실행",
  },
  en: {
    head: { idx: "#", where: "place", names: "names tried", files: "tool files here" },
    namesRow: "alias, function, cmdlet",
    skipped: "not searched",
    none: "none",
    exeOnly: "PATHEXT unused (.exe only)",
    run: "run",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<SearchScenario, string>> = {
  ko: {
    cmd: "명령 프롬프트",
    cmdEmpty: "cmd, 빈 폴더에서",
    ps: "PowerShell",
    create: "CreateProcess",
  },
  en: {
    cmd: "Command Prompt",
    cmdEmpty: "cmd, empty folder",
    ps: "PowerShell",
    create: "CreateProcess",
  },
};

/** 환경 줄 두 조각: PATH, 그리고 PATHEXT (CreateProcess 는 쓰지 않는다는 메모) */
export const ENV_PARTS = (scenario: SearchScenario, locale: Locale) =>
  [
    `PATH=${PATH_DIRS.join(";")}`,
    scenario === "create" ? SCENE_TEXT[locale].exeOnly : `PATHEXT=${PATHEXT.join(";")}`,
  ] as const;
/** 두 조각 사이 간격(viewBox 단위). SVG 는 연속 공백을 하나로 줄이므로 dx 로 띄운다 */
export const ENV_GAP = 18;
/** 배치 검사용: 두 조각과 간격을 합친 글자 (간격은 공백 셋으로 어림) */
export const ENV_LINE = (scenario: SearchScenario, locale: Locale) =>
  ENV_PARTS(scenario, locale).join("   ");

function SearchStage({
  l,
  state,
  locale,
  label,
  className,
}: {
  l: PsLayout;
  state: SearchState;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = SCENE_TEXT[locale];
  const rows = state.places.length;
  const h = viewHeight(l, rows);
  const env = ENV_PARTS(state.scenario, locale);
  let order = 0;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${h}`}
      role="img"
      aria-label={label}
    >
      <text className="stage-path-cmd" x={16} y={l.cmdY}>
        {COMMAND[state.scenario]}
      </text>
      {l.env2Y === null ? (
        <text className="stage-path-env" x={16} y={l.envY}>
          <tspan>{env[0]}</tspan>
          <tspan dx={ENV_GAP}>{env[1]}</tspan>
        </text>
      ) : (
        <>
          <text className="stage-path-env" x={16} y={l.envY}>
            {env[0]}
          </text>
          <text className="stage-path-env" x={16} y={l.env2Y}>
            {env[1]}
          </text>
        </>
      )}
      <text className="stage-path-head" x={l.idxX} y={l.headY} textAnchor="middle">
        {t.head.idx}
      </text>
      <text className="stage-path-head" x={l.roleX} y={l.headY}>
        {t.head.where}
      </text>
      <text className="stage-path-head" x={chipX(l, 0)} y={l.head2Y}>
        {t.head.names}
      </text>
      <text className="stage-path-head" x={l.filesX} y={l.head2Y}>
        {t.head.files}
      </text>
      {state.places.map((p, i) => {
        const y = rowTop(l, i);
        const y1 = y + l.line1Dy;
        const y2 = y + l.line2Dy;
        const st = state.status[i];
        if (!p.skip) order++;
        const files = p.role === "names" ? [] : (FILES[p.dir] ?? []);
        return (
          <g key={i} className={st === "skip" ? "stage-path-row--skip" : undefined}>
            {state.current === i ? (
              <rect className="stage-path-bar" x={4} y={y + 4} width={4} height={l.rowH - 8} />
            ) : null}
            <text className="stage-path-idx" x={l.idxX} y={y1} textAnchor="middle">
              {p.skip ? "-" : order}
            </text>
            <text
              className={`stage-path-role${state.current === i ? " stage-path-role--current" : ""}`}
              x={l.roleX}
              y={y1}
            >
              {roleLabel(p, locale)}
            </text>
            <text className="stage-path-dir" x={l.dirX} y={y1}>
              {p.role === "names" ? t.namesRow : p.dir}
            </text>
            {st === "skip" ? (
              <text className="stage-path-note" x={chipX(l, 0)} y={y2}>
                {t.skipped}
              </text>
            ) : (
              p.exts.map((e, k) => {
                const done = k < state.tried[i];
                const hit = st === "hit" && k === state.tried[i] - 1;
                const cls = hit ? " stage-path-chip--hit" : done ? " stage-path-chip--miss" : "";
                return (
                  <g key={e}>
                    <rect
                      className={`stage-path-chip${cls}`}
                      x={chipX(l, k)}
                      y={chipTop(l, i)}
                      width={CHIP_W}
                      height={CHIP_H}
                    />
                    <text className="stage-path-chip-label" x={chipX(l, k) + CHIP_W / 2} y={y2}>
                      {e}
                    </text>
                  </g>
                );
              })
            )}
            {p.role === "names" && st !== "todo" ? (
              <text className="stage-path-note" x={chipX(l, 0)} y={y2}>
                {t.none}
              </text>
            ) : null}
            <text className="stage-path-files" x={l.filesX} y={y2}>
              {p.role === "names" ? "" : files.length ? files.join(" ") : "-"}
            </text>
          </g>
        );
      })}
      {state.result ? (
        <text className="stage-path-result" x={16} y={rowTop(l, rows) + 26}>
          {`${t.run}: ${state.result}`}
        </text>
      ) : null}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "cmd: C:\lab\p2 hit", 끝나면 "run C:\lab\p2\tool.bat" */
export function stageLabel(s: SearchState): string {
  if (s.result) return `run ${s.result}`;
  if (s.current === null) return `${s.scenario}: start`;
  const p = s.places[s.current];
  return `${s.scenario}: ${p.role === "names" ? "names" : p.dir} ${s.status[s.current]}`;
}

export function PathSearchDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: SearchScenario[] = ["cmd", "cmdEmpty", "ps", "create"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => pathSearchFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "tool 하나를 찾는 세 가지 순서 (예시 폴더)"
      : "Three search orders for one name, tool (example folders)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <SearchStage
            l={WIDE}
            state={frame.state}
            locale={locale}
            label={stageLabel(frame.state)}
            className="stage-only-wide"
          />
          <SearchStage
            l={NARROW}
            state={frame.state}
            locale={locale}
            label={stageLabel(frame.state)}
            className="stage-svg--narrow stage-only-narrow"
          />
        </>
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
