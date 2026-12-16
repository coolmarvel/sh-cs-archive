"use client";

// 이더넷과 ARP 장면 (NET-005). 위에 호스트 A, B, C 와 라우터 R, 가운데 스위치(포트 1~4), 아래에 보내는 쪽의 ARP 캐시와
// 스위치 MAC 표, 맨 아래에 지금 선 위에 있는 프레임의 칸(목적지 MAC, 출발지 MAC, 타입, 내용).
// 넓은 배치(688)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, globals.css stage-only-*).
// 선 위의 프레임은 칩(ARP 는 파랑, IP 는 초록)과 방향 삼각형, 넘쳐 보내기는 여러 선에 칩이 함께 뜬다.
// 색과 글자는 globals.css 의 stage-arp-*, 표 칸은 조인 장면의 stage-join-* 를 쓴다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { arpFramesFor, HOSTS, shortMac, type ArpScenario, type ArpState } from "./frames";
import {
  CHIP_H,
  CHIP_W,
  FRAME_H,
  hostCx,
  hostX,
  NARROW,
  PORT_H,
  PORT_W,
  ROW_H,
  WIDE,
  type ArpLayout,
  type TableBox,
} from "./layout";

export const SCENE_TEXT = {
  ko: {
    router: "라우터",
    switchName: "스위치",
    arpTitle: (owner: string) => `${owner} 의 ARP 캐시`,
    macTitle: "스위치 MAC 표",
    port: "포트",
    empty: "비었음",
    frameHeads: ["목적지 MAC", "출발지 MAC", "타입", "내용"],
    noFrame: "선 위에 프레임 없음",
    legend: "R: 라우터, IP 192.168.0.x, MAC 02:00:00:00:00:xx",
  },
  en: {
    router: "router",
    switchName: "switch",
    arpTitle: (owner: string) => `${owner}'s ARP cache`,
    macTitle: "Switch MAC table",
    port: "port",
    empty: "empty",
    frameHeads: ["dst MAC", "src MAC", "type", "payload"],
    noFrame: "no frame on the wire",
    legend: "R: router, IP 192.168.0.x, MAC 02:00:00:00:00:xx",
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<ArpScenario, string>> = {
  ko: { arp: "ARP 요청과 응답", switch: "스위치 배우기", gateway: "다른 네트워크로" },
  en: { arp: "ARP request and reply", switch: "Switch learning", gateway: "To another network" },
};

/** 표 하나: 머리 줄 + 줄들 (비면 점선 한 줄) */
function Table({
  box,
  head,
  rows,
  fresh,
  empty,
}: {
  box: TableBox;
  head: readonly string[];
  rows: readonly (readonly string[])[];
  fresh: (row: readonly string[]) => boolean;
  empty: string;
}) {
  const { x, cols, y: top } = box;
  const xs = cols.map((_, i) => x + cols.slice(0, i).reduce((a, b) => a + b, 0));
  const w = cols.reduce((a, b) => a + b, 0);
  return (
    <g>
      {head.map((h, i) => (
        <g key={`h${i}`}>
          <rect className="stage-join-head" x={xs[i]} y={top} width={cols[i]} height={ROW_H} />
          <text className="stage-join-head-label" x={xs[i] + cols[i] / 2} y={top + 15}>
            {h}
          </text>
        </g>
      ))}
      {rows.length === 0 ? (
        <>
          <rect className="stage-bfs-qslot" x={x} y={top + ROW_H} width={w} height={ROW_H} />
          <text className="stage-bfs-end" x={x + w / 2} y={top + ROW_H + 15}>
            {empty}
          </text>
        </>
      ) : null}
      {rows.map((row, r) => {
        const y = top + (r + 1) * ROW_H;
        const isNew = fresh(row);
        return (
          <g key={`r${r}`}>
            {row.map((v, i) => (
              <g key={i}>
                <rect
                  className={`stage-join-cell${isNew ? " stage-arp-cell--new" : ""}`}
                  x={xs[i]}
                  y={y}
                  width={cols[i]}
                  height={ROW_H}
                />
                <text className="stage-join-value" x={xs[i] + cols[i] / 2} y={y + 15}>
                  {v}
                </text>
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

/** 줄인 호스트 칸의 글자: IP 끝 자리, MAC 끝 바이트 (나머지는 범례 줄) */
const ipTail = (ip: string) => `.${ip.split(".").pop()}`;
const macTail = (mac: string) => `:${shortMac(mac)}`;

function ArpStage({
  state,
  locale,
  label,
  l,
  className,
}: {
  state: ArpState;
  locale: Locale;
  label: string;
  l: ArpLayout;
  className: string;
}) {
  const t = SCENE_TEXT[locale];
  const busy = new Set(state.chips.map((c) => c.link));
  const f = state.frame;
  const frameValues = f ? [f.dst, f.src, f.type, f.payload] : null;
  const { w: hw, h: hh, y: hy, compact } = l.host;
  const switchCx = (hostCx(l, 0) + hostCx(l, 3)) / 2;
  // 줄인 배치에서는 스위치 이름을 포트 1 옆 대신 포트 2 와 3 사이에 쓴다
  const switchLabelX = compact ? (hostCx(l, 1) + hostCx(l, 2)) / 2 - 20 : hostX(l, 0) + 8;
  const frameLeft = l.frame[0].cells[0].x;
  const frameW = l.frame[0].cells.reduce((sum, c) => sum + c.w, 0);
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {/* 선: 호스트 아래에서 스위치 포트까지 */}
      {HOSTS.map((_, i) => (
        <line
          key={`l${i}`}
          className={`stage-arp-link${busy.has(i) ? " stage-arp-link--busy" : ""}`}
          x1={hostCx(l, i)}
          y1={hy + hh}
          x2={hostCx(l, i)}
          y2={l.sw.y}
        />
      ))}

      {/* 호스트 */}
      {HOSTS.map((h, i) => (
        <g key={h.name} className={state.dim.includes(i) ? "stage-arp-dim" : undefined}>
          <rect
            className={`stage-arp-host${state.sender === i ? " stage-arp-host--sender" : ""}`}
            x={hostX(l, i)}
            y={hy}
            width={hw}
            height={hh}
          />
          <text className="stage-arp-name" x={hostCx(l, i)} y={hy + 18}>
            {h.name === "R" && !compact ? `R (${t.router})` : h.name}
          </text>
          <text className="stage-arp-ip" x={hostCx(l, i)} y={hy + (compact ? 33 : 35)}>
            {compact ? ipTail(h.ip) : h.ip}
          </text>
          <text className="stage-arp-mac" x={hostCx(l, i)} y={hy + (compact ? 46 : 51)}>
            {compact ? macTail(h.mac) : h.mac}
          </text>
          {state.ring === i ? (
            <rect
              className="stage-arp-match"
              x={hostX(l, i) - 4}
              y={hy - 4}
              width={hw + 8}
              height={hh + 8}
            />
          ) : null}
        </g>
      ))}

      {/* 스위치와 포트 */}
      <rect
        className="stage-arp-switch"
        x={hostX(l, 0)}
        y={l.sw.y}
        width={hostX(l, 3) + hw - hostX(l, 0)}
        height={l.sw.h}
      />
      <text className="stage-arp-switch-label" x={switchLabelX} y={l.sw.y + l.sw.h / 2 + 5}>
        {t.switchName}
      </text>
      {HOSTS.map((_, i) => (
        <g key={`p${i}`}>
          <rect
            className={`stage-arp-port${state.learnPort === i + 1 ? " stage-arp-port--learn" : ""}`}
            x={hostCx(l, i) - PORT_W / 2}
            y={l.sw.y + (l.sw.h - PORT_H) / 2}
            width={PORT_W}
            height={PORT_H}
          />
          <text className="stage-arp-port-label" x={hostCx(l, i)} y={l.sw.y + l.sw.h / 2 + 4}>
            {i + 1}
          </text>
        </g>
      ))}

      {/* 선 위의 프레임 칩과 방향 */}
      {state.chips.map((c) => {
        const cx = hostCx(l, c.link);
        const cy = l.chipCy;
        const tipY = c.dir === "down" ? cy + CHIP_H / 2 + 9 : cy - CHIP_H / 2 - 9;
        const baseY = c.dir === "down" ? cy + CHIP_H / 2 + 2 : cy - CHIP_H / 2 - 2;
        return (
          <g key={`c${c.link}`}>
            <rect
              className={`stage-arp-chip${c.kind === "ip" ? " stage-arp-chip--ip" : ""}`}
              x={cx - CHIP_W / 2}
              y={cy - CHIP_H / 2}
              width={CHIP_W}
              height={CHIP_H}
            />
            <text className="stage-arp-chip-label" x={cx} y={cy + 4}>
              {c.kind === "ip" ? "IP" : "ARP"}
            </text>
            <polygon
              className="stage-arp-dir"
              points={`${cx},${tipY} ${cx - 5},${baseY} ${cx + 5},${baseY}`}
            />
          </g>
        );
      })}

      {/* 스위치 판단 */}
      {state.decision
        ? state.decision.map((line, i) =>
            line ? (
              <text key={`d${i}`} className="stage-arp-decision" x={switchCx} y={l.decisionY[i]}>
                {line}
              </text>
            ) : null,
          )
        : null}

      {l.legendY !== null ? (
        <text className="stage-arp-legend" x={hostX(l, 0)} y={l.legendY}>
          {t.legend}
        </text>
      ) : null}

      {/* 표 */}
      <text className="stage-bfs-label" x={l.arp.x} y={l.arp.titleY}>
        {t.arpTitle(HOSTS[state.cacheOwner].name)}
      </text>
      <Table
        box={l.arp}
        head={["IP", "MAC"]}
        rows={state.arpCache.map((r) => [r.ip, r.mac])}
        fresh={(row) => row[0] === state.newIp}
        empty={t.empty}
      />
      <text className="stage-bfs-label" x={l.mac.x} y={l.mac.titleY}>
        {t.macTitle}
      </text>
      <Table
        box={l.mac}
        head={["MAC", t.port]}
        rows={state.macTable.map((r) => [r.mac, String(r.port)])}
        fresh={(row) => row[0] === state.newMac}
        empty={t.empty}
      />

      {/* 선 위의 프레임 칸: 넓은 배치는 한 줄, 좁은 배치는 두 줄 */}
      {l.frame.map((row, ri) =>
        row.cells.map((c) => (
          <text key={`fh${ri}-${c.i}`} className="stage-arp-fhead" x={c.x + c.w / 2} y={row.headY}>
            {t.frameHeads[c.i]}
          </text>
        )),
      )}
      {frameValues ? (
        l.frame.map((row, ri) =>
          row.cells.map((c) => {
            const v = frameValues[c.i];
            return (
              <g key={`fv${ri}-${c.i}`}>
                <rect
                  className={`stage-join-cell${c.i === 0 && v === "ff:ff:ff:ff:ff:ff" ? " stage-arp-cell--broadcast" : ""}`}
                  x={c.x}
                  y={row.y}
                  width={c.w}
                  height={FRAME_H}
                />
                <text className="stage-join-value" x={c.x + c.w / 2} y={row.y + 16}>
                  {v}
                </text>
              </g>
            );
          }),
        )
      ) : (
        <>
          <rect
            className="stage-bfs-qslot"
            x={frameLeft}
            y={l.frame[0].y}
            width={frameW}
            height={FRAME_H}
          />
          <text className="stage-bfs-end" x={frameLeft + frameW / 2} y={l.frame[0].y + 16}>
            {t.noFrame}
          </text>
        </>
      )}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e): "flood | ff<0a 0x0806 | wire 2u 3u 4u | sw 0a:1 | arp -" */
export function stageLabel(s: ArpState): string {
  const frame = s.frame ? `${shortMac(s.frame.dst)}<${shortMac(s.frame.src)} ${s.frame.type}` : "-";
  const wire = s.chips.map((c) => `${c.link + 1}${c.dir === "down" ? "d" : "u"}`).join(" ") || "-";
  const sw = s.macTable.map((r) => `${shortMac(r.mac)}:${r.port}`).join(" ") || "-";
  const arp = s.arpCache.map((r) => `${r.ip.split(".").pop()}=${shortMac(r.mac)}`).join(" ") || "-";
  return `${s.event} | ${frame} | wire ${wire} | sw ${sw} | arp ${arp}`;
}

export function ArpDemo({ title }: { title?: { ko: string; en: string } }) {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: ArpScenario[] = ["arp", "switch", "gateway"];
  const [preset, setPreset] = useState(useStillChoice());
  const scenario = scenarios[preset];
  const frames = useMemo(() => arpFramesFor(scenario, locale), [scenario, locale]);
  const heading =
    title?.[locale] ??
    (locale === "ko"
      ? "이더넷과 ARP: 스위치 하나에 붙은 랜에서 프레임이 가는 길 (예시 네트워크)"
      : "Ethernet and ARP: how frames travel on a LAN with one switch (example network)");
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const label = stageLabel(frame.state);
        return (
          <>
            <ArpStage
              state={frame.state}
              locale={locale}
              label={label}
              l={WIDE}
              className="stage-svg--wide stage-only-wide"
            />
            <ArpStage
              state={frame.state}
              locale={locale}
              label={label}
              l={NARROW}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((s, i) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={i === preset}
                onClick={() => setPreset(i)}
              >
                {keepText(SCENARIO_LABELS[locale][s])}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
