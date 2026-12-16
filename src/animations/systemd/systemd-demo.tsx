"use client";

// systemd 장면 (OS-010). 맨 위에 이번 단계의 명령이나 사건, 가운데에 유닛 표(ACTIVE 칩, SUB, 작업, Main PID,
// 다시 시작 횟수), 그 아래 시나리오별 덧칸(시작 순서: After= 와 Wants= 로 건 유닛 칩, 죽으면 다시: 10초 시작 횟수
// 띠, 멈추기: cgroup 상자와 TimeoutStopSec= 기다림 막대), 맨 아래 이번 단계에 새로 찍힌 저널 줄을 그린다.
// ACTIVE 칩 색: inactive 회색, activating 과 deactivating 갈색, active 초록, failed 빨강. 이번 단계에 바뀐 칸은
// `hover-edge` 테두리. 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  BOOT_DEPS,
  SCENARIO_LABELS,
  SETTING_GROUP_LABEL,
  SETTING_LABELS,
  STOP_SETTINGS,
  bandCount,
  journalText,
  stateLine,
  systemdFrames,
  timeText,
  type HookState,
  type SystemdScenario,
  type SystemdState,
  type UnitRow,
} from "./frames";
import {
  BAND_SPAN,
  CELL_PAD,
  HOOK_W,
  NARROW,
  TICK_H,
  TICK_W,
  TIMER_GAP,
  WIDE,
  bandX,
  chipW,
  colXs,
  extraTop,
  journalTop,
  journalX,
  lineTop,
  sceneH,
  textW,
  wrapJournal,
  type ColKey,
  type JournalRow,
  type SystemdLayout,
} from "./layout";

export const SYSTEMD_SCENE_TEXT = {
  ko: {
    heading: "systemd: 유닛의 상태와 저널 (systemctl, 예시 시각과 PID)",
    head: {
      name: "유닛",
      active: "ACTIVE",
      sub: "SUB",
      job: "작업",
      pid: "Main PID",
      restarts: "다시 시작",
    } as Record<ColKey, string>,
    prefix: { job: "작업 ", pid: "PID ", restarts: "다시 시작 " } as Partial<
      Record<ColKey, string>
    >,
    after: "app.service 가 기다림 (After=)",
    wants: "multi-user.target 이 끌어옴 (Wants=)",
    band: (burst: number, interval: number, n: number) =>
      `시작 제한(${interval}초에 ${burst}번): 창 안의 시작 ${n} / ${burst}`,
    hook: {
      idle: "종료 훅: 아직",
      running: "종료 훅: 도는 중",
      done: "종료 훅: 끝남",
      killed: "종료 훅: 끝나지 못함",
    } as Record<HookState, string>,
    noProc: "(비어 있음)",
    signals: "보낸 시그널: ",
    timer: (sec: number) => `멈춤 기다림 (TimeoutStopSec=${sec}s)`,
    journal: "이번 단계에 새로 찍힌 저널",
    noJournal: "(없음)",
  },
  en: {
    heading: "systemd: unit states and the journal (systemctl, example times and PIDs)",
    head: {
      name: "Unit",
      active: "ACTIVE",
      sub: "SUB",
      job: "Job",
      pid: "Main PID",
      restarts: "NRestarts",
    } as Record<ColKey, string>,
    prefix: { job: "job ", pid: "PID ", restarts: "NRestarts " } as Partial<Record<ColKey, string>>,
    after: "app.service waits for (After=)",
    wants: "multi-user.target pulls in (Wants=)",
    band: (burst: number, interval: number, n: number) =>
      `Start limit (${burst} in ${interval} s): starts in window ${n} / ${burst}`,
    hook: {
      idle: "Shutdown hook: not yet",
      running: "Shutdown hook: running",
      done: "Shutdown hook: done",
      killed: "Shutdown hook: cut off",
    } as Record<HookState, string>,
    noProc: "(empty)",
    signals: "Signals sent: ",
    timer: (sec: number) => `Stop wait (TimeoutStopSec=${sec}s)`,
    journal: "Journal lines added in this step",
    noJournal: "(none)",
  },
} as const;

/** 칸 하나의 글자: 앞(흐린 이름표), 값, 뒤(흐린 작은 글자). 좁은 배치는 머리글 대신 앞 이름표를 붙인다 */
export interface CellText {
  pre: string;
  text: string;
  post: string;
}

