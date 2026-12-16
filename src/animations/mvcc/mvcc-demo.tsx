"use client";

// MVCC 와 스냅숏 장면 (DB-005). 행 하나의 버전이 든 페이지 표, pg_xact, T1 과 T2 의 상태, T2 스냅숏의 판정을
// 단계마다 그린다. 앞 단계와 달라진 칸은 `hover-edge`, 보이는 버전은 `success` 칸, 안 보이는 버전은 점선.
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  LEVELS,
  LEVEL_NAME,
  MVCC_TEXT,
  ctidText,
  mvccFrames,
  snapText,
  type MvccScenario,
  type MvccState,
} from "./frames";
import { CHIP_H, MARGIN, NARROW, WIDE, type MvccLayout } from "./layout";

export const SCENARIO_LABELS: Record<Locale, Record<MvccScenario, string>> = {
  ko: { update: "갱신 읽기", rollback: "되돌린 갱신", vacuum: "청소" },
  en: { update: "Reading an update", rollback: "Rolled-back update", vacuum: "Cleanup" },
};
export const LEVEL_LABEL: Record<Locale, string> = { ko: "격리 수준", en: "Isolation level" };

/** 글자 폭 어림 (한글 1em, 그 밖 고정폭 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
export const chipW = (s: string) => Math.ceil(textW(s, 12)) + 12;

/** 페이지 표의 칸 글자. redirect 줄은 lp 와 합친 칸 하나 */
export function rowCells(s: MvccState, i: number, locale: Locale): string[] {
  const t = MVCC_TEXT[locale];
  const l = s.page[i];
  const v = s.verdicts[i];
  const verdict = v ? (v.visible ? t.visible : t.hidden) : "-";
  const reason = v ? t.reason[v.reason] : "";
  if (l.kind === "redirect") return [String(l.lp), t.redirect(l.to), verdict, reason];
  return [
    String(l.lp),
    String(l.xmin),
    String(l.xmax),
    ctidText(l.next),
    String(l.value),
    verdict,
    reason,
  ];
}

export function snapshotLine(s: MvccState, locale: Locale): string {
  return s.snapshot ? snapText(s.snapshot) : MVCC_TEXT[locale].snapNote[s.snapNote];
}

