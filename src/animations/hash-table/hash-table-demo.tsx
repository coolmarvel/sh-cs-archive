"use client";

// 해시 테이블과 충돌 처리 장면 (DSA-006). 맨 위 셈 띠(연산, hashCode, 섞은 hash, 칸 번호, 크기, 문턱, equals 와 compareTo 호출 수,
// 돌려준 값 칩), 그 아래 칸 배열(16칸씩 한 줄, 좁으면 사슬 시나리오는 8칸씩)과 칸마다 아래로 매단 사슬. 늘리기 시나리오는 옛 16칸 배열을 위에,
// 새 32칸 배열을 아래에 두고, 트리 시나리오는 64칸까지 칸 안에 노드 수만 쓰고 노드가 든 칸을 아래 칸 상자에 사슬이나 레드블랙 트리로 그린다.
// 아직 없거나 버린 배열의 칸은 점선. 이번 단계에 바뀐 칸은 stage-dl-lock--changed, 바뀐 값은 stage-dl-ran 상자, 지금 보는 칸과 노드는
// 안쪽 아래의 stage-dl-pc 막대, 들른 노드는 stage-ht-node--path 테두리. 빨강 노드는 색 대신 흰 점선 테두리(DESIGN 17.4).
// 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008). 자바로 치면 HashMap 의 table 배열과 Node 사슬을 그대로 그린 디버거 화면이다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  hashFrames,
  stateLine,
  type BinView,
  type HashScenario,
  type HashState,
  type TableView,
} from "./frames";
import {
  CELL_H,
  CHIP_H,
  HASH_SCENE_TEXT,
  LABEL_H,
  NODE_H,
  NODE_PITCH,
  TREE_PITCH,
  binChip,
  busyBin,
  calcLines,
  calcPlaces,
  cellPlace,
  chipW,
  geometry,
  nodeText,
  regionHeading,
  regionTable,
  textW,
  type Geometry,
  type Region,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");
/** 칸 배열의 노드와 노드 수는 두 배치 모두 11px (넓은 칸 36px 에 "lemon", "49 hi" 가 들도록) */
const SMALL = "stage-pg-mono stage-pg-mono--small";
const LINE = 18;
const RESIZE = "resize()";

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

/** 지금 보는 칸이나 노드: 상자 안쪽 아래의 막대 */
const Bar = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <rect className="stage-dl-pc" x={x + 3} y={y + h - 4} width={w - 6} height={3} />
);

const focusTable = (s: HashState): TableView | null =>
  s.focus ? (s.focus.table === "old" ? s.old : s.table) : null;

/** 바뀐 칸: 늘리는 동안 옛 배열은 지금 나누는 칸과 막 비운 칸, 새 배열은 노드가 들어온 칸 */
function cellChanged(s: HashState, t: TableView, i: number): boolean {
  if (!s.changed.includes(`b${i}`)) return false;
  const has = t.bins.some((b) => b.index === i);
  if (!s.old) return t === s.table;
  if (t === s.old) return s.focus?.table === "old" || !has;
  return has;
}

const nodeChanged = (s: HashState, t: TableView, i: number, key: string) =>
  s.changed.includes(`b${i}:${key}`) && t === (s.old ? focusTable(s) : s.table);

