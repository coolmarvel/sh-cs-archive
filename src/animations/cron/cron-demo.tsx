"use client";

// cron 과 systemd timer 장면 (OS-012). 시나리오마다 그림이 다르다.
// 다음 실행: 다섯 칸의 원문과 값 띠(값이 든 칸을 채움), 후보의 각 칸 값 자리 표시, 맞춰 보는 차례(월, 날짜, 시, 분)의 확인 칩,
// 날짜 판정(일, 요일, OR/AND), 다음 후보 또는 실행, 찾은 실행. 날짜 두 칸: 2026년 12월 달력(일 칸에 맞는 날은 왼쪽 위 네모,
// 요일 칸에 맞는 날은 오른쪽 위 동그라미, 도는 날은 accent 칸), 범례와 규칙 칩, 결과. 꺼진 동안: 시간 축 위 세 줄(cron,
// timer, timer + Persistent)의 실행, 놓친 실행, 다음 실행, 꺼진 구간, 지금 선, stamp. 넓은 배치와 좁은 배치(400)를 함께
// 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CHECK_LABELS,
  FIELD_LABELS,
  LANE_CONFIG,
  LANE_LABELS,
  SCENARIOS,
  SCENARIO_LABELS,
  civil,
  cronFrames,
  fmtTime,
  stateLine,
  weekdayName,
  type CronState,
  type DaysState,
  type FieldName,
  type MissedState,
  type NextState,
} from "./frames";
import {
  CHECK_ORDER,
  CHIP_GAP,
  CHIP_H,
  CRON_SCENE_TEXT,
  NARROW,
  axisMarks,
  WIDE,
  bandCell,
  bandRuns,
  checkChipLabel,
  flowWords,
  headExpr,
  headNote,
  solidChipW,
  textW,
  timeX,
  TRACK_MARK,
  type CronLayout,
} from "./layout";

/** 후보 시각의 칸별 값 (요일은 0 ~ 6) */
function candValue(name: FieldName, t: number): number {
  const c = civil(t);
  return { minute: c.mi, hour: c.h, dom: c.d, month: c.mo, dow: c.wd }[name];
}

function Chip({ x, y, label, kind }: { x: number; y: number; label: string; kind: string }) {
  const w = solidChipW(label);
  return (
    <g>
      <rect className={kind} x={x} y={y} width={w} height={CHIP_H} />
      <text className="stage-iso-chip-label" x={x + w / 2} y={y + 14}>
        {label}
      </text>
    </g>
  );
}

function Head({ l, s, locale }: { l: CronLayout; s: CronState; locale: Locale }) {
  const expr = headExpr(s, locale);
  const w = Math.ceil(textW(expr, 13)) + 16;
  const x0 = l.narrow ? 8 : 12;
  const right = l.w - x0;
  const note = headNote(s, locale);
  const power = s.kind === "missed" ? CRON_SCENE_TEXT[locale].power[s.power] : null;
  const pw = power ? solidChipW(power) : 0;
  return (
    <g>
      <rect className="stage-cron-expr" x={x0} y={l.headY} width={w} height={l.headH} />
      <text className="stage-cron-expr-text" x={x0 + 8} y={l.headY + 16}>
        {expr}
      </text>
      {note ? (
        <text className="stage-cron-note" x={right - (power ? pw + 8 : 0)} y={l.noteY}>
          {note}
        </text>
      ) : null}
      {power && s.kind === "missed" ? (
        <Chip
          x={right - pw}
          y={l.headY + 1}
          label={power}
          kind={
            s.power === "on" ? "stage-iso-chip stage-iso-chip--committed" : "stage-cron-chip-off"
          }
        />
      ) : null}
    </g>
  );
}