export function cellText(u: UnitRow, key: ColKey, narrow: boolean, locale: Locale): CellText {
  const pre = narrow ? (SYSTEMD_SCENE_TEXT[locale].prefix[key] ?? "") : "";
  switch (key) {
    case "name":
      return { pre: "", text: u.name, post: "" };
    case "active":
      return { pre: "", text: u.active, post: "" };
    case "sub":
      // 좁은 배치는 systemctl status 처럼 괄호 안에, failed 는 SUB 대신 Result 를 적는다
      if (narrow)
        return {
          pre: "",
          text: u.result ? `(Result: ${u.result})` : `(${u.sub})`,
          post: "",
        };
      return { pre: "", text: u.sub, post: u.result ? ` Result: ${u.result}` : "" };
    case "job":
      return { pre, text: u.job ? `${u.job.type} ${u.job.state}` : "-", post: "" };
    case "pid":
      return { pre, text: u.pid === null ? "-" : String(u.pid), post: "" };
    case "restarts":
      return { pre, text: u.restarts === null ? "-" : String(u.restarts), post: "" };
  }
}

/** 칸 글자의 폭 (앞과 값은 12px 고정폭, 뒤는 11px) */
export const cellTextW = (c: CellText) => textW(c.pre + c.text, 12) + textW(c.post, 11);

/** 칸이 이번 단계에 바뀌었나 */
export function cellChanged(s: SystemdState, u: UnitRow, key: ColKey): boolean {
  if (key === "name") return false;
  if (key === "sub")
    return s.changed.includes(`sub:${u.name}`) || s.changed.includes(`result:${u.name}`);
  return s.changed.includes(`${key}:${u.name}`);
}

/** 맨 위 줄: 명령은 고정폭 13px, 사건은 12px */
export function topText(s: SystemdState): { text: string; command: boolean } {
  return s.command ? { text: s.command, command: true } : { text: s.event ?? "", command: false };
}

/** 의존 칩 줄 두 개: 이름표와 칩 이름들 */
export function depRows(locale: Locale): { label: string; units: string[] }[] {
  const t = SYSTEMD_SCENE_TEXT[locale];
  return [
    { label: t.after, units: BOOT_DEPS.after.map(([, to]) => to) },
    { label: t.wants, units: BOOT_DEPS.wants.map(([, to]) => to) },
  ];
}

/** 넓은 배치에서 의존 칩이 시작하는 x (두 이름표 중 긴 쪽 뒤) */
export const depsChipX = (l: SystemdLayout, locale: Locale) =>
  l.pad + Math.ceil(Math.max(...depRows(locale).map((r) => textW(r.label, 12)))) + 12;

/** 접은 저널 줄 (넓은 배치는 접지 않는다) */
export function journalRows(s: SystemdState, l: SystemdLayout): JournalRow[] {
  return s.journal.flatMap((j) => wrapJournal(journalText(j), l.journalChars));
}

