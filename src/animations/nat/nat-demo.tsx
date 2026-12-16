"use client";

// NAT 장면 (NET-008). 공유기 R 을 가운데 두고 안쪽 망(A, B)과 바깥(S, C)을 잇는다. 단계마다 패킷 하나가 한 구간을
// 가거나 R 이 표를 본다. 패킷이 지나는 선은 `hover-edge` 와 화살촉, R 을 지나며 바뀐 출발지나 도착지 칸은 accent,
// 막힌 패킷은 danger 칩. 아래 NAT 표에서 새로 적은 줄은 success 테두리, 찾아낸 줄은 hover-edge 테두리.
// 넓은 배치(640)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(layout.ts, ADR-0008).
import { useMemo, useState } from "react";
import { StepPlayer } from "@/components/player/step-player";
import { useStillChoice } from "@/components/player/still-context";
import type { Locale } from "@/lib/i18n/config";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import {
  ADDR,
  HOSTS_IN,
  NAT_TEXT,
  SCENARIO_LABELS,
  epText,
  natFrames,
  type Host,
  type NatScenario,
  type NatState,
  type Packet,
} from "./frames";
import { NARROW, ROWS_MAX, WIDE, colX, rowTop, tableW, type Box, type NatLayout } from "./layout";

type Outer = Exclude<Host, "R">;

/** 패킷이 지나는 선: 안쪽이나 바깥 호스트 쪽 */
export function busyLink(p: Packet | null): Outer | null {
  if (!p || p.leg === "at") return null;
  return (p.from === "R" ? p.to : p.from) as Outer;
}

/** 패킷 구간 글자 */
export function routeText(p: Packet, locale: Locale): string {
  if (p.leg === "at") return locale === "ko" ? "R 안에서 표 찾기" : "table lookup in R";
  return `${p.from} -> ${p.to}`;
}

export function ruleText(s: NatState, locale: Locale): string {
  const t = NAT_TEXT[locale];
  return s.rule ? `${t.rule}: TCP ${s.rule.port} -> ${epText(s.rule.to)}` : t.noRule;
}

const HOST_IP: Record<Outer, string> = { A: ADDR.A, B: ADDR.B, S: ADDR.S, C: ADDR.C };

/** 화살촉: 선 끝(x2, y2 쪽이 R)에서 패킷이 가는 쪽으로 */
function arrowHead(
  link: { x1: number; y1: number; x2: number; y2: number },
  towardRouter: boolean,
) {
  const [tx, ty, fx, fy] = towardRouter
    ? [link.x2, link.y2, link.x1, link.y1]
    : [link.x1, link.y1, link.x2, link.y2];
  const len = Math.hypot(tx - fx, ty - fy);
  const ux = (tx - fx) / len;
  const uy = (ty - fy) / len;
  const bx = tx - ux * 9;
  const by = ty - uy * 9;
  return `${tx},${ty} ${bx - uy * 5},${by + ux * 5} ${bx + uy * 5},${by - ux * 5}`;
}

function Field({
  b,
  label,
  value,
  changed,
}: {
  b: Box;
  label: string;
  value: string;
  changed: boolean;
}) {
  return (
    <g>
      <rect
        className={`stage-nat-field${changed ? " stage-nat-field--changed" : ""}`}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
      />
      <text className="stage-nat-field-label" x={b.x + 8} y={b.y + 16}>
        <tspan className="stage-nat-muted">{label}</tspan> {value}
      </text>
    </g>
  );
}

