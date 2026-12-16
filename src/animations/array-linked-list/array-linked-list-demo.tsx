"use client";

// 배열과 연결 리스트 장면 (DSA-010). 맨 위 띠에 지금 부른 메서드와 돌려준 값 칩, 그 아래 구조마다 상자 하나.
// ArrayList: 붙어 있는 칸과 번호. LinkedList: 떨어진 노드와 next(위 선), prev(아래 선), 새 노드는 한 줄 아래. ArrayDeque: 칸과
// 마지막 칸에서 첫 칸으로 돌아오는 선, head 는 위, tail 은 아래. 칸과 노드는 동적 계획법 장면의 stage-dp-cell 을 함께 쓴다:
// 이번 단계 accent, 새 원소 success, 옮긴 뒤 남은 옛 값은 흐린 칸, 빈 칸은 점선. 새로 적은 링크는 stage-edge--active.
// 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008). 움직임은 없다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { SCENARIOS, SCENARIO_LABELS, listFrames, stateLine, type ListsState } from "./frames";
import {
  CHIP_H,
  LEGEND_BOX,
  SCENE_TEXT,
  afterLabel,
  arrayCounts,
  arrayRole,
  arrowPoints,
  cellMid,
  cellX,
  countPlaces,
  dequeOrder,
  geometry,
  legendPlaces,
  linkPaths,
  linkedCounts,
  loopPath,
  nodeLabels,
  nodeRole,
  resultPlace,
  ringCounts,
  ringRole,
  type Box,
  type CellRole,
  type Count,
  type Geometry,
  type Link,
  type Row,
} from "./layout";

const cellClass = (role: CellRole) =>
  `stage-dp-cell${role === "filled" ? "" : ` stage-dp-cell--${role}`}`;

function Cell({
  row,
  i,
  y = row.y,
  role,
  value,
}: {
  row: Row;
  i: number;
  y?: number;
  role: CellRole;
  value: string | null;
}) {
  const dim = role === "base" || role === "empty";
  return (
    <g>
      <rect className={cellClass(role)} x={cellX(row, i)} y={y} width={row.w} height={row.h} />
      {value === null ? null : (
        <text
          className={`stage-dp-value${dim ? " stage-dp-value--dim" : ""}`}
          x={cellMid(row, i)}
          y={y + row.h / 2 + 5}
        >
          {value}
        </text>
      )}
    </g>
  );
}

function Indexes({ row, n, y }: { row: Row; n: number; y: number }) {
  return Array.from({ length: n }, (_, i) => (
    <text key={i} className="stage-sort-index" x={cellMid(row, i)} y={y}>
      {i}
    </text>
  ));
}

/** 상자와 이름, 센 수. 앞 단계와 달라진 수는 stage-dl-ran 상자 */
function Panel({
  box,
  name,
  counts,
  before,
  narrow,
}: {
  box: Box;
  name: string;
  counts: Count[];
  before: Count[] | null;
  narrow: boolean;
}) {
  return (
    <g>
      <rect className="stage-dl-panel" x={box.x} y={box.y} width={box.w} height={box.h} />
      <text className="stage-dl-lock-name" x={box.x + 10} y={box.y + 19}>
        {name}
      </text>
      {countPlaces(counts, box, narrow).map((c, i) => (
        <g key={c.key}>
          <text className="stage-dl-small" x={c.lx} y={c.y}>
            {c.label}
          </text>
          {before && before[i].value !== c.value ? (
            <rect className="stage-dl-ran" x={c.vx - 3} y={c.y - 13} width={c.vw + 6} height={17} />
          ) : null}
          <text className="stage-pg-mono" x={c.vx} y={c.y}>
            {c.value}
          </text>
        </g>
      ))}
    </g>
  );
}

function LinkLine({ link, size }: { link: Link; size: number }) {
  return (
    <g>
      <path className={`stage-edge${link.fresh ? " stage-edge--active" : ""}`} d={link.d} />
      <polygon
        className={`stage-arrowhead${link.fresh ? " stage-arrowhead--active" : ""}`}
        points={arrowPoints(link, size)}
      />
    </g>
  );
}

interface PartProps {
  s: ListsState;
  prev: ListsState | null;
  g: Geometry;
  locale: Locale;
}

