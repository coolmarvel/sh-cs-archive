"use client";

// 재전송 (NET-003): 왼쪽 기둥은 보낸 쪽의 사본, 오른쪽 기둥은 받는 쪽의 자리. 조각은 자기 줄을 따라 건너간다.
// 위에는 잃은 것을 알아채는 신호 둘(타이머, 중복 ACK)이 있고, 먼저 다 찬 쪽이 다시 보내게 한다.
import { Block, Cross, Gauge, Say, ScenePlayer, spread, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { COUNT, FAST, RTO, describe, scenarios } from "./frames";

const ALL = Array.from({ length: COUNT }, (_, i) => i + 1);

export function RetransmissionScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "무엇이 먼저 알려 주나: 타이머, 중복 ACK"
          : "Which tells first: timer or duplicate ACKs?"
      }
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const x = v.pick({ from: 150, to: 800 }, { from: 56, to: 336 });
        const w = v.pick(150, 84);
        const h = v.pick(46, 40);
        const y = (n: number) => v.pick(186, 148) + (n - 1) * v.pick(57, 50);
        const high = v.pick(88, 62);
        const lane = v.pick(484, 410);
        const left = (n: number): Point => ({ x: x.from, y: y(n) });
        const right = (n: number): Point => ({ x: x.to, y: y(n) });
        const middle = (x.from + x.to) / 2;
        const fired = s.resent?.why === "timer";
        const three = s.dups >= FAST;
        const doubled = s.rto > RTO;
        const lamp = (i: number) => ({
          x: spread(v.pick(700, 302), FAST, v.pick(74, 50), i),
          y: high,
        });
        return (
          <>
            <Gauge
              key="timer"
              x={v.pick(300, 116)}
              y={high}
              w={v.pick(360, 196)}
              h={v.pick(36, 26)}
              value={s.timer ?? 0}
              tone={fired ? "danger" : doubled ? "violet" : "focus"}
              label={
                doubled
                  ? ko
                    ? "재전송 타이머, 두 배로"
                    : "timer, doubled"
                  : ko
                    ? "재전송 타이머"
                    : "retransmission timer"
              }
              size={v.pick(18, 13)}
            />
            <Say
              key="dup-name"
              x={v.pick(700, 302)}
              y={high - v.pick(38, 32)}
              text={ko ? "중복 ACK" : "duplicate ACKs"}
              size={v.pick(18, 13)}
            />
            {Array.from({ length: FAST }, (_, i) => (
              <Block
                key={`lamp-${i}`}
                x={lamp(i).x}
                y={lamp(i).y}
                w={v.pick(60, 40)}
                h={v.pick(36, 26)}
                depth={v.pick(9, 6)}
                tone={i < s.dups ? (three ? "danger" : "focus") : "dark"}
                label={String(i + 1)}
                size={v.pick(20, 14)}
                lift={s.signals || (i < s.dups && (three || i === s.dups - 1))}
                after={s.signals ? i * 0.3 : i < s.dups ? 1.4 : 0}
              />
            ))}
            <Say
              key="from-name"
              x={x.from}
              y={y(1) - v.pick(42, 36)}
              text={ko ? "보낸 쪽 사본" : v.pick("Sender's copies", "Copies kept")}
              size={v.pick(17, 13)}
              dim
            />
            <Say
              key="to-name"
              x={x.to}
              y={y(1) - v.pick(42, 36)}
              text={ko ? "받는 쪽" : "Receiver"}
              size={v.pick(17, 13)}
              dim
            />
            {ALL.map((n) => {
              const kept = n >= s.acked;
              const again = s.resent?.seq === n;
              return (
                <Block
                  key={`copy-${n}`}
                  x={left(n).x}
                  y={left(n).y}
                  w={w}
                  h={h}
                  tone={!kept ? "ghost" : again ? "focus" : "active"}
                  label={kept ? String(n) : undefined}
                  size={v.pick(26, 20)}
                  lift={again}
                  after={again ? (s.resent?.why === "dups" ? 1.8 : 0.9) : 0}
                />
              );
            })}
            {ALL.map((n) =>
              s.got.includes(n) ? null : (
                <Block
                  key={`place-${n}`}
                  x={right(n).x}
                  y={right(n).y}
                  w={w}
                  h={h}
                  tone="ghost"
                  label={String(n)}
                  size={v.pick(22, 17)}
                />
              ),
            )}
            {s.got.map((n) => {
              const ready = ALL.slice(0, n).every((m) => s.got.includes(m));
              return (
                <Block
                  key={`got-${n}`}
                  x={right(n).x}
                  y={right(n).y}
                  w={w}
                  h={h}
                  tone={ready ? "done" : "violet"}
                  label={String(n)}
                  size={v.pick(26, 20)}
                  from={n === s.victim ? { x: middle, y: y(n) } : left(n)}
                />
              );
            })}
            {s.missing ? (
              <Block
                key="missing"
                x={middle}
                y={y(s.missing)}
                w={w}
                h={h}
                tone="danger"
                label={String(s.missing)}
                size={v.pick(26, 20)}
                from={left(s.missing)}
                dim={s.dups > 0}
                after={0.6}
              />
            ) : null}
            {s.missing ? (
              <Cross
                key="cross"
                x={middle + w / 2}
                y={y(s.missing) - h / 2}
                r={v.pick(15, 11)}
                after={1.2}
              />
            ) : null}
            {s.resent ? (
              <Block
                key="again"
                x={middle}
                y={y(s.resent.seq)}
                w={w}
                h={h}
                tone="focus"
                label={String(s.resent.seq)}
                sub={ko ? "다시" : "again"}
                size={v.pick(24, 17)}
                lift
                from={left(s.resent.seq)}
                after={s.resent.why === "dups" ? 1.8 : 0.9}
              />
            ) : null}
            {s.ack ? (
              <Block
                key={`ack-${s.ack.n}`}
                x={x.from}
                y={lane}
                w={w}
                h={v.pick(48, 38)}
                tone={s.ack.again ? "focus" : "done"}
                label={`ACK ${s.ack.value}`}
                size={v.pick(24, 17)}
                lift
                from={{ x: x.to, y: lane }}
                after={0.8}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}
