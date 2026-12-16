"use client";

// DHCP 장면 (NET-015). 위는 PC, 서버, 같은 망의 다른 PC 의 세로줄과 메시지 화살표(stage-dns-*, 지금 메시지는 hover-edge).
// 브로드캐스트는 화살촉이 모든 세로줄에 찍힌다. 꺼진 서버의 세로줄은 그때부터 점선이다. 아래 왼쪽은 지금 메시지의 주소, 헤더, 옵션,
// 오른쪽은 클라이언트(상태 칩, 주소, 임대 막대와 T1, T2, 끝)와 서버의 임대 기록. 이번 단계에 바뀐 값은 stage-dl-ran 상자.
// 넓은 배치와 좁은 배치(400)를 함께 그린다(ADR-0008).
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { ClientState } from "./dhcp";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  dhcpFrames,
  receivers,
  stateLine,
  type DhcpState,
} from "./frames";
import {
  CHIP_H,
  EMPTY,
  FIELD_H,
  PAD,
  ROW_H,
  SCENE_TEXT,
  arrowLines,
  barX,
  chipW,
  clientName,
  clientRows,
  fieldRows,
  geometry,
  hostName,
  hostSub,
  labelX,
  msgLabel,
  msgTitle,
  tableRows,
  textW,
  timerCells,
  type Geometry,
} from "./layout";

const STATE_CLASS: Record<ClientState, string> = {
  INIT: "stage-ps-chip--plain",
  "INIT-REBOOT": "stage-ps-chip--plain",
  SELECTING: "stage-iso-chip--active",
  REQUESTING: "stage-iso-chip--active",
  REBOOTING: "stage-iso-chip--active",
  BOUND: "stage-iso-chip--committed",
  RENEWING: "stage-iso-chip--active",
  REBINDING: "stage-iso-chip--waiting",
};

/** 값 글자. 이번 단계에 바뀌었으면 상자를 두른다 */
function Value({ x, y, text, fresh }: { x: number; y: number; text: string; fresh: boolean }) {
  return (
    <g>
      {fresh ? (
        <rect
          className="stage-dl-ran"
          x={x - 3}
          y={y - 12}
          width={textW(text, 11) + 6}
          height={16}
        />
      ) : null}
      <text className="stage-pg-mono stage-pg-mono--small" x={x} y={y}>
        {text}
      </text>
    </g>
  );
}