/** 장면 요약 (스크린 리더와 e2e) */
export const stageLabel = (s: SystemdState) => stateLine(s);

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: SystemdState;
  l: SystemdLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = SYSTEMD_SCENE_TEXT[locale];
  const sc: SystemdScenario = s.scenario;
  const lines = l.lines[sc];
  const top = topText(s);
  const ex = extraTop(l, sc, s.units.length);
  const jt = journalTop(l, sc, s.units.length);
  const stateOf = new Map(s.units.map((u) => [u.name, u.active]));
  const rows = journalRows(s, l);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${sceneH(l, sc, s.units.length)}`}
      role="img"
      aria-label={label}
    >
      {/* 명령 줄 */}
      <rect
        className="stage-join-cell"
        x={l.pad}
        y={l.cmdY}
        width={l.w - l.pad * 2}
        height={l.cmdH}
      />
      <text className="stage-sd-time" x={l.timeX} y={l.cmdY + 17}>
        {s.time === null ? "-" : `${timeText(s)}s`}
      </text>
      <text
        className={top.command ? "stage-sd-cmd" : "stage-sd-event"}
        x={l.cmdTextX}
        y={l.cmdY + 18}
      >
        {top.text}
      </text>

      {/* 유닛 표 */}
      {l.header &&
        colXs(l, lines[0]).map((x, k) => (
          <text key={lines[0][k].key} className="stage-sd-head" x={x + CELL_PAD} y={l.headY}>
            {t.head[lines[0][k].key]}
          </text>
        ))}
      {s.units.map((u, i) =>
        lines.map((line, j) => {
          const y = lineTop(l, sc, i, j);
          const xs = colXs(l, line);
          return line.map((c, k) => {
            const x = xs[k];
            const changed = cellChanged(s, u, c.key);
            if (c.key === "active") {
              return (
                <g key={`${u.name}-${c.key}`}>
                  <rect
                    className={`stage-sd-state stage-sd-state--${u.active}${changed ? " stage-sd-cell--changed" : ""}`}
                    x={x}
                    y={y}
                    width={c.w}
                    height={l.cellH}
                  />
                  <text className="stage-sd-state-label" x={x + c.w / 2} y={y + 15}>
                    {u.active}
                  </text>
                </g>
              );
            }
            const ct = cellText(u, c.key, l.narrow, locale);
            return (
              <g key={`${u.name}-${c.key}`}>
                <rect
                  className={`stage-join-cell${changed ? " stage-sd-cell--changed" : ""}`}
                  x={x}
                  y={y}
                  width={c.w}
                  height={l.cellH}
                />
                <text className="stage-sd-cell-text" x={x + CELL_PAD} y={y + 15}>
                  {ct.pre && <tspan className="stage-sd-muted">{ct.pre}</tspan>}
                  {ct.text}
                  {ct.post && <tspan className="stage-sd-muted stage-sd-small">{ct.post}</tspan>}
                </text>
              </g>
            );
          });
        }),
      )}

      {/* 시작 순서: After= 와 Wants= 로 건 유닛 칩 (칩 색은 그 유닛의 ACTIVE) */}
      {sc === "boot" &&
        depRows(locale).map((r, ri) => {
          const y0 = ex + ri * l.depsRowH;
          const chipY = l.depsStack ? y0 + 20 : y0;
          let x = l.depsStack ? l.pad : depsChipX(l, locale);
          return (
            <g key={r.label}>
              <text className="stage-sd-label" x={l.pad} y={y0 + (l.depsStack ? 12 : 15)}>
                {r.label}
              </text>
              {r.units.map((name) => {
                const w = chipW(name);
                const cx = x;
                x += w + 8;
                return (
                  <g key={name}>
                    <rect
                      className={`stage-sd-state stage-sd-state--${stateOf.get(name) ?? "inactive"}`}
                      x={cx}
                      y={chipY}
                      width={w}
                      height={22}
                    />
                    <text className="stage-sd-state-label" x={cx + w / 2} y={chipY + 15}>
                      {name}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

      {/* 죽으면 다시: 시작 횟수 띠 */}
      {sc === "restart" && s.band && (
        <g>
          <text className="stage-sd-label" x={l.pad} y={ex + 12}>
            {t.band(s.band.burst, s.band.interval, bandCount(s.band))}
          </text>
          {s.band.begin !== null && (
            <rect
              className={`stage-sd-window${s.changed.includes("band") ? " stage-sd-window--changed" : ""}`}
              x={bandX(l, s.band.begin)}
              y={ex + 20}
              width={bandX(l, s.band.begin + s.band.interval) - bandX(l, s.band.begin)}
              height={20}
            />
          )}
          <line className="stage-sd-axis" x1={l.axisX0} y1={ex + 40} x2={l.axisX1} y2={ex + 40} />
          {Array.from({ length: BAND_SPAN + 1 }, (_, k) => (
            <g key={k}>
              <line
                className="stage-sd-axis"
                x1={bandX(l, k)}
                y1={ex + 40}
                x2={bandX(l, k)}
                y2={ex + 44}
              />
              {k % 2 === 0 && (
                <text className="stage-sd-tick-label" x={bandX(l, k)} y={ex + 56}>
                  {`${k}s`}
                </text>
              )}
            </g>
          ))}
          {s.band.ticks.map((k, n) => {
            const x = bandX(l, k.time) - TICK_W / 2;
            const y = ex + 22;
            return (
              <g key={`${k.time}-${n}`}>
                <rect
                  className={`stage-sd-tick stage-sd-tick--${k.kind}`}
                  x={x}
                  y={y}
                  width={TICK_W}
                  height={TICK_H}
                />
                {k.kind === "refused" ? (
                  <path
                    className="stage-sd-refused"
                    d={`M${x + 3} ${y + 3}L${x + TICK_W - 3} ${y + TICK_H - 3}M${x + TICK_W - 3} ${y + 3}L${x + 3} ${y + TICK_H - 3}`}
                  />
                ) : (
                  <text className="stage-sd-tick-num" x={x + TICK_W / 2} y={y + 12}>
                    {n + 1}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* 멈추기: cgroup 상자와 기다림 막대 */}
      {sc === "stop" && s.stop && (
        <g>
          <rect
            className={`stage-sd-cgroup${s.changed.includes("cgroup") ? " stage-sd-cell--changed" : ""}`}
            x={l.pad}
            y={ex}
            width={l.cgroupW}
            height={l.cgroupH}
          />
          <text className="stage-sd-head" x={l.pad + 8} y={ex + 15}>
            {`cgroup ${s.stop.cgroup}`}
          </text>
          {s.stop.procs.length > 0 ? (
            s.stop.procs.map((p) => {
              const name = `${p.pid} ${p.comm}`;
              return (
                <g key={p.pid}>
                  <rect
                    className="stage-sd-proc"
                    x={l.pad + 8}
                    y={ex + 22}
                    width={chipW(name)}
                    height={22}
                  />
                  <text className="stage-sd-proc-label" x={l.pad + 8 + chipW(name) / 2} y={ex + 37}>
                    {name}
                  </text>
                </g>
              );
            })
          ) : (
            <text className="stage-sd-label" x={l.pad + 8} y={ex + 37}>
              {t.noProc}
            </text>
          )}
          <rect
            className={`stage-join-cell${s.changed.includes("hook") ? " stage-sd-cell--changed" : ""}`}
            x={l.pad + l.cgroupW - 8 - HOOK_W}
            y={ex + 22}
            width={HOOK_W}
            height={22}
          />
          <text
            className="stage-sd-cell-text"
            x={l.pad + l.cgroupW - 8 - HOOK_W + CELL_PAD}
            y={ex + 37}
          >
            {t.hook[s.stop.hook]}
          </text>
          {s.stop.signals.length > 0 && (
            <text className="stage-sd-signal" x={l.pad + 8} y={ex + 62}>
              {t.signals + s.stop.signals.join(", ")}
            </text>
          )}
          <Timer s={s} l={l} y={l.timerStack ? ex + l.cgroupH + TIMER_GAP : ex} locale={locale} />
        </g>
      )}

      {/* 저널 */}
      <text className="stage-sd-head" x={l.pad} y={jt + 12}>
        {t.journal}
      </text>
      {rows.length === 0 ? (
        <text className="stage-sd-label" x={l.pad} y={jt + 30}>
          {t.noJournal}
        </text>
      ) : (
        rows.map((r, k) => (
          <text
            key={k}
            className="stage-sd-journal"
            x={journalX(l, r)}
            y={jt + 30 + k * l.journalRowH}
          >
            {r.text}
          </text>
        ))
      )}
    </svg>
  );
}

/** 멈춤 기다림: 이름표, 지난 시간 / TimeoutStopSec=, 막대 (넘으면 빨강) */
export function timerX(l: SystemdLayout): { x: number; w: number } {
  return l.timerStack
    ? { x: l.pad, w: l.w - l.pad * 2 }
    : { x: l.pad + l.cgroupW + 16, w: l.w - l.pad - (l.pad + l.cgroupW + 16) };
}

export function timerValue(s: SystemdState): string {
  if (!s.stop || s.stop.elapsed === null) return "-";
  return `${s.stop.elapsed.toFixed(3)}s / ${s.stop.timeoutSec}s`;
}

function Timer({
  s,
  l,
  y,
  locale,
}: {
  s: SystemdState;
  l: SystemdLayout;
  y: number;
  locale: Locale;
}) {
  if (!s.stop) return null;
  const { x, w } = timerX(l);
  const e = s.stop.elapsed;
  const ratio = e === null ? 0 : Math.min(1, e / s.stop.timeoutSec);
  const over = e !== null && e >= s.stop.timeoutSec;
  return (
    <g>
      <text className="stage-sd-label" x={x} y={y + 15}>
        {SYSTEMD_SCENE_TEXT[locale].timer(s.stop.timeoutSec)}
      </text>
      <text className="stage-sd-cell-text stage-sd-end" x={x + w} y={y + 15}>
        {timerValue(s)}
      </text>
      <rect className="stage-sd-timer-track" x={x} y={y + 24} width={w} height={10} />
      {e !== null && (
        <rect
          className={`stage-sd-timer-fill${over ? " stage-sd-timer-fill--over" : ""}`}
          x={x}
          y={y + 24}
          width={Math.max(2, w * ratio)}
          height={10}
        />
      )}
    </g>
  );
}

export function SystemdDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: SystemdScenario[] = ["boot", "restart", "stop"];
  const [si, setSi] = useState(useStillChoice());
  const [ti, setTi] = useState(useStillChoice(1));
  const scenario = scenarios[si];
  const setting = STOP_SETTINGS[ti];
  const frames = useMemo(
    () => systemdFrames(scenario, setting, locale),
    [scenario, setting, locale],
  );
  return (
    <StepPlayer
      key={scenario === "stop" ? `stop-${setting}` : scenario}
      title={SYSTEMD_SCENE_TEXT[locale].heading}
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
          {scenario === "stop" && (
            <>
              <span className="anim__option-label">{SETTING_GROUP_LABEL[locale]}</span>
              <div
                className="sh-segment"
                role="radiogroup"
                aria-label={SETTING_GROUP_LABEL[locale]}
              >
                {STOP_SETTINGS.map((st, i) => (
                  <button
                    key={st}
                    type="button"
                    role="radio"
                    aria-checked={i === ti}
                    onClick={() => setTi(i)}
                  >
                    {keepText(SETTING_LABELS[locale][st])}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      }
    />
  );
}
