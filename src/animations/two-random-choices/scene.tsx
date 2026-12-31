"use client";

// 둘만 뽑아 덜 바쁜 쪽으로 (NET-023): 주황은 방금 보낸 요청, 파랑은 앞서 보낸 요청, 회색은 전부터 있던 요청, 초록은 다 나눈 뒤, 빨강은 가장 몰린 서버, 흰 테는 이번에 견준 두 서버다.
import {
  Block,
  Device,
  Pill,
  Say,
  Wire,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import { BALANCERS, COUNT, DRAWS, describe, loads, scenarios, type SpreadState } from "./frames";

function Columns({ s, v, ko }: { s: SpreadState; v: StageView; ko: boolean }) {
  const news = s.news;
  const pitch = v.pick(news ? 92 : 100, news ? 42 : 45);
  const chip = {
    w: v.pick(news ? 68 : 72, news ? 35 : 37),
    h: v.pick(news ? 22 : 46, news ? 18 : 40),
    size: v.pick(news ? 16 : 19, news ? 12 : 14),
  };
  const up = chip.h + v.pick(6, 4);
  const icon = v.pick(52, news ? 30 : 32);
  const high = news ? 8 : 3;
  const crown = v.pick(news ? 112 : 58, news ? 96 : 46);
  const foot = v.pick(news ? 118 : 84, news ? 90 : 62);
  const floor = v.cy + (crown + high * up - foot) / 2;
  const x = (k: number) => spread(v.cx + v.pick(news ? 26 : 0, news ? 16 : 0), COUNT, pitch, k);
  const base = floor + v.pick(34, 23);
  const load = loads(s);
  const most = Math.max(...load);
  const drawn: readonly number[] = s.look === null ? [] : DRAWS[s.look];
  const tone = (k: number): Tone => {
    if (s.done) return load[k] === most && s.way === "one" ? "danger" : load[k] ? "done" : "idle";
    if (news && s.way === "best" && s.to.length && load[k] === most) return "danger";
    return load[k] ? "active" : "idle";
  };
  const lb = (i: number) => ({
    x: spread(v.cx, BALANCERS, v.pick(190, 92), i),
    y: floor - high * up - crown + v.pick(30, 20),
  });
  const seats = [...(news ?? Array.from({ length: COUNT }, () => 0))];
  const stacked = s.to.map((k) => ({ k, level: seats[k]++ }));
  return (
    <>
      {news
        ? s.to
            .slice(s.since)
            .map((k, i) => (
              <Wire
                key={`go-${s.way}-${s.since + i}`}
                from={lb(i % BALANCERS)}
                to={{ x: x(k), y: floor - load[k] * up - v.pick(6, 4) }}
                tone={s.way === "best" ? "danger" : "active"}
                active
                straight
              />
            ))
        : null}
      {news
        ? Array.from({ length: BALANCERS }, (_, i) => (
            <Device
              key={`lb-${i}`}
              kind="balancer"
              {...lb(i)}
              size={v.pick(56, 36)}
              tone={s.to.length ? "active" : "idle"}
            />
          ))
        : null}
      {news
        ? news.flatMap((n, k) =>
            Array.from({ length: n }, (_, i) => (
              <Block
                key={`old-${k}-${i}`}
                x={x(k)}
                y={floor - (i + 0.5) * up}
                w={chip.w}
                h={chip.h}
                tone="idle"
              />
            )),
          )
        : null}
      {stacked.map(({ k, level }, i) => (
        <Block
          key={`request-${i}`}
          x={x(k)}
          y={floor - (level + 0.5) * up}
          {...chip}
          label={String(i + 1)}
          tone={
            s.done
              ? tone(k)
              : news && s.way === "best"
                ? "danger"
                : i >= s.since
                  ? "focus"
                  : "active"
          }
          from={news ? lb(i % BALANCERS) : { x: v.cx, y: floor - high * up - crown }}
          after={(i - s.since) * 0.35}
        />
      ))}
      {Array.from({ length: COUNT }, (_, k) => (
        <Device
          key={`server-${k}`}
          kind="server"
          x={x(k)}
          y={base}
          size={icon}
          label={String(k + 1)}
          labelSize={v.pick(18, 13.5)}
          tone={tone(k)}
          lift={drawn.includes(k)}
        />
      ))}
      {news ? (
        <>
          <Say
            key="news"
            x={x(0) - v.pick(58, 24)}
            y={base + v.pick(78, 54)}
            anchor="end"
            size={v.pick(17, 12.5)}
            text={ko ? "소식" : "news"}
          />
          {news.map((n, k) => (
            <Say
              key={`news-${k}`}
              x={x(k)}
              y={base + v.pick(78, 54)}
              size={v.pick(20, 14)}
              mono
              tone={k === 3 ? "focus" : undefined}
              text={String(n)}
            />
          ))}
        </>
      ) : null}
      {news ? null : (
        <Pill
          key="most"
          x={v.cx}
          y={floor - high * up - crown + v.pick(18, 13)}
          size={v.pick(17, 13)}
          text={ko ? `한 서버에 가장 많이 ${most}개` : `most on one server: ${most}`}
          tone={s.done ? (s.way === "one" ? "danger" : "done") : "idle"}
        />
      )}
    </>
  );
}

export default scene(
  { ko: "둘만 뽑아 덜 바쁜 쪽으로", en: "Draw two, take the quieter one" },
  { scenarios, describe },
  (s, v, ko) => <Columns s={s} v={v} ko={ko} />,
);
