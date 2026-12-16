"use client";

// 경쟁 상태와 뮤텍스 장면 (OS-011). 위에 두 스레드가 함께 실행하는 코드 한 벌과 스레드마다 "다음 줄" 칩(T1 왼쪽,
// T2 오른쪽), 방금 실행한 줄은 테두리. 가운데 스레드 칸 둘(상태 칩, 지역 변수 r)과 공유 변수 count, 읽기와 쓰기는
// 둘 사이의 화살표. 아래에 뮤텍스는 잠금 상자(주인, 기다리는 줄), CAS 는 compareAndSet 결과.
// 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { motion } from "motion/react";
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
  lost,
  opAt,
  raceFrames,
  stateLine,
  type RaceScenario,
  type RaceState,
  type ThreadStatus,
  type ThreadView,
} from "./frames";
import {
  CARD,
  CARD_H,
  CHIP_H,
  COUNT_H,
  NARROW,
  TIP,
  WIDE,
  arrow,
  boxes,
  rowTop,
  rows,
  sceneH,
  type Box,
  type RaceLayout,
} from "./layout";

export const RACE_SCENE_TEXT = {
  ko: {
    heading: "두 스레드와 공유 변수 count: 한 줄씩 끼어드는 순서 (예시 순서)",
    code: "공유 코드: 두 스레드가 같은 코드를 실행",
    end: "(끝)",
    status: { ready: "준비", running: "실행", blocked: "멈춤", done: "끝" } as Record<
      ThreadStatus,
      string
    >,
    count: "count (공유)",
    finished: (n: number) => `끝난 증가 ${n}`,
    lost: (n: number) => `잃은 증가 ${n}`,
    read: "읽기",
    write: "쓰기",
    lock: "lock",
    owner: "주인",
    none: "없음",
    waiting: "기다림",
    casIdle: "compareAndSet 결과가 여기에",
    cas: (e: number, a: number, ok: boolean) =>
      ok ? `기대 ${e} = 실제 ${a}: 성공 (true)` : `기대 ${e}, 실제 ${a}: 실패 (false)`,
  },
  en: {
    heading: "Two threads and a shared count, one line at a time (example schedule)",
    code: "Shared code, run by both threads",
    end: "(done)",
    status: { ready: "ready", running: "running", blocked: "blocked", done: "done" } as Record<
      ThreadStatus,
      string
    >,
    count: "count (shared)",
    finished: (n: number) => `finished ${n}`,
    lost: (n: number) => `lost ${n}`,
    read: "read",
    write: "write",
    lock: "lock",
    owner: "owner",
    none: "none",
    waiting: "waiting",
    casIdle: "compareAndSet result shows here",
    cas: (e: number, a: number, ok: boolean) =>
      ok
        ? `expected ${e} = actual ${a}: success (true)`
        : `expected ${e}, actual ${a}: failure (false)`,
  },
} as const;

/** 이번 단계의 r 과 count 사이 화살표: 읽기(count 에서 r 로), 쓰기(r 에서 count 로), CAS */
export function access(
  s: RaceState,
  locale: Locale,
): {
  thread: "T1" | "T2";
  toCount: boolean;
  label: string;
  kind: "read" | "write" | "fail";
} | null {
  const t = RACE_SCENE_TEXT[locale];
  const acting = s.threads.find((x) => x.ran !== null);
  if (!acting) return null;
  const op = opAt(s.scenario, acting.ran);
  if (op === "load" || op === "get")
    return { thread: acting.name, toCount: false, label: `${t.read} ${acting.r}`, kind: "read" };
  if (op === "store")
    return { thread: acting.name, toCount: true, label: `${t.write} ${s.count}`, kind: "write" };
  if (op === "cas" && s.cas)
    return {
      thread: acting.name,
      toCount: true,
      label: "CAS",
      kind: s.cas.ok ? "write" : "fail",
    };
  return null;
}

/** 다음 줄 칩이 놓이는 줄 (끝났으면 끝 줄) */
export const chipRow = (s: RaceState, t: ThreadView) => t.next ?? rows(s.scenario);