function ArrayPanel({ s, prev, g, locale }: PartProps) {
  const a = s.array!;
  const { box, row, indexY } = g.array!;
  const t = SCENE_TEXT[locale];
  return (
    <g>
      <Panel
        box={box}
        name="ArrayList"
        counts={arrayCounts(s, locale)}
        before={prev && arrayCounts(prev, locale)}
        narrow={g.narrow}
      />
      {a.cells.map((c, i) => (
        <Cell key={i} row={row} i={i} role={arrayRole(s, i)} value={c} />
      ))}
      <Indexes row={row} n={a.cells.length} y={indexY} />
      {g.grow ? (
        <g>
          <text className="stage-dl-small" x={box.x + 10} y={g.grow.oldY}>
            {a.old ? t.old : `${t.old}: ${t.none}`}
          </text>
          {a.old?.map((c, i) => (
            <Cell key={i} row={g.grow!.oldRow} i={i} role="base" value={c} />
          ))}
          <text className="stage-dl-small" x={box.x + 10} y={g.grow.addsY}>
            {t.adds}
          </text>
          {a.adds.map((x, i) => (
            <g key={x.item}>
              <text className="stage-sort-index" x={cellMid(row, i)} y={g.grow!.addsY + 17}>
                {x.item}
              </text>
              <text className="stage-dp-aux" x={cellMid(row, i)} y={g.grow!.addsY + 33}>
                {x.copied}
              </text>
            </g>
          ))}
        </g>
      ) : null}
    </g>
  );
}

function LinkedPanel({ s, prev, g, locale }: PartProps) {
  const l = s.linked!;
  const { box, row, lowY } = g.linked!;
  return (
    <g>
      <Panel
        box={box}
        name="LinkedList"
        counts={linkedCounts(s, locale)}
        before={prev && linkedCounts(prev, locale)}
        narrow={g.narrow}
      />
      {linkPaths(l, g).map((k) => (
        <LinkLine key={k.key} link={k} size={g.narrow ? 5 : 7} />
      ))}
      {l.nodes.map((n) => (
        <Cell
          key={n.id}
          row={row}
          i={n.col}
          y={n.low ? lowY : row.y}
          role={nodeRole(s, n)}
          value={n.item}
        />
      ))}
      {nodeLabels(s, g, locale).map((k) => (
        <text key={k.text} className="stage-sort-tag" x={k.x} y={k.y}>
          {k.text}
        </text>
      ))}
    </g>
  );
}

function RingPanel({ s, prev, g, locale }: PartProps) {
  const d = s.deque!;
  const { box, row, headY, indexY, tailY, orderY } = g.ring!;
  const t = SCENE_TEXT[locale];
  return (
    <g>
      <Panel
        box={box}
        name="ArrayDeque"
        counts={ringCounts(s, locale)}
        before={prev && ringCounts(prev, locale)}
        narrow={g.narrow}
      />
      <LinkLine link={loopPath(g, d.cells.length)} size={g.narrow ? 5 : 7} />
      {d.cells.map((c, i) => (
        <Cell key={i} row={row} i={i} role={ringRole(s, i)} value={c} />
      ))}
      <Indexes row={row} n={d.cells.length} y={indexY} />
      <text className="stage-sort-tag" x={cellMid(row, d.head)} y={headY}>
        head
      </text>
      <text className="stage-sort-tag" x={cellMid(row, d.tail)} y={tailY}>
        tail
      </text>
      <text className="stage-dl-small" x={box.x + 10} y={orderY}>
        {t.order}
      </text>
      <text className="stage-pg-mono" x={afterLabel(box.x + 10, t.order)} y={orderY}>
        {dequeOrder(s)}
      </text>
    </g>
  );
}

function ListsStage({ s, prev, g, locale, className }: PartProps & { className: string }) {
  const r = resultPlace(s, g, locale);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      <rect
        className="stage-pg-strip"
        x={g.strip.x}
        y={g.strip.y}
        width={g.strip.w}
        height={g.strip.h}
      />
      <text className="stage-pg-mono" x={g.strip.x + 10} y={g.strip.y + 20}>
        {s.op}
      </text>
      {r ? (
        <g>
          <rect
            className="stage-iso-chip stage-iso-chip--committed"
            x={r.x}
            y={r.y}
            width={r.w}
            height={CHIP_H}
          />
          <text className="stage-iso-chip-label" x={r.x + r.w / 2} y={r.y + 14}>
            {r.label}
          </text>
        </g>
      ) : null}
      {s.array ? <ArrayPanel s={s} prev={prev} g={g} locale={locale} /> : null}
      {s.linked ? <LinkedPanel s={s} prev={prev} g={g} locale={locale} /> : null}
      {s.deque ? <RingPanel s={s} prev={prev} g={g} locale={locale} /> : null}
      {legendPlaces(locale, s.scenario).map((k) => (
        <g key={k.role}>
          <rect
            className={cellClass(k.role)}
            x={k.x}
            y={g.legendY - LEGEND_BOX + 2}
            width={LEGEND_BOX}
            height={LEGEND_BOX}
          />
          <text className="stage-dl-small" x={k.x + LEGEND_BOX + 6} y={g.legendY}>
            {k.text}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ArrayLinkedListDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = SCENARIOS[preset];
  const frames = useMemo(() => listFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false), [scenario]);
  const gn = useMemo(() => geometry(scenario, true), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <ListsStage
              s={frame.state}
              prev={prev}
              g={gw}
              locale={locale}
              className="stage-only-wide"
            />
            <ListsStage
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