function Lanes({ s, g, locale }: { s: DhcpState; g: Geometry; locale: Locale }) {
  const t = SCENE_TEXT[locale];
  return (
    <g>
      {g.hosts.map((h) => {
        const x = g.laneX[h];
        const cut = s.down.includes(h) && s.downAt !== null ? g.msgY(s.downAt) - 14 : g.laneBottom;
        return (
          <g key={h}>
            <text className="stage-dns-lane-name" x={x} y={g.nameY}>
              {hostName(h, s.scenario, locale)}
            </text>
            <text className="stage-dns-lane-sub" x={x} y={g.subY}>
              {hostSub(h, s, locale)}
            </text>
            <line className="stage-dns-lane" x1={x} x2={x} y1={g.laneTop} y2={cut} />
            {cut < g.laneBottom ? (
              <line className="stage-dns-gap" x1={x} x2={x} y1={cut} y2={g.laneBottom} />
            ) : null}
          </g>
        );
      })}
      {s.log.map(({ msg, t: at }, i) => {
        const y = g.msgY(i);
        const now = s.current !== null && i === s.log.length - 1;
        const mod = now ? " stage-dns-msg--now" : "";
        const to = receivers(msg, s.servers);
        const x0 = g.laneX[msg.from];
        const label = msgLabel(msg, locale);
        return (
          <g key={`${i}${now ? "n" : ""}`}>
            {i === 0 || s.log[i - 1].t !== at ? (
              <text className="stage-dns-time" x={g.timeX} y={y + 4}>
                {t.sec(at)}
              </text>
            ) : null}
            {arrowLines(msg.from, to, g).map(([x1, x2]) => (
              <motion.line
                key={x2}
                className={`stage-dns-msg${mod}`}
                x1={x1}
                y1={y}
                y2={y}
                initial={now ? { x2: x1 } : false}
                animate={{ x2: x2 - Math.sign(x2 - x1) * 6 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            ))}
            {to.map((h) => {
              const x = g.laneX[h];
              const d = Math.sign(x - x0) * 8;
              return (
                <motion.polygon
                  key={h}
                  className={`stage-dns-head${mod}`}
                  points={`${x},${y} ${x - d},${y - 4} ${x - d},${y + 4}`}
                  initial={now ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15, delay: now ? 0.35 : 0 }}
                />
              );
            })}
            <text
              className={`stage-dns-msg-label${mod}`}
              x={labelX(msg.from, to, label, g)}
              y={y - 5}
            >
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Message({ s, g, locale }: { s: DhcpState; g: Geometry; locale: Locale }) {
  const m = s.current;
  const b = g.msg;
  return (
    <g>
      <rect className="stage-dl-panel" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-dns-title" x={b.x + PAD} y={b.y + 19}>
        {m ? msgTitle(m, s.scenario, locale) : SCENE_TEXT[locale].noMsg}
      </text>
      {m
        ? fieldRows(m, locale).map(([label, value], i) => {
            const y = b.y + 41 + i * FIELD_H;
            return (
              <g key={label}>
                <text className="stage-dl-small" x={b.x + PAD} y={y}>
                  {label}
                </text>
                <text
                  className={`stage-dns-record${value === EMPTY ? " stage-dns-record--empty" : ""}`}
                  x={g.fieldX}
                  y={y}
                >
                  {value}
                </text>
              </g>
            );
          })
        : null}
    </g>
  );
}

function Client({ s, g, locale }: { s: DhcpState; g: Geometry; locale: Locale }) {
  const t = SCENE_TEXT[locale];
  const b = g.client;
  const name = clientName(s.scenario, locale);
  const chipX = b.x + PAD + Math.ceil(textW(name, 12)) + 10;
  const l = s.client.lease;
  const w = chipW(s.client.state);
  return (
    <g>
      <rect className="stage-dl-panel" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-dns-title" x={b.x + PAD} y={b.y + 20}>
        {name}
      </text>
      <rect
        className={`stage-iso-chip ${STATE_CLASS[s.client.state]}`}
        x={chipX}
        y={b.y + 6}
        width={w}
        height={CHIP_H}
      />
      <text className="stage-iso-chip-label" x={chipX + w / 2} y={b.y + 20}>
        {s.client.state}
      </text>
      <text className="stage-dl-owner" x={b.x + b.w - PAD} y={b.y + 20}>
        {t.now(s.now)}
      </text>
      {clientRows(s, locale).map((r, i) => {
        const y = b.y + 44 + i * ROW_H;
        return (
          <g key={r.key}>
            <text className="stage-dl-small" x={b.x + PAD} y={y}>
              {r.label}
            </text>
            <Value x={g.clientX} y={y} text={r.value} fresh={s.changed.includes(r.key)} />
          </g>
        );
      })}
      <rect className="stage-pg-strip" x={g.bar.x} y={g.bar.y} width={g.bar.w} height={g.bar.h} />
      {l && s.now > l.start ? (
        <rect
          className="stage-dl-pc"
          x={g.bar.x}
          y={g.bar.y}
          width={barX(s, s.now, g) - g.bar.x}
          height={g.bar.h}
        />
      ) : null}
      {l
        ? [l.t1, l.t2, l.end].map((v, i) => {
            const x = barX(s, v, g);
            return (
              <g key={v}>
                <line
                  className="stage-dns-lane"
                  x1={x}
                  x2={x}
                  y1={g.bar.y - 2}
                  y2={g.bar.y + g.bar.h + 2}
                />
                <text
                  className={i === 2 ? "stage-dl-owner" : "stage-pg-label"}
                  x={x}
                  y={g.bar.y - 4}
                >
                  {["T1", "T2", t.client.end][i]}
                </text>
              </g>
            );
          })
        : null}
      {timerCells(s, locale).map((c, i) => (
        <Value
          key={c.key}
          x={g.timerX[i]}
          y={g.bar.y + g.bar.h + 18}
          text={c.text}
          fresh={s.changed.includes(c.key)}
        />
      ))}
    </g>
  );
}

function Tables({ s, g, locale }: { s: DhcpState; g: Geometry; locale: Locale }) {
  const t = SCENE_TEXT[locale];
  return (
    <g>
      {s.tables.map((table, k) => {
        const b = g.tables[k];
        return (
          <g key={k}>
            <rect className="stage-dl-panel" x={b.x} y={b.y} width={b.w} height={b.h} />
            <text className="stage-dns-title" x={b.x + PAD} y={b.y + 18}>
              {table.owners.length > 1 ? t.shared : t.table(table.owners[0])}
            </text>
            {t.cols.map((c, i) => (
              <text key={c} className="stage-dl-small" x={g.colX[i]} y={b.y + 38}>
                {c}
              </text>
            ))}
            {tableRows(table, s.scenario, locale).map((row, r) =>
              row.map((c, i) => (
                <Value
                  key={`${r}-${i}`}
                  x={g.colX[i]}
                  y={b.y + 57 + r * ROW_H}
                  text={c.text}
                  fresh={c.key !== null && s.changed.includes(c.key)}
                />
              )),
            )}
          </g>
        );
      })}
    </g>
  );
}

function DhcpStage({
  s,
  g,
  locale,
  className,
}: {
  s: DhcpState;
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
      <Lanes s={s} g={g} locale={locale} />
      <Message s={s} g={g} locale={locale} />
      <Client s={s} g={g} locale={locale} />
      <Tables s={s} g={g} locale={locale} />
    </svg>
  );
}

export function DhcpDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const [si, setSi] = useState(useStillChoice());
  const scenario = SCENARIOS[si];
  const frames = useMemo(() => dhcpFrames(scenario, locale), [scenario, locale]);
  const wide = useMemo(() => geometry(scenario, false), [scenario]);
  const narrow = useMemo(() => geometry(scenario, true), [scenario]);
  return (
    <StepPlayer
      key={scenario}
      title={SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <DhcpStage s={frame.state} g={wide} locale={locale} className="stage-only-wide" />
          <DhcpStage
            s={frame.state}
            g={narrow}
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
                aria-checked={i === si}
                onClick={() => setSi(i)}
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
