"use client";

// 페이징과 주소 변환 장면 (OS-015). 맨 위 접근 줄(명령 칩, 가상 주소, 1단계 번호, 2단계 번호, 위치 칸 -> 물리 프레임,
// 위치 칸, 단계 칩), CPU 상자(프로세스 칩, CR3, PCID), TLB 상자, 1단계 표와 2단계 표(차 있는 칸과 지금 읽는 칸),
// 메모리 영역(maps 처럼)과 상주 페이지 수, 페이지 부재 상자(오류 코드 칩, 비트 셋, SIGSEGV 칩), 맨 아래 누적 수 띠.
// 이번 단계에 바뀐 칸은 stage-dl-ran 줄과 stage-dl-lock--changed 상자, 지금 읽는 표 칸은 상자 왼쪽 바깥의 stage-dl-pc 막대.
// 위험, 성공, 경고는 칩 바탕색과 흰 글자로만 쓴다(DESIGN 17.4). 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  hex,
  pagingFrames,
  stateLine,
  type PageTable,
  type PagingScenario,
  type PagingState,
} from "./frames";
import {
  CHIP_H,
  PAGING_SCENE_TEXT,
  ROW,
  accessCells,
  accessPlaces,
  bitsText,
  chipW,
  countLines,
  faultCode,
  narrow,
  stageClass,
  tableRows,
  tableXs,
  tlbCells,
  tlbXs,
  vmaText,
  wide,
  type Box,
  type Geometry,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");
const rowY = (box: Box, i: number) => box.y + 22 + ROW + (i + 1) * ROW - 4;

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

function Frame({ box, title, changed }: { box: Box; title: string; changed?: boolean }) {
  return (
    <>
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
    </>
  );
}

/** 줄 강조: 이번 단계에 바뀐 줄은 옅은 바탕과 테두리, 지금 읽는 줄은 왼쪽 막대 */
function RowMarks({ box, i, fresh, look }: { box: Box; i: number; fresh: boolean; look: boolean }) {
  const y = rowY(box, i) - 12;
  return (
    <>
      {fresh ? (
        <rect className="stage-dl-ran" x={box.x + 3} y={y} width={box.w - 6} height={ROW} />
      ) : null}
      {/* 지금 읽는 줄의 막대는 상자 바깥 틈에 세워, 바뀐 줄의 테두리와 겹쳐도 보이게 한다 */}
      {look ? <rect className="stage-dl-pc" x={box.x - 6} y={y} width={4} height={ROW} /> : null}
    </>
  );
}

function AccessRow({ s, g, locale }: { s: PagingState; g: Geometry; locale: Locale }) {
  const t = PAGING_SCENE_TEXT[locale];
  const cells = accessCells(s);
  const stage = t.stage[s.stage];
  const sw = chipW(stage);
  const sx = g.stageAt.right ? g.stageAt.x - sw : g.stageAt.x;
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.access.x}
        y={g.access.y}
        width={g.access.w}
        height={g.access.h}
      />
      {s.access && cells ? (
        (() => {
          const p = accessPlaces(g, s.access.op);
          return (
            <g>
              <Chip
                x={p.opX}
                y={g.cellY + 2}
                label={s.access.op}
                cls={s.access.op === "write" ? "stage-iso-chip--waiting" : "stage-iso-chip--active"}
                changed={s.changed.includes("access")}
              />
              <text className={mono(g)} x={p.addrX} y={g.cellY + 16}>
                {`0x${hex(s.access.va, 4)}`}
              </text>
              {cells.map((c, i) => (
                <g key={i}>
                  <text className="stage-pg-label" x={p.cells[i] + g.cellW / 2} y={g.cellY - 6}>
                    {t.labels[i]}
                  </text>
                  <rect
                    className={`stage-dl-lock${
                      (i < 3 && s.changed.includes("access")) ||
                      (i >= 3 && s.changed.includes("pa"))
                        ? " stage-dl-lock--changed"
                        : ""
                    }`}
                    x={p.cells[i]}
                    y={g.cellY}
                    width={g.cellW}
                    height={g.cellH}
                  />
                  <text className="stage-pg-cell" x={p.cells[i] + g.cellW / 2} y={g.cellY + 17}>
                    {c}
                  </text>
                </g>
              ))}
              <text className={mono(g)} x={p.arrowX} y={g.cellY + 16}>
                {"->"}
              </text>
            </g>
          );
        })()
      ) : (
        <text className="stage-dl-small" x={g.access.x + 8} y={g.cellY + 16}>
          {t.noAccess}
        </text>
      )}
      <Chip
        x={sx}
        y={g.stageAt.y}
        label={stage}
        cls={stageClass(s.stage)}
        changed={s.changed.includes("signal")}
      />
    </g>
  );
}

