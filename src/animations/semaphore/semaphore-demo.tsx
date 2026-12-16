"use client";

// 세마포어와 생산자 소비자 장면 (OS-014). 스레드 칸(이름, Thread.State 칩, 쥔 것 칩 mutex 또는 q, 코드: 다음 줄은 왼쪽
// accent 막대, 이번 단계에 실행한 줄은 stage-checker-b 바탕과 hover-edge 테두리), 버퍼 q 두 칸, 세마포어 상자 셋(남은 허가,
// 기다리는 스레드) 또는 모니터 상자(주인, 입구에서 BLOCKED 로 기다리는 줄, wait 로 잠든 대기 집합). 칸 머리와 코드 줄은
// 교착 상태 장면과 같은 부품 규칙이다. 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  CODE,
  SCENARIOS,
  SCENARIO_LABELS,
  bufferFrames,
  stateLine,
  type BufferScenario,
  type BufferState,
  type JavaState,
} from "./frames";
import {
  CHIP_H,
  CHIP_ROW,
  CODE_X,
  LINE,
  SEM_SCENE_TEXT,
  SLOT,
  chipRow,
  chipW,
  monitorLabel,
  codeY,
  headLayout,
  narrow,
  slotXY,
  stateChips,
  wide,
  type Geometry,
} from "./layout";

const STATE_CLASS: Record<JavaState, string> = {
  RUNNABLE: "stage-dl-state stage-dl-state--runnable",
  WAITING: "stage-dl-state stage-dl-state--waiting",
  BLOCKED: "stage-dl-state stage-dl-state--blocked",
  TERMINATED: "stage-dl-state stage-dl-state--terminated",
};

function Chip({
  x,
  y,
  label,
  className,
}: {
  x: number;
  y: number;
  label: string;
  className: string;
}) {
  const w = chipW(label);
  return (
    <g>
      <rect className={className} x={x} y={y} width={w} height={CHIP_H} />
      <text className="stage-iso-chip-label" x={x + w / 2} y={y + 14}>
        {label}
      </text>
    </g>
  );
}

