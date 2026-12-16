"use client";

// TCP 흐름 제어와 혼잡 제어 장면 (NET-014). 맨 위 사건 줄: 이 단계 마지막 사건의 시각과 사건 칩(DESIGN 17.4: 칩 색 위 흰 글자).
// 보내는 쪽 상자: 조각 번호 띠(확인됨, 보냄, 잃음, 다시 보냄, 보낼 수 있음, 창 밖), 그 아래 보낼 수 있는 창 괄호와 식 min(cwnd, rwnd), 범례.
// 선 상자: 이번 단계에 선에 실은 조각과 돌아온 ACK. 받는 쪽 상자: 같은 열에 받은 조각(앱에 넘김, 버퍼에 있음, 빈자리), 흐름 제어면 받는 버퍼 칸.
// 그래프: 단계마다 cwnd(굵은 선), ssthresh(점선), rwnd(가는 선). 맨 아래 값 띠, 이번 단계에 바뀐 값은 stage-dl-ran 상자.
// 자바로 치면 보내는 쪽 소켓의 내부 필드(snd_una, snd_nxt, snd_cwnd, snd_ssthresh)를 디버거로 한 단계씩 들여다보는 화면이다.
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
  tcpFrames,
  type TcpScenario,
  type TcpState,
} from "./frames";
import {
  CELL_H,
  CHIP_H,
  LEGEND_BOX,
  PKT_H,
  TF_SCENE_TEXT,
  ackLabel,
  bracket,
  chartLegend,
  chipPlaces,
  legendPlaces,
  pktClass,
  pktLabel,
  plotPoint,
  rowPlaces,
  runs,
  segClass,
  textW,
  timeLabel,
  valueFields,
  valuePlaces,
  windowLabelX,
  geometry,
  type Geometry,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-pg-mono stage-pg-mono--small" : "stage-pg-mono");

function Legend({
  items,
  x,
  y,
}: {
  items: { cls: string; label: string }[];
  x: number;
  y: number;
}) {
  const places = legendPlaces(items, x);
  return (
    <g>
      {items.map((it, i) => (
        <g key={it.label}>
          <rect
            className={it.cls}
            x={places[i].box}
            y={y - LEGEND_BOX + 1}
            width={LEGEND_BOX}
            height={LEGEND_BOX}
          />
          <text className="stage-dl-small" x={places[i].text} y={y}>
            {it.label}
          </text>
        </g>
      ))}
    </g>
  );
}

function Events({ s, g, locale }: { s: TcpState; g: Geometry; locale: Locale }) {
  return (
    <g>
      <text className="stage-dl-time" x={12} y={g.timeY}>
        {timeLabel(s)}
      </text>
      {chipPlaces(s, g, locale).map((c) => (
        <g key={c.chip}>
          <rect
            className={`stage-iso-chip ${c.cls}`}
            x={c.x}
            y={g.chipY}
            width={c.w}
            height={CHIP_H}
          />
          <text className="stage-iso-chip-label" x={c.x + c.w / 2} y={g.chipY + 14}>
            {c.label}
          </text>
        </g>
      ))}
    </g>
  );
}

function Sender({ s, g, locale }: { s: TcpState; g: Geometry; locale: Locale }) {
  const t = TF_SCENE_TEXT[locale];
  const b = bracket(s, g);
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.sender.x}
        y={g.sender.y}
        width={g.sender.w}
        height={g.sender.h}
      />
      <text className="stage-dl-small" x={g.senderTitle.x} y={g.senderTitle.y}>
        {t.sender}
      </text>
      {s.segs.map((m, col) => {
        const x = g.cellX(col);
        const c = segClass(m);
        return (
          <g key={s.base + col}>
            {c.rect ? (
              <rect className={c.rect} x={x} y={g.sendY} width={g.cellW} height={CELL_H} />
            ) : null}
            <text className={c.text} x={x + g.cellW / 2} y={g.sendY + 19}>
              {s.base + col}
            </text>
          </g>
        );
      })}
      {s.window > 0 ? (
        <line
          className="stage-bt-edge stage-bt-edge--path"
          x1={b.x0}
          y1={g.bracketY}
          x2={b.x1}
          y2={g.bracketY}
        />
      ) : (
        <line
          className="stage-bt-edge stage-bt-edge--path"
          x1={b.x0}
          y1={g.bracketY - 8}
          x2={b.x0}
          y2={g.bracketY + 2}
        />
      )}
      <text className="stage-dl-small" x={windowLabelX(s, g, locale)} y={g.windowY}>
        {t.window(s)}
      </text>
      <Legend items={t.sendLegend} x={g.sender.x + 10} y={g.senderLegendY} />
    </g>
  );
}

