"use client";

// 윈도우 레지스트리 장면 (OS-008). 맨 위 명령 줄(32비트 리디렉션 시나리오는 오른쪽 끝에 읽는 프로그램의 비트 수),
// 왼쪽 regedit 같은 키 트리(접기 삼각형, 폴더, 이름, 오른쪽 끝 꼬리표), 오른쪽 메모(별칭, 하이브 파일, 리디렉션)와
// 결과, 아래 찾은 키의 값 표. 키가 열리면 아래 줄은 Motion 으로 내려간다. 넓은 배치와 좁은 배치를 함께 그린다(ADR-0008).
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { registryFrames, TEXT, type RegScenario, type RegState, type RegValue } from "./frames";
import {
  BITS_H,
  BITS_W,
  FOLDER_DX,
  INDENT,
  NAME_DX,
  NARROW,
  NOTE_GAP,
  ROW,
  splitQuery,
  TABLE_ROW,
  TOGGLE_DX,
  WIDE,
  type RegLayout,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    heads: ["이름", "종류", "데이터"],
    title: (key: string) => `값: ${key}`,
    noKey: "값: 아직 연 키 없음",
    empty: "키를 열면 값이 보인다",
    result: "결과",
    bits: (b: number) => `${b}비트`,
  },
  en: {
    heads: ["Name", "Type", "Data"],
    title: (key: string) => `Values: ${key}`,
    noKey: "Values: no key opened yet",
    empty: "open a key to see its values",
    result: "result",
    bits: (b: number) => `${b}-bit`,
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<RegScenario, string>> = {
  ko: { hkcu: "HKCU 값 읽기", hkcr: "HKCR 합친 보기", wow64: "32비트 리디렉션" },
  en: { hkcu: "Reading an HKCU value", hkcr: "HKCR merged view", wow64: "32-bit redirection" },
};

const SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

/** 값 칸 글자: 이름 없는 값은 (기본값), 데이터 없음은 (값 설정 안 됨) */
export function valueCells(v: RegValue, locale: Locale): [string, string, string] {
  const t = TEXT[locale];
  return [v.name || t.defaultName, v.type, v.data ?? t.notSet];
}

function Scene({
  state,
  l,
  locale,
  label,
  className,
}: {
  state: RegState;
  l: RegLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = SCENE_TEXT[locale];
  const qLines = l.query.twoLines ? splitQuery(state.query) : [state.query, ""];
  const right = l.tree.x + l.tree.w;
  const tb = l.table;
  const tableW = tb.cols.reduce((a, b) => a + b, 0);
  const colX = tb.cols.map((_, i) => tb.x + tb.cols.slice(0, i).reduce((a, b) => a + b, 0));
  const perValue = tb.dataBelow ? 2 : 1;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 명령 줄 */}
      <rect className="stage-sig-term" x={12} y={l.query.y} width={l.w - 24} height={l.query.h} />
      <text className="stage-sig-term-text" x={22} y={l.query.y + 18}>
        {qLines[0]}
      </text>
      {qLines[1] ? (
        <text className="stage-sig-term-text" x={22} y={l.query.y + 36}>
          {qLines[1]}
        </text>
      ) : null}
      {state.bits ? (
        <g>
          <rect
            className={`stage-reg-bits stage-reg-bits--${state.bits}`}
            x={l.w - 12 - 6 - BITS_W}
            y={l.query.y + 4}
            width={BITS_W}
            height={BITS_H}
          />
          <text className="stage-reg-bits-label" x={l.w - 12 - 6 - BITS_W / 2} y={l.query.y + 17}>
            {t.bits(state.bits)}
          </text>
        </g>
      ) : null}

      {/* 키 트리 */}
      {state.rows.map((row, i) => {
        const x = l.tree.x + row.depth * INDENT;
        return (
          <motion.g
            key={row.path}
            initial={false}
            animate={{ y: l.tree.y + i * ROW }}
            transition={SPRING}
          >
            {row.mark ? (
              <rect
                className={`stage-reg-row stage-reg-row--${row.mark}`}
                x={x + FOLDER_DX - 4}
                y={1}
                width={right - (x + FOLDER_DX - 4)}
                height={ROW - 2}
              />
            ) : null}
            {row.hasChildren ? (
              <polygon
                className="stage-reg-toggle"
                points={
                  row.open
                    ? `${x + TOGGLE_DX - 4},${7} ${x + TOGGLE_DX + 4},${7} ${x + TOGGLE_DX},${13}`
                    : `${x + TOGGLE_DX - 2},${6} ${x + TOGGLE_DX + 3},${10} ${x + TOGGLE_DX - 2},${14}`
                }
              />
            ) : null}
            <rect className="stage-reg-folder" x={x + FOLDER_DX} y={6} width={13} height={9} />
            <text
              className={`stage-reg-name${row.mark === "shadow" ? " stage-reg-name--shadow" : ""}`}
              x={x + NAME_DX}
              y={14}
            >
              {row.name}
            </text>
            {row.tag ? (
              <text className={`stage-reg-tag stage-reg-tag--${row.mark}`} x={right - 6} y={14}>
                {row.tag}
              </text>
            ) : null}
          </motion.g>
        );
      })}

      {/* 메모 */}
      {state.notes.map((n, i) => (
        <g key={`n${i}`}>
          <text className="stage-bfs-label" x={l.notes.x} y={l.notes.y + i * NOTE_GAP}>
            {n.label}
          </text>
          <text className="stage-reg-path" x={l.notes.x} y={l.notes.y + i * NOTE_GAP + 18}>
            {n.path}
          </text>
        </g>
      ))}

      {/* 결과 */}
      {state.result ? (
        <g>
          <text className="stage-bfs-label" x={l.result.x} y={l.result.y}>
            {t.result}
          </text>
          <text className="stage-reg-result" x={l.result.x} y={l.result.y + 18}>
            {state.result}
          </text>
        </g>
      ) : null}

      {/* 값 표 */}
      <text className="stage-bfs-label" x={tb.x} y={tb.titleY}>
        {state.keyName ? t.title(state.keyName) : t.noKey}
      </text>
      {tb.cols.map((w, i) => (
        <g key={`h${i}`}>
          <rect className="stage-join-head" x={colX[i]} y={tb.y} width={w} height={TABLE_ROW} />
          <text className="stage-join-head-label" x={colX[i] + w / 2} y={tb.y + 15}>
            {tb.dataBelow && i === 1 ? `${t.heads[1]} / ${t.heads[2]}` : t.heads[i]}
          </text>
        </g>
      ))}
      {state.values.length === 0 ? (
        <>
          <rect
            className="stage-bfs-qslot"
            x={tb.x}
            y={tb.y + TABLE_ROW}
            width={tableW}
            height={TABLE_ROW}
          />
          <text className="stage-bfs-end" x={tb.x + tableW / 2} y={tb.y + TABLE_ROW + 15}>
            {t.empty}
          </text>
        </>
      ) : null}
      {state.values.map((v, r) => {
        const cells = valueCells(v, locale);
        const hit = v.name !== "" && v.name === state.hitValue;
        const y0 = tb.y + TABLE_ROW * (1 + r * perValue);
        const cls = `stage-join-cell${hit ? " stage-reg-cell--hit" : ""}`;
        const muted = (i: number) => (i === 2 && v.data === null) || (i === 0 && v.name === "");
        if (!tb.dataBelow)
          return (
            <g key={`v${r}`}>
              {cells.map((c, i) => (
                <g key={i}>
                  <rect className={cls} x={colX[i]} y={y0} width={tb.cols[i]} height={TABLE_ROW} />
                  <text
                    className={`stage-join-value${muted(i) ? " stage-reg-value--muted" : ""}`}
                    x={colX[i] + tb.cols[i] / 2}
                    y={y0 + 15}
                  >
                    {c}
                  </text>
                </g>
              ))}
            </g>
          );
        return (
          <g key={`v${r}`}>
            {[0, 1].map((i) => (
              <g key={i}>
                <rect className={cls} x={colX[i]} y={y0} width={tb.cols[i]} height={TABLE_ROW} />
                <text
                  className={`stage-join-value${muted(i) ? " stage-reg-value--muted" : ""}`}
                  x={colX[i] + tb.cols[i] / 2}
                  y={y0 + 15}
                >
                  {cells[i]}
                </text>
              </g>
            ))}
            <rect
              className={`${cls} stage-reg-cell--data`}
              x={tb.x}
              y={y0 + TABLE_ROW}
              width={tableW}
              height={TABLE_ROW}
            />
            <text
              className={`stage-join-value${muted(2) ? " stage-reg-value--muted" : ""}`}
              x={tb.x + tableW / 2}
              y={y0 + TABLE_ROW + 15}
            >
              {cells[2]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e). 표시한 키는 경로 끝 두 마디(같은 이름의 키를 가린다):
 *  "find | - | HKEY_CURRENT_USER:alias S-1-5-21-...-1001\Environment:hit | key Environment | hit Path" */
export function stageLabel(s: RegState): string {
  const marks =
    s.rows
      .filter((r) => r.mark)
      .map((r) => `${r.path.split("\\").slice(-2).join("\\")}:${r.mark}`)
      .join(" ") || "-";
  return `${s.event} | ${s.bits ?? "-"} | ${marks} | key ${s.keyName ?? "-"} | hit ${s.hitValue ?? "-"}`;
}

export function WindowsRegistryDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: RegScenario[] = ["hkcu", "hkcr", "wow64"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => registryFrames(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "윈도우 레지스트리: 키 경로를 따라 값 찾기 (예시 키와 SID)"
      : "Windows registry: following a key path to a value (example keys and SID)");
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
              l={WIDE}
              locale={locale}
              label={label}
              className="stage-only-wide"
            />
            <Scene
              state={frame.state}
              l={NARROW}
              locale={locale}
              label={label}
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
