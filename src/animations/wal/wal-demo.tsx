"use client";

// WAL 과 장애 복구 장면 (DB-007). 맨 위 트랜잭션 칩(실행 중 accent, 기다림 warning, 커밋됨 success, 사라짐 danger, 흰 글자),
// 메모리 칸(서버 칩, 공유 버퍼의 0번 블록, WAL 버퍼, WAL 위치)과 디스크 칸(데이터 파일의 0번 블록, WAL 파일, pg_control),
// 맨 아래 서버 로그 띠. 이번 단계에 바뀐 상자는 stage-dl-lock--changed, 새 기록 줄은 stage-dl-ran 테두리,
// 복구가 지금 다시 하는 기록은 왼쪽 stage-dl-pc 막대. 넓은 배치와 좁은 배치(400)를 함께 그린다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  stateLine,
  walFrames,
  type Page,
  type WalRecord,
  type WalScenario,
  type WalState,
} from "./frames";
import {
  CHIP_H,
  ROW,
  WAL_SCENE_TEXT,
  chipW,
  controlLines,
  logLines,
  narrow,
  pageLsn,
  positionLines,
  recordCells,
  recordXs,
  rowText,
  serverClass,
  txClass,
  txLabel,
  txPlaces,
  walRows,
  wide,
  type Box,
  type Geometry,
} from "./layout";

const mono = (g: Geometry) =>
  g.narrow ? "stage-wal-mono stage-wal-mono--small" : "stage-wal-mono";

function Chip({
  x,
  y,
  label,
  cls,
  changed,
}: {
  x: number;
  y: number;
  label: string;
  cls: string;
  changed?: boolean;
}) {
  const w = chipW(label);
  return (
    <g>
      <rect
        className={`stage-iso-chip ${cls}${changed ? " stage-dl-changed" : ""}`}
        x={x}
        y={y}
        width={w}
        height={CHIP_H}
      />
      <text className="stage-iso-chip-label" x={x + w / 2} y={y + 14}>
        {label}
      </text>
    </g>
  );
}

function PageBox({
  g,
  box,
  title,
  page,
  empty,
  dirty,
  changed,
  locale,
}: {
  g: Geometry;
  box: Box;
  title: string;
  page: Page | null;
  empty: string;
  dirty: boolean;
  changed: boolean;
  locale: Locale;
}) {
  const t = WAL_SCENE_TEXT[locale];
  const zero = page !== null && page.rows.length === 0 && page.lsn === 0;
  return (
    <g>
      <rect
        className={`stage-dl-lock${page === null ? " stage-wal-box--empty" : ""}${changed ? " stage-dl-lock--changed" : ""}`}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
      />
      <text className="stage-dl-small" x={box.x + 8} y={box.y + 16}>
        {title}
      </text>
      {page === null || zero ? (
        <text className="stage-dl-small" x={box.x + 8} y={box.y + 22 + ROW + 4}>
          {page === null ? empty : t.zeroPage}
        </text>
      ) : (
        <g>
          <text className="stage-wal-dim" x={box.x + 8} y={box.y + 22 + 12}>
            {pageLsn(page)}
          </text>
          {dirty ? (
            <Chip
              x={box.x + box.w - 8 - chipW("dirty")}
              y={box.y + 22}
              label="dirty"
              cls="stage-iso-chip--waiting"
            />
          ) : null}
          {page.rows.map((r, i) => (
            <text
              key={r.id}
              className={mono(g)}
              x={box.x + 8}
              y={box.y + 22 + ROW + 6 + (i + 1) * ROW - 4}
            >
              {rowText(r)}
            </text>
          ))}
        </g>
      )}
    </g>
  );
}