function Wire({ s, g, locale }: { s: TcpState; g: Geometry; locale: Locale }) {
  const t = TF_SCENE_TEXT[locale];
  const data = s.sent.map(pktLabel);
  const acks = s.acks.map((a) => ackLabel(a, s.scenario));
  const dp = rowPlaces(data, g);
  const ap = rowPlaces(acks, g);
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.wire.x}
        y={g.wire.y}
        width={g.wire.w}
        height={g.wire.h}
      />
      <text className="stage-dl-small" x={g.wireLabelX} y={g.dataY + 14}>
        {t.sent}
      </text>
      <text className="stage-dl-small" x={g.wireLabelX} y={g.ackY + 14}>
        {t.acks}
      </text>
      {data.length === 0 ? (
        <text className="stage-dl-small" x={g.pktX} y={g.dataY + 14}>
          {t.none}
        </text>
      ) : null}
      {acks.length === 0 ? (
        <text className="stage-dl-small" x={g.pktX} y={g.ackY + 14}>
          {t.none}
        </text>
      ) : null}
      {s.sent.map((p, i) => (
        <g key={`d${i}`}>
          <rect className={pktClass(p)} x={dp[i].x} y={g.dataY} width={dp[i].w} height={PKT_H} />
          <text className="stage-pkt-label" x={dp[i].x + dp[i].w / 2} y={g.dataY + 14}>
            {data[i]}
          </text>
        </g>
      ))}
      {s.acks.map((a, i) => (
        <g key={`a${i}`}>
          <rect
            className={a.dup > 0 ? "stage-pkt" : "stage-pkt stage-pkt--ack"}
            x={ap[i].x}
            y={g.ackY}
            width={ap[i].w}
            height={PKT_H}
          />
          <text className="stage-pkt-label" x={ap[i].x + ap[i].w / 2} y={g.ackY + 14}>
            {acks[i]}
          </text>
        </g>
      ))}
    </g>
  );
}

function Receiver({ s, g, locale }: { s: TcpState; g: Geometry; locale: Locale }) {
  const t = TF_SCENE_TEXT[locale];
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.receiver.x}
        y={g.receiver.y}
        width={g.receiver.w}
        height={g.receiver.h}
      />
      <text className="stage-dl-small" x={g.receiverTitle.x} y={g.receiverTitle.y}>
        {t.receiver}
      </text>
      {s.recv.map((m, col) => {
        if (m === "none") return null;
        const x = g.cellX(col);
        const cls =
          m === "read"
            ? "stage-byte stage-byte--delivered"
            : m === "hole"
              ? "stage-byte stage-byte--empty"
              : "stage-byte stage-byte--held";
        return (
          <g key={s.base + col}>
            <rect className={cls} x={x} y={g.recvY} width={g.cellW} height={CELL_H} />
            <text
              className={m === "hole" ? "stage-byte-seq" : "stage-pkt-label"}
              x={x + g.cellW / 2}
              y={g.recvY + 19}
            >
              {s.base + col}
            </text>
          </g>
        );
      })}
      {g.bufY !== null && s.bufCap !== null ? (
        <g>
          <text className="stage-dl-small" x={g.receiver.x + 10} y={g.bufY + 19}>
            {t.buffer}
          </text>
          {Array.from({ length: s.bufCap }, (_, k) => {
            const seg = s.buffer[k];
            return (
              <g key={k}>
                <rect
                  className={
                    seg === undefined
                      ? "stage-byte stage-byte--empty"
                      : "stage-byte stage-byte--held"
                  }
                  x={g.slotX(k)}
                  y={g.bufY!}
                  width={g.cellW}
                  height={CELL_H}
                />
                {seg === undefined ? null : (
                  <text className="stage-pkt-label" x={g.slotX(k) + g.cellW / 2} y={g.bufY! + 19}>
                    {seg}
                  </text>
                )}
              </g>
            );
          })}
          <text className="stage-dl-small" x={g.bufTextX} y={g.bufY + 19}>
            {t.appRead}
          </text>
          <text className={mono(g)} x={g.bufTextX + textW(t.appRead, 11) + 8} y={g.bufY + 19}>
            {s.appRead}
          </text>
          <text
            className="stage-dl-small"
            x={g.bufTextX + textW(t.appRead, 11) + 8 + textW(String(s.appRead), 12) + 16}
            y={g.bufY + 19}
          >
            {t.free}
          </text>
          <text
            className={mono(g)}
            x={
              g.bufTextX +
              textW(t.appRead, 11) +
              8 +
              textW(String(s.appRead), 12) +
              16 +
              textW(t.free, 11) +
              8
            }
            y={g.bufY + 19}
          >
            {s.bufCap - s.buffer.length}
          </text>
        </g>
      ) : null}
      <Legend items={t.recvLegend} x={g.receiver.x + 10} y={g.receiverLegendY} />
    </g>
  );
}