export function resultText(s: MvccState, locale: Locale): string {
  const t = MVCC_TEXT[locale];
  if (!s.result) return "";
  return s.result.kind === "read"
    ? t.read(s.result.value)
    : t.vacuum(s.result.cutoff, s.result.removed, s.result.kept);
}

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: MvccState;
  l: MvccLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = MVCC_TEXT[locale];
  const narrow = l.table.reasonH > 0;
  const cols = l.table.cols;
  const colX = (c: number) => l.table.x + cols.slice(0, c).reduce((a, b) => a + b, 0);
  const tableW = cols.reduce((a, b) => a + b, 0);
  const head = narrow ? t.head.slice(0, 6) : t.head;
  const actorW = s.actor ? chipW(s.actor) : 0;
  const xactX: number[] = [];
  {
    let x = MARGIN + Math.ceil(textW("pg_xact", 12)) + 10;
    for (const [xid, st] of s.xact) {
      xactX.push(x);
      x += chipW(`${xid} ${t.xact[st]}`) + 8;
    }
  }
  const result = resultText(s, locale);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 이번 단계: 일으킨 쪽 칩과 SQL */}
      {s.actor ? (
        <g>
          <rect
            className={`stage-mvcc-chip stage-mvcc-chip--${s.actor === "VACUUM" ? "vacuum" : "actor"}`}
            x={l.chip.x}
            y={l.chip.y}
            width={actorW}
            height={l.chip.h}
          />
          <text className="stage-mvcc-chip-label" x={l.chip.x + actorW / 2} y={l.chip.y + 13}>
            {s.actor}
          </text>
        </g>
      ) : (
        <text className="stage-mvcc-muted" x={l.chip.x} y={l.chip.y + 13}>
          {t.start}
        </text>
      )}
      {s.sql.map((line, i) => (
        <text key={`sql${i}`} className="stage-mvcc-sql" x={l.sql.x} y={l.sql.y + i * l.sql.step}>
          {line}
        </text>
      ))}
      {/* T1, T2 상태 칩 */}
      {([1, 2] as const).map((tx) => {
        const x = tx === 1 ? MARGIN : l.t2X;
        const word = t.tx[s.status[tx]];
        return (
          <g key={`tx${tx}`}>
            <text className="stage-mvcc-tx" x={x} y={l.statusY}>
              T{tx}
            </text>
            <rect
              className={`stage-mvcc-chip stage-mvcc-chip--tx-${s.status[tx]}`}
              x={x + 22}
              y={l.statusY - 13}
              width={chipW(word)}
              height={CHIP_H}
            />
            <text className="stage-mvcc-chip-label" x={x + 22 + chipW(word) / 2} y={l.statusY}>
              {word}
            </text>
          </g>
        );
      })}
      <text className="stage-mvcc-snap" x={l.snap.x} y={l.snap.y}>
        <tspan className="stage-mvcc-muted">{t.snapshot} </tspan>
        <tspan className={s.snapshot ? "" : "stage-mvcc-muted"}>{snapshotLine(s, locale)}</tspan>
      </text>
      {/* pg_xact */}
      <text className="stage-mvcc-muted stage-mvcc-mono" x={MARGIN} y={l.xactY}>
        pg_xact
      </text>
      {s.xact.map(([xid, st], i) => {
        const word = `${xid} ${t.xact[st]}`;
        const changed = s.changed.includes(`xact:${xid}`);
        return (
          <g key={`x${xid}`}>
            <rect
              className={`stage-mvcc-chip stage-mvcc-chip--x-${st}${changed ? " stage-mvcc-chip--changed" : ""}`}
              x={xactX[i]}
              y={l.xactY - 13}
              width={chipW(word)}
              height={CHIP_H}
            />
            <text className="stage-mvcc-chip-label" x={xactX[i] + chipW(word) / 2} y={l.xactY}>
              {word}
            </text>
          </g>
        );
      })}
      {/* 페이지 표 */}
      {head.map((h, c) => (
        <g key={`h${c}`}>
          <rect
            className="stage-join-head"
            x={colX(c)}
            y={l.table.y}
            width={cols[c]}
            height={l.table.headH}
          />
          <text className="stage-join-head-label" x={colX(c) + cols[c] / 2} y={l.table.y + 14}>
            {h}
          </text>
        </g>
      ))}
      {s.page.map((line, ri) => {
        const y = l.table.y + l.table.headH + ri * (l.table.rowH + l.table.reasonH);
        const cells = rowCells(s, ri, locale);
        const v = s.verdicts[ri];
        // 칸 [시작 열, 열 수, 글자, 달라진 칸 열쇠]
        const spans: [number, number, string, string][] =
          line.kind === "redirect"
            ? [
                [0, 1, cells[0], ""],
                [1, 4, cells[1], `${line.lp}:redirect`],
                [5, 1, cells[2], "verdict"],
              ]
            : [
                [0, 1, cells[0], ""],
                [1, 1, cells[1], `${line.lp}:xmin`],
                [2, 1, cells[2], `${line.lp}:xmax`],
                [3, 1, cells[3], `${line.lp}:ctid`],
                [4, 1, cells[4], `${line.lp}:value`],
                [5, 1, cells[5], "verdict"],
              ];
        const reason = cells[cells.length - 1];
        return (
          <g key={`r${ri}`}>
            {spans.map(([c0, n, text, key]) => {
              const x = colX(c0);
              const w = cols.slice(c0, c0 + n).reduce((a, b) => a + b, 0);
              const mod =
                key === "verdict"
                  ? v
                    ? v.visible
                      ? " stage-mvcc-cell--visible"
                      : " stage-mvcc-cell--hidden"
                    : ""
                  : s.changed.includes(key)
                    ? " stage-mvcc-cell--changed"
                    : "";
              return (
                <g key={`c${c0}`}>
                  <rect
                    className={`stage-join-cell${mod}`}
                    x={x}
                    y={y}
                    width={w}
                    height={l.table.rowH}
                  />
                  <text
                    className={`stage-join-value${text === "-" ? " stage-join-value--null" : ""}${
                      key === "verdict" && v && !v.visible ? " stage-mvcc-value--hidden" : ""
                    }`}
                    x={x + w / 2}
                    y={y + l.table.rowH / 2 + 5}
                  >
                    {text}
                  </text>
                </g>
              );
            })}
            {narrow ? (
              <g>
                <rect
                  className="stage-join-cell stage-mvcc-reason-cell"
                  x={l.table.x}
                  y={y + l.table.rowH}
                  width={tableW}
                  height={l.table.reasonH}
                />
                {reason && (
                  <text
                    className="stage-mvcc-reason"
                    x={l.table.x + 6}
                    y={y + l.table.rowH + l.table.reasonH / 2 + 4}
                  >
                    <tspan className="stage-mvcc-muted">{t.head[6]}: </tspan>
                    {reason}
                  </text>
                )}
              </g>
            ) : (
              <g>
                <rect
                  className="stage-join-cell"
                  x={colX(6)}
                  y={y}
                  width={cols[6]}
                  height={l.table.rowH}
                />
                <text className="stage-mvcc-reason" x={colX(6) + 6} y={y + l.table.rowH / 2 + 4}>
                  {reason}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {/* 결과: 읽은 값은 칩, VACUUM 은 한 줄 */}
      {result &&
        (s.result?.kind === "read" ? (
          <g>
            <rect
              className="stage-mvcc-chip stage-mvcc-chip--read"
              x={MARGIN}
              y={l.resultY - 13}
              width={chipW(result)}
              height={CHIP_H}
            />
            <text className="stage-mvcc-chip-label" x={MARGIN + chipW(result) / 2} y={l.resultY}>
              {result}
            </text>
          </g>
        ) : (
          <text className="stage-mvcc-sql" x={MARGIN} y={l.resultY}>
            {result}
          </text>
        ))}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e) */
export function stageLabel(s: MvccState): string {
  const page = s.page
    .map((l, i) => {
      if (l.kind === "redirect") return `lp${l.lp} redirect lp${l.to}`;
      const v = s.verdicts[i];
      return `lp${l.lp} ${l.xmin}/${l.xmax} ${l.value}${v ? (v.visible ? " visible" : " hidden") : ""}`;
    })
    .join(", ");
  const snap = s.snapshot ? snapText(s.snapshot) : "-";
  const result = !s.result
    ? "-"
    : s.result.kind === "read"
      ? `read ${s.result.value}`
      : `vacuum ${s.result.cutoff} removed ${s.result.removed} kept ${s.result.kept}`;
  return `${page} | ${snap} | ${result}`;
}

export function MvccDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: MvccScenario[] = ["update", "rollback", "vacuum"];
  const [si, setSi] = useState(useStillChoice());
  const [li, setLi] = useState(useStillChoice(1));
  const scenario = scenarios[si];
  const level = LEVELS[scenario][Math.min(li, LEVELS[scenario].length - 1)];
  const frames = useMemo(() => mvccFrames(scenario, level, locale), [scenario, level, locale]);
  const heading =
    locale === "ko"
      ? "MVCC: 행 버전의 xmin, xmax 와 T2 스냅숏의 판정 (PostgreSQL, 예시 xid)"
      : "MVCC: row versions' xmin and xmax and what T2's snapshot sees (PostgreSQL, example xids)";
  return (
    <StepPlayer
      key={`${scenario}-${level}`}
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
          <span className="anim__option-label">{LEVEL_LABEL[locale]}</span>
          <div className="sh-segment" role="radiogroup" aria-label={LEVEL_LABEL[locale]}>
            {LEVELS[scenario].map((lv, i) => (
              <button
                key={lv}
                type="button"
                role="radio"
                aria-checked={lv === level}
                onClick={() => setLi(i)}
              >
                {LEVEL_NAME[lv]}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
