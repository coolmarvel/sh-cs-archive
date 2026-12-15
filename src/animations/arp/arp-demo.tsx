"use client";

// 이더넷과 ARP 장면 (NET-005). 위에 호스트 A, B, C 와 라우터 R, 가운데 스위치(포트 1~4), 아래에 A 의 ARP 캐시와
// 스위치 MAC 표, 맨 아래에 지금 선 위에 있는 프레임의 칸(목적지 MAC, 출발지 MAC, 타입, 내용).
// 선 위의 프레임은 칩(ARP 는 파랑, IP 는 초록)과 방향 삼각형, 넘쳐 보내기는 여러 선에 칩이 함께 뜬다.
// 색과 글자는 globals.css 의 stage-arp-*, 표 칸은 조인 장면의 stage-join-* 를 쓴다.
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import { arpFramesFor, HOSTS, shortMac, type ArpScenario, type ArpState } from "./frames";
import {
  ARP_COLS,
  ARP_X,
  CHIP_CY,
  CHIP_H,
  CHIP_W,
  DECISION_Y,
  FRAME_COLS,
  FRAME_H,
  FRAME_HEAD_Y,
  FRAME_Y,
  HOST_H,
  HOST_W,
  HOST_Y,
  hostCx,
  hostX,
  MAC_COLS,
  MAC_X,
  PORT_H,
  PORT_W,
  ROW_H,
  SWITCH_H,
  SWITCH_Y,
  TABLE_TITLE_Y,
  TABLE_Y,
  VIEW_H,
  VIEW_W,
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
  },
} as const;

export const SCENARIO_LABELS: Record<Locale, Record<ArpScenario, string>> = {
  ko: { arp: "ARP 요청과 응답", switch: "스위치 배우기", gateway: "다른 네트워크로" },
  en: { arp: "ARP request and reply", switch: "Switch learning", gateway: "To another network" },
};