function WalBox({
  g,
  box,
  title,
  rows,
  s,
  empty,
}: {
  g: Geometry;
  box: Box;
  title: string;
  rows: WalRecord[];
  s: WalState;
  empty: string;
}) {
  const [xLsn, xKind, xXid] = recordXs(box, g.px);
  return (
    <g>
      <rect className="stage-dl-lock" x={box.x} y={box.y} width={box.w} height={box.h} />
      <text className="stage-dl-small" x={box.x + 8} y={box.y + 16}>
        {title}
      </text>
      {rows.length === 0 ? (
        <text className="stage-dl-small" x={box.x + 8} y={box.y + 22 + ROW - 4}>
          {empty}
        </text>
      ) : null}
      {rows.map((r, i) => {
        const y = box.y + 22 + (i + 1) * ROW - 4;
        const [lsn, kind, xid] = recordCells(r, g.narrow);
        const fresh = s.changed.includes(`rec${r.lsn}`);
        const replay = s.replay === r.lsn;
        return (
          <g key={r.lsn}>
            {fresh ? (
              <rect
                className="stage-dl-ran"
                x={box.x + 3}
                y={y - 12}
                width={box.w - 6}
                height={ROW}
              />
            ) : null}
            {replay ? (
              <rect className="stage-dl-pc" x={box.x + 2} y={y - 12} width={3} height={ROW} />
            ) : null}
            <text className="stage-wal-dim" x={xLsn} y={y}>
              {lsn}
            </text>
            <text className={mono(g)} x={xKind} y={y}>
              {kind}
            </text>
            <text className={`${mono(g)} stage-wal-end`} x={xXid} y={y}>
              {xid}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function LinesBox({
  g,
  box,
  title,
  lines,
  changed,
}: {
  g: Geometry;
  box: Box;
  title: string;
  lines: string[];
  changed: boolean;
}) {
  return (
    <g>
      <rect
        className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
      />
      <text className="stage-dl-small" x={box.x + 8} y={box.y + 16}>
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={i} className={mono(g)} x={box.x + 8} y={box.y + 22 + (i + 1) * ROW - 4}>
          {l}
        </text>
      ))}
    </g>
  );
}

function WalStage({
  state: s,
  locale,
  g,
  className,
}: {
  state: WalState;
  locale: Locale;
  g: Geometry;
  className: string;
}) {
  const t = WAL_SCENE_TEXT[locale];
  const rows = walRows(s);
  const places = txPlaces(s.txs, locale, g.txs);
  const m = g.memory;
  const d = g.disk;
  const serverLabel = t.server[s.server];
  const lines = logLines(s.log, g);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      {s.txs.length === 0 ? (
        <text className="stage-dl-small" x={g.txs.x} y={g.txs.y + 14}>
          {t.noTx}
        </text>
      ) : null}
      {s.txs.map((tx, i) => (
        <Chip
          key={tx.xid}
          x={places[i].x}
          y={places[i].y}
          label={txLabel(tx, locale)}
          cls={txClass(tx)}
          changed={s.changed.includes(`tx${tx.xid}`)}
        />
      ))}
      {[m, d].map((p, i) => (
        <g key={i}>
          <rect
            className="stage-dl-panel"
            x={p.panel.x}
            y={p.panel.y}
            width={p.panel.w}
            height={p.panel.h}
          />
          <text className="stage-dl-name" x={p.panel.x + 8} y={p.panel.y + 18}>
            {i === 0 ? t.memory : t.disk}
          </text>
        </g>
      ))}
      <Chip
        x={m.panel.x + m.panel.w - 8 - chipW(serverLabel)}
        y={m.panel.y + 4}
        label={serverLabel}
        cls={serverClass(s.server)}
        changed={s.changed.includes("server")}
      />
      <PageBox
        g={g}
        box={m.page}
        title={t.pageTitle}
        page={s.buffer}
        empty={t.empty}
        dirty={s.dirty}
        changed={s.changed.includes("buffer")}
        locale={locale}
      />
      <WalBox g={g} box={m.wal} title={t.walBuffer} rows={rows.memory} s={s} empty={t.empty} />
      <LinesBox
        g={g}
        box={m.foot}
        title={t.position}
        lines={positionLines(s, locale)}
        changed={s.changed.includes("lsn")}
      />
      <PageBox
        g={g}
        box={d.page}
        title={t.fileTitle}
        page={s.disk}
        empty={t.noBlock}
        dirty={false}
        changed={s.changed.includes("disk")}
        locale={locale}
      />
      <WalBox g={g} box={d.wal} title={t.walFile} rows={rows.disk} s={s} empty={t.empty} />
      <LinesBox
        g={g}
        box={d.foot}
        title={t.control}
        lines={controlLines(s)}
        changed={s.changed.includes("control")}
      />
      <rect className="stage-wal-log" x={g.log.x} y={g.log.y} width={g.log.w} height={g.log.h} />
      {lines.length === 0 ? (
        <text className="stage-dl-small" x={g.log.x + 10} y={g.log.y + 5 + ROW - 4}>
          {t.noLog}
        </text>
      ) : null}
      {lines.map((l, i) => (
        <text
          key={i}
          className="stage-wal-mono stage-wal-mono--small stage-wal-logtext"
          x={g.log.x + 10}
          y={g.log.y + 5 + (i + 1) * ROW - 4}
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

export function WalDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: WalScenario = SCENARIOS[preset];
  const frames = useMemo(() => walFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(), []);
  const gn = useMemo(() => narrow(), []);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? WAL_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <WalStage state={frame.state} locale={locale} g={gw} className="stage-only-wide" />
          <WalStage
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
