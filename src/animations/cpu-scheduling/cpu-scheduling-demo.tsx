"use client";

// CPU 스케줄링 장면 (OS-018). 맨 위 간트 상자: CPU 줄에 지나간 시간의 토막(프로세스 이름), 아직 오지 않은 시간은 점선 칸, 지금 단계의 칸은
// 안쪽 아래 stage-dl-pc 막대, 아래 눈금 0 ~ 12. 가운데 실행 상자: 실행 중 칩(stage-iso-chip--active)과 RR 의 퀀텀 사용, 준비 큐 칩(줄 선 차례).
// 프로세스 표: 이름 칸(실행 중이면 막대), 도착, 버스트, 남은 시간, 대기, 끝난 때, 이번 단계의 사건 칩(도착 plain, 밀려남 --waiting, 끝 --committed),
// 맨 아래 규칙. 맨 아래 평균 띠. 이번 단계에 자란 토막은 stage-dl-lock--changed, 바뀐 숫자는 stage-dl-ran 상자. 칩 글자는 흰 글자(DESIGN 17.4).
// 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008). 자바로 치면 스레드 풀의 작업 큐와 일꾼 하나를 들여다보는 디버거 화면이다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  schedFrames,
  stateLine,
  type Mark,
  type Policy,
  type SchedState,
} from "./frames";
import {
  BAR_H,
  CHIP_H,
  CS_SCENE_TEXT,
  NAME_W,
  RULE_LINE,
  avgFields,
  avgPlaces,
  chipW,
  freshCols,
  geometry,
  markPlaces,
  quantumPlace,
  queuePlaces,
  rowValues,
  textW,
  type Geometry,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");

const MARK_CLASS: Record<Mark, string> = {
  arrived: "stage-ps-chip--plain",
  preempted: "stage-iso-chip--waiting",
  done: "stage-iso-chip--committed",
};

function Chip({ x, y, label, cls }: { x: number; y: number; label: string; cls: string }) {
  const w = chipW(label);
  return (
    <g>
      <rect className={`stage-iso-chip ${cls}`} x={x} y={y} width={w} height={CHIP_H} />
      <text className="stage-iso-chip-label" x={x + w / 2} y={y + 14}>
        {label}
      </text>
    </g>
  );
}

const Bar = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <rect className="stage-dl-pc" x={x + 3} y={y + h - 4} width={w - 6} height={3} />
);

function Gantt({ s, g, locale }: { s: SchedState; g: Geometry; locale: Locale }) {
  const t = CS_SCENE_TEXT[locale];
  const end = s.gantt.at(-1)?.end ?? 0;
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.gantt.x}
        y={g.gantt.y}
        width={g.gantt.w}
        height={g.gantt.h}
      />
      <text className="stage-dl-small" x={g.labelX} y={g.barY + 18}>
        {t.cpu}
      </text>
      {Array.from({ length: g.total - end }, (_, k) => end + k).map((k) => (
        <rect
          key={`f${k}`}
          className="stage-dl-state--timed"
          x={g.cellX(k)}
          y={g.barY}
          width={g.cellW}
          height={BAR_H}
        />
      ))}
      {s.gantt.map((seg, k) => {
        const x = g.cellX(seg.start);
        const w = (seg.end - seg.start) * g.cellW;
        if (seg.proc === null)
          return (
            <rect
              key={`s${k}`}
              className="stage-dl-state--timed"
              x={x}
              y={g.barY}
              width={w}
              height={BAR_H}
            />
          );
        return (
          <g key={`s${k}`}>
            <rect
              className={`stage-dl-lock${s.changed.includes(`seg${k}`) ? " stage-dl-lock--changed" : ""}`}
              x={x}
              y={g.barY}
              width={w}
              height={BAR_H}
            />
            <text className="stage-pg-cell" x={x + w / 2} y={g.barY + 19}>
              {s.procs[seg.proc].name}
            </text>
          </g>
        );
      })}
      {s.stage === "tick" ? <Bar x={g.cellX(s.time)} y={g.barY} w={g.cellW} h={BAR_H} /> : null}
      {Array.from({ length: g.total + 1 }, (_, k) => (
        <text key={`r${k}`} className="stage-pg-label" x={g.cellX(k)} y={g.rulerY}>
          {k}
        </text>
      ))}
    </g>
  );
}

