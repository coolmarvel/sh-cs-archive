"use client";

// 정규화 장면 (DB-009). 맨 위 띠: 한 일(SQL 이나 검사하는 종속)과 결과 칩, 표 나누기 장면에서는 남은 사본 수.
// 그 아래 표들: 이름(고정폭)과 만족하는 정규형, 머리 칸(키 열은 아래에 stage-dl-pc 막대), 값 칸. 칸은 공용 표 칸(stage-join-*)이고
// 사본은 warning 테두리, 지금 읽는 칸은 accent 바탕, 쓴 값과 견주는 칸은 hover-edge 테두리, 문제가 된 칸은 danger 점선,
// 새로 채운 칸은 success 테두리, 지운 줄과 떠난 열은 빈 점선 칸이다. 아직 없는 표는 점선 상자로 자리를 지킨다.
// 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008). 자바로 치면 리포지터리 네 개를 나란히 띄운 디버거 화면이다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  normFrames,
  stateLine,
  type ChipKind,
  type Mark,
  type NormState,
  type Scenario,
  type SlotId,
  type TableView,
} from "./frames";
import {
  CHIP_H,
  HEAD_H,
  NORM_TEXT,
  OP_LINE,
  ROW_H,
  SWATCH,
  chipW,
  colLefts,
  copiesPlace,
  geometry,
  headTop,
  rowTop,
  textW,
  wrap,
  type Geometry,
  type LegendKey,
  type Slot,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");

const CELL: Record<Mark, string> = {
  plain: "stage-join-cell",
  copy: "stage-join-cell stage-arp-cell--broadcast",
  now: "stage-join-cell stage-join-cell--outer",
  changed: "stage-join-cell stage-join-cell--inner",
  bad: "stage-join-cell stage-join-cell--reason",
  gone: "stage-gb-cell--dropped",
  new: "stage-join-cell stage-join-cell--new",
};

const CHIP: Record<ChipKind, string> = {
  copies: "stage-iso-chip--waiting",
  changed: "stage-ps-chip--plain",
  conflict: "stage-iso-chip--error",
  lost: "stage-iso-chip--error",
  rejected: "stage-iso-chip--error",
  made: "stage-ps-chip--plain",
  equal: "stage-iso-chip--committed",
  first: "stage-ps-chip--plain",
  match: "stage-ps-chip--plain",
  violated: "stage-iso-chip--error",
  clean: "stage-ps-chip--plain",
  rows: "stage-ps-chip--plain",
  invented: "stage-iso-chip--error",
};

function Strip({ s, g, locale }: { s: NormState; g: Geometry; locale: Locale }) {
  const t = NORM_TEXT[locale];
  const x = g.strip.x + 10;
  const chip = s.chip ? t.chip[s.chip.kind](s.chip.n) : null;
  const left = s.copies === null ? null : copiesPlace(g, locale, s.copies);
  return (
    <g>
      <rect
        className="stage-pg-strip"
        x={g.strip.x}
        y={g.strip.y}
        width={g.strip.w}
        height={g.strip.h}
      />
      {wrap(s.op, g.strip.w - 20, g.opPx).map((line, i) => (
        <text key={i} className={mono(g)} x={x} y={g.opY + i * OP_LINE}>
          {line}
        </text>
      ))}
      {s.chip && chip ? (
        <g>
          <rect
            className={`stage-iso-chip ${CHIP[s.chip.kind]}`}
            x={x}
            y={g.chipY}
            width={chipW(chip)}
            height={CHIP_H}
          />
          <text className="stage-iso-chip-label" x={x + chipW(chip) / 2} y={g.chipY + 14}>
            {chip}
          </text>
        </g>
      ) : null}
      {left ? (
        <g>
          <text className="stage-dl-small" x={left.lx} y={left.y}>
            {t.copiesLeft}
          </text>
          <text className="stage-pg-mono" x={left.vx} y={left.y}>
            {left.value}
          </text>
        </g>
      ) : null}
    </g>
  );
}

const KeyBar = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <rect className="stage-dl-pc" x={x + 3} y={y} width={w - 6} height={3} />
);

