"use client";

// 경로 벡터 (NET-020): 구름은 네트워크 하나다. 옆에 적힌 번호들이 들은 길이고, 초록은 쓰는 길, 회색은 적어만 둔 길이다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  Zone,
  pillSize,
  scene,
  type Point,
  type StageView,
} from "@/components/stage";
import {
  LINKS,
  ME,
  OWNER,
  describe,
  scenarios,
  shortest,
  type Asn,
  type Message,
  type PathState,
} from "./frames";
import { ring } from "./ring";

const NET = "203.0.113.0/24";
const ALL: readonly Asn[] = [64501, 64502, 64503, 64504, 64505];

function name(n: Asn, ko: boolean) {
  if (n === ME) return ko ? "64501 나" : "64501 me";
  if (n === OWNER) return ko ? "64504 주인" : "64504 owner";
  return String(n);
}

function Map({ s, v, ko }: { s: PathState; v: StageView; ko: boolean }) {
  const { at, size, road, journey, text, seat } = ring(v);
  const steps = s.packet.slice(1).map((n, i) => [s.packet[i], n] as const);
  const wide = (label: string) => pillSize(label, text, true).w;
  /** 소식이 쉬는 자리. 좁은 화면에서는 긴 소식이 가운데 쪽으로 들어온다 */
  const spot = (m: Message, label: string): Point => {
    const { rest } = road(m.from, m.to);
    if (!v.narrow) return rest;
    const half = wide(label) / 2;
    return { x: Math.min(Math.max(rest.x, 44 + half), 366 - half), y: rest.y };
  };
  return (
    <>
      {LINKS.map(([a, b]) => {
        const cut = s.cut && a === 64502;
        const news = s.sent.find((m) => [a, b].includes(m.from) && [a, b].includes(m.to));
        const step = steps.find(([p, q]) => [a, b].includes(p) && [a, b].includes(q));
        const on = news ?? step;
        const { dots } = news ? road(news.from, news.to) : road(...(step ?? [a, b]));
        return (
          <Wire
            key={`${a}-${b}`}
            from={dots[0]}
            to={dots[dots.length - 1]}
            bend={dots.slice(1, -1)}
            tone={cut || news?.refused ? "danger" : news ? "focus" : "done"}
            active={!cut && Boolean(on)}
            arrow={Boolean(on)}
            broken={cut}
          />
        );
      })}
      {s.cut ? <Cross key="cut" {...road(64502, OWNER).rest} r={v.pick(16, 10)} /> : null}
      {ALL.map((n) => (
        <Device
          key={n}
          kind="cloud"
          {...at[n]}
          size={size}
          label={name(n, ko)}
          labelSize={v.pick(19, 13)}
          tone="idle"
          lift={s.sent.some((m) => m.to === n)}
        />
      ))}
      <Pill
        key="net"
        x={v.pick(708, 200)}
        y={v.pick(262, 26)}
        size={text}
        mono
        text={NET}
        tone="teal"
      />
      {ALL.flatMap((n) => {
        const paths = s.heard[n] ?? [];
        return paths.map((p, i) => {
          const label = p.join(" ");
          const home = seat(n, label);
          return (
            <Pill
              key={`path-${n}-${label}`}
              x={home.x}
              y={home.y + (n === ME ? i - v.pick(0.5, 0) : 0) * v.pick(42, 28)}
              size={text}
              mono
              text={label}
              tone={p === shortest(paths) ? "done" : "idle"}
            />
          );
        });
      })}
      {s.sent.map((m) => {
        const label = m.path?.join(" ") ?? (ko ? "없어졌다" : "gone");
        return (
          <Block
            key={`news-${m.from}-${m.to}-${label}`}
            {...spot(m, label)}
            w={m.path ? wide(label) : v.pick(110, 68)}
            h={v.pick(34, 25)}
            size={text}
            mono={Boolean(m.path)}
            label={label}
            tone={m.refused || !m.path ? "danger" : "focus"}
            from={at[m.from]}
          />
        );
      })}
      {s.sent.map((m) => {
        if (!m.refused || !m.path) return null;
        const label = m.path.join(" ");
        const { x, y } = spot(m, label);
        return (
          <Cross
            key={`no-${m.from}-${m.to}`}
            x={x + wide(label) / 2}
            y={y - v.pick(17, 12)}
            r={v.pick(12, 8)}
          />
        );
      })}
      {s.packet.length ? (
        <Block
          key={`packet-${s.packet.join("")}`}
          {...road(...steps[steps.length - 1]).rest}
          w={v.pick(92, 54)}
          h={v.pick(36, 26)}
          size={v.pick(18, 12)}
          mono={false}
          label={ko ? "패킷" : "packet"}
          tone="active"
          from={at[s.packet[0]]}
          via={journey(s.packet)}
        />
      ) : null}
    </>
  );
}

