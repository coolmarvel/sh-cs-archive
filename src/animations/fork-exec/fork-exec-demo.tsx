"use client";

// fork, exec, wait 장면 (OS-019). 맨 위 호출 띠(방금 부른 호출, 부른 프로세스, 사건 칩, 반환값), 그 아래 프로세스 나무(상자마다 PID, 프로그램,
// 상태 칩, PPID 와 시나리오에 필요한 줄), 맨 아래 판(터미널과 out.txt, 상태 값 해석, 거둔 기록, out.txt 의 줄 수).
// 부모와 자식은 가로와 세로 선으로만 잇고, 새로 생기거나 바뀐 선은 accent. 호출한 프로세스는 stage-dl-lock--changed 테두리와 stage-dl-pc 막대,
// 좀비는 stage-sig-box--zombie, 아직 없거나 사라진 자리는 점선(stage-dl-state--timed). 바뀐 줄은 stage-dl-ran. 새 CSS 는 없다.
// 자바로 치면 Map<Integer, Proc> 을 디버거로 들여다본 화면이다.
import { useMemo, useState, type ReactNode } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  forkFrames,
  stateLine,
  type ForkScenario,
  type ForkState,
} from "./frames";
import {
  CHIP_H,
  FORK_SCENE_TEXT,
  LINE,
  STATE_CLASS,
  chipW,
  edgePoints,
  geometry,
  headParts,
  lineCells,
  opFooter,
  rowParts,
  statusParts,
  type Box,
  type Geometry,
} from "./layout";

interface SceneProps {
  s: ForkState;
  g: Geometry;
  locale: Locale;
}

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");

const Rect = ({ b, cls }: { b: Box; cls: string }) => (
  <rect className={cls} x={b.x} y={b.y} width={b.w} height={b.h} />
);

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

function OpStrip({ s, g, locale }: SceneProps) {
  const t = FORK_SCENE_TEXT[locale];
  const f = opFooter(s, locale, g);
  return (
    <g>
      <Rect b={g.op} cls="stage-pg-strip" />
      <text className={s.op ? mono(g) : "stage-dl-small"} x={g.op.x + 12} y={g.op.y + 19}>
        {s.op || t.idle}
      </text>
      <text className={mono(g)} x={f.who.x} y={f.who.y}>
        {f.who.text}
      </text>
      {f.chip ? <Chip x={f.chipX} y={f.chipY} label={f.chip.label} cls={f.chip.cls} /> : null}
      {f.ret ? (
        <>
          <text className="stage-dl-small" x={f.ret.label.x} y={f.ret.label.y}>
            {f.ret.label.text}
          </text>
          <text className={mono(g)} x={f.ret.value.x} y={f.ret.value.y}>
            {f.ret.value.text}
          </text>
        </>
      ) : null}
    </g>
  );
}