function TableBox({
  s,
  g,
  box,
  table,
  level,
  locale,
}: {
  s: PagingState;
  g: Geometry;
  box: Box;
  table: PageTable | null;
  level: 1 | 2;
  locale: Locale;
}) {
  const t = PAGING_SCENE_TEXT[locale];
  if (!table)
    return (
      <g>
        <Frame box={box} title={t.noL2} />
        <text className="stage-dl-small" x={box.x + 8} y={box.y + 22 + 12}>
          {t.unused}
        </text>
      </g>
    );
  const [x0, x1, x2] = tableXs(box, g.px);
  const rows = tableRows(table, s);
  const failed = s.look && !s.look.ok && (s.stage === "fault" || s.stage === "segv");
  return (
    <g>
      <Frame box={box} title={t.table(level, table.frame)} />
      {t.tableHead.map((h, i) => (
        <text key={h} className="stage-dl-small" x={[x0, x1, x2][i]} y={box.y + 22 + 12}>
          {h}
        </text>
      ))}
      {rows.map((r, i) => {
        const y = rowY(box, i);
        const fresh = s.changed.includes(`l${level}-${r.index}`);
        const label = s.fault?.protection ? t.rowChip.denied : t.rowChip.missing;
        return (
          <g key={r.index}>
            <RowMarks box={box} i={i} fresh={fresh} look={r.look} />
            <text className={mono(g)} x={x0} y={y}>
              {hex(r.index, 1)}
            </text>
            <text className={mono(g)} x={x1} y={y}>
              {r.entry ? hex(r.entry.frame, 2) : "-"}
            </text>
            <text className={mono(g)} x={x2} y={y}>
              {bitsText(r.entry)}
            </text>
            {r.look && failed ? (
              <Chip
                x={box.x + box.w - 8 - chipW(label)}
                y={y - 14}
                label={label}
                cls="stage-iso-chip--error"
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function PagingStage({
  state: s,
  locale,
  g,
  className,
}: {
  state: PagingState;
  locale: Locale;
  g: Geometry;
  className: string;
}) {
  const t = PAGING_SCENE_TEXT[locale];
  const proc = t.proc(s.proc);
  const tx = tlbXs(g.tlb, g.px);
  const lines = countLines(s, locale, g);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      <AccessRow s={s} g={g} locale={locale} />

      <Frame box={g.cpu} title={t.cpu} changed={s.changed.includes("cr3")} />
      <Chip
        x={g.cpu.x + g.cpu.w - 8 - chipW(proc)}
        y={g.cpu.y + 4}
        label={proc}
        cls="stage-iso-chip--active"
        changed={s.changed.includes("cr3")}
      />
      <text className={mono(g)} x={g.cpu.x + 8} y={rowY(g.cpu, 0)}>
        {`CR3   0x${hex(s.cr3, 2)}`}
      </text>
      <text className={mono(g)} x={g.cpu.x + 8} y={rowY(g.cpu, 1)}>
        {`PCID  ${s.pcid}`}
      </text>

      <Frame box={g.tlb} title={t.tlb} changed={s.changed.includes("tlb")} />
      {t.tlbHead.map((h, i) => (
        <text key={h} className="stage-dl-small" x={tx[i]} y={g.tlb.y + 22 + 12}>
          {h}
        </text>
      ))}
      {s.tlb.length === 0 ? (
        <text className="stage-dl-small" x={g.tlb.x + 8} y={rowY(g.tlb, 0)}>
          {t.empty}
        </text>
      ) : null}
      {s.tlb.map((e, i) => (
        <g key={`${e.pcid}-${e.vpn}`}>
          <RowMarks box={g.tlb} i={i} fresh={s.changed.includes(`tlb${i}`)} look={false} />
          {tlbCells(e).map((c, k) => (
            <text key={k} className={mono(g)} x={tx[k]} y={rowY(g.tlb, i)}>
              {c}
            </text>
          ))}
        </g>
      ))}

      <TableBox s={s} g={g} box={g.l1} table={s.l1} level={1} locale={locale} />
      <TableBox s={s} g={g} box={g.l2} table={s.l2} level={2} locale={locale} />

      <Frame box={g.vma} title={t.vma} />
      {s.vmas.map((v, i) => (
        <g key={v.start}>
          <RowMarks box={g.vma} i={i - 1} fresh={s.changed.includes(`vma${i}`)} look={false} />
          <text className={mono(g)} x={g.vma.x + 8} y={rowY(g.vma, i - 1)}>
            {vmaText(v)}
          </text>
        </g>
      ))}
      <RowMarks box={g.vma} i={3} fresh={s.changed.includes("rss")} look={false} />
      <text className="stage-dl-small" x={g.vma.x + 8} y={rowY(g.vma, 3)}>
        {t.rss(s.rss)}
      </text>

      <Frame box={g.fault} title={t.fault} changed={s.changed.includes("fault")} />
      {s.fault ? (
        <g>
          <Chip
            x={g.fault.x + 8}
            y={g.fault.y + 22}
            label={t.code(faultCode(s.fault))}
            cls="stage-iso-chip--error"
            changed={s.changed.includes("fault")}
          />
          {s.signal ? (
            <Chip
              x={g.fault.x + 8 + chipW(t.code(faultCode(s.fault))) + 6}
              y={g.fault.y + 22}
              label={s.signal}
              cls="stage-iso-chip--error"
              changed={s.changed.includes("signal")}
            />
          ) : null}
          {t.bits(s.fault).map((b, i) => (
            <text
              key={i}
              className="stage-dl-small"
              x={g.fault.x + 8}
              y={g.fault.y + 22 + CHIP_H + 4 + (i + 1) * ROW - 3}
            >
              {b}
            </text>
          ))}
        </g>
      ) : (
        <text className="stage-dl-small" x={g.fault.x + 8} y={g.fault.y + 22 + 12}>
          {t.noFault}
        </text>
      )}

      <rect
        className="stage-pg-strip"
        x={g.counts.x}
        y={g.counts.y}
        width={g.counts.w}
        height={g.counts.h}
      />
      {lines.map((l, i) => (
        <text
          key={i}
          className={`${mono(g)} stage-pg-counts`}
          x={g.counts.x + 10}
          y={g.counts.y + 5 + (i + 1) * ROW - 4}
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

export function PagingDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: PagingScenario = SCENARIOS[preset];
  const frames = useMemo(() => pagingFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(), []);
  const gn = useMemo(() => narrow(), []);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? PAGING_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <PagingStage state={frame.state} locale={locale} g={gw} className="stage-only-wide" />
          <PagingStage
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
