"use client";

// 윈도우 서비스 장면 (OS-009). 맨 위에 이번 단계의 명령이나 사건, 가운데 서비스 표(상태 칩: STOPPED 회색,
// *_PENDING warning, RUNNING success, 바뀐 칸 hover-edge 테두리, 오류의 까닭인 칸 danger 점선), 아래에 SCM 결과와
// 시나리오별 덩어리(시작하기: 서비스 잠금과 Services 키 값, 실패와 복구: 실패 횟수와 동작 표).
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SVC_TEXT,
  W32TIME_KEY,
  resultText,
  servicesFrames,
  type SvcRow,
  type SvcScenario,
  type SvcState,
  type SvcStatus,
} from "./frames";
import { MARGIN, NARROW, WIDE, panelTop, type SvcLayout } from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<SvcScenario, string>> = {
  ko: { start: "시작하기", dependents: "의존 서비스와 멈춤", recovery: "실패와 복구" },
  en: { start: "Starting", dependents: "Stop with dependents", recovery: "Failure and recovery" },
};

/** 글자 폭 어림 (한글 1em, 그 밖 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 칩 폭: 12px 글자 + 좌우 여백 */
export const chipW = (s: string, px = 12) => Math.ceil(textW(s, px)) + 12;

export const chipKind = (st: SvcStatus) =>
  st === "RUNNING" ? "running" : st === "STOPPED" ? "stopped" : "pending";

/** 맨 위 줄: 명령이면 프롬프트와 명령, 사건이면 꼬리표와 사건, 처음이면 "처음 상태" */
export function topLine(s: SvcState, locale: Locale): { tag: string; text: string; mono: boolean } {
  const t = SVC_TEXT[locale];
  if (s.command) return { tag: "C:\\>", text: s.command, mono: true };
  if (s.event) return { tag: `${t.eventTag}:`, text: t.event[s.event], mono: false };
  return { tag: "", text: t.initial, mono: false };
}

/** 표의 마지막 칸 글자 */
export const extraText = (r: SvcRow) => r.extra ?? "-";

/** 좁은 배치의 줄 아래 오른쪽 글자: 프로세스, 또는 "~에 의존" */
export function subRight(r: SvcRow, s: SvcState, locale: Locale): string {
  const t = SVC_TEXT[locale];
  if (s.scenario === "dependents") return r.extra ? t.dependsOn(r.extra) : "";
  return r.extra ?? `${t.extra[s.scenario]} -`;
}

/** 시작하기의 Services 키 이름 x: 두 잠금 칩 가운데 넓은 쪽 뒤 */
export const lockKeyX = (locale: Locale) =>
  MARGIN + Math.max(chipW(SVC_TEXT[locale].lock.held), chipW(SVC_TEXT[locale].lock.released)) + 10;