function Edges({ s, g }: { s: ForkState; g: Geometry }) {
  const slot = (pid: number) => s.slots.findIndex((x) => x.pid === pid);
  return (
    <g>
      {s.edges.map(([from, to]) => {
        const pts = edgePoints(g, slot(from), slot(to));
        const cls = s.changed.includes(`edge.${to}`)
          ? "stage-bt-link stage-bt-link--path"
          : "stage-bt-link";
        return (
          <g key={to}>
            {pts.slice(1).map(([x, y], i) => (
              <line key={i} className={cls} x1={pts[i][0]} y1={pts[i][1]} x2={x} y2={y} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function ProcBox({ s, g, locale, i }: SceneProps & { i: number }) {
  const t = FORK_SCENE_TEXT[locale];
  const slot = s.slots[i];
  const b = g.boxes[i];
  if (slot.phase !== "live")
    return (
      <g>
        <Rect b={b} cls="stage-dl-state--timed" />
        <text className="stage-dl-small" x={b.x + 8} y={b.y + 17}>
          {slot.phase === "gone" ? t.gone(slot.pid) : t.unborn}
        </text>
      </g>
    );
  const h = headParts(slot, locale, g, i);
  const acting = s.op !== "" && s.actor === slot.pid;
  const hot = (key: string) => s.changed.includes(`${slot.pid}.${key}`);
  return (
    <g>
      <Rect
        b={b}
        cls={
          slot.state === "Z"
            ? "stage-sig-box stage-sig-box--zombie"
            : acting
              ? "stage-dl-lock stage-dl-lock--changed"
              : "stage-dl-lock"
        }
      />
      {acting ? (
        <rect className="stage-dl-pc" x={b.x + 1} y={b.y + 1} width={b.w - 2} height={3} />
      ) : null}
      <text className="stage-pg-mono" x={h.x} y={h.y}>
        {h.pid}
      </text>
      {hot("prog") ? (
        <rect
          className="stage-dl-ran"
          x={h.progX - 4}
          y={h.y - 13}
          width={h.progEnd - h.progX + 8}
          height={17}
        />
      ) : null}
      <text className="stage-dl-lock-name" x={h.progX} y={h.y}>
        {slot.prog}
      </text>
      <Chip x={h.chip.x} y={h.chip.y} label={h.chip.label} cls={STATE_CLASS[slot.state]} />
      {rowParts(slot, locale, g, i).map((r) => (
        <g key={r.key}>
          {hot(r.key) ? <Rect b={r.box} cls="stage-dl-ran" /> : null}
          <text className="stage-dl-small" x={r.x} y={r.y}>
            {r.label}
          </text>
          <text className={mono(g)} x={r.valueX} y={r.y}>
            {r.value}
          </text>
        </g>
      ))}
    </g>
  );
}

const panelClass = (hot: boolean) =>
  hot ? "stage-dl-lock stage-dl-lock--changed" : "stage-dl-lock";

function ShellPanels({ s, g, locale }: SceneProps) {
  const t = FORK_SCENE_TEXT[locale];
  const [term, file] = g.panels;
  const line = (p: Box, i: number) => p.y + 26 + i * LINE + 13;
  return (
    <g>
      <Rect b={term} cls={panelClass(s.changed.includes("tty") || s.changed.includes("fg"))} />
      <text className="stage-dl-small" x={term.x + 8} y={term.y + 17}>
        {t.terminal}
      </text>
      <text className="stage-dl-small" x={term.x + term.w - 8} y={term.y + 17} textAnchor="end">
        {t.foreground(s.foreground)}
      </text>
      {s.tty.map((l, i) => (
        <text key={i} className={mono(g)} x={term.x + 8} y={line(term, i)}>
          {l}
        </text>
      ))}
      <Rect
        b={file}
        cls={s.out === null ? "stage-dl-state--timed" : panelClass(s.changed.includes("out"))}
      />
      <text className="stage-dl-small" x={file.x + 8} y={file.y + 17}>
        {s.out === null ? `out.txt: ${t.noFile}` : "out.txt"}
      </text>
      {(s.out ?? []).map((l, i) => (
        <text key={i} className={mono(g)} x={file.x + 8} y={line(file, i)}>
          {l}
        </text>
      ))}
    </g>
  );
}

function StatusPanel({ s, g, locale }: SceneProps) {
  const t = FORK_SCENE_TEXT[locale];
  const p = g.panels[0];
  const d = statusParts(s, locale, g);
  const hot = s.changed.includes("st");
  return (
    <g>
      <Rect b={p} cls={panelClass(hot)} />
      <text className="stage-dl-small" x={d.x} y={p.y + 17}>
        {d.title}
      </text>
      {[d.high, d.low].map((c) => (
        <g key={c.label}>
          <text className="stage-dl-small" x={c.x} y={c.cell.y + 14}>
            {c.label}
          </text>
          <Rect
            b={c.cell}
            cls={s.st === null ? "stage-dl-state--timed" : hot ? "stage-dl-ran" : "stage-dl-panel"}
          />
          <text className="stage-pg-cell" x={c.cell.x + c.cell.w / 2} y={c.cell.y + 15}>
            {c.value}
          </text>
        </g>
      ))}
      {d.chip ? (
        <>
          <Chip x={d.x} y={d.y2} label={d.chip.label} cls={d.chip.cls} />
          <text className={mono(g)} x={d.x + chipW(d.chip.label) + 10} y={d.y2 + 14}>
            {d.chip.text}
          </text>
        </>
      ) : (
        <text className="stage-dl-small" x={d.x} y={d.y2 + 14}>
          {t.noStatus}
        </text>
      )}
    </g>
  );
}

function ReapedPanel({ s, g, locale }: SceneProps) {
  const t = FORK_SCENE_TEXT[locale];
  const p = g.panels[0];
  const lines = s.reaped.map(([who, by]) => t.reapedBy(who, by));
  return (
    <g>
      <Rect b={p} cls={panelClass(s.changed.includes("reaped"))} />
      <text className="stage-dl-small" x={p.x + 12} y={p.y + 17}>
        {t.reaped}
      </text>
      {(lines.length ? lines : [t.nobody]).map((l, i) => (
        <text
          key={i}
          className={lines.length ? mono(g) : "stage-dl-small"}
          x={p.x + 12}
          y={p.y + 26 + i * LINE + 13}
        >
          {l}
        </text>
      ))}
    </g>
  );
}

function LinesPanel({ s, g, locale }: SceneProps) {
  const p = g.panels[0];
  const n = s.out?.length ?? 0;
  const hot = s.changed.includes("out");
  return (
    <g>
      <Rect b={p} cls={panelClass(hot)} />
      <text className="stage-dl-small" x={p.x + 12} y={p.y + 17}>
        {`out.txt: ${FORK_SCENE_TEXT[locale].lines(n)}`}
      </text>
      {lineCells(g).map((c, i) => (
        <g key={i}>
          <Rect
            b={c}
            cls={
              i >= n
                ? "stage-dl-state--timed"
                : hot && i === n - 1
                  ? "stage-dl-ran"
                  : "stage-dl-panel"
            }
          />
          {i < n ? (
            <text className="stage-pg-cell" x={c.x + c.w / 2} y={c.y + 16}>
              {s.out![i]}
            </text>
          ) : null}
        </g>
      ))}
    </g>
  );
}

const PANEL: Record<ForkScenario, (p: SceneProps) => ReactNode> = {
  shell: ShellPanels,
  wait: StatusPanel,
  daemon: ReapedPanel,
  twice: LinesPanel,
};

function ForkStage({ s, g, locale, className }: SceneProps & { className: string }) {
  const Panel = PANEL[s.scenario];
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      <OpStrip s={s} g={g} locale={locale} />
      <Edges s={s} g={g} />
      {s.slots.map((slot, i) => (
        <ProcBox key={slot.pid} s={s} g={g} locale={locale} i={i} />
      ))}
      <Panel s={s} g={g} locale={locale} />
    </svg>
  );
}

export function ForkExecDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice(0));
  const scenario: ForkScenario = SCENARIOS[preset];
  const frames = useMemo(() => forkFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false), [scenario]);
  const gn = useMemo(() => geometry(scenario, true), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? FORK_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <ForkStage s={frame.state} g={gw} locale={locale} className="stage-only-wide" />
          <ForkStage
            s={frame.state}
            g={gn}
            locale={locale}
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