function Chart({ s, g, locale }: { s: TcpState; g: Geometry; locale: Locale }) {
  const t = TF_SCENE_TEXT[locale];
  const h = s.history;
  const i = h.length - 1;
  const now = plotPoint(g, i, s.cwnd);
  const bottom = g.plot.y + g.plot.h;
  const ticks = [0, g.yMax / 2, g.yMax];
  const legend = chartLegend(g);
  const nowX = g.plot.x + (i * g.plot.w) / (g.frameCount - 1);
  return (
    <g>
      <rect
        className="stage-dl-panel"
        x={g.chart.x}
        y={g.chart.y}
        width={g.chart.w}
        height={g.chart.h}
      />
      <text className="stage-dl-small" x={g.chart.x + 10} y={g.chart.y + 16}>
        {t.perStep}
      </text>
      {legend.map((l, k) => (
        <g key={l.label}>
          <line
            className={
              k === 0
                ? "stage-bt-edge stage-bt-edge--path"
                : k === 1
                  ? "stage-dl-edge stage-dl-edge--timed"
                  : "stage-bt-edge"
            }
            x1={l.line}
            y1={g.chart.y + 12}
            x2={l.line + 14}
            y2={g.chart.y + 12}
          />
          <text className="stage-dl-small" x={l.text} y={g.chart.y + 16}>
            {l.label}
          </text>
        </g>
      ))}
      <line className="stage-sd-axis" x1={g.plot.x} y1={g.plot.y} x2={g.plot.x} y2={bottom} />
      <line
        className="stage-sd-axis"
        x1={g.plot.x}
        y1={bottom}
        x2={g.plot.x + g.plot.w}
        y2={bottom}
      />
      {ticks.map((v) => (
        <text
          key={v}
          className="stage-dl-small"
          x={g.plot.x - 6}
          y={bottom - (v * g.plot.h) / g.yMax + 4}
          textAnchor="end"
        >
          {v}
        </text>
      ))}
      {Array.from({ length: g.frameCount }, (_, k) => (
        <text
          key={k}
          className="stage-dl-small"
          x={g.plot.x + (k * g.plot.w) / (g.frameCount - 1)}
          y={bottom + 16}
          textAnchor="middle"
        >
          {k}
        </text>
      ))}
      <line className="stage-tcp-lane" x1={nowX} y1={g.plot.y} x2={nowX} y2={bottom} />
      {runs(
        g,
        h.map((p) => p.rwnd),
      ).map((pts, k) => (
        <polyline key={`r${k}`} className="stage-bt-edge stage-tf-line" points={pts} />
      ))}
      {runs(
        g,
        h.map((p) => p.ssthresh),
      ).map((pts, k) => (
        <polyline key={`s${k}`} className="stage-dl-edge stage-dl-edge--timed" points={pts} />
      ))}
      {runs(
        g,
        h.map((p) => p.cwnd),
      ).map((pts, k) => (
        <polyline
          key={`c${k}`}
          className="stage-bt-edge stage-bt-edge--path stage-tf-line"
          points={pts}
        />
      ))}
      {h.map((p, k) => {
        const pt = plotPoint(g, k, p.cwnd);
        return pt && k < i ? (
          <circle key={k} className="stage-tcp-dot" cx={pt.x} cy={pt.y} r={3} />
        ) : null;
      })}
      {now ? <circle className="stage-tcp-dot--now" cx={now.x} cy={now.y} r={4} /> : null}
    </g>
  );
}

function Values({
  s,
  prev,
  g,
  locale,
}: {
  s: TcpState;
  prev: TcpState | null;
  g: Geometry;
  locale: Locale;
}) {
  const fields = valueFields(s, locale);
  const places = valuePlaces(fields, g);
  return (
    <g>
      <rect
        className="stage-pg-strip"
        x={g.values.x}
        y={g.values.y}
        width={g.values.w}
        height={g.values.h}
      />
      {fields.map((f, i) => {
        const p = places[i];
        const fresh = prev !== null && s.changed.includes(f.key);
        return (
          <g key={f.key}>
            <text className="stage-dl-small" x={p.lx} y={p.y}>
              {f.label}
            </text>
            {fresh ? (
              <rect
                className="stage-dl-ran"
                x={p.vx - 3}
                y={p.y - 13}
                width={p.vw + 6}
                height={17}
              />
            ) : null}
            <text className={mono(g)} x={p.vx} y={p.y}>
              {f.value}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function TcpStage({
  s,
  prev,
  g,
  locale,
  className,
}: {
  s: TcpState;
  prev: TcpState | null;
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
      <Events s={s} g={g} locale={locale} />
      <Sender s={s} g={g} locale={locale} />
      <Wire s={s} g={g} locale={locale} />
      <Receiver s={s} g={g} locale={locale} />
      <Chart s={s} g={g} locale={locale} />
      <Values s={s} prev={prev} g={g} locale={locale} />
    </svg>
  );
}

export function TcpFlowDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: TcpScenario = SCENARIOS[preset];
  const frames = useMemo(() => tcpFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => geometry(scenario, false, locale), [scenario, locale]);
  const gn = useMemo(() => geometry(scenario, true, locale), [scenario, locale]);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? TF_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => {
        const i = frames.indexOf(frame);
        const prev = i > 0 ? frames[i - 1].state : null;
        return (
          <>
            <TcpStage
              s={frame.state}
              prev={prev}
              g={gw}
              locale={locale}
              className="stage-only-wide"
            />
            <TcpStage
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
