"use client";

// 느린 시작과 혼잡 회피 (NET-014): 왕복마다 기둥이 하나 선다. 새로 는 블록만 다른 색이다.
import { Block, Pill, Say, ScenePlayer, Shelf, Wire, spread } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { SSTHRESH, describe, scenarios } from "./frames";

/** 기둥 자리 수 */
const COLUMNS = 7;

export function SlowStartScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 배씩, 그다음은 하나씩" : "Doubling, then one at a time"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const gap = v.pick(110, 48);
        const unit = v.pick(27, 24);
        const floor = v.pick(424, 378);
        const x = (i: number) => spread(v.pick(490, 196), COLUMNS, gap, i);
        const y = (n: number) => floor - unit * (n + 0.5);
        const now = s.history.length - 1;
        const lineY = floor - unit * SSTHRESH - 1;
        return (
          <>
            <Shelf
              key="floor"
              x={v.pick(490, 196)}
              y={floor + v.pick(8, 6)}
              w={gap * COLUMNS + v.pick(10, 4)}
            />
            {s.history.flatMap((cwnd, i) =>
              Array.from({ length: cwnd }, (_, n) => {
                const before = i === 0 ? 0 : s.history[i - 1];
                const fresh = i > 0 && n >= before;
                return (
                  <Block
                    key={`b-${i}-${n}`}
                    x={x(i)}
                    y={y(n)}
                    w={v.pick(74, 34)}
                    h={unit - 3}
                    depth={v.pick(10, 6)}
                    tone={fresh ? (before < SSTHRESH ? "focus" : "done") : "active"}
                    from={{ x: x(Math.max(0, i - 1)), y: y(Math.min(n, Math.max(0, before - 1))) }}
                    after={fresh ? 1 + (n - before) * 0.12 : 0}
                  />
                );
              }),
            )}
            {s.history.map((cwnd, i) => (
              <Say
                key={`cwnd-${i}`}
                x={x(i)}
                y={y(cwnd) - v.pick(8, 6)}
                text={String(cwnd)}
                size={i === now ? v.pick(28, 20) : v.pick(22, 16)}
                tone={i === now ? "focus" : undefined}
                mono
              />
            ))}
            {s.history.map((_, i) => (
              <Say
                key={`trip-${i}`}
                x={x(i)}
                y={floor + v.pick(38, 30)}
                text={String(i)}
                size={v.pick(20, 14)}
                mono
              />
            ))}
            <Say
              key="axis"
              x={v.pick(490, 196)}
              y={floor + v.pick(68, 54)}
              text={ko ? "지나간 왕복 수" : "round trips so far"}
              size={v.pick(19, 14)}
            />
            <Say
              key="name"
              x={v.pick(58, 22)}
              y={v.pick(58, 40)}
              text={ko ? "혼잡 창 (조각 수)" : "congestion window (segments)"}
              size={v.pick(20, 14)}
              anchor="start"
            />
            {s.line ? (
              <>
                <Wire
                  key="line"
                  from={{ x: v.pick(102, 22), y: lineY }}
                  to={{ x: v.pick(878, 374), y: lineY }}
                  tone="danger"
                  broken
                />
                <Say
                  key="threshold"
                  x={v.pick(102, 22)}
                  y={lineY - v.pick(18, 14)}
                  text={`ssthresh ${SSTHRESH}`}
                  size={v.pick(19, 13)}
                  tone="danger"
                  anchor="start"
                />
              </>
            ) : null}
            {s.grew ? (
              <Pill
                key="acks"
                x={v.pick(310, 120)}
                y={v.pick(112, 84)}
                text={`ACK ${s.acks}: +${s.grew}`}
                tone={s.phase === "slow start" ? "focus" : "done"}
                size={v.pick(22, 15)}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
