"use client";

// 포트와 소켓 장면 (NET-013). 컴퓨터 상자 셋(서버, 클라이언트 둘)에 ss 처럼 소켓 줄을 같은 칸으로 그린다
// (주인 pid/fd, 종류, 상태 칩, 로컬, 상대, reuse 와 TIME-WAIT 남은 초). 아래 띠 둘은 이번 단계에 오간 조각과
// 시스템 호출이다. 이번 단계에 바뀐 줄은 stage-dl-ran, accept 큐의 연결은 점선 테두리, 조각을 받은 줄은 상자 왼쪽 바깥의
// stage-dl-pc 막대. 위험, 성공, 경고 색은 칩 바탕에만 쓰고 글자는 흰색이다(DESIGN 17.4). 넓은 640 과 좁은 400(ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  SCENARIOS,
  SCENARIO_LABELS,
  portsFrames,
  stateLine,
  type PortsScenario,
  type PortsState,
} from "./frames";
import {
  CHIP_H,
  HEAD_H,
  HOST_IDS,
  PORTS_SCENE_TEXT,
  STATE_W,
  callParts,
  chipW,
  localText,
  narrow,
  ownerCell,
  packetLines,
  peerText,
  procText,
  rowTop,
  sockChanged,
  stateClass,
  stateLabel,
  textW,
  wide,
  type Geometry,
} from "./layout";

const mono = (g: Geometry) => (g.narrow ? "stage-ps-mono stage-ps-mono--small" : "stage-ps-mono");