function NextView({ l, s, locale }: { l: CronLayout; s: NextState; locale: Locale }) {
  const text = CRON_SCENE_TEXT[locale];
  const n = l.next;
  const failedAt = s.failed ? CHECK_ORDER.indexOf(s.failed) : -1;
  const candLabelW = textW(text.cand, 11);
  const timeX0 = l.narrow ? n.candX + candLabelW + 8 : n.candX;
  let chipX = n.chipsX;
  const runsLabelW = textW(text.runs, 11);
  const runsX0 = n.candX + runsLabelW + 8;
  const runWords = s.runs.map((t, i) => fmtTime(t, locale) + (i < s.runs.length - 1 ? "," : ""));
  const runSpots = flowWords(runWords, n.runsW - (runsX0 - n.candX), 12, 7);
  return (
    <g>
      {s.fields.map((f) => {
        const b = n.bands[f.name];
        return (
          <g key={f.name}>
            <text className="stage-cron-label" x={b.labelX} y={b.labelY}>
              {FIELD_LABELS[locale][f.name]}
            </text>
            <text className="stage-cron-field" x={b.textX} y={b.textY}>
              {f.text}
            </text>
            {f.text === "*" ? (
              <text
                className="stage-cron-label"
                x={b.textX + Math.ceil(textW(f.text, 15)) + 6}
                y={b.textY}
              >
                {text.all}
              </text>
            ) : null}
            <rect
              className="stage-cron-band"
              x={b.bandX}
              y={b.bandY}
              width={b.bandW}
              height={n.bandH}
            />
            {bandRuns(f.name, f.values).map(([a, z]) => {
              const c0 = bandCell(l, f.name, a);
              const c1 = bandCell(l, f.name, z);
              return (
                <rect
                  key={a}
                  className="stage-cron-band-on"
                  x={c0.x}
                  y={b.bandY}
                  width={c1.x + c1.w - c0.x}
                  height={n.bandH}
                />
              );
            })}
            {s.candidate !== null
              ? (() => {
                  const c = bandCell(l, f.name, candValue(f.name, s.candidate));
                  const cx = c.x + c.w / 2;
                  const y = b.bandY + n.bandH + 2;
                  return (
                    <polygon
                      className="stage-cron-marker"
                      points={`${cx},${y} ${cx - 4},${y + 6} ${cx + 4},${y + 6}`}
                    />
                  );
                })()
              : null}
          </g>
        );
      })}
      <text className="stage-cron-label" x={n.candX} y={n.candLabelY}>
        {text.cand}
      </text>
      <text
        className={`stage-cron-time${s.candidate === null ? " stage-cron-time--empty" : ""}`}
        x={timeX0}
        y={n.candY}
      >
        {s.candidate === null ? "-" : fmtTime(s.candidate, locale)}
      </text>
      {s.ok
        ? CHECK_ORDER.map((k, i) => {
            const ok = failedAt >= 0 && i > failedAt ? null : s.ok![k];
            const label = checkChipLabel(CHECK_LABELS[locale][k], ok, locale);
            const x = chipX;
            chipX += solidChipW(label) + CHIP_GAP;
            const kind =
              ok === null
                ? "stage-cron-chip-off"
                : ok
                  ? "stage-iso-chip stage-iso-chip--committed"
                  : "stage-iso-chip stage-iso-chip--aborted stage-cron-chip-fail";
            return <Chip key={k} x={x} y={n.chipsY} label={label} kind={kind} />;
          })
        : null}
      {s.ok && s.day ? (
        <text className="stage-cron-label" x={n.chipsX} y={n.detailY}>
          {text.detail(s.day.dom, s.day.dow, s.day.rule)}
        </text>
      ) : null}
      {s.jumpTo !== null ? (
        <g>
          <text className="stage-cron-label" x={n.candX} y={n.jumpY}>
            {text.jump}
          </text>
          <text
            className="stage-cron-time stage-cron-time--sm"
            x={n.candX + Math.ceil(textW(text.jump, 11)) + 8}
            y={n.jumpY}
          >
            {fmtTime(s.jumpTo, locale)}
          </text>
        </g>
      ) : s.ok && !s.failed ? (
        <Chip
          x={n.candX}
          y={n.jumpY - 14}
          label={text.run}
          kind="stage-iso-chip stage-iso-chip--committed"
        />
      ) : null}
      {s.runs.length > 0 ? (
        <g>
          <text className="stage-cron-label" x={n.candX} y={n.runsY}>
            {text.runs}
          </text>
          {runWords.map((w, i) => (
            <text
              key={i}
              className="stage-cron-run-text"
              x={runsX0 + runSpots[i].x}
              y={n.runsY + runSpots[i].row * n.runsRow}
            >
              {w}
            </text>
          ))}
        </g>
      ) : null}
    </g>
  );
}

