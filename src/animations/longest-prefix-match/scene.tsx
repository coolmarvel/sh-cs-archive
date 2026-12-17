"use client";

// 가장 긴 접두사 (NET-006): 줄마다 막대 하나. 막대의 길이가 접두사의 길이라서 누가 이기는지 눈으로 견준다.
import { Block, Cross, Pill, ScenePlayer, Wire, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Route, type Status } from "./frames";

const TONE: Record<Status, Tone> = {
  idle: "idle",
  match: "active",
  miss: "idle",
  lost: "active",
  win: "done",
};

export function LongestPrefixMatchScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  const hops: Record<Route["hop"], string> = {
    R: "R",
    R2: "R2",
    tun0: "tun0",
    direct: ko ? "바로" : "direct",
    wired: ko ? "유선" : "cable",
    wireless: ko ? "무선" : "Wi-Fi",
  };
  return (
    <ScenePlayer
      title={
        ko ? "맞는 줄이 여럿이면 가장 긴 접두사" : "When several rows match, the longest prefix"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const n = s.rows.length;
        const left = v.pick(58, 16);
        const barW = (len: number) => v.pick(150 + 14.4 * len, 80 + 3.4 * len);
        const barH = v.pick(52, 42);
        const gap = v.pick(n === 5 ? 70 : 96, n === 5 ? 62 : 84);
        const top = v.pick(n === 5 ? 182 : 226, n === 5 ? 138 : 186);
        const rowY = (i: number) => top + i * gap;
        const hop = { x: v.pick(852, 356), w: v.pick(100, 60) };
        const packet = { w: v.pick(168, 104), h: v.pick(54, 32) };
        const winner = s.rows.findIndex((r) => r.status === "win");
        const barEnd = (i: number) => left + barW(s.rows[i].len);
        const start = { x: v.cx, y: v.pick(n === 5 ? 86 : 104, n === 5 ? 64 : 82) };
        const metricX = v.pick(318, 144);
        const goal =
          winner < 0 || !s.sent
            ? start
            : {
                x: s.metrics
                  ? v.pick(580, 251)
                  : (barEnd(winner) + v.pick(12, 6) + hop.x - hop.w / 2) / 2,
                y: rowY(winner),
              };
        return (
          <>
            {s.rows.map((r, i) => (
              <Wire
                key={`wire-${r.id}`}
                from={{ x: barEnd(i), y: rowY(i) }}
                to={{ x: hop.x - hop.w / 2, y: rowY(i) }}
                tone="done"
                active={r.status === "win"}
                broken={r.status === "miss"}
                dim={r.status === "miss" || r.status === "lost"}
              />
            ))}
            {s.rows.map((r, i) => {
              const out = r.status === "miss" || r.status === "lost";
              return (
                <Block
                  key={`bar-${r.id}`}
                  x={left + barW(r.len) / 2}
                  y={rowY(i)}
                  w={barW(r.len)}
                  h={barH}
                  tone={TONE[r.status]}
                  label={`${r.net}/${r.len}`}
                  size={v.pick(24, 13)}
                  lift={r.status === "win" || (winner < 0 && r.status === "match")}
                  dim={out}
                  after={r.status === "miss" ? 0.3 : 0}
                />
              );
            })}
            {s.rows.map((r, i) => (
              <Block
                key={`hop-${r.id}`}
                x={hop.x}
                y={rowY(i)}
                w={hop.w}
                h={barH}
                tone={
                  r.status === "win" ? "done" : s.hops && r.status !== "miss" ? "focus" : "dark"
                }
                label={hops[r.hop]}
                mono={!["direct", "wired", "wireless"].includes(r.hop)}
                size={v.pick(24, 15)}
                lift={r.status === "win" || (s.hops && r.status !== "miss")}
                dim={r.status === "miss" || r.status === "lost"}
                after={r.status === "win" ? 1 : 0}
              />
            ))}
            {s.rows.map((r, i) =>
              r.status === "miss" ? (
                <Cross
                  key={`miss-${r.id}`}
                  x={barEnd(i) + v.pick(40, 24)}
                  y={rowY(i)}
                  r={v.pick(18, 12)}
                  after={0.3 + i * 0.15}
                />
              ) : null,
            )}
            {s.metrics
              ? s.rows.map((r, i) =>
                  r.metric ? (
                    <Pill
                      key={`metric-${r.id}`}
                      x={metricX}
                      y={rowY(i)}
                      text={ko ? `메트릭 ${r.metric}` : `metric ${r.metric}`}
                      tone={r.status === "win" ? "done" : r.status === "lost" ? "idle" : "focus"}
                      size={v.pick(22, 12)}
                    />
                  ) : null,
                )
              : null}
            <Block
              key="packet"
              x={goal.x}
              y={goal.y}
              w={packet.w}
              h={packet.h}
              tone="focus"
              label={s.dst}
              size={v.pick(23, 13)}
              lift
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}
