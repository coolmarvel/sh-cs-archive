"use client";

// 교착 상태 장면 (OS-013). 두 스레드 칸(이름, Thread.State 칩, 쥔 잠금 칩, 코드: 다음 줄은 왼쪽 accent 막대, 이번 단계에
// 실행한 줄은 stage-checker-b 바탕과 hover-edge 테두리, 막대는 글자 뒤에 그려 칸 안 검사가 바탕 칸만 본다), 잠금 상자 A, B(주인, 기다리는 스레드 칩), 아래 기다림 그래프
// (노드 T1, T2, 기다림 화살표: T1 에서 가면 위로, T2 에서 가면 아래로 휨, tryLock 의 기다림은 점선. 고리면 노드 테두리
// danger, 오른쪽에 고리, 검사기 보고, tryLock false 칩). 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만
// 보인다(layout.ts, ADR-0008).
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
  THREADS,
  deadlockFrames,
  stateLine,
  type DeadlockScenario,
  type DeadlockState,
  type JavaState,
} from "./frames";
import {
  CHIP_H,
  CHIP_ROW,
  DEADLOCK_SCENE_TEXT,
  HOLD,
  CODE_X,
  LINE,
  NODE_R,
  arc,
  chipW,
  codeY,
  footText,
  headLayout,
  narrow,
  stripChips,
  textW,
  wide,
  type Geometry,
} from "./layout";

const STATE_CLASS: Record<JavaState, string> = {
  RUNNABLE: "stage-dl-state stage-dl-state--runnable",
  WAITING: "stage-dl-state stage-dl-state--waiting",
  TIMED_WAITING: "stage-dl-state stage-dl-state--timed",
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

function Panels({ g, s, locale }: { g: Geometry; s: DeadlockState; locale: Locale }) {
  return (
    <g>
      {s.threads.map((th) => {
        const p = g.panels[th.name];
        const code = CODE[s.scenario][th.name];
        const h = headLayout(p, th);
        const done = th.state === "TERMINATED";
        const foot = footText(th, s.scenario, locale);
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
            {th.holds.map((l, i) => (
              <g key={l}>
                <rect
                  className="stage-iso-chip stage-iso-chip--active"
                  x={h.holdsX[i]}
                  y={p.y + 7}
                  width={HOLD}
                  height={HOLD}
                />
                <text className="stage-iso-chip-label" x={h.holdsX[i] + HOLD / 2} y={p.y + 21}>
                  {l}
                </text>
              </g>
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
            {foot ? (
              <text className="stage-dl-small" x={p.x + CODE_X} y={codeY(p, code.length) + 2}>
                {foot}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function Locks({ g, s, locale }: { g: Geometry; s: DeadlockState; locale: Locale }) {
  const text = DEADLOCK_SCENE_TEXT[locale];
  return (
    <g>
      {s.locks.map((lk) => {
        const b = g.locks[lk.name];
        const changed =
          s.changed.includes(`${lk.name}.owner`) || s.changed.includes(`${lk.name}.waiters`);
        const waitX = b.x + 10 + Math.ceil(textW(text.waiters, 11)) + 6;
        return (
          <g key={lk.name}>
            <rect
              className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
            />
            <text className="stage-dl-lock-name" x={b.x + 10} y={b.y + 20}>
              {lk.name}
            </text>
            <text className="stage-dl-owner" x={b.x + b.w - 10} y={b.y + 20}>
              {lk.owner ? text.owner(lk.owner) : text.free}
            </text>
            <text className="stage-dl-small" x={b.x + 10} y={b.y + 44}>
              {text.waiters}
            </text>
            {lk.waiters.map((t, i) => {
              const timed = s.threads.find((x) => x.name === t)?.state === "TIMED_WAITING";
              const x = waitX + i * 30;
              return (
                <g key={t}>
                  <rect
                    className={timed ? "stage-dl-waiter stage-dl-waiter--timed" : "stage-dl-waiter"}
                    x={x}
                    y={b.y + 30}
                    width={26}
                    height={CHIP_H}
                  />
                  <text className="stage-iso-chip-label" x={x + 13} y={b.y + 44}>
                    {t}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

function Graph({ g, s, locale }: { g: Geometry; s: DeadlockState; locale: Locale }) {
  const text = DEADLOCK_SCENE_TEXT[locale];
  const st = g.strip;
  const inCycle = new Set(s.cycle ?? []);
  const chips = stripChips(s, locale);
  return (
    <g>
      <rect className="stage-dl-strip" x={st.x} y={st.y} width={st.w} height={st.h} />
      <text className="stage-dl-small" x={st.x + 8} y={st.y + 16}>
        {text.graph}
      </text>
      <text className="stage-dl-time" x={st.x + 8} y={st.y + st.h - 10}>
        {`t ${s.t}ms`}
      </text>
      {s.edges.map((e) => {
        const a = arc(g, e.from, e.to);
        return (
          <g key={`${e.from}${e.to}`}>
            <path className={`stage-dl-edge${e.timed ? " stage-dl-edge--timed" : ""}`} d={a.d} />
            <polygon className="stage-dl-arrow" points={a.head} />
            <text className="stage-dl-edge-label" x={a.labelX} y={a.labelY}>
              {text.edge(e.lock)}
            </text>
          </g>
        );
      })}
      {THREADS.map((t) => {
        const n = g.nodes[t];
        const done = s.threads.find((x) => x.name === t)?.state === "TERMINATED";
        return (
          <g key={t}>
            <circle
              className={`stage-dl-node${inCycle.has(t) ? " stage-dl-node--cycle" : ""}${done ? " stage-dl-node--done" : ""}`}
              cx={n.x}
              cy={n.y}
              r={NODE_R}
            />
            <text className="stage-dl-node-label" x={n.x} y={n.y + 4}>
              {t}
            </text>
          </g>
        );
      })}
      {chips.map((c, i) => (
        <Chip
          key={c.label}
          x={g.chipsX}
          y={st.y + 10 + i * CHIP_ROW}
          label={c.label}
          className={`stage-iso-chip stage-iso-chip--${c.kind === "danger" ? "aborted" : "waiting"}`}
        />
      ))}
    </g>
  );
}

function DeadlockStage({
  state,
  locale,
  g,
  className,
}: {
  state: DeadlockState;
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
      <Panels g={g} s={state} locale={locale} />
      <Locks g={g} s={state} locale={locale} />
      <Graph g={g} s={state} locale={locale} />
    </svg>
  );
}

export function DeadlockDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: DeadlockScenario = SCENARIOS[preset];
  const frames = useMemo(() => deadlockFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(scenario), [scenario]);
  const gn = useMemo(() => narrow(scenario), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? DEADLOCK_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <DeadlockStage state={frame.state} locale={locale} g={gw} className="stage-only-wide" />
          <DeadlockStage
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
