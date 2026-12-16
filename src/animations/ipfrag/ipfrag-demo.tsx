"use client";

// IP 조각화 장면 (NET-012). 노드 A, R, B 와 링크 둘(MTU 1500, 576), 자리마다 패킷 칩(데이터는 accent, ICMP 오류는 danger,
// 잃은 조각은 점선), 지금 있는 패킷의 헤더 표(이번 단계에 바뀐 줄은 stage-checker-b 바탕과 hover-edge 테두리), A 상자(경로 MTU,
// MSS, 시각), B 의 다시 맞추기 막대(받은 바이트는 accent, 구멍 위에 범위 글자, 끝을 모르면 오른쪽 끝 점선), 카운터 두 줄.
// 넓은 배치와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  LINKS,
  NODES,
  SCENARIOS,
  SCENARIO_LABELS,
  holes,
  ipFragFrames,
  stateLine,
  type IpFragScenario,
  type IpFragState,
  type Packet,
} from "./frames";
import {
  BAR_BYTES,
  CHIP_GAP,
  CHIP_H,
  CHIP_ROW,
  IPFRAG_SCENE_TEXT,
  barX,
  chipW,
  columnsFor,
  counterLines,
  narrow,
  nodeAddrs,
  placeOf,
  rowCells,
  wide,
  type Geometry,
} from "./layout";

function chipClass(p: Packet) {
  if (p.at === "lost") return "stage-dl-waiter stage-dl-waiter--timed";
  return p.icmp
    ? "stage-iso-chip stage-iso-chip--aborted"
    : "stage-iso-chip stage-iso-chip--active";
}