function HostBox({
  s,
  g,
  id,
  locale,
}: {
  s: PortsState;
  g: Geometry;
  id: (typeof HOST_IDS)[number];
  locale: Locale;
}) {
  const t = PORTS_SCENE_TEXT[locale];
  const host = s.hosts.find((h) => h.id === id)!;
  const box = g.hosts[id];
  const c = g.col;
  const role = t.role[id];
  const procs = procText(host);
  const heads: [string, number][] = g.narrow
    ? [
        [t.head.owner, c.owner],
        [t.head.proto, c.proto],
        [t.head.state, c.state],
      ]
    : [
        [t.head.owner, c.owner],
        [t.head.proto, c.proto],
        [t.head.state, c.state],
        [t.head.local, c.local],
        [t.head.peer, c.peer],
      ];
  return (
    <g>
      <rect className="stage-dl-lock" x={box.x} y={box.y} width={box.w} height={box.h} />
      <text className="stage-dl-small" x={box.x + 12} y={box.y + 15}>
        {role}
      </text>
      <text className="stage-dl-lock-name" x={box.x + 12 + textW(role, 11) + 4} y={box.y + 16}>
        {host.addr}
      </text>
      {procs ? (
        <text className="stage-dl-small" x={box.x + box.w - 8 - textW(procs, 11)} y={box.y + 15}>
          {procs}
        </text>
      ) : null}
      {heads.map(([h, x]) => (
        <text key={h} className="stage-dl-small" x={box.x + x} y={box.y + HEAD_H + 11}>
          {h}
        </text>
      ))}
      {host.socks.length === 0 ? (
        <text className="stage-dl-small" x={box.x + 12} y={rowTop(g, box, 0) + 15}>
          {t.noSocks}
        </text>
      ) : null}
      {host.socks.map((k, i) => {
        const top = rowTop(g, box, i);
        const line1 = top + (g.narrow ? 15 : 16);
        const owner = ownerCell(k, locale);
        const label = stateLabel(k.state);
        return (
          <g key={k.id}>
            {sockChanged(s, k) ? (
              <rect
                className="stage-dl-ran"
                x={box.x + 3}
                y={top + 1}
                width={box.w - 6}
                height={g.rh - 2}
              />
            ) : null}
            {k.queuedOn ? (
              <rect
                className="stage-dl-waiter--timed"
                x={box.x + 4}
                y={top + 2}
                width={box.w - 8}
                height={g.rh - 4}
              />
            ) : null}
            {s.packet?.sock === k.id ? (
              <rect className="stage-dl-pc" x={box.x - 6} y={top + 1} width={4} height={g.rh - 2} />
            ) : null}
            <text className={owner.dim ? "stage-dl-small" : mono(g)} x={box.x + c.owner} y={line1}>
              {owner.text}
            </text>
            <text className={mono(g)} x={box.x + c.proto} y={line1}>
              {k.proto}
            </text>
            <rect
              className={`stage-iso-chip ${stateClass(k.state)}`}
              x={box.x + c.state}
              y={top + 2}
              width={STATE_W}
              height={CHIP_H}
            />
            <text className="stage-iso-chip-label" x={box.x + c.state + STATE_W / 2} y={top + 16}>
              {label}
            </text>
            {g.narrow ? (
              <>
                <text className="stage-dl-small" x={box.x + c.local} y={top + 32}>
                  {t.head.local}
                </text>
                <text
                  className={mono(g)}
                  x={box.x + c.local + textW(t.head.local, 11) + 4}
                  y={top + 32}
                >
                  {localText(k)}
                </text>
                <text className="stage-dl-small" x={box.x + c.peer} y={top + 32}>
                  {t.head.peer}
                </text>
                <text
                  className={mono(g)}
                  x={box.x + c.peer + textW(t.head.peer, 11) + 4}
                  y={top + 32}
                >
                  {peerText(k)}
                </text>
              </>
            ) : (
              <>
                <text className={mono(g)} x={box.x + c.local} y={line1}>
                  {localText(k)}
                </text>
                <text className={mono(g)} x={box.x + c.peer} y={line1}>
                  {peerText(k)}
                </text>
              </>
            )}
            {k.reuse ? (
              <text className="stage-dl-small" x={box.x + c.reuse} y={line1}>
                reuse
              </text>
            ) : null}
            {k.timer !== null ? (
              <text className={mono(g)} x={box.x + c.timer} y={line1}>
                {`${k.timer}s`}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

function PacketStrip({ s, g, locale }: { s: PortsState; g: Geometry; locale: Locale }) {
  const b = g.packet;
  const lines = packetLines(s, locale, g);
  const kind = s.packet?.kind ?? "";
  const cw = chipW(kind);
  return (
    <g>
      <rect className="stage-sig-term" x={b.x} y={b.y} width={b.w} height={b.h} />
      {s.packet ? (
        <g>
          <rect
            className={`stage-chip-pkt${s.packet.sock ? "" : " stage-chip-pkt--drop"}`}
            x={b.x + 12}
            y={b.y + 5}
            width={cw}
            height={CHIP_H}
          />
          <text className="stage-chip-pkt-label" x={b.x + 12 + cw / 2} y={b.y + 19}>
            {kind}
          </text>
          {lines.map((l, i) => (
            <text
              key={i}
              className={mono(g)}
              x={b.x + 12 + cw + 8 + (i === 0 ? 0 : textW("  ", g.px))}
              y={b.y + 19 + i * 18}
            >
              {l}
            </text>
          ))}
        </g>
      ) : (
        <text className="stage-dl-small" x={b.x + 12} y={b.y + 19}>
          {PORTS_SCENE_TEXT[locale].noPacket}
        </text>
      )}
    </g>
  );
}

function CallStrip({ s, g, locale }: { s: PortsState; g: Geometry; locale: Locale }) {
  const b = g.call;
  const c = callParts(s);
  if (!c)
    return (
      <g>
        <rect className="stage-sig-term" x={b.x} y={b.y} width={b.w} height={b.h} />
        <text className="stage-dl-small" x={b.x + 12} y={b.y + 19}>
          {PORTS_SCENE_TEXT[locale].noCall}
        </text>
      </g>
    );
  const rx = b.x + 12 + textW(c.head, g.px) + 6;
  const rw = c.ok ? textW(c.result, g.px) : chipW(c.result);
  return (
    <g>
      <rect className="stage-sig-term" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className={mono(g)} x={b.x + 12} y={b.y + 19}>
        {c.head}
      </text>
      {c.ok ? (
        <text className={mono(g)} x={rx} y={b.y + 19}>
          {c.result}
        </text>
      ) : (
        <g>
          <rect
            className={`stage-iso-chip stage-iso-chip--error${s.changed.includes("call") ? " stage-dl-changed" : ""}`}
            x={rx}
            y={b.y + 5}
            width={rw}
            height={CHIP_H}
          />
          <text className="stage-iso-chip-label" x={rx + rw / 2} y={b.y + 19}>
            {c.result}
          </text>
        </g>
      )}
      {c.java ? (
        <text
          className="stage-dl-small"
          x={g.narrow ? b.x + 12 : rx + rw + 8}
          y={g.narrow ? b.y + 37 : b.y + 19}
        >
          {c.java}
        </text>
      ) : null}
    </g>
  );
}

function PortsStage({
  state: s,
  locale,
  g,
  className,
}: {
  state: PortsState;
  locale: Locale;
  g: Geometry;
  className: string;
}) {
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${g.w} ${g.h}`}
      role="img"
      aria-label={stateLine(s)}
    >
      {HOST_IDS.map((id) => (
        <HostBox key={id} s={s} g={g} id={id} locale={locale} />
      ))}
      <PacketStrip s={s} g={g} locale={locale} />
      <CallStrip s={s} g={g} locale={locale} />
    </svg>
  );
}

export function PortsSocketsDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const [preset, setPreset] = useState(useStillChoice());
  const scenario: PortsScenario = SCENARIOS[preset];
  const frames = useMemo(() => portsFrames(scenario, locale), [scenario, locale]);
  const gw = useMemo(() => wide(), []);
  const gn = useMemo(() => narrow(), []);
  return (
    <StepPlayer
      key={scenario}
      title={title?.[locale] ?? PORTS_SCENE_TEXT[locale].heading}
      frames={frames}
      renderStage={(frame) => (
        <>
          <PortsStage state={frame.state} locale={locale} g={gw} className="stage-only-wide" />
          <PortsStage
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