function Ready({ s, g, locale }: { s: SchedState; g: Geometry; locale: Locale }) {
  const t = CS_SCENE_TEXT[locale];
  const q = quantumPlace(s, g, locale);
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.ready.x}
        y={g.ready.y}
        width={g.ready.w}
        height={g.ready.h}
      />
      <text className="stage-dl-small" x={g.labelX} y={g.runY + 14}>
        {t.running}
      </text>
      {s.running === null ? (
        <text className="stage-dl-small" x={g.chipX} y={g.runY + 14}>
          {t.none}
        </text>
      ) : (
        <Chip x={g.chipX} y={g.runY} label={s.procs[s.running].name} cls="stage-iso-chip--active" />
      )}
      {q ? (
        <g>
          <text className="stage-dl-small" x={q.lx} y={g.runY + 14}>
            {q.label}
          </text>
          <text className={mono(g)} x={q.vx} y={g.runY + 14}>
            {q.value}
          </text>
        </g>
      ) : null}
      <text className="stage-dl-small" x={g.labelX} y={g.queueY + 14}>
        {t.queue}
      </text>
      {s.queue.length === 0 ? (
        <text className="stage-dl-small" x={g.chipX} y={g.queueY + 14}>
          {t.empty}
        </text>
      ) : (
        queuePlaces(s, g).map((c) => (
          <Chip key={c.proc} x={c.x} y={g.queueY} label={c.label} cls="stage-ps-chip--plain" />
        ))
      )}
    </g>
  );
}

function Table({ s, g, locale }: { s: SchedState; g: Geometry; locale: Locale }) {
  const t = CS_SCENE_TEXT[locale];
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.table.x}
        y={g.table.y}
        width={g.table.w}
        height={g.table.h}
      />
      {t.cols.map((c, k) => (
        <text key={c} className="stage-pg-label" x={g.numX[k]} y={g.headY}>
          {c}
        </text>
      ))}
      {s.procs.map((p, i) => {
        const y = g.rowY(i);
        const values = rowValues(s, i);
        const fresh = freshCols(s, i);
        return (
          <g key={p.name}>
            <rect className="stage-dl-lock" x={g.labelX} y={y + 2} width={NAME_W} height={22} />
            <text className="stage-pg-cell" x={g.labelX + NAME_W / 2} y={y + 18}>
              {p.name}
            </text>
            {s.running === i ? <Bar x={g.labelX} y={y + 2} w={NAME_W} h={22} /> : null}
            {values.map((v, k) => {
              const vw = textW(v, g.narrow ? 11 : 12);
              return (
                <g key={k}>
                  {fresh.includes(k) ? (
                    <rect
                      className="stage-dl-ran"
                      x={g.numX[k] - vw / 2 - 3}
                      y={y + 5}
                      width={vw + 6}
                      height={17}
                    />
                  ) : null}
                  <text className={mono(g)} x={g.numX[k]} y={y + 18} textAnchor="middle">
                    {v}
                  </text>
                </g>
              );
            })}
            {markPlaces(s.rows[i].marks, g, locale).map((m) => (
              <Chip key={m.mark} x={m.x} y={y + 3} label={m.label} cls={MARK_CLASS[m.mark]} />
            ))}
          </g>
        );
      })}
      {g.ruleLines.map((line, k) => (
        <text key={k} className="stage-dl-small" x={g.labelX} y={g.ruleY + k * RULE_LINE}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Averages({
  s,
  prev,
  g,
  locale,
}: {
  s: SchedState;
  prev: SchedState | null;
  g: Geometry;
  locale: Locale;
}) {
  const fields = avgFields(s, locale);
  const before = prev ? avgFields(prev, locale) : null;
  const places = avgPlaces(fields, g);
  return (
    <g>
      <rect
        className="stage-pg-strip"
        x={g.strip.x}
        y={g.strip.y}
        width={g.strip.w}
        height={g.strip.h}
      />
      {fields.map((f, i) => {
        const p = places[i];
        const fresh = before !== null && before[i].value !== f.value;
        return (
          <g key={f.key}>
            <text className="stage-dl-small" x={p.lx} y={p.y}>
              {f.label}
            </text>
            {fresh ? (
              <rect
                className="stage-dl-ran"
                x={p.vx - 3}
                y={p.y - 13}
                width={p.vw + 6}
                height={17}
              />
            ) : null}
            <text className={mono(g)} x={p.vx} y={p.y}>
              {f.value}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function SchedStage({
  s,
  prev,
  g,
  locale,
  className,
}: {
  s: SchedState;
  prev: SchedState | null;
  g: Geometry;
  locale: Locale;
  className: string;
}) {
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      <Gantt s={s} g={g} locale={locale} />
      <Ready s={s} g={g} locale={locale} />
      <Table s={s} g={g} locale={locale} />
      <Averages s={s} prev={prev} g={g} locale={locale} />
    </svg>
  );
}

export function CpuSchedulingDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: Policy = SCENARIOS[preset];
  const frames = useMemo(() => schedFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false, locale), [scenario, locale]);
  const gn = useMemo(() => geometry(scenario, true, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? CS_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <SchedStage
              s={frame.state}
              prev={prev}
              g={gw}
              locale={locale}
              className="stage-only-wide"
            />
            <SchedStage
              s={frame.state}
              prev={prev}
              g={gn}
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
            {SCENARIOS.map((sc, i) => (
              <button
                key={sc}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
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