function DaysView({ l, s, locale }: { l: CronLayout; s: DaysState; locale: Locale }) {
  const text = CRON_SCENE_TEXT[locale];
  const d = l.days;
  const first = s.cells[0].wd;
  const dowDays = new Set(s.cells.filter((c) => c.dow).map((c) => c.wd));
  const top = d.headTop + d.headH;
  const domLegend = `${text.legendDom} ${s.domText}${s.domStar ? `, ${text.starNote}` : ""}`;
  const dowLegend = `${text.legendDow} ${s.dowText}`;
  const painted = s.cells.some((c) => c.run !== null);
  const runText = s.runs.join(", ");
  return (
    <g>
      {[0, 1, 2, 3, 4, 5, 6].map((wd) => (
        <g key={wd}>
          {dowDays.has(wd) ? (
            <rect
              className="stage-cron-dow-on"
              x={d.calX + wd * d.cellW + 1}
              y={d.headTop}
              width={d.cellW - 2}
              height={d.headH}
            />
          ) : null}
          <text
            className="stage-cron-weekday"
            x={d.calX + wd * d.cellW + d.cellW / 2}
            y={d.headTop + d.headH - 4}
          >
            {weekdayName(wd, locale)}
          </text>
        </g>
      ))}
      {s.cells.map((c) => {
        const k = first + c.day - 1;
        const x = d.calX + (k % 7) * d.cellW + 1;
        const y = top + Math.floor(k / 7) * d.cellH + 1;
        const run = c.run === true;
        return (
          <g key={c.day}>
            <rect
              className={`stage-cron-cell${run ? " stage-cron-cell--run" : ""}`}
              x={x}
              y={y}
              width={d.cellW - 2}
              height={d.cellH - 2}
            />
            <text
              className="stage-cron-day"
              x={x + (d.cellW - 2) / 2}
              y={y + (d.cellH - 2) / 2 + 5}
            >
              {c.day}
            </text>
            {c.dom ? (
              <rect className="stage-cron-mark" x={x + 4} y={y + 4} width={7} height={7} />
            ) : null}
            {c.dow ? (
              <circle className="stage-cron-mark" cx={x + d.cellW - 2 - 7.5} cy={y + 7.5} r={3.5} />
            ) : null}
          </g>
        );
      })}
      <rect
        className="stage-cron-mark"
        x={d.legend[0].x}
        y={d.legend[0].y - 8}
        width={7}
        height={7}
      />
      <text className="stage-cron-legend" x={d.legend[0].x + 12} y={d.legend[0].y}>
        {domLegend}
      </text>
      <circle
        className="stage-cron-mark"
        cx={d.legend[1].x + 3.5}
        cy={d.legend[1].y - 4.5}
        r={3.5}
      />
      <text className="stage-cron-legend" x={d.legend[1].x + 12} y={d.legend[1].y}>
        {dowLegend}
      </text>
      {s.rule ? (
        <Chip
          x={d.ruleX}
          y={d.ruleY}
          label={text.rule[s.rule]}
          kind="stage-iso-chip stage-iso-chip--active"
        />
      ) : null}
      {s.springExpr ? (
        <text className="stage-cron-legend stage-cron-legend--mono" x={d.springX} y={d.springY}>
          {`${text.spring} ${s.springExpr}`}
        </text>
      ) : null}
      {painted ? (
        s.runs.length > 0 ? (
          <g>
            <text className="stage-cron-label" x={d.resultX} y={d.resultY}>
              {text.runDays}
            </text>
            <text
              className="stage-cron-run-text"
              x={l.narrow ? d.resultX + Math.ceil(textW(text.runDays, 11)) + 8 : d.resultX}
              y={l.narrow ? d.resultY : d.resultY + d.resultRow}
            >
              {runText}
            </text>
            <text
              className="stage-cron-legend"
              x={d.resultX}
              y={d.resultY + (l.narrow ? 1 : 2) * d.resultRow}
            >
              {text.count(s.runs.length)}
            </text>
          </g>
        ) : (
          <g>
            <text className="stage-cron-legend" x={d.resultX} y={d.resultY}>
              {text.none}
            </text>
            {s.next !== null ? (
              <text className="stage-cron-run-text" x={d.resultX} y={d.resultY + d.resultRow}>
                {`${text.nextRun} ${fmtTime(s.next, locale)}`}
              </text>
            ) : null}
          </g>
        )
      ) : null}
    </g>
  );
}