function CalcStrip({
  s,
  prev,
  g,
  locale,
}: {
  s: HashState;
  prev: HashState | null;
  g: Geometry;
  locale: Locale;
}) {
  const lines = calcLines(s, locale, g.narrow);
  const before = new Map(
    prev
      ? calcLines(prev, locale, g.narrow).flatMap((l) => l.fields.map((f) => [f.label, f.value]))
      : [],
  );
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.calc.x}
        y={g.calc.y}
        width={g.calc.w}
        height={g.calc.h}
      />
      {lines.map((line, i) => {
        const base = g.calc.y + 5 + LINE * i + 13;
        const { places } = calcPlaces(line, g);
        return (
          <g key={i}>
            {line.op ? (
              <text className={mono(g)} x={g.calc.x + 12} y={base}>
                {line.op}
              </text>
            ) : null}
            {line.fields.map((f, k) => {
              const p = places[k];
              const fresh = prev !== null && before.get(f.label) !== f.value;
              return (
                <g key={f.label}>
                  <text className="stage-dl-small" x={p.lx} y={base}>
                    {f.label}
                  </text>
                  {fresh && !f.chip ? (
                    <rect
                      className="stage-dl-ran"
                      x={p.vx - 3}
                      y={base - 13}
                      width={p.vw + 6}
                      height={17}
                    />
                  ) : null}
                  {f.chip ? (
                    <Chip
                      x={p.vx}
                      y={base - 14}
                      label={f.value}
                      cls={
                        f.chip === "found" ? "stage-iso-chip--committed" : "stage-ps-chip--plain"
                      }
                    />
                  ) : (
                    <text className={mono(g)} x={p.vx} y={base}>
                      {f.value}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

function ChainNodes({
  s,
  t,
  bin,
  x,
  top,
  g,
}: {
  s: HashState;
  t: TableView;
  bin: BinView;
  x: number;
  top: number;
  g: Geometry;
}) {
  const ft = focusTable(s);
  const looking = ft === t && s.focus?.index === bin.index;
  const cx = x + g.cellW / 2;
  return (
    <g>
      {bin.nodes.map((n, k) => {
        const y = top + 4 + k * NODE_PITCH;
        const lit = (looking && s.path.includes(k)) || nodeChanged(s, t, bin.index, n.key);
        return (
          <g key={k}>
            <line className="stage-bt-link" x1={cx} y1={y - 4} x2={cx} y2={y} />
            <rect
              className={`stage-ht-node${lit ? " stage-ht-node--path" : ""}`}
              x={x}
              y={y}
              width={g.cellW}
              height={NODE_H}
            />
            <text className={`${SMALL} stage-ht-key`} x={cx} y={y + 14} textAnchor="middle">
              {nodeText(n)}
            </text>
            {looking && s.focus?.node === k ? <Bar x={x} y={y} w={g.cellW} h={NODE_H} /> : null}
          </g>
        );
      })}
    </g>
  );
}

function TableRegion({
  s,
  g,
  region,
  locale,
}: {
  s: HashState;
  g: Geometry;
  region: Region;
  locale: Locale;
}) {
  const t = regionTable(region.id, s);
  const heading = regionHeading(region.id, region.cap, s, locale);
  const ft = focusTable(s);
  const grew = t !== null && t === s.table && s.changed.includes("cap");
  const headingFresh = grew || (region.id === "top" && s.changed.includes("old"));
  const hx = g.x0;
  const hw = textW(heading, 11);
  const hy = region.headingY + 14;
  return (
    <g>
      {headingFresh ? (
        <rect className="stage-dl-ran" x={hx - 3} y={hy - 12} width={hw + 6} height={16} />
      ) : null}
      <text className="stage-dl-small" x={hx} y={hy}>
        {heading}
      </text>
      {grew ? (
        <Chip x={hx + hw + 10} y={region.headingY} label={RESIZE} cls="stage-iso-chip--waiting" />
      ) : null}
      {Array.from({ length: region.cap }, (_, i) => {
        const { x, row } = cellPlace(g, region, i);
        const cy = row.y + LABEL_H;
        if (!t || i >= t.cap)
          return (
            <rect
              key={i}
              className="stage-dl-state--timed"
              x={x}
              y={cy}
              width={g.cellW}
              height={CELL_H}
            />
          );
        const bin = t.bins.find((b) => b.index === i) ?? null;
        const looking = ft === t && s.focus?.index === i && (s.focus.node === null || !g.chains);
        return (
          <g key={i}>
            <text className="stage-pg-label" x={x + g.cellW / 2} y={row.y + 10}>
              {i}
            </text>
            <rect
              className={`stage-dl-lock${cellChanged(s, t, i) ? " stage-dl-lock--changed" : ""}`}
              x={x}
              y={cy}
              width={g.cellW}
              height={CELL_H}
            />
            {!g.chains && bin ? (
              <text
                className={`${SMALL} stage-ht-key`}
                x={x + g.cellW / 2}
                y={cy + 16}
                textAnchor="middle"
              >
                {bin.nodes.length}
              </text>
            ) : null}
            {looking ? <Bar x={x} y={cy} w={g.cellW} h={CELL_H} /> : null}
            {g.chains && bin ? (
              <ChainNodes s={s} t={t} bin={bin} x={x} top={cy + CELL_H} g={g} />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function BinBox({ s, g, locale }: { s: HashState; g: Geometry; locale: Locale }) {
  const box = g.bin!;
  const tx = HASH_SCENE_TEXT[locale];
  const bin = busyBin(s);
  const looking = bin !== null && s.focus?.table === "new" && s.focus.index === bin.index;
  const changed = bin !== null && s.changed.includes(`b${bin.index}`);
  if (!bin)
    return <rect className="stage-dl-lock" x={box.x} y={box.y} width={box.w} height={box.h} />;
  const c = binChip(g, bin.tree);
  const place = (k: number) => {
    const n = bin.nodes[k];
    if (n.tree) return { x: c.sx + n.tree.order * c.pitch, y: c.y0 + n.tree.depth * TREE_PITCH };
    return { x: c.sx + (k % c.cols) * c.pitch, y: c.y0 + Math.floor(k / c.cols) * TREE_PITCH };
  };
  const onPath = (a: number, b: number) => {
    const i = s.path.indexOf(a);
    return looking && i >= 0 && s.path[i + 1] === b;
  };
  const focusNode = looking && s.focus!.node !== null ? bin.nodes[s.focus!.node] : null;
  return (
    <g>
      <rect
        className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
      />
      <text className="stage-dl-small" x={box.x + 8} y={box.y + 15}>
        {tx.bin(bin.index, bin.tree, bin.nodes.length)}
      </text>
      {/* 간선을 먼저 그려 노드 칩이 위에 오게 한다 */}
      {bin.tree
        ? bin.nodes.flatMap((n, k) => {
            const a = place(k);
            return [n.tree!.left, n.tree!.right]
              .filter((ch): ch is number => ch !== null)
              .map((ch) => {
                const b = place(ch);
                return (
                  <line
                    key={`${k}-${ch}`}
                    className={`stage-bt-edge${onPath(k, ch) ? " stage-bt-edge--path" : ""}`}
                    x1={a.x + c.w / 2}
                    y1={a.y + NODE_H}
                    x2={b.x + c.w / 2}
                    y2={b.y}
                  />
                );
              });
          })
        : null}
      {bin.nodes.map((n, k) => {
        const { x, y } = place(k);
        const lit = (looking && s.path.includes(k)) || s.changed.includes(`b${bin.index}:${n.key}`);
        const label = g.narrow && bin.tree ? n.value : n.key;
        return (
          <g key={k}>
            <rect
              className={`stage-ht-node${n.tree?.red ? " stage-ht-node--red" : ""}${lit ? " stage-ht-node--path" : ""}`}
              x={x}
              y={y}
              width={c.w}
              height={NODE_H}
            />
            <text
              className={`${mono(g)} stage-ht-key`}
              x={x + c.w / 2}
              y={y + 14}
              textAnchor="middle"
            >
              {label}
            </text>
            {looking && s.focus!.node === k ? <Bar x={x} y={y} w={c.w} h={NODE_H} /> : null}
          </g>
        );
      })}
      {g.narrow && bin.tree ? (
        <text className="stage-dl-small" x={box.x + 8} y={box.y + box.h - 8}>
          {focusNode ? tx.legend(focusNode.value, focusNode.key) : tx.legendIdle}
        </text>
      ) : null}
    </g>
  );
}

function HashStage({
  s,
  prev,
  g,
  locale,
  className,
}: {
  s: HashState;
  prev: HashState | null;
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
      <CalcStrip s={s} prev={prev} g={g} locale={locale} />
      {g.regions.map((r) => (
        <TableRegion key={r.id} s={s} g={g} region={r} locale={locale} />
      ))}
      {g.bin ? <BinBox s={s} g={g} locale={locale} /> : null}
    </svg>
  );
}

export function HashTableDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: HashScenario = SCENARIOS[preset];
  const frames = useMemo(() => hashFrames(scenario, locale), [scenario, locale]);
  const states = useMemo(() => frames.map((f) => f.state), [frames]);
  const gw = useMemo(() => geometry(scenario, false, states), [scenario, states]);
  const gn = useMemo(() => geometry(scenario, true, states), [scenario, states]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? HASH_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <HashStage
              s={frame.state}
              prev={prev}
              g={gw}
              locale={locale}
              className="stage-only-wide"
            />
            <HashStage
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