function Chip({ l, t, y }: { l: RaceLayout; t: ThreadView; y: number }) {
  const left = t.name === "T1";
  const x = left ? l.listX : l.listRight - l.chipW;
  const mid = CHIP_H / 2;
  // 사각형에 코드 쪽으로 뾰족한 끝을 붙인 칩: 이 스레드가 다음에 실행할 줄을 가리킨다
  const d = left
    ? `M${x} 0 H${x + l.chipW} L${x + l.chipW + TIP} ${mid} L${x + l.chipW} ${CHIP_H} H${x} Z`
    : `M${x + l.chipW} 0 H${x} L${x - TIP} ${mid} L${x} ${CHIP_H} H${x + l.chipW} Z`;
  return (
    <motion.g
      initial={false}
      animate={{ y }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
    >
      <path className={`stage-race-pc stage-race-status--${t.status}`} d={d} />
      <text className="stage-race-pc-label" x={x + l.chipW / 2} y={14}>
        {t.name}
      </text>
    </motion.g>
  );
}

function Card({
  box,
  t,
  locale,
  changed,
}: {
  box: Box;
  t: ThreadView;
  locale: Locale;
  changed: readonly string[];
}) {
  const tx = RACE_SCENE_TEXT[locale];
  const mid = box.y + CARD_H / 2;
  return (
    <g>
      <rect
        className={`stage-race-card${t.ran !== null ? " stage-race-card--acting" : ""}`}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
      />
      <text className="stage-race-name" x={box.x + CARD.nameDx} y={mid + 5}>
        {t.name}
      </text>
      <rect
        className={`stage-race-status stage-race-status--${t.status}${changed.includes(`${t.name}.status`) ? " stage-race--changed" : ""}`}
        x={box.x + CARD.chipDx}
        y={mid - 10}
        width={CARD.chipW}
        height={20}
      />
      <text
        className="stage-race-status-label"
        x={box.x + CARD.chipDx + CARD.chipW / 2}
        y={mid + 4}
      >
        {tx.status[t.status]}
      </text>
      <text className="stage-race-r-label" x={box.x + CARD.rLabelDx} y={mid + 5}>
        r
      </text>
      <rect
        className={`stage-join-cell${changed.includes(`${t.name}.r`) ? " stage-race--changed" : ""}`}
        x={box.x + CARD.rBoxDx}
        y={mid - CARD.rBoxH / 2}
        width={CARD.rBoxW}
        height={CARD.rBoxH}
      />
      <text
        className={`stage-race-value${t.r === null ? " stage-race-muted" : ""}`}
        x={box.x + CARD.rBoxDx + CARD.rBoxW / 2}
        y={mid + 5}
      >
        {t.r ?? "-"}
      </text>
    </g>
  );
}

function RaceStage({
  state,
  locale,
  l,
  className,
}: {
  state: RaceState;
  locale: Locale;
  l: RaceLayout;
  className: string;
}) {
  const t = RACE_SCENE_TEXT[locale];
  const sc = state.scenario;
  const code = CODE[sc];
  const b = boxes(l, sc);
  const acting = state.threads.find((x) => x.ran !== null) ?? null;
  const acc = access(state, locale);
  const ch = state.changed;
  const n = rows(sc);
  const lostN = lost(state);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${sceneH(l, sc)}`}
      role="img"
      aria-label={stateLine(state)}
    >
      <text className="stage-race-head" x={l.listX} y={16}>
        {t.code}
      </text>
      {/* 방금 실행한 줄: 코드 칸 테두리 */}
      {acting?.ran ? (
        <rect
          className="stage-race-ran"
          x={l.codeX - 6}
          y={rowTop(l, acting.ran) + 1}
          width={l.codeRight - l.codeX + 12}
          height={l.rowH - 2}
        />
      ) : null}
      {code.map((line, i) => (
        <text
          key={i}
          className={`stage-race-code${l.narrow ? " stage-race-code--small" : ""}`}
          x={l.codeX}
          y={rowTop(l, i + 1) + l.rowH / 2 + l.codePx * 0.35}
        >
          {line}
        </text>
      ))}
      <text
        className={`stage-race-code stage-race-muted${l.narrow ? " stage-race-code--small" : ""}`}
        x={l.codeX}
        y={rowTop(l, n) + l.rowH / 2 + l.codePx * 0.35}
      >
        {t.end}
      </text>
      {state.threads.map((th) => (
        <Chip
          key={th.name}
          l={l}
          t={th}
          y={rowTop(l, chipRow(state, th)) + (l.rowH - CHIP_H) / 2}
        />
      ))}

      <Card box={b.t1} t={state.threads[0]} locale={locale} changed={ch} />
      <Card box={b.t2} t={state.threads[1]} locale={locale} changed={ch} />
      <rect
        className={`stage-race-count${ch.includes("count") ? " stage-race--changed" : ""}`}
        x={b.count.x}
        y={b.count.y}
        width={b.count.w}
        height={COUNT_H}
      />
      <text className="stage-race-small" x={b.count.x + b.count.w / 2} y={b.count.y + 16}>
        {t.count}
      </text>
      <text className="stage-race-count-value" x={b.count.x + b.count.w / 2} y={b.count.y + 44}>
        {state.count}
      </text>
      <text
        className={`stage-race-tally${ch.includes("finished") ? " stage-race-tally--changed" : ""}`}
        x={b.tally.x}
        y={b.tally.y1}
        textAnchor={b.tallyAnchor}
      >
        {t.finished(state.finished)}
      </text>
      <text
        className={`stage-race-tally${lostN > 0 ? " stage-race-tally--lost" : ""}`}
        x={b.tally.x}
        y={b.tally.y2}
        textAnchor={b.tallyAnchor}
      >
        {t.lost(lostN)}
      </text>
      {acc ? <Arrow l={l} sc={sc} acc={acc} /> : null}

      {state.lock ? (
        <LockBox box={b.extra} state={state} locale={locale} />
      ) : sc === "cas" ? (
        <CasBox box={b.extra} state={state} locale={locale} />
      ) : null}
    </svg>
  );
}

function Arrow({
  l,
  sc,
  acc,
}: {
  l: RaceLayout;
  sc: RaceScenario;
  acc: NonNullable<ReturnType<typeof access>>;
}) {
  const a = arrow(l, sc, acc.thread, acc.toCount);
  const dx = Math.sign(a.x2 - a.x1);
  const dy = Math.sign(a.y2 - a.y1);
  // 화살촉: 끝점에서 거꾸로 7 만큼, 옆으로 4 만큼
  const head =
    dy === 0
      ? `M${a.x2} ${a.y2} L${a.x2 - dx * 7} ${a.y2 - 4} L${a.x2 - dx * 7} ${a.y2 + 4} Z`
      : `M${a.x2} ${a.y2} L${a.x2 - 4} ${a.y2 - dy * 7} L${a.x2 + 4} ${a.y2 - dy * 7} Z`;
  return (
    <g className={`stage-race-arrow stage-race-arrow--${acc.kind}`}>
      <line
        className="stage-race-arrow-line"
        x1={a.x1 + dx * 2}
        y1={a.y1 + dy * 2}
        x2={a.x2 - dx * 6}
        y2={a.y2 - dy * 6}
      />
      <path className="stage-race-arrow-head" d={head} />
      <text className="stage-race-arrow-label" x={a.labelX} y={a.labelY} textAnchor={a.anchor}>
        {acc.label}
      </text>
    </g>
  );
}

function LockBox({ box, state, locale }: { box: Box; state: RaceState; locale: Locale }) {
  const t = RACE_SCENE_TEXT[locale];
  const lock = state.lock!;
  const ch = state.changed;
  const mid = box.y + box.h / 2;
  const ownerX = box.x + 112;
  const waitLabelX = box.x + box.w / 2 + 28;
  const waitX = waitLabelX + 64;
  return (
    <g>
      <rect className="stage-race-extra" x={box.x} y={box.y} width={box.w} height={box.h} />
      <text className="stage-race-lock" x={box.x + 12} y={mid + 5}>
        {t.lock}
      </text>
      <text className="stage-race-small stage-race-start" x={box.x + 56} y={mid + 4}>
        {t.owner}
      </text>
      <rect
        className={`stage-race-slot${lock.owner ? " stage-race-status--running" : ""}${ch.includes("lock.owner") ? " stage-race--changed" : ""}`}
        x={ownerX}
        y={mid - 11}
        width={44}
        height={22}
      />
      <text
        className={`stage-race-slot-label${lock.owner ? "" : " stage-race-muted"}`}
        x={ownerX + 22}
        y={mid + 4}
      >
        {lock.owner ?? t.none}
      </text>
      <text className="stage-race-small stage-race-start" x={waitLabelX} y={mid + 4}>
        {t.waiting}
      </text>
      {lock.waiting.length === 0 ? (
        <text
          className="stage-race-slot-label stage-race-muted stage-race-start"
          x={waitX}
          y={mid + 4}
        >
          {t.none}
        </text>
      ) : (
        lock.waiting.map((w, i) => (
          <g key={w}>
            <rect
              className={`stage-race-slot stage-race-status--blocked${ch.includes("lock.waiting") ? " stage-race--changed" : ""}`}
              x={waitX + i * 50}
              y={mid - 11}
              width={44}
              height={22}
            />
            <text className="stage-race-slot-label" x={waitX + i * 50 + 22} y={mid + 4}>
              {w}
            </text>
          </g>
        ))
      )}
    </g>
  );
}

function CasBox({ box, state, locale }: { box: Box; state: RaceState; locale: Locale }) {
  const t = RACE_SCENE_TEXT[locale];
  const c = state.cas;
  return (
    <g>
      <rect
        className={`stage-race-extra${c ? (c.ok ? " stage-race-extra--ok" : " stage-race-extra--fail") : ""}`}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
      />
      {c ? (
        <>
          <text className="stage-race-cas" x={box.x + box.w / 2} y={box.y + 20}>
            {`${c.thread} compareAndSet(${c.expected}, ${c.expected + 1})`}
          </text>
          <text
            className={`stage-race-cas-result stage-race-cas-result--${c.ok ? "ok" : "fail"}`}
            x={box.x + box.w / 2}
            y={box.y + 38}
          >
            {t.cas(c.expected, c.actual, c.ok)}
          </text>
        </>
      ) : (
        <text className="stage-race-small stage-race-muted" x={box.x + box.w / 2} y={box.y + 29}>
          {t.casIdle}
        </text>
      )}
    </g>
  );
}

export function RaceDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = SCENARIOS[preset];
  const frames = useMemo(() => raceFrames(scenario, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? RACE_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <RaceStage state={frame.state} locale={locale} l={WIDE} className="stage-only-wide" />
          <RaceStage
            state={frame.state}
            locale={locale}
            l={NARROW}
            className="stage-svg--narrow stage-only-narrow"
          />
        </>
      )}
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
