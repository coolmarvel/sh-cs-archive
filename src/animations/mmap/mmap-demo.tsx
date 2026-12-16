"use client";

// 메모리 매핑 장면 (OS-017). 맨 위 호출 띠(지금 실행한 C 코드, 프로세스, 사건 칩, 읽은 값), 그 아래 프로세스 상자(매핑의 권한과 파일,
// 페이지마다 주소, 권한, 표 칸), 물리 프레임 상자(페이지 캐시, 익명, 0 페이지, 빈 프레임은 점선), 디스크의 파일, 맨 아래 누적 부재 띠.
// 넓은 배치는 표 칸에서 프레임으로, 캐시 프레임에서 디스크 페이지로 선을 긋고, 폭 400 의 좁은 배치는 상자를 위아래로 쌓고 칸 글자(F0)로만 잇는다(ADR-0008).
// 바뀐 상자와 칸은 stage-dl-lock--changed, 바뀐 내용은 stage-dl-ran, 지금 접근한 칸은 stage-dl-pc 막대와 accent 선. 부재와 복사,
// 더러움은 흰 글자 칩(DESIGN 17.4). 자바로 치면 JVM 밖에서 MappedByteBuffer 아래를 들여다본 디버거 화면이다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  mmapFrames,
  stateLine,
  type MmapScenario,
  type MmapState,
} from "./frames";
import {
  CHIP_H,
  FRAME_H,
  LINE,
  MMAP_SCENE_TEXT,
  chipW,
  countParts,
  dataCell,
  diskCell,
  diskHeader,
  footerPlaces,
  frameParts,
  geometry,
  permText,
  procHeader,
  pteRow,
  pteText,
  wrapCode,
  type Box,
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

const Bar = ({ b }: { b: Box }) => (
  <rect className="stage-dl-pc" x={b.x + 3} y={b.y + b.h - 4} width={b.w - 6} height={3} />
);

function OpStrip({ s, g, locale }: { s: MmapState; g: Geometry; locale: Locale }) {
  const lines = s.op ? wrapCode(s.op.code, g.op.w - 24, g.px) : [];
  const f = footerPlaces(s, locale, g);
  const footY = g.op.y + 5 + LINE * g.codeLines + 13;
  return (
    <g>
      <rect className="stage-dl-panel" x={g.op.x} y={g.op.y} width={g.op.w} height={g.op.h} />
      {lines.length === 0 ? (
        <text className="stage-dl-small" x={g.op.x + 12} y={g.op.y + 18}>
          {MMAP_SCENE_TEXT[locale].idle}
        </text>
      ) : (
        lines.map((line, i) => (
          <text key={i} className={mono(g)} x={g.op.x + 12} y={g.op.y + 5 + LINE * i + 13}>
            {line}
          </text>
        ))
      )}
      {f.who ? (
        <text className="stage-dl-small" x={f.whoX} y={footY}>
          {f.who}
        </text>
      ) : null}
      {f.chips.map((c, i) => (
        <Chip key={c.label} x={f.chipXs[i]} y={footY - 14} label={c.label} cls={c.cls} />
      ))}
      {f.value ? (
        <text className={mono(g)} x={f.valueX} y={footY}>
          {f.value}
        </text>
      ) : null}
    </g>
  );
}

function ProcBox({ s, g, i, locale }: { s: MmapState; g: Geometry; i: number; locale: Locale }) {
  const p = s.procs[i];
  const box = g.procs[i];
  if (!p) {
    // 아직 없는 자식: 자리만 점선으로
    return (
      <g>
        <rect className="stage-dl-state--timed" x={box.x} y={box.y} width={box.w} height={box.h} />
        <text className="stage-dl-small" x={box.x + 10} y={box.y + 17}>
          {MMAP_SCENE_TEXT[locale].unborn}
        </text>
      </g>
    );
  }
  const h = procHeader(p, locale, box);
  const changed = s.changed.includes(`vma${i}`) || s.changed.includes(`proc${i}`);
  return (
    <g>
      <rect
        className={changed ? "stage-dl-lock stage-dl-lock--changed" : "stage-dl-lock"}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
      />
      <text className="stage-dl-lock-name" x={h.titleX} y={h.baseline}>
        {h.title}
      </text>
      <text className={p.vma ? mono(g) : "stage-dl-small"} x={h.vmaX} y={h.baseline}>
        {h.vma}
      </text>
      {p.ptes.map((pte, k) => {
        const r = pteRow(box, k);
        const hot = s.changed.includes(`pte${i}.${k}`);
        const focus = s.focus?.proc === i && s.focus.page === k;
        return (
          <g key={k}>
            <text className="stage-dl-small" x={r.labelX} y={r.baseline}>
              {MMAP_SCENE_TEXT[locale].page(k)}
            </text>
            <text className="stage-dl-small" x={r.permX} y={r.baseline}>
              {permText(pte, locale)}
            </text>
            <rect
              className={
                !pte.present
                  ? "stage-dl-state--timed"
                  : hot
                    ? "stage-dl-lock stage-dl-lock--changed"
                    : "stage-dl-lock"
              }
              x={r.cell.x}
              y={r.cell.y}
              width={r.cell.w}
              height={r.cell.h}
            />
            <text className="stage-pg-cell" x={r.cell.x + r.cell.w / 2} y={r.baseline}>
              {pteText(pte)}
            </text>
            {focus ? <Bar b={r.cell} /> : null}
          </g>
        );
      })}
    </g>
  );
}

function FrameBox({
  s,
  prev,
  g,
  i,
  locale,
}: {
  s: MmapState;
  prev: MmapState | null;
  g: Geometry;
  i: number;
  locale: Locale;
}) {
  const f = s.frames[i];
  const b = g.frames[i];
  const parts = frameParts(f, locale, b);
  const hot = s.changed.includes(`frame:${f.id}`);
  const before = prev?.frames[i];
  const dataChanged =
    hot && before !== undefined && (before.data !== f.data || before.kind !== f.kind);
  const cell = dataCell(b);
  const free = f.kind === "free";
  return (
    <g>
      <rect
        className={
          free
            ? "stage-dl-state--timed"
            : hot
              ? "stage-dl-lock stage-dl-lock--changed"
              : "stage-dl-lock"
        }
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      <text className="stage-dl-lock-name" x={parts.idX} y={parts.top}>
        {f.id}
      </text>
      <text className="stage-dl-small" x={parts.kindX} y={parts.top}>
        {parts.kind}
      </text>
      {parts.maps ? (
        <text className="stage-dl-small" x={parts.idX} y={parts.bottom}>
          {parts.maps}
        </text>
      ) : null}
      {parts.dirty ? (
        <Chip x={parts.chipX} y={parts.chipY} label={parts.dirty} cls="stage-iso-chip--waiting" />
      ) : null}
      {free ? null : (
        <>
          <rect
            className={dataChanged ? "stage-dl-ran" : "stage-dl-panel"}
            x={cell.x}
            y={cell.y}
            width={cell.w}
            height={cell.h}
          />
          <text className="stage-pg-cell" x={cell.x + cell.w / 2} y={cell.y + 17}>
            {f.data}
          </text>
        </>
      )}
    </g>
  );
}

function DiskBox({ s, g, locale }: { s: MmapState; g: Geometry; locale: Locale }) {
  if (!g.disk) return null;
  const d = g.disk;
  const h = diskHeader(g, locale);
  return (
    <g>
      <rect className="stage-dl-lock" x={d.x} y={d.y} width={d.w} height={d.h} />
      <text className="stage-dl-small" x={h.x} y={h.baseline}>
        {h.label}
      </text>
      <text className={mono(g)} x={h.fileX} y={h.baseline}>
        data.bin
      </text>
      {s.disk.map((v, i) => {
        const c = diskCell(g, i);
        const hot = s.changed.includes(`disk${i}`);
        return (
          <g key={i}>
            <text className="stage-dl-small" x={c.labelX} y={c.baseline}>
              {MMAP_SCENE_TEXT[locale].diskPage(i)}
            </text>
            <rect
              className={hot ? "stage-dl-ran" : "stage-dl-panel"}
              x={c.cell.x}
              y={c.cell.y}
              width={c.cell.w}
              height={c.cell.h}
            />
            <text className="stage-pg-cell" x={c.cell.x + c.cell.w / 2} y={c.cell.y + 17}>
              {v}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** 넓은 배치의 선: 표 칸에서 프레임으로, 캐시 프레임에서 디스크 페이지로 */
function Links({ s, g }: { s: MmapState; g: Geometry }) {
  if (g.narrow) return null;
  const frameIndex = new Map(s.frames.map((f, i) => [f.id, i]));
  const lines: { key: string; x1: number; y1: number; x2: number; y2: number; path: boolean }[] =
    [];
  s.procs.forEach((p, i) =>
    p.ptes.forEach((pte, k) => {
      if (!pte.present) return;
      const r = pteRow(g.procs[i], k);
      const b = g.frames[frameIndex.get(pte.frame!)!];
      lines.push({
        key: `p${i}.${k}`,
        x1: r.cell.x + r.cell.w,
        y1: r.cell.y + r.cell.h / 2,
        x2: b.x,
        y2: b.y + FRAME_H / 2,
        path: s.focus?.proc === i && s.focus.page === k,
      });
    }),
  );
  if (g.disk)
    s.frames.forEach((f, i) => {
      if (f.kind !== "cache") return;
      const b = g.frames[i];
      const c = diskCell(g, f.filePage!);
      lines.push({
        key: `d${f.id}`,
        x1: b.x + b.w,
        y1: b.y + FRAME_H / 2,
        x2: g.disk!.x,
        y2: c.cell.y + c.cell.h / 2,
        path: false,
      });
    });
  return (
    <g>
      {lines.map((l) => (
        <line
          key={l.key}
          className={l.path ? "stage-bt-link stage-bt-link--path" : "stage-bt-link"}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
        />
      ))}
    </g>
  );
}

function Counts({ s, g, locale }: { s: MmapState; g: Geometry; locale: Locale }) {
  const parts = countParts(s, locale, g);
  return (
    <g>
      <rect
        className="stage-pg-strip"
        x={g.counts.x}
        y={g.counts.y}
        width={g.counts.w}
        height={g.counts.h}
      />
      {parts.map((c) => {
        const hot = s.changed.includes(`minor${c.proc}`) || s.changed.includes(`major${c.proc}`);
        const y = g.counts.y + 5 + LINE * c.line + 13;
        return (
          <g key={c.proc}>
            {hot ? (
              <rect
                className="stage-dl-ran"
                x={c.x - 4}
                y={y - 13}
                width={c.end - c.x + 8}
                height={17}
              />
            ) : null}
            <text className={mono(g)} x={c.x} y={y}>
              {c.text}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function MmapStage({
  s,
  prev,
  g,
  locale,
  className,
}: {
  s: MmapState;
  prev: MmapState | null;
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
      <OpStrip s={s} g={g} locale={locale} />
      <Links s={s} g={g} />
      {g.procs.map((_, i) => (
        <ProcBox key={i} s={s} g={g} i={i} locale={locale} />
      ))}
      {s.frames.map((f, i) => (
        <FrameBox key={f.id} s={s} prev={prev} g={g} i={i} locale={locale} />
      ))}
      <DiskBox s={s} g={g} locale={locale} />
      <Counts s={s} g={g} locale={locale} />
    </svg>
  );
}

export function MmapDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: MmapScenario = SCENARIOS[preset];
  const frames = useMemo(() => mmapFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false), [scenario]);
  const gn = useMemo(() => geometry(scenario, true), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? MMAP_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <MmapStage
              s={frame.state}
              prev={prev}
              g={gw}
              locale={locale}
              className="stage-only-wide"
            />
            <MmapStage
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