/** 키 값 글자 */
export const keyValue = (v: (typeof W32TIME_KEY)[number][1], locale: Locale) =>
  typeof v === "string" ? v : v[locale];

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: SvcState;
  l: SvcLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = SVC_TEXT[locale];
  const tb = l.table;
  const colX = (c: number) => tb.x + tb.cols.slice(0, c).reduce((a, b) => a + b, 0);
  const tableW = tb.cols.reduce((a, b) => a + b, 0);
  const head = [...t.cols, t.extra[s.scenario]].slice(0, tb.cols.length);
  const top = topLine(s, locale);
  const tagW = top.tag ? textW(top.tag, top.mono ? 13 : 12) + 8 : 0;
  const has = (key: string, set: string[]) => set.includes(key);
  const resultLabelW = textW(t.result, 12) + 10;
  const panelLine = (k: number) => panelTop(l, s.rows.length) + k * l.lineH;
  const lockTextX = lockKeyX(locale);
  const rowRectW = l.w - 2 * MARGIN;
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 이번 단계의 명령이나 사건 */}
      {top.tag && (
        <text className={top.mono ? "stage-svc-prompt" : "stage-svc-tag"} x={MARGIN} y={l.topY}>
          {top.tag}
        </text>
      )}
      <text
        className={top.mono ? "stage-svc-cmd" : s.event ? "stage-svc-event" : "stage-svc-tag"}
        x={MARGIN + tagW}
        y={l.topY}
      >
        {top.text}
      </text>
      {/* 서비스 표 머리 */}
      {head.map((h, c) => (
        <g key={`h${c}`}>
          <rect
            className="stage-join-head"
            x={colX(c)}
            y={tb.y}
            width={tb.cols[c]}
            height={tb.headH}
          />
          <text className="stage-join-head-label" x={colX(c) + tb.cols[c] / 2} y={tb.y + 14}>
            {h}
          </text>
        </g>
      ))}
      {s.rows.map((r, ri) => {
        const y = tb.y + tb.headH + ri * tb.rowH;
        const mainH = tb.sub ? 24 : tb.rowH;
        const values = [
          r.name,
          r.state,
          r.accepts ?? "-",
          String(r.checkpoint),
          String(r.waitHint),
          extraText(r),
        ];
        const keys = ["name", "state", "accepts", "checkpoint", "waitHint", "extra"];
        const subChanged = ["checkpoint", "waitHint", "extra"].some((k) =>
          has(`${ri}:${k}`, s.changed),
        );
        return (
          <g key={`r${ri}`}>
            {tb.cols.map((w, c) => {
              const key = `${ri}:${keys[c]}`;
              const mod = has(key, s.reason)
                ? " stage-svc-cell--reason"
                : has(key, s.changed)
                  ? " stage-svc-cell--changed"
                  : "";
              const v = values[c];
              const cx = colX(c) + w / 2;
              if (c === 1) {
                const cw = chipW(v);
                return (
                  <g key={c}>
                    <rect
                      className={`stage-join-cell${mod}`}
                      x={colX(c)}
                      y={y}
                      width={w}
                      height={mainH}
                    />
                    <rect
                      className={`stage-svc-chip stage-svc-chip--${chipKind(r.state)}`}
                      x={cx - cw / 2}
                      y={y + mainH / 2 - 9}
                      width={cw}
                      height={18}
                    />
                    <text className="stage-svc-chip-label" x={cx} y={y + mainH / 2 + 4}>
                      {v}
                    </text>
                  </g>
                );
              }
              return (
                <g key={c}>
                  <rect
                    className={`stage-join-cell${mod}`}
                    x={colX(c)}
                    y={y}
                    width={w}
                    height={mainH}
                  />
                  <text
                    className={`stage-join-value${v === "-" ? " stage-join-value--null" : ""}`}
                    x={cx}
                    y={y + mainH / 2 + 4}
                  >
                    {v}
                  </text>
                </g>
              );
            })}
            {tb.sub && (
              <g>
                <rect
                  className={`stage-join-cell${subChanged ? " stage-svc-cell--changed" : ""}`}
                  x={tb.x}
                  y={y + mainH}
                  width={tableW}
                  height={tb.rowH - mainH}
                />
                <text className="stage-svc-sub" x={tb.x + 6} y={y + mainH + 13}>
                  {t.sub(r.checkpoint, r.waitHint)}
                </text>
                <text
                  className="stage-svc-sub stage-svc-sub--end"
                  x={tb.x + tableW - 6}
                  y={y + mainH + 13}
                >
                  {subRight(r, s, locale)}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {/* SCM 결과 (실패와 복구는 명령이 없어 뺀다) */}
      {s.scenario !== "recovery" && (
        <g>
          <text className="stage-svc-tag" x={MARGIN} y={panelLine(0)}>
            {t.result}
          </text>
          {s.result ? (
            <g>
              <rect
                className={`stage-svc-chip stage-svc-chip--${s.result.code === 0 ? "running" : "error"}`}
                x={MARGIN + resultLabelW}
                y={panelLine(0) - 13}
                width={chipW(resultText(s.result, locale))}
                height={18}
              />
              <text
                className="stage-svc-chip-label"
                x={MARGIN + resultLabelW + chipW(resultText(s.result, locale)) / 2}
                y={panelLine(0)}
              >
                {resultText(s.result, locale)}
              </text>
            </g>
          ) : (
            <text className="stage-svc-sub" x={MARGIN + resultLabelW} y={panelLine(0)}>
              -
            </text>
          )}
        </g>
      )}
      {/* 시작하기: 서비스 잠금과 키 값 */}
      {s.scenario === "start" && s.lock && (
        <g>
          <rect
            className={`stage-svc-chip stage-svc-chip--${s.lock === "held" ? "lock" : "stopped"}`}
            x={MARGIN}
            y={panelLine(1) - 13}
            width={chipW(t.lock[s.lock])}
            height={18}
          />
          <text
            className="stage-svc-chip-label"
            x={MARGIN + chipW(t.lock[s.lock]) / 2}
            y={panelLine(1)}
          >
            {t.lock[s.lock]}
          </text>
          <text className="stage-svc-sub" x={lockTextX} y={panelLine(1)}>
            {t.key("W32Time")}
          </text>
        </g>
      )}
      {s.scenario === "start" &&
        s.keyRead &&
        W32TIME_KEY.map(([name, v], k) => (
          <g key={name}>
            <rect
              className={`stage-svc-line${s.keyFresh ? " stage-svc-line--fresh" : ""}`}
              x={MARGIN}
              y={panelLine(2 + k) - 15}
              width={rowRectW}
              height={l.lineH - 4}
            />
            <text className="stage-svc-key" x={MARGIN + 6} y={panelLine(2 + k)}>
              {name}
            </text>
            <text className="stage-svc-value" x={MARGIN + l.keyW} y={panelLine(2 + k)}>
              {keyValue(v, locale)}
            </text>
          </g>
        ))}
      {/* 실패와 복구: 실패 횟수와 동작 표 */}
      {s.scenario === "recovery" && (
        <g>
          <text className="stage-svc-title" x={MARGIN} y={panelLine(0)}>
            {t.recovery}
          </text>
          <rect
            className={`stage-svc-chip stage-svc-chip--${s.event === "exit" ? "lock" : "stopped"}`}
            x={MARGIN + textW(t.recovery, 12) + 12}
            y={panelLine(0) - 13}
            width={chipW(t.failures(s.failures))}
            height={18}
          />
          <text
            className="stage-svc-chip-label"
            x={MARGIN + textW(t.recovery, 12) + 12 + chipW(t.failures(s.failures)) / 2}
            y={panelLine(0)}
          >
            {t.failures(s.failures)}
          </text>
          {t.actionRows.map(([when, what], k) => (
            <g key={when}>
              <rect
                className={`stage-svc-line${s.action === k ? " stage-svc-line--fresh" : ""}`}
                x={MARGIN}
                y={panelLine(1 + k) - 15}
                width={rowRectW}
                height={l.lineH - 4}
              />
              <text className="stage-svc-key" x={MARGIN + 6} y={panelLine(1 + k)}>
                {when}
              </text>
              <text className="stage-svc-value" x={MARGIN + l.actionW} y={panelLine(1 + k)}>
                {what}
              </text>
            </g>
          ))}
          <text className="stage-svc-sub" x={MARGIN} y={panelLine(4)}>
            {t.reset}
          </text>
        </g>
      )}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e) */
export function stageLabel(s: SvcState): string {
  const rows = s.rows.map((r) => `${r.name} ${r.state}`).join(", ");
  const res = s.result ? (s.result.code === 0 ? "success" : String(s.result.code)) : "-";
  const lock = s.lock ? ` | lock ${s.lock}` : "";
  const rec =
    s.scenario === "recovery"
      ? ` | failures ${s.failures}${s.action !== null ? ` action ${s.action + 1}` : ""}`
      : "";
  return `${rows} | ${res}${lock}${rec}`;
}

export function ServicesDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: SvcScenario[] = ["start", "dependents", "recovery"];
  const [si, setSi] = useState(useStillChoice());
  const scenario = scenarios[si];
  const frames = useMemo(() => servicesFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "윈도우 서비스: 시작, 멈춤, 복구 때 SCM 이 보는 서비스 상태"
      : "Windows services: the service states the SCM sees during start, stop and recovery";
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
              s={frame.state}
              l={WIDE}
              locale={locale}
              label={label}
              className="stage-only-wide"
            />
            <Scene
              s={frame.state}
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
            {scenarios.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === si}
                onClick={() => setSi(i)}
              >
                {keepText(SCENARIO_LABELS[locale][sc])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