function Topology({ g, s, locale }: { g: Geometry; s: IpFragState; locale: Locale }) {
  const text = IPFRAG_SCENE_TEXT[locale];
  const counts: Record<string, number> = {};
  return (
    <g>
      {(Object.keys(g.links) as (keyof typeof LINKS)[]).map((k) => {
        const l = g.links[k];
        return (
          <g key={k}>
            <line className="stage-ipf-link" x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
            <text className={`stage-ipf-mtu stage-ipf-mtu--${l.anchor}`} x={l.labelX} y={l.labelY}>
              {`MTU ${LINKS[k]}`}
            </text>
          </g>
        );
      })}
      {NODES.map((n) => {
        const b = g.nodes[n];
        return (
          <g key={n}>
            <rect className="stage-dl-lock" x={b.x} y={b.y} width={b.w} height={b.h} />
            <text className="stage-dl-lock-name" x={b.x + 10} y={b.y + 20}>
              {n}
            </text>
            {nodeAddrs(n).map((a, i) => (
              <text key={a} className="stage-ipf-addr" x={b.x + 10} y={b.y + 38 + i * 16}>
                {a}
              </text>
            ))}
          </g>
        );
      })}
      {s.packets.map((p) => {
        const place = placeOf(p);
        const slot = g.slots[place];
        const i = counts[place] ?? 0;
        const label = p.at === "lost" ? `${p.key} ${text.lost}` : p.key;
        const w = chipW(label);
        let x = slot.x + (slot.w - w) / 2;
        let y = slot.y + i * CHIP_ROW;
        if (slot.dir === "right") {
          const before = s.packets
            .filter((q) => placeOf(q) === place)
            .slice(0, i)
            .reduce(
              (sum, q) => sum + chipW(q.at === "lost" ? `${q.key} ${text.lost}` : q.key) + CHIP_GAP,
              0,
            );
          x = slot.x + before;
          y = slot.y;
        }
        counts[place] = i + 1;
        const changed = s.changed.includes(p.key);
        return (
          <g key={p.key}>
            <rect
              className={`${chipClass(p)}${changed ? " stage-dl-changed" : ""}`}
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
      })}
    </g>
  );
}

function Table({
  g,
  s,
  locale,
  cols,
}: {
  g: Geometry;
  s: IpFragState;
  locale: Locale;
  cols: number[];
}) {
  const text = IPFRAG_SCENE_TEXT[locale];
  const t = g.table;
  const px = g.tablePx;
  const cls = px === 11 ? "stage-ipf-cell stage-ipf-cell--small" : "stage-ipf-cell";
  return (
    <g>
      <rect className="stage-dl-lock" x={t.x} y={t.y} width={t.w} height={t.h} />
      {text.cols.map((c, i) => (
        <text
          key={c}
          className={`stage-dl-small${px === 11 ? "" : " stage-ipf-head"}`}
          x={cols[i]}
          y={t.y + 22}
        >
          {c}
        </text>
      ))}
      {s.packets.length === 0 ? (
        <text className="stage-dl-small" x={cols[0]} y={t.y + 22 + 18}>
          {text.none}
        </text>
      ) : null}
      {s.packets.map((p, r) => {
        const y = t.y + 22 + (r + 1) * 18;
        const changed = s.changed.includes(p.key);
        return (
          <g key={p.key}>
            {changed ? (
              <rect className="stage-dl-ran" x={t.x + 4} y={y - 13} width={t.w - 8} height={18} />
            ) : null}
            {rowCells(p, locale).map((c, i) => (
              <text key={i} className={cls} x={cols[i]} y={y}>
                {c}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
}

function PathBox({ g, s, locale }: { g: Geometry; s: IpFragState; locale: Locale }) {
  const text = IPFRAG_SCENE_TEXT[locale];
  const b = g.aBox;
  const chips = [`pmtu ${s.pmtu}`, ...(s.mss !== null ? [`mss ${s.mss}`] : [])];
  const changed = s.changed.includes("pmtu");
  const cy = g.narrow ? b.y + 26 : b.y + 34;
  let x = b.x + 10;
  return (
    <g>
      <rect
        className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      <text className="stage-dl-small" x={b.x + 10} y={b.y + 18}>
        {text.pathTitle}
      </text>
      <text
        className="stage-dl-time stage-sem-time"
        x={b.x + b.w - 10}
        y={g.narrow ? b.y + 40 : b.y + 66}
      >
        {`t ${s.t}ms`}
      </text>
      {chips.map((c) => {
        const w = chipW(c);
        const at = x;
        x += w + CHIP_GAP;
        return (
          <g key={c}>
            <rect
              className="stage-iso-chip stage-iso-chip--active"
              x={at}
              y={cy}
              width={w}
              height={CHIP_H}
            />
            <text className="stage-iso-chip-label" x={at + w / 2} y={cy + 14}>
              {c}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function ReasmBox({ g, s, locale }: { g: Geometry; s: IpFragState; locale: Locale }) {
  const text = IPFRAG_SCENE_TEXT[locale];
  const b = g.bBox;
  const r = s.reasm;
  const changed = s.changed.includes("reasm");
  const barY = b.y + 42;
  const end = r.total ?? BAR_BYTES;
  return (
    <g>
      <rect
        className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      <text className="stage-dl-small" x={b.x + 10} y={b.y + 18}>
        {text.reasmTitle}
      </text>
      {r.id !== null ? (
        <text className="stage-ipf-addr stage-sem-time" x={b.x + b.w - 10} y={b.y + 18}>
          {`id ${r.id}`}
        </text>
      ) : null}
      {r.status === "none" ? (
        <text className="stage-dl-small" x={b.x + 10} y={barY + 12}>
          {text.noReasm}
        </text>
      ) : (
        <g>
          <rect
            className={`stage-ipf-bar${r.total === null ? " stage-ipf-bar--open" : ""}${r.status === "expired" ? " stage-ipf-bar--expired" : ""}`}
            x={barX(b, 0)}
            y={barY}
            width={barX(b, end) - barX(b, 0)}
            height={14}
          />
          {r.have.map((h) => (
            <rect
              key={h.from}
              className={
                r.status === "expired" ? "stage-ipf-have stage-ipf-have--expired" : "stage-ipf-have"
              }
              x={barX(b, h.from)}
              y={barY}
              width={barX(b, h.from + h.length) - barX(b, h.from)}
              height={14}
            />
          ))}
          {r.status === "expired"
            ? null
            : holes(r).map((h) => (
                <text
                  key={h.from}
                  className="stage-ipf-hole"
                  x={(barX(b, h.from) + barX(b, h.from + h.length)) / 2}
                  y={barY - 5}
                >
                  {`${h.from}-${h.from + h.length - 1}`}
                </text>
              ))}
          <text className="stage-dl-small" x={b.x + 10} y={barY + 30}>
            {text.status(r)}
          </text>
          <text className="stage-dl-owner" x={b.x + b.w - 10} y={barY + 30}>
            {r.total === null ? text.unknownEnd : String(r.total)}
          </text>
        </g>
      )}
    </g>
  );
}

function Counters({ g, s }: { g: Geometry; s: IpFragState }) {
  const c = g.counters;
  const changed = s.changed.includes("counters");
  return (
    <g>
      <rect
        className={`stage-dl-lock${changed ? " stage-dl-lock--changed" : ""}`}
        x={c.x}
        y={c.y}
        width={c.w}
        height={c.h}
      />
      {counterLines(s).map((line, i) => (
        <text key={i} className="stage-ipf-addr" x={c.x + 10} y={c.y + 18 + i * 18}>
          {line}
        </text>
      ))}
    </g>
  );
}

function IpFragStage({
  state,
  locale,
  g,
  cols,
  className,
}: {
  state: IpFragState;
  locale: Locale;
  g: Geometry;
  cols: number[];
  className: string;
}) {
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(state)}
    >
      <Topology g={g} s={state} locale={locale} />
      <Table g={g} s={state} locale={locale} cols={cols} />
      <PathBox g={g} s={state} locale={locale} />
      <ReasmBox g={g} s={state} locale={locale} />
      <Counters g={g} s={state} />
    </svg>
  );
}

export function IpFragDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: IpFragScenario = SCENARIOS[preset];
  const frames = useMemo(() => ipFragFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(), []);
  const gn = useMemo(() => narrow(), []);
  const colsW = useMemo(() => columnsFor(gw, locale), [gw, locale]);
  const colsN = useMemo(() => columnsFor(gn, locale), [gn, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? IPFRAG_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <IpFragStage
            state={frame.state}
            locale={locale}
            g={gw}
            cols={colsW}
            className="stage-only-wide"
          />
          <IpFragStage
            state={frame.state}
            locale={locale}
            g={gn}
            cols={colsN}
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