function Scene({
  s,
  l,
  locale,
  label,
  className,
}: {
  s: NatState;
  l: NatLayout;
  locale: Locale;
  label: string;
  className: string;
}) {
  const t = NAT_TEXT[locale];
  const active = HOSTS_IN[s.scenario];
  const p = s.packet;
  const busy = busyLink(p);
  const dim = (h: Host) => (active.includes(h) ? "" : " stage-nat-dim");
  const routerClass = !p
    ? ""
    : p.blocked
      ? " stage-nat-router--blocked"
      : p.leg === "at"
        ? " stage-nat-router--busy"
        : "";
  const cols = l.cols;
  const tw = tableW(l);
  const head = l.narrow
    ? [t.head.inside, t.head.outside, t.head.via]
    : [t.head.inside, t.head.outside, t.head.peer, t.head.via];
  const note =
    s.scenario === "inbound"
      ? ruleText(s, locale)
      : s.sums
        ? l.notePrefix
          ? `${locale === "ko" ? "다시 계산한 값" : "recomputed"}: ${s.sums}`
          : s.sums
        : "";
  const zone = (b: Box, text: string) => (
    <g>
      <rect className="stage-nat-zone" x={b.x} y={b.y} width={b.w} height={b.h} />
      <text className="stage-nat-zone-label" x={b.x + 10} y={b.y + l.zoneLabelDy}>
        {text}
      </text>
    </g>
  );
  return (
    <svg
      className={`stage-svg ${className}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label={label}
    >
      {zone(l.inside, `${t.inside} 192.168.0.0/24`)}
      {zone(l.outside, t.outside)}
      {(Object.keys(l.links) as Outer[]).map((h) => {
        const k = l.links[h];
        return (
          <g key={h} className={dim(h).trim()}>
            <line
              className={`stage-nat-link${busy === h ? " stage-nat-link--busy" : ""}`}
              x1={k.x1}
              y1={k.y1}
              x2={k.x2}
              y2={k.y2}
            />
            {busy === h && p && (
              <polygon className="stage-nat-arrow" points={arrowHead(k, p.to === "R")} />
            )}
          </g>
        );
      })}
      {(Object.keys(l.hosts) as Outer[]).map((h) => {
        const b = l.hosts[h];
        return (
          <g key={h} className={dim(h).trim()}>
            <rect className="stage-nat-host" x={b.x} y={b.y} width={b.w} height={b.h} />
            <text className="stage-nat-name" x={b.x + 14} y={b.y + 26}>
              {h}
            </text>
            <text className="stage-nat-ip" x={b.x + 38} y={b.y + 25}>
              {HOST_IP[h]}
            </text>
          </g>
        );
      })}
      <rect
        className={`stage-nat-host stage-nat-router${routerClass}`}
        x={l.router.x}
        y={l.router.y}
        width={l.router.w}
        height={l.router.h}
      />
      <text
        className={`stage-nat-name${l.narrow ? "" : " stage-nat-name--center"}`}
        x={l.routerNameX}
        y={l.routerNameY}
      >
        R
      </text>
      <text className="stage-nat-ip" x={l.routerIpX} y={l.routerIp1Y}>
        <tspan className="stage-nat-muted">{locale === "ko" ? "안" : "in"}</tspan> {ADDR.RIN}
      </text>
      <text className="stage-nat-ip" x={l.routerIpX} y={l.routerIp2Y}>
        <tspan className="stage-nat-muted">{locale === "ko" ? "밖" : "out"}</tspan> {ADDR.ROUT}
      </text>

      {p ? (
        <g>
          <rect
            className={`stage-nat-chip${p.blocked ? " stage-nat-chip--blocked" : ""}`}
            x={l.kindChip.x}
            y={l.kindChip.y}
            width={l.kindChip.w}
            height={l.kindChip.h}
          />
          <text
            className="stage-nat-chip-label"
            x={l.kindChip.x + l.kindChip.w / 2}
            y={l.kindChip.y + 16}
          >
            {t.kind[p.kind]}
          </text>
          <text className="stage-nat-route" x={l.routeX} y={l.routeY}>
            {p.blocked ? t.blocked : routeText(p, locale)}
          </text>
          <Field
            b={l.srcBox}
            label={t.from}
            value={epText(p.src)}
            changed={p.changed.includes("src")}
          />
          <Field
            b={l.dstBox}
            label={t.to}
            value={epText(p.dst)}
            changed={p.changed.includes("dst")}
          />
        </g>
      ) : (
        <text className="stage-nat-route stage-nat-muted" x={l.kindChip.x} y={l.routeY}>
          {locale === "ko" ? "지나는 패킷 없음" : "no packet in flight"}
        </text>
      )}

      {note && (
        <g>
          {s.scenario === "inbound" && (
            <rect
              className={`stage-nat-rule${s.ruleNew ? " stage-nat-rule--new" : ""}${s.rule ? "" : " stage-nat-rule--none"}`}
              x={l.tableX}
              y={l.noteY - 16}
              width={tw}
              height={22}
            />
          )}
          <text className="stage-nat-note" x={l.tableX + 8} y={l.noteY}>
            {note}
          </text>
        </g>
      )}

      <text className="stage-join-title" x={l.tableX} y={l.tableTitleY}>
        {t.table}
      </text>
      <rect
        className="stage-join-head"
        x={colX(l, 0)}
        y={l.headY}
        width={cols[0]}
        height={l.headH}
      />
      <text className="stage-join-head-label" x={colX(l, 0) + cols[0] / 2} y={l.headY + 15}>
        #
      </text>
      {head.map((h, i) => (
        <g key={h}>
          <rect
            className="stage-join-head"
            x={colX(l, i + 1)}
            y={l.headY}
            width={cols[i + 1]}
            height={l.headH}
          />
          <text
            className="stage-join-head-label"
            x={colX(l, i + 1) + cols[i + 1] / 2}
            y={l.headY + 15}
          >
            {h}
          </text>
        </g>
      ))}
      {s.rows.length === 0 && (
        <text className="stage-nat-note stage-nat-muted" x={l.tableX + 8} y={rowTop(l, 0) + 17}>
          {t.empty}
        </text>
      )}
      {s.rows.slice(0, ROWS_MAX).map((r, i) => {
        const y = rowTop(l, i);
        const mod =
          s.newRow === i
            ? " stage-join-cell--new"
            : s.hitRow === i
              ? " stage-join-cell--inner"
              : "";
        const cells = l.narrow
          ? [String(i + 1), epText(r.inside), epText(r.outside), t.via[r.via]]
          : [String(i + 1), epText(r.inside), epText(r.outside), epText(r.peer), t.via[r.via]];
        return (
          <g key={i}>
            {cells.map((c, j) => (
              <g key={j}>
                <rect
                  className={`stage-join-cell${mod}`}
                  x={colX(l, j)}
                  y={y}
                  width={cols[j]}
                  height={l.rowH}
                />
                <text className="stage-join-value" x={colX(l, j) + cols[j] / 2} y={y + 16}>
                  {c}
                </text>
              </g>
            ))}
            {l.narrow && (
              <g>
                <rect
                  className={`stage-join-cell stage-nat-peer-cell${mod}`}
                  x={colX(l, 1)}
                  y={y + l.rowH}
                  width={tw - cols[0]}
                  height={l.peerH}
                />
                <text className="stage-nat-note" x={colX(l, 1) + 8} y={y + l.rowH + 15}>
                  <tspan className="stage-nat-muted">{t.peer}</tspan> {epText(r.peer)}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** 장면 요약 (스크린 리더, e2e) */
export function stageLabel(s: NatState): string {
  const p = s.packet;
  const pkt = !p
    ? "-"
    : `${p.kind} ${p.from} -> ${p.to} ${p.leg} ${epText(p.src)} -> ${epText(p.dst)}${p.blocked ? " blocked" : ""}`;
  const rows = s.rows.length
    ? s.rows
        .map(
          (r, i) => `${i + 1}: ${epText(r.inside)} ${epText(r.outside)} ${epText(r.peer)} ${r.via}`,
        )
        .join(", ")
    : "empty";
  const rule = s.rule ? `${s.rule.port} -> ${epText(s.rule.to)}` : "-";
  return `${pkt} | ${rows} | rule ${rule}`;
}

export function NatDemo() {
  const locale = useLocale();
  const m = useMessages().player;
  const scenarios: NatScenario[] = ["outbound", "samePort", "inbound"];
  const [si, setSi] = useState(useStillChoice());
  const scenario = scenarios[si];
  const frames = useMemo(() => natFrames(scenario, locale), [scenario, locale]);
  const heading =
    locale === "ko"
      ? "NAT: 공유기 R 의 주소 변환 표 (NAPT, 예시 주소)"
      : "NAT: router R's translation table (NAPT, example addresses)";
  return (
    <StepPlayer
      key={scenario}
      title={heading}
      frames={frames}
      renderStage={(frame) => {
        const label = stageLabel(frame.state);
        return (
          <>
            <Scene
              s={frame.state}
              l={WIDE}
              locale={locale}
              label={label}
              className="stage-only-wide"
            />
            <Scene
              s={frame.state}
              l={NARROW}
              locale={locale}
              label={label}
              className="stage-svg--narrow stage-only-narrow"
            />
          </>
        );
      }}
      options={
        <>
          <span className="anim__option-label">{m.scenario}</span>
          <div className="sh-segment" role="radiogroup" aria-label={m.scenario}>
            {scenarios.map((sc, i) => (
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