function Panels({ g, s }: { g: Geometry; s: BufferState }) {
  return (
    <g>
      {s.threads.map((th) => {
        const p = g.panels[th.name];
        if (!p) return null;
        const code = CODE[s.scenario][th.name] ?? [];
        const h = headLayout(p, th);
        const done = th.state === "TERMINATED";
        const changedState = s.changed.includes(`${th.name}.state`);
        return (
          <g key={th.name}>
            <rect className="stage-dl-panel" x={p.x} y={p.y} width={p.w} height={p.h} />
            <text className="stage-dl-name" x={h.nameX} y={p.y + 21}>
              {th.name}
            </text>
            <rect
              className={`${STATE_CLASS[th.state]}${changedState ? " stage-dl-changed" : ""}`}
              x={h.stateX}
              y={p.y + 7}
              width={h.stateW}
              height={CHIP_H}
            />
            <text className="stage-iso-chip-label" x={h.stateX + h.stateW / 2} y={p.y + 21}>
              {th.state}
            </text>
            {h.holds.map((c) => (
              <Chip
                key={c.label}
                x={c.x}
                y={p.y + 7}
                label={c.label}
                className="stage-iso-chip stage-iso-chip--active"
              />
            ))}
            {code.map((line, i) => {
              const n = i + 1;
              const y = codeY(p, i);
              return (
                <g key={i}>
                  {th.ran === n ? (
                    <rect
                      className="stage-dl-ran"
                      x={p.x + 6}
                      y={y - 13}
                      width={p.w - 12}
                      height={LINE}
                    />
                  ) : null}
                  <text
                    className={`stage-dl-code${done ? " stage-dl-code--done" : ""}`}
                    x={p.x + CODE_X}
                    y={y}
                  >
                    {line}
                  </text>
                  {th.next === n ? (
                    <rect className="stage-dl-pc" x={p.x + 6} y={y - 13} width={3} height={LINE} />
                  ) : null}
                </g>
              );
            })}
            {th.error ? (
              <Chip
                x={p.x + 6}
                y={codeY(p, code.length) - 7}
                label={th.error}
                className="stage-iso-chip stage-iso-chip--aborted"
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function Queue({ g, s }: { g: Geometry; s: BufferState }) {
  const q = g.queue;
  const changed = s.changed.includes("items");
  return (
    <g>
      <rect className="stage-dl-lock" x={q.x} y={q.y} width={q.w} height={q.h} />
      <text className="stage-dl-lock-name" x={q.x + 10} y={q.y + 20}>
        q
      </text>
      <text className="stage-dl-time stage-sem-time" x={q.x + q.w - 10} y={q.y + 20}>
        {`t ${s.t}ms`}
      </text>
      {Array.from({ length: s.capacity }, (_, k) => {
        const at = slotXY(q, k);
        const v = s.items[k];
        return (
          <g key={k}>
            <rect
              className={`stage-sem-slot${v === undefined ? "" : " stage-sem-slot--full"}${changed ? " stage-dl-changed" : ""}`}
              x={at.x}
              y={at.y}
              width={SLOT}
              height={SLOT}
            />
            {v === undefined ? null : (
              <text className="stage-sem-value" x={at.x + SLOT / 2} y={at.y + 25}>
                {v}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Sems({ g, s, locale }: { g: Geometry; s: BufferState; locale: Locale }) {
  const text = SEM_SCENE_TEXT[locale];
  return (
    <g>
      {s.sems.map((sem) => {
        const b = g.sems[sem.name];
        if (!b) return null;
        const changed =
          s.changed.includes(`${sem.name}.permits`) || s.changed.includes(`${sem.name}.waiters`);
        return (
          <g key={sem.name}>
            <rect
              className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
            />
            <text className="stage-dl-lock-name" x={b.x + 10} y={b.y + 20}>
              {sem.name}
            </text>
            <text className="stage-sem-permits" x={b.x + b.w - 10} y={b.y + 21}>
              {sem.permits}
            </text>
            <text className="stage-dl-owner" x={b.x + b.w - 26} y={b.y + 20}>
              {text.permits}
            </text>
            <text className="stage-dl-small" x={b.x + 10} y={b.y + 44}>
              {text.waiters}
            </text>
            {chipRow(b.x + 10, text.waiters, sem.waiters).map((c) => (
              <Chip
                key={c.name}
                x={c.x}
                y={b.y + 30}
                label={c.name}
                className="stage-iso-chip stage-iso-chip--waiting"
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Monitor({ g, s, locale }: { g: Geometry; s: BufferState; locale: Locale }) {
  const text = SEM_SCENE_TEXT[locale];
  const b = g.monitor;
  const m = s.monitor;
  if (!b || !m) return null;
  const changed = ["monitor.owner", "monitor.entry", "monitor.waitSet"].some((k) =>
    s.changed.includes(k),
  );
  const rows: { label: string; names: readonly string[]; y: number; cls: string }[] = [
    { label: text.entry, names: m.entry, y: b.y + 32, cls: "stage-dl-state--blocked" },
    {
      label: text.waitSet,
      names: m.waitSet,
      y: b.y + 60,
      cls: "stage-iso-chip stage-iso-chip--waiting",
    },
  ];
  return (
    <g>
      <rect
        className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      <text className="stage-dl-lock-name" x={b.x + 10} y={b.y + 20}>
        {text.monitor}
      </text>
      <text className="stage-dl-owner" x={b.x + b.w - 10} y={b.y + 20}>
        {m.owner ? text.owner(m.owner) : text.free}
      </text>
      {rows.map((r) => (
        <g key={r.label}>
          <text className="stage-dl-small" x={b.x + 10} y={r.y + 14}>
            {r.label}
          </text>
          {chipRow(b.x + 10, monitorLabel(locale), r.names).map((c) => (
            <Chip key={c.name} x={c.x} y={r.y} label={c.name} className={r.cls} />
          ))}
        </g>
      ))}
    </g>
  );
}

function Verdicts({ g, s, locale }: { g: Geometry; s: BufferState; locale: Locale }) {
  if (!g.chips) return null;
  const at = g.chips;
  return (
    <g>
      {stateChips(s, locale).map((c, i) => (
        <Chip
          key={c.label}
          x={at.x}
          y={at.y + i * CHIP_ROW}
          label={c.label}
          className={`stage-iso-chip stage-iso-chip--${c.kind === "danger" ? "aborted" : "waiting"}`}
        />
      ))}
    </g>
  );
}

function SemaphoreStage({
  state,
  locale,
  g,
  className,
}: {
  state: BufferState;
  locale: Locale;
  g: Geometry;
  className: string;
}) {
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(state)}
    >
      <Panels g={g} s={state} />
      <Queue g={g} s={state} />
      <Sems g={g} s={state} locale={locale} />
      <Monitor g={g} s={state} locale={locale} />
      <Verdicts g={g} s={state} locale={locale} />
    </svg>
  );
}

export function SemaphoreDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: BufferScenario = SCENARIOS[preset];
  const frames = useMemo(() => bufferFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(scenario), [scenario]);
  const gn = useMemo(() => narrow(scenario), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? SEM_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <SemaphoreStage state={frame.state} locale={locale} g={gw} className="stage-only-wide" />
          <SemaphoreStage
            state={frame.state}
            locale={locale}
            g={gn}
            className="stage-svg--narrow stage-only-narrow"
          />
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