function MissedView({
  l,
  s,
  prev,
  locale,
}: {
  l: CronLayout;
  s: MissedState;
  prev: MissedState | null;
  locale: Locale;
}) {
  const text = CRON_SCENE_TEXT[locale];
  const m = l.missed;
  const X = (t: number) => timeX(l, s.axisFrom, s.axisTo, t);
  const lastTrack = m.tracks[m.tracks.length - 1];
  const { days, three } = axisMarks(s.axisFrom, s.axisTo);
  const nowX = X(s.time);
  const nowLabel = fmtTime(s.time, locale);
  const nowW = textW(nowLabel, 11);
  const nowLabelX = Math.min(Math.max(nowX, m.axisX0 + nowW / 2), m.axisX1 - nowW / 2);
  return (
    <g>
      {days.map((t) => {
        const c = civil(t);
        return (
          <g key={t}>
            <line
              className="stage-cron-tick"
              x1={X(t)}
              y1={m.dateY - 10}
              x2={X(t)}
              y2={m.dateY + 4}
            />
            <text className="stage-cron-date" x={X(t) + 3} y={m.dateY}>
              {text.dateLabel(c.d, weekdayName(c.wd, locale))}
            </text>
          </g>
        );
      })}
      {m.tracks.map((y) => (
        <g key={y}>
          {s.offFrom !== null ? (
            <rect
              className="stage-cron-off"
              x={X(s.offFrom)}
              y={y - TRACK_MARK}
              width={Math.max(0, X(s.offTo ?? s.time) - X(s.offFrom))}
              height={2 * TRACK_MARK}
            />
          ) : null}
          {days.map((t) => (
            <line
              key={t}
              className="stage-cron-tick"
              x1={X(t)}
              y1={y - TRACK_MARK}
              x2={X(t)}
              y2={y + TRACK_MARK}
            />
          ))}
          {three.map((t) => (
            <line
              key={t}
              className="stage-cron-tick stage-cron-tick--dash"
              x1={X(t)}
              y1={y - TRACK_MARK}
              x2={X(t)}
              y2={y + TRACK_MARK}
            />
          ))}
        </g>
      ))}
      {s.offFrom !== null ? (
        <text className="stage-cron-off-label" x={X(s.offFrom) + 4} y={m.offLabelY}>
          {text.off}
        </text>
      ) : null}
      {s.lanes.map((ln, i) => {
        const y = m.tracks[i];
        const name = LANE_LABELS[locale][ln.lane];
        const nameW = Math.ceil(textW(name, 12));
        const config = LANE_CONFIG[ln.lane];
        const configX = m.configInline ? m.axisX0 + nameW + 8 : m.axisX0;
        const afterName = m.configInline
          ? configX + Math.ceil(textW(config, 10)) + 8
          : m.axisX0 + nameW + 8;
        const last = ln.runs[ln.runs.length - 1];
        const beyond = ln.next !== null && ln.next > s.axisTo;
        const prevStamp = prev?.lanes[i].stamp ?? null;
        return (
          <g key={ln.lane}>
            <text className="stage-cron-lane" x={m.axisX0} y={y - m.nameDy}>
              {name}
            </text>
            <text className="stage-cron-config" x={configX} y={y - m.configDy}>
              {config}
            </text>
            {s.event === "summary" ? (
              <Chip
                x={afterName}
                y={y - m.nameDy - 14}
                label={text.times(ln.runs.length)}
                kind="stage-iso-chip stage-iso-chip--active"
              />
            ) : null}
            {beyond ? (
              <text className="stage-cron-next-label" x={m.axisX1} y={y - m.nameDy}>
                {`${text.nextRun} ${fmtTime(ln.next!, locale)}`}
              </text>
            ) : null}
            <line className="stage-cron-track" x1={m.axisX0} y1={y} x2={m.axisX1} y2={y} />
            {ln.missed.map((t) => (
              <g key={t}>
                <circle className="stage-cron-missed" cx={X(t)} cy={y} r={5} />
                <line
                  className="stage-cron-missed-x"
                  x1={X(t) - 3.5}
                  y1={y - 3.5}
                  x2={X(t) + 3.5}
                  y2={y + 3.5}
                />
                <line
                  className="stage-cron-missed-x"
                  x1={X(t) - 3.5}
                  y1={y + 3.5}
                  x2={X(t) + 3.5}
                  y2={y - 3.5}
                />
              </g>
            ))}
            {ln.runs.map((t) => (
              <circle key={t} className="stage-cron-run" cx={X(t)} cy={y} r={5} />
            ))}
            {ln.ranNow ? <circle className="stage-cron-ran" cx={X(last)} cy={y} r={8} /> : null}
            {ln.next !== null && !beyond ? (
              <circle className="stage-cron-next" cx={X(ln.next)} cy={y} r={5} />
            ) : null}
            {ln.stamp !== null ? (
              <text
                className={`stage-cron-stamp${prevStamp !== null && prevStamp !== ln.stamp ? " stage-cron-stamp--changed" : ""}`}
                x={m.axisX0}
                y={y + m.stampDy}
              >
                {`${text.stamp} ${fmtTime(ln.stamp, locale)}`}
              </text>
            ) : null}
          </g>
        );
      })}
      {m.tracks.map((y) => (
        <line
          key={y}
          className="stage-cron-now"
          x1={nowX}
          y1={y - TRACK_MARK}
          x2={nowX}
          y2={y + TRACK_MARK}
        />
      ))}
      <line
        className="stage-cron-now"
        x1={nowX}
        y1={lastTrack + TRACK_MARK}
        x2={nowX}
        y2={m.nowY - 13}
      />
      <text className="stage-cron-now-label" x={nowLabelX} y={m.nowY}>
        {nowLabel}
      </text>
    </g>
  );
}

function CronStage({
  state,
  prev,
  locale,
  l,
  className,
}: {
  state: CronState;
  prev: CronState | null;
  locale: Locale;
  l: CronLayout;
  className: string;
}) {
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={stateLine(state)}
    >
      <Head l={l} s={state} locale={locale} />
      {state.kind === "next" ? <NextView l={l} s={state} locale={locale} /> : null}
      {state.kind === "days" ? <DaysView l={l} s={state} locale={locale} /> : null}
      {state.kind === "missed" ? (
        <MissedView
          l={l}
          s={state}
          prev={prev && prev.kind === "missed" ? prev : null}
          locale={locale}
        />
      ) : null}
    </svg>
  );
}

export function CronDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = SCENARIOS[preset];
  const frames = useMemo(() => cronFrames(scenario, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? CRON_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <CronStage
              state={frame.state}
              prev={prev}
              locale={locale}
              l={WIDE}
              className="stage-only-wide"
            />
            <CronStage
              state={frame.state}
              prev={prev}
              locale={locale}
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
            {SCENARIOS.map((s, i) => (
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