function Table({ t, slot, g }: { t: TableView; slot: Slot; g: Geometry }) {
  const xs = colLefts(slot);
  const top = headTop(slot);
  return (
    <g>
      <text className={mono(g)} x={slot.x} y={slot.y + 14}>
        {t.name}
      </text>
      {t.level ? (
        <text
          className="stage-pg-mono stage-pg-mono--small"
          x={slot.x + slot.w - textW(t.level, 11)}
          y={slot.y + 14}
        >
          {t.level}
        </text>
      ) : null}
      {t.cols.map((col, k) => (
        <g key={col}>
          <rect
            className={t.moved.includes(col) ? "stage-gb-cell--dropped" : "stage-join-head"}
            x={xs[k]}
            y={top}
            width={slot.cols[k]}
            height={HEAD_H}
          />
          <text className="stage-join-head-label" x={xs[k] + slot.cols[k] / 2} y={top + 14}>
            {col}
          </text>
          {t.key.includes(col) ? <KeyBar x={xs[k]} y={top + HEAD_H - 4} w={slot.cols[k]} /> : null}
        </g>
      ))}
      {/* 굵은 테두리가 이웃 칸에 가리지 않게 표시 없는 칸을 먼저 그린다 */}
      {[true, false].map((plain) =>
        t.rows.map((row, i) =>
          row.map((v, k) => {
            const mark = t.marks[i][k];
            if ((mark === "plain" || mark === "gone") !== plain) return null;
            const inset = plain ? 0 : 1;
            return (
              <g key={`${i}-${k}`}>
                <rect
                  className={CELL[mark]}
                  x={xs[k] + inset}
                  y={rowTop(slot, i) + inset}
                  width={slot.cols[k] - 2 * inset}
                  height={ROW_H - 2 * inset}
                />
                {t.moved.includes(t.cols[k]) ? null : (
                  <text
                    className={`stage-join-value${v === null ? " stage-join-value--null" : mark === "gone" ? " stage-route-value--muted" : ""}`}
                    x={xs[k] + slot.cols[k] / 2}
                    y={rowTop(slot, i) + 15}
                  >
                    {v ?? "NULL"}
                  </text>
                )}
              </g>
            );
          }),
        ),
      )}
    </g>
  );
}

function Swatch({ k, x, y }: { k: LegendKey; x: number; y: number }) {
  if (k === "key") return <KeyBar x={x - 3} y={y + 5} w={SWATCH + 6} />;
  const inset = k === "gone" ? 0.5 : 1;
  return (
    <rect
      className={CELL[k]}
      x={x + inset}
      y={y + inset}
      width={SWATCH - 2 * inset}
      height={SWATCH - 2 * inset}
    />
  );
}

function Scene({ s, narrow, locale }: { s: NormState; narrow: boolean; locale: Locale }) {
  const g = useMemo(() => geometry(s.scenario, narrow, locale), [s.scenario, narrow, locale]);
  return (
    <svg
      className={
        narrow ? "stage-svg stage-svg--narrow stage-only-narrow" : "stage-svg stage-only-wide"
      }
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      <Strip s={s} g={g} locale={locale} />
      {(Object.entries(g.slots) as [SlotId, Slot][]).map(([id, slot]) => {
        const t = s.tables.find((table) => table.slot === id);
        return t ? (
          <Table key={id} t={t} slot={slot} g={g} />
        ) : (
          <rect
            key={id}
            className="stage-dl-state--timed"
            x={slot.x}
            y={headTop(slot)}
            width={slot.w}
            height={slot.h - (headTop(slot) - slot.y)}
          />
        );
      })}
      {g.legend.map((l) => (
        <g key={l.key}>
          <Swatch k={l.key} x={l.x} y={l.y} />
          <text className="stage-dl-small" x={l.x + SWATCH + 5} y={l.y + 10}>
            {l.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function NormalizationDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: Scenario = SCENARIOS[preset];
  const frames = useMemo(() => normFrames(scenario, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? NORM_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <Scene s={frame.state} narrow={false} locale={locale} />
          <Scene s={frame.state} narrow locale={locale} />
        </>
      )}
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