function Inside({ s, v, ko }: { s: PathState; v: StageView; ko: boolean }) {
  const top = v.pick(128, 92);
  const low = v.pick(412, 350);
  const mid = (top + low) / 2;
  const me: Point = { x: v.pick(100, 38), y: mid };
  const owner: Point = { x: v.pick(860, 362), y: mid };
  const size = v.pick(72, 38);
  const four = [0, 1, 2, 3].map((i) => ({ x: v.cx + (i - 1.5) * v.pick(136, 62), y: top }));
  const two = [-1, 1].map((i) => ({ x: v.cx + i * v.pick(142, 66), y: low }));
  const tall = v.pick(158, 104);
  const lift = v.pick(12, 8);
  const count = s.count;
  const upper = count === "upper";
  const lower = count === "lower";
  const under = v.pick(68, 40);
  const line = (key: string, dots: Point[], on: boolean) =>
    dots.slice(1).map((d, i) => {
      const corner =
        i === 0 ? { x: me.x, y: d.y } : i === dots.length - 2 ? { x: owner.x, y: dots[i].y } : null;
      return (
        <Wire
          key={`${key}-${i}`}
          from={i === 0 && d.y > me.y ? { x: me.x, y: me.y + under } : dots[i]}
          to={i === dots.length - 2 && dots[i].y > owner.y ? { x: owner.x, y: owner.y + under } : d}
          bend={corner ? [corner] : undefined}
          tone="active"
          active={on}
          arrow={on && i === dots.length - 2}
        />
      );
    });
  const rows = [
    { id: "upper", text: "64502 64504", routers: 4, tone: "done" as const },
    { id: "lower", text: "64503 64505 64504", routers: 2, tone: "idle" as const },
  ];
  return (
    <>
      <Zone
        key="64502"
        x={v.cx}
        y={top - lift}
        w={v.pick(568, 258)}
        h={tall}
        label="64502"
        labelAt="left"
        on={upper}
      />
      {two.map((p, i) => (
        <Zone
          key={i ? "64505" : "64503"}
          x={p.x}
          y={low - lift}
          w={v.pick(270, 124)}
          h={tall}
          label={i ? "64505" : "64503"}
          labelAt="left"
          on={lower}
        />
      ))}
      {line("up", [me, ...four, owner], upper)}
      {line("low", [me, ...two, owner], lower)}
      {[...four, ...two].map((p, i) => (
        <Device
          key={`r${i}`}
          kind="router"
          {...p}
          size={size}
          tone={(i < 4 ? upper : lower) ? "active" : "idle"}
        />
      ))}
      <Device
        key="me"
        kind="router"
        {...me}
        size={size}
        label={name(ME, ko)}
        labelSize={v.pick(18, 12)}
        tone="idle"
      />
      <Device
        key="owner"
        kind="router"
        {...owner}
        size={size}
        label={String(OWNER)}
        labelSize={v.pick(18, 12)}
        tone="idle"
      />
      {count
        ? rows.map((r, i) => (
            <Pill
              key={r.id}
              x={v.cx - (count === "all" ? v.pick(80, 58) : 0)}
              y={mid - lift / 2 + (i - 0.5) * v.pick(44, 32)}
              size={v.pick(18, 12)}
              mono
              text={r.text}
              tone={r.tone}
            />
          ))
        : null}
      {count === "all"
        ? rows.map((r, i) => (
            <Say
              key={`say-${r.id}`}
              x={v.cx + v.pick(110, 78)}
              y={mid - lift / 2 + (i - 0.5) * v.pick(44, 32)}
              size={v.pick(18, 12.5)}
              text={ko ? `사이의 라우터 ${r.routers}` : `${r.routers} routers between`}
            />
          ))
        : null}
    </>
  );
}

export default scene(
  {
    ko: "경로 벡터: 지나온 네트워크의 번호를 모두 적는다",
    en: "Path vector: every network on the way is written down",
  },
  { scenarios, describe },
  (s, v, ko) => (s.view === "map" ? <Map s={s} v={v} ko={ko} /> : <Inside s={s} v={v} ko={ko} />),
);