/** 표 하나: 머리 줄 + 줄들 (비면 점선 한 줄) */
function Table({
  x,
  cols,
  head,
  rows,
  fresh,
  empty,
}: {
  x: number;
  cols: readonly number[];
  head: readonly string[];
  rows: readonly (readonly string[])[];
  fresh: (row: readonly string[]) => boolean;
  empty: string;
}) {
  const xs = cols.map((_, i) => x + cols.slice(0, i).reduce((a, b) => a + b, 0));
  const w = cols.reduce((a, b) => a + b, 0);
  return (
    <g>
      {head.map((h, i) => (
        <g key={`h${i}`}>
          <rect className="stage-join-head" x={xs[i]} y={TABLE_Y} width={cols[i]} height={ROW_H} />
          <text className="stage-join-head-label" x={xs[i] + cols[i] / 2} y={TABLE_Y + 15}>
            {h}
          </text>
        </g>
      ))}
      {rows.length === 0 ? (
        <>
          <rect className="stage-bfs-qslot" x={x} y={TABLE_Y + ROW_H} width={w} height={ROW_H} />
          <text className="stage-bfs-end" x={x + w / 2} y={TABLE_Y + ROW_H + 15}>
            {empty}
          </text>
        </>
      ) : null}
      {rows.map((row, r) => {
        const y = TABLE_Y + (r + 1) * ROW_H;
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

function ArpStage({ state, locale, label }: { state: ArpState; locale: Locale; label: string }) {
  const t = SCENE_TEXT[locale];
  const busy = new Set(state.chips.map((c) => c.link));
  const frameXs = FRAME_COLS.map(
    (_, i) => ARP_X + FRAME_COLS.slice(0, i).reduce((a, b) => a + b, 0),
  );
  const f = state.frame;
  const frameValues = f ? [f.dst, f.src, f.type, f.payload] : null;
  const switchCx = (hostCx(0) + hostCx(3)) / 2;
  return (
    <svg
      className="stage-svg stage-svg--wide"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={label}
    >
      {/* 선: 호스트 아래에서 스위치 포트까지 */}
      {HOSTS.map((_, i) => (
        <line
          key={`l${i}`}
          className={`stage-arp-link${busy.has(i) ? " stage-arp-link--busy" : ""}`}
          x1={hostCx(i)}
          y1={HOST_Y + HOST_H}
          x2={hostCx(i)}
          y2={SWITCH_Y}
        />
      ))}

      {/* 호스트 */}
      {HOSTS.map((h, i) => (
        <g key={h.name} className={state.dim.includes(i) ? "stage-arp-dim" : undefined}>
          <rect
            className={`stage-arp-host${state.sender === i ? " stage-arp-host--sender" : ""}`}
            x={hostX(i)}
            y={HOST_Y}
            width={HOST_W}
            height={HOST_H}
          />
          <text className="stage-arp-name" x={hostCx(i)} y={HOST_Y + 18}>
            {h.name === "R" ? `R (${t.router})` : h.name}
          </text>
          <text className="stage-arp-ip" x={hostCx(i)} y={HOST_Y + 35}>
            {h.ip}
          </text>
          <text className="stage-arp-mac" x={hostCx(i)} y={HOST_Y + 51}>
            {h.mac}
          </text>
          {state.ring === i ? (
            <rect
              className="stage-arp-match"
              x={hostX(i) - 4}
              y={HOST_Y - 4}
              width={HOST_W + 8}
              height={HOST_H + 8}
            />
          ) : null}
        </g>
      ))}

      {/* 스위치와 포트 */}
      <rect
        className="stage-arp-switch"
        x={hostX(0)}
        y={SWITCH_Y}
        width={hostX(3) + HOST_W - hostX(0)}
        height={SWITCH_H}
      />
      <text className="stage-arp-switch-label" x={hostX(0) + 8} y={SWITCH_Y + 20}>
        {t.switchName}
      </text>
      {HOSTS.map((_, i) => (
        <g key={`p${i}`}>
          <rect
            className={`stage-arp-port${state.learnPort === i + 1 ? " stage-arp-port--learn" : ""}`}
            x={hostCx(i) - PORT_W / 2}
            y={SWITCH_Y + (SWITCH_H - PORT_H) / 2}
            width={PORT_W}
            height={PORT_H}
          />
          <text className="stage-arp-port-label" x={hostCx(i)} y={SWITCH_Y + SWITCH_H / 2 + 4}>
            {i + 1}
          </text>
        </g>
      ))}

      {/* 선 위의 프레임 칩과 방향 */}
      {state.chips.map((c) => {
        const cx = hostCx(c.link);
        const tipY = c.dir === "down" ? CHIP_CY + CHIP_H / 2 + 9 : CHIP_CY - CHIP_H / 2 - 9;
        const baseY = c.dir === "down" ? CHIP_CY + CHIP_H / 2 + 2 : CHIP_CY - CHIP_H / 2 - 2;
        return (
          <g key={`c${c.link}`}>
            <rect
              className={`stage-arp-chip${c.kind === "ip" ? " stage-arp-chip--ip" : ""}`}
              x={cx - CHIP_W / 2}
              y={CHIP_CY - CHIP_H / 2}
              width={CHIP_W}
              height={CHIP_H}
            />
            <text className="stage-arp-chip-label" x={cx} y={CHIP_CY + 4}>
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
              <text key={`d${i}`} className="stage-arp-decision" x={switchCx} y={DECISION_Y[i]}>
                {line}
              </text>
            ) : null,
          )
        : null}

      {/* 표 */}
      <text className="stage-bfs-label" x={ARP_X} y={TABLE_TITLE_Y}>
        {t.arpTitle(HOSTS[state.cacheOwner].name)}
      </text>
      <Table
        x={ARP_X}
        cols={ARP_COLS}
        head={["IP", "MAC"]}
        rows={state.arpCache.map((r) => [r.ip, r.mac])}
        fresh={(row) => row[0] === state.newIp}
        empty={t.empty}
      />
      <text className="stage-bfs-label" x={MAC_X} y={TABLE_TITLE_Y}>
        {t.macTitle}
      </text>
      <Table
        x={MAC_X}
        cols={MAC_COLS}
        head={["MAC", t.port]}
        rows={state.macTable.map((r) => [r.mac, String(r.port)])}
        fresh={(row) => row[0] === state.newMac}
        empty={t.empty}
      />

      {/* 선 위의 프레임 칸 */}
      {t.frameHeads.map((h, i) => (
        <text
          key={`fh${i}`}
          className="stage-arp-fhead"
          x={frameXs[i] + FRAME_COLS[i] / 2}
          y={FRAME_HEAD_Y}
        >
          {h}
        </text>
      ))}
      {frameValues ? (
        frameValues.map((v, i) => (
          <g key={`fv${i}`}>
            <rect
              className={`stage-join-cell${i === 0 && v === "ff:ff:ff:ff:ff:ff" ? " stage-arp-cell--broadcast" : ""}`}
              x={frameXs[i]}
              y={FRAME_Y}
              width={FRAME_COLS[i]}
              height={FRAME_H}
            />
            <text className="stage-join-value" x={frameXs[i] + FRAME_COLS[i] / 2} y={FRAME_Y + 16}>
              {v}
            </text>
          </g>
        ))
      ) : (
        <>
          <rect
            className="stage-bfs-qslot"
            x={ARP_X}
            y={FRAME_Y}
            width={FRAME_COLS.reduce((a, b) => a + b, 0)}
            height={FRAME_H}
          />
          <text className="stage-bfs-end" x={VIEW_W / 2} y={FRAME_Y + 16}>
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
  const [preset, setPreset] = useState(0);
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
      renderStage={(frame) => (
        <ArpStage state={frame.state} locale={locale} label={stageLabel(frame.state)} />
      )}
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
