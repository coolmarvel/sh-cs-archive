"use client";

// 페이지 교체 장면 (OS-016). 맨 위 참조열 상자: 참조 순번(1부터), 참조 칸(쓰기면 w), 칸 아래 부재 F 칩과 적중 H 칩, 지금 처리하는 칸은 안쪽 아래의
// stage-dl-pc 막대. 가운데 프레임 상자: 프레임마다 한 줄(시곗바늘 칩, 프레임 번호, 페이지 칸, 정책이 보는 값 또는 시계의 A, D 칸, 내보냄과 되쓰기 칩),
// 맨 아래 규칙. 맨 아래 누적 수 띠(부재, 적중, 시계는 되쓰기). 이번 단계에 바뀐 칸은 stage-dl-lock--changed, 바뀐 값은 stage-dl-ran 상자.
// 부재와 내보냄은 stage-iso-chip--error, 되쓰기는 --waiting, 바늘은 --active 칩 위 흰 글자(DESIGN 17.4). 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008).
// 자바로 치면 페이지 프레임 배열을 들여다보는 디버거 화면이고, 정책 값 칸이 각 정책의 비교 기준(Comparator 의 키)이다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  replacementFrames,
  stateLine,
  type ReplacementScenario,
  type ReplacementState,
} from "./frames";
import {
  CELL_H,
  CHIP_H,
  PAGE_H,
  PR_SCENE_TEXT,
  RULE_LINE,
  chipW,
  chipXs,
  countFields,
  countPlaces,
  currentRef,
  geometry,
  refLabel,
  slotValue,
  slotValueEnd,
  textW,
  type Geometry,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");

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

function Refs({ s, g, locale }: { s: ReplacementState; g: Geometry; locale: Locale }) {
  const t = PR_SCENE_TEXT[locale];
  const now = currentRef(s);
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.refs.x}
        y={g.refs.y}
        width={g.refs.w}
        height={g.refs.h}
      />
      <text className="stage-dl-small" x={g.refLabel.x} y={g.refLabel.y}>
        {t.refs}
      </text>
      {s.refs.map((r, i) => {
        const x = g.cellX(i);
        const mark = s.marks[i];
        const label = mark === "fault" ? "F" : mark === "hit" ? "H" : null;
        return (
          <g key={i}>
            <text className="stage-pg-label" x={x + g.cellW / 2} y={g.numY}>
              {i + 1}
            </text>
            <rect
              className={`stage-dl-lock${s.changed.includes(`ref${i}`) ? " stage-dl-lock--changed" : ""}`}
              x={x}
              y={g.cellY}
              width={g.cellW}
              height={CELL_H}
            />
            <text className="stage-pg-cell" x={x + g.cellW / 2} y={g.cellY + 19}>
              {refLabel(r)}
            </text>
            {now === i ? <Bar x={x} y={g.cellY} w={g.cellW} h={CELL_H} /> : null}
            {label ? (
              <Chip
                x={x + (g.cellW - chipW(label)) / 2}
                y={g.markY}
                label={label}
                cls={mark === "fault" ? "stage-iso-chip--error" : "stage-ps-chip--plain"}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function Frames({
  s,
  prev,
  g,
  locale,
}: {
  s: ReplacementState;
  prev: ReplacementState | null;
  g: Geometry;
  locale: Locale;
}) {
  const t = PR_SCENE_TEXT[locale];
  const chips = chipXs(g, locale);
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.frames.x}
        y={g.frames.y}
        width={g.frames.w}
        height={g.frames.h}
      />
      <text className="stage-dl-small" x={g.frames.x + 10} y={g.frames.y + 16}>
        {t.frames}
      </text>
      {s.slots.map((slot, k) => {
        const y = g.rowY(k);
        const before = prev?.slots[k];
        const v = slotValue(s, slot, locale);
        const pv = before ? slotValue(s, before, locale) : null;
        const valueFresh =
          prev !== null &&
          v !== null &&
          (pv === null || pv.label !== v.label || pv.value !== v.value);
        return (
          <g key={k}>
            {s.hand === k ? (
              <Chip x={g.col.hand} y={y + 4} label={t.hand} cls="stage-iso-chip--active" />
            ) : null}
            <text className="stage-dl-small" x={g.col.name} y={y + 18}>
              {g.narrow ? String(k) : t.frame(k)}
            </text>
            <rect
              className={`stage-dl-lock${s.changed.includes(`slot${k}`) ? " stage-dl-lock--changed" : ""}`}
              x={g.col.page}
              y={y + 2}
              width={g.pageW}
              height={PAGE_H}
            />
            <text className="stage-pg-cell" x={g.col.page + g.pageW / 2} y={y + 19}>
              {slot.page === null ? "-" : String(slot.page)}
            </text>
            {v ? (
              <g>
                {valueFresh ? (
                  <rect
                    className="stage-dl-ran"
                    x={g.col.value - 3}
                    y={y + 5}
                    width={slotValueEnd(g, v) - g.col.value + 6}
                    height={18}
                  />
                ) : null}
                <text className="stage-dl-small" x={g.col.value} y={y + 18}>
                  {v.label}
                </text>
                {v.value ? (
                  <text className={mono(g)} x={g.col.value + textW(v.label, 11) + 5} y={y + 18}>
                    {v.value}
                  </text>
                ) : null}
              </g>
            ) : null}
            {s.policy === "clock" && slot.page !== null
              ? (
                  [
                    ["A", slot.accessed, before?.accessed],
                    ["D", slot.dirty, before?.dirty],
                  ] as const
                ).map(([name, on, was], j) => {
                  const x = g.col.value + j * (g.bitW + 6);
                  const fresh = prev !== null && before?.page === slot.page && was !== on;
                  return (
                    <g key={name}>
                      <rect
                        className={`stage-dl-lock${fresh ? " stage-dl-lock--changed" : ""}`}
                        x={x}
                        y={y + 2}
                        width={g.bitW}
                        height={PAGE_H}
                      />
                      <text
                        className={`${mono(g)} stage-pr-bit`}
                        x={x + g.bitW / 2}
                        y={y + 18}
                        textAnchor="middle"
                      >
                        {`${name} ${on ? 1 : 0}`}
                      </text>
                    </g>
                  );
                })
              : null}
            {s.victim === k ? (
              <Chip x={chips.evict} y={y + 4} label={t.evict} cls="stage-iso-chip--error" />
            ) : null}
            {s.victim === k && s.writeBack ? (
              <Chip
                x={chips.writeBack}
                y={y + 4}
                label={t.writeBack}
                cls="stage-iso-chip--waiting"
              />
            ) : null}
          </g>
        );
      })}
      {g.ruleLines.map((line, i) => (
        <text key={i} className="stage-dl-small" x={g.frames.x + 10} y={g.ruleY + i * RULE_LINE}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Counts({
  s,
  prev,
  g,
  locale,
}: {
  s: ReplacementState;
  prev: ReplacementState | null;
  g: Geometry;
  locale: Locale;
}) {
  const fields = countFields(s, locale);
  const places = countPlaces(fields, g);
  const base = g.counts.y + 5 + 13;
  const legend = PR_SCENE_TEXT[locale].legend;
  return (
    <g>
      <rect
        className="stage-pg-strip"
        x={g.counts.x}
        y={g.counts.y}
        width={g.counts.w}
        height={g.counts.h}
      />
      {fields.map((f, i) => {
        const p = places[i];
        const fresh = prev !== null && String(prev[f.key]) !== f.value;
        return (
          <g key={f.key}>
            <text className="stage-dl-small" x={p.lx} y={base}>
              {f.label}
            </text>
            {fresh ? (
              <rect
                className="stage-dl-ran"
                x={p.vx - 3}
                y={base - 13}
                width={p.vw + 6}
                height={17}
              />
            ) : null}
            <text className={mono(g)} x={p.vx} y={base}>
              {f.value}
            </text>
          </g>
        );
      })}
      {g.narrow ? (
        <text className="stage-dl-small" x={g.counts.x + 12} y={base + 18}>
          {legend}
        </text>
      ) : (
        <text className="stage-dl-small" x={g.counts.x + g.counts.w - 12} y={base} textAnchor="end">
          {legend}
        </text>
      )}
    </g>
  );
}

function ReplacementStage({
  s,
  prev,
  g,
  locale,
  className,
}: {
  s: ReplacementState;
  prev: ReplacementState | null;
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
      <Refs s={s} g={g} locale={locale} />
      <Frames s={s} prev={prev} g={g} locale={locale} />
      <Counts s={s} prev={prev} g={g} locale={locale} />
    </svg>
  );
}

export function PageReplacementDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: ReplacementScenario = SCENARIOS[preset];
  const frames = useMemo(() => replacementFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false, locale), [scenario, locale]);
  const gn = useMemo(() => geometry(scenario, true, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? PR_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <ReplacementStage
              s={frame.state}
              prev={prev}
              g={gw}
              locale={locale}
              className="stage-only-wide"
            />
            <ReplacementStage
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
