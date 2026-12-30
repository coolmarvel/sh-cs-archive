"use client";

// 거리 벡터 (NET-020): 라우터마다 거리(큰 숫자)와 다음 홉만 적는다. 주황은 지금 오간 말, 초록은 표에 적힌 줄, 빨강은 갈 수 없는 길이다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  type StageView,
} from "@/components/stage";
import {
  FAR,
  GARBAGE,
  LINE,
  TIMEOUT,
  describe,
  scenarios,
  type ChooseState,
  type Name,
  type QuietState,
  type Row,
  type SpreadState,
  type Verdict,
} from "./frames";

const NET = "10.4.0.0/24";

const hop = (row: Row, ko: boolean) =>
  row.via ? (ko ? `다음 홉 ${row.via}` : `next hop ${row.via}`) : ko ? "바로 붙음" : "attached";

function Spread({ s, v, ko }: { s: SpreadState; v: StageView; ko: boolean }) {
  // 넓은 화면은 옆으로, 좁은 화면은 위아래로 늘어선다
  const at = (i: number) => v.pick({ x: 108 + i * 186, y: 256 }, { x: 58, y: 56 + i * 87 });
  const talk = (n: Name) => {
    const p = at(LINE.indexOf(n as "A"));
    return v.pick({ x: p.x, y: 112 }, { x: 152, y: p.y });
  };
  const note = (i: number) => v.pick({ x: at(i).x, y: 404 }, { x: 288, y: at(i).y });
  const size = v.pick(92, 50);
  const far = s.look === "A";
  const net = at(4);
  return (
    <>
      {[...LINE.slice(1), "net" as const].map((n, i) => {
        // 말은 오른쪽(좁은 화면은 아래)의 라우터에서 왼쪽으로 온다
        const spoken = s.told?.from === n;
        return (
          <Wire
            key={`to-${n}`}
            from={at(spoken ? i + 1 : i)}
            to={at(spoken ? i : i + 1)}
            tone={spoken ? "focus" : "active"}
            active={spoken || (s.packet && n !== "net")}
            dim={far && i > 0}
          />
        );
      })}
      {LINE.map((n, i) => (
        <Device
          key={n}
          kind="router"
          {...at(i)}
          size={size}
          label={n}
          labelSize={v.pick(21, 14)}
          tone="idle"
          lift={s.look === n || s.told?.to === n}
          dim={far && i > 1}
        />
      ))}
      <Block
        key="net"
        {...net}
        x={v.pick(net.x, 70)}
        w={v.pick(136, 104)}
        h={v.pick(60, 40)}
        label={NET}
        size={v.pick(18, 13)}
        tone="teal"
        lift={s.look === "D"}
        dim={far}
      />
      {LINE.map((n, i) => {
        const row = s.rows[n];
        return (
          <Block
            key={`row-${n}`}
            {...note(i)}
            w={v.pick(150, 164)}
            h={v.pick(100, 62)}
            size={v.pick(40, 25)}
            label={row ? String(row.hops) : "?"}
            sub={row ? hop(row, ko) : ko ? "모름" : "unknown"}
            tone={row ? "done" : "idle"}
            lift={s.told?.to === n || s.look === n}
            dim={far && i > 0}
          />
        );
      })}
      {s.told ? (
        <Block
          key={`told-${s.told.from}`}
          {...talk(s.told.to)}
          w={v.pick(112, 72)}
          h={v.pick(48, 34)}
          size={v.pick(20, 13.5)}
          mono={false}
          label={
            ko ? `거리 ${s.told.hops}` : v.pick(`distance ${s.told.hops}`, `dist. ${s.told.hops}`)
          }
          tone="focus"
          lift
          via={[talk(s.told.from), talk(s.told.to)]}
        />
      ) : null}
      {s.packet ? (
        <Block
          key="packet"
          {...talk("D")}
          w={v.pick(112, 72)}
          h={v.pick(48, 34)}
          size={v.pick(20, 13.5)}
          mono={false}
          label={ko ? "패킷" : "packet"}
          tone="active"
          lift
          via={LINE.map(talk)}
        />
      ) : null}
    </>
  );
}

const WHY: Record<Verdict, { ko: string; en: string }> = {
  first: { ko: "아는 길이 없었다: 적는다", en: "no way known yet: write it" },
  shorter: { ko: "더 짧다: 바꾼다", en: "shorter: change" },
  longer: { ko: "더 멀다: 그대로 둔다", en: "farther: keep the row" },
  current: {
    ko: "쓰던 이웃의 말: 나빠져도 고친다",
    en: "the neighbor in use: accept even if worse",
  },
};

function Choose({ s, v, ko }: { s: ChooseState; v: StageView; ko: boolean }) {
  const zone = v.pick({ x: 296, y: 236, w: 500, h: 260 }, { x: 200, y: 290, w: 368, h: 166 });
  const slot = (i: number) => ({
    x: zone.x + (i ? 1 : -1) * v.pick(119, 89),
    y: zone.y + v.pick(16, 12),
  });
  const box = { w: v.pick(214, 164), h: v.pick(124, 84) };
  const near = {
    B: v.pick({ x: 830, y: 130 }, { x: 110, y: 66 }),
    E: v.pick({ x: 830, y: 342 }, { x: 290, y: 66 }),
  };
  const right = zone.x + zone.w / 2;
  const top = zone.y - zone.h / 2;
  const kept = s.verdict === "longer";
  return (
    <>
      <Zone key="a" {...zone} size={v.pick(19, 13.5)} label={ko ? "라우터 A" : "router A"} />
      {(["B", "E"] as const).map((n, i) => (
        <Wire
          key={`from-${n}`}
          from={v.pick({ x: near[n].x - 56, y: near[n].y }, { x: near[n].x, y: near[n].y + 46 })}
          to={v.pick({ x: right + 3, y: zone.y + (i ? 60 : -60) }, { x: near[n].x, y: top - 3 })}
          free
          arrow
          tone={s.now === n ? "focus" : "idle"}
          active={s.now === n}
          dim={s.now !== null && s.now !== n}
        />
      ))}
      {(["B", "E"] as const).map((n) => (
        <Device
          key={n}
          kind="router"
          {...near[n]}
          size={v.pick(92, 54)}
          label={ko ? `${n}: 거리 ${s.said[n]}` : `${n}: distance ${s.said[n]}`}
          labelSize={v.pick(20, 13.5)}
          tone={s.now === n ? "focus" : "idle"}
          lift={s.now === n}
        />
      ))}
      {!s.now ? <Block key="empty" {...slot(0)} {...box} tone="ghost" /> : null}
      {s.now ? (
        <Block
          key={`heard-${s.now}-${s.said[s.now]}-${s.verdict}`}
          {...slot(0)}
          {...box}
          size={v.pick(30, 21)}
          label={`${s.said[s.now]} + 1 = ${s.said[s.now] + 1}`}
          sub={ko ? `${s.now} 의 말` : `${s.now} says`}
          tone={kept ? "idle" : "focus"}
          from={near[s.now]}
        />
      ) : null}
      <Block
        key="row"
        {...slot(1)}
        {...box}
        size={v.pick(44, 30)}
        label={s.row ? String(s.row.hops) : "?"}
        sub={s.row ? hop(s.row, ko) : ko ? "모름" : "unknown"}
        tone={s.row ? "done" : "idle"}
        lift={s.verdict !== null}
      />
      {s.verdict ? (
        <Pill
          key={s.verdict}
          x={zone.x}
          y={zone.y + zone.h / 2 + v.pick(44, 34)}
          size={v.pick(21, 14)}
          text={ko ? WHY[s.verdict].ko : WHY[s.verdict].en}
          tone={kept ? "idle" : "done"}
        />
      ) : null}
    </>
  );
}

function Quiet({ s, v, ko }: { s: QuietState; v: StageView; ko: boolean }) {
  const y = v.pick(150, 92);
  const at = { F: v.pick(170, 62), A: v.cx, B: v.pick(790, 338) };
  const side = v.pick(62, 34);
  const total = TIMEOUT + GARBAGE;
  const lost = !s.alive && s.quiet < TIMEOUT;
  const gone = s.row?.hops === FAR;
  const gauge = { x: v.cx, y: v.pick(436, 372), w: v.pick(720, 344), h: v.pick(30, 22) };
  const mark = (sec: number) => gauge.x - gauge.w / 2 + (gauge.w * sec) / total;
  const mid = (a: number, b: number) => ({ x: (a + b) / 2, y });
  return (
    <>
      <Wire
        key="ab"
        from={s.alive ? { x: at.B, y } : { x: at.A, y }}
        to={s.alive ? { x: at.A, y } : { x: at.B, y }}
        tone={s.alive ? "focus" : "danger"}
        active={s.alive}
        broken={!s.alive}
      />
      <Wire key="fa" from={{ x: at.A, y }} to={{ x: at.F, y }} tone="focus" active={s.warn} />
      <Device
        key="F"
        kind="router"
        x={at.F}
        y={y}
        size={v.pick(92, 54)}
        label={ko ? "다른 이웃" : v.pick("another neighbor", "neighbor")}
        labelSize={v.pick(20, 13.5)}
        tone="idle"
        lift={s.warn}
      />
      <Device
        key="A"
        kind="router"
        x={at.A}
        y={y}
        size={v.pick(92, 54)}
        label="A"
        labelSize={v.pick(20, 13.5)}
        tone="idle"
      />
      <Device
        key="B"
        kind="router"
        x={at.B}
        y={y}
        size={v.pick(92, 54)}
        label={s.alive ? "B" : ko ? "B 꺼짐" : "B off"}
        labelSize={v.pick(20, 13.5)}
        tone="idle"
        dim={!s.alive}
      />
      {!s.alive ? (
        <Cross key="off" x={at.B + v.pick(42, 24)} y={y - v.pick(40, 24)} r={v.pick(15, 10)} />
      ) : null}
      {s.alive ? (
        <Block
          key="table"
          {...mid(at.A, at.B)}
          w={v.pick(116, 66)}
          h={v.pick(48, 32)}
          size={v.pick(20, 13)}
          mono={false}
          label={ko ? "거리 3" : v.pick("distance 3", "dist. 3")}
          tone="focus"
          from={{ x: at.B - side, y }}
        />
      ) : null}
      {lost ? (
        <Block
          key="packet"
          {...mid(at.A, at.B)}
          w={v.pick(100, 60)}
          h={v.pick(48, 32)}
          size={v.pick(20, 13)}
          mono={false}
          label={ko ? "패킷" : "packet"}
          tone="danger"
          from={{ x: at.A + side, y }}
        />
      ) : null}
      {s.warn ? (
        <Block
          key="warn"
          {...mid(at.F, at.A)}
          w={v.pick(130, 70)}
          h={v.pick(48, 32)}
          size={v.pick(20, 13)}
          mono={false}
          label={ko ? `거리 ${FAR}` : v.pick(`distance ${FAR}`, `dist. ${FAR}`)}
          tone="focus"
          from={{ x: at.A - side, y }}
        />
      ) : null}
      <Block
        key="row"
        x={v.cx}
        y={v.pick(304, 234)}
        w={v.pick(230, 170)}
        h={v.pick(104, 80)}
        size={v.pick(42, 30)}
        label={s.row ? String(s.row.hops) : "-"}
        sub={
          s.row
            ? gone
              ? ko
                ? "갈 수 없음"
                : "unreachable"
              : hop(s.row, ko)
            : ko
              ? "지워짐"
              : "deleted"
        }
        tone={s.row ? (gone ? "danger" : "done") : "ghost"}
        lift={s.quiet >= TIMEOUT}
      />
      <Gauge
        key="clock"
        {...gauge}
        value={s.quiet / total}
        tone={s.quiet >= TIMEOUT ? "danger" : "focus"}
        size={v.pick(19, 14)}
        label={ko ? `B 의 말을 들은 지 ${s.quiet}초` : `${s.quiet} s since A heard B`}
      />
      {[0, TIMEOUT, total].map((sec) => (
        <Say
          key={`mark-${sec}`}
          x={mark(sec)}
          y={gauge.y + v.pick(36, 26)}
          size={v.pick(17, 12.5)}
          text={ko ? `${sec}초` : `${sec} s`}
          anchor={sec === 0 ? "start" : sec === total ? "end" : "middle"}
        />
      ))}
    </>
  );
}

export default scene(
  {
    ko: "거리 벡터: 이웃의 말만 듣고 배우는 길",
    en: "Distance vector: learning ways from neighbors alone",
  },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "spread" ? (
      <Spread s={s} v={v} ko={ko} />
    ) : s.view === "choose" ? (
      <Choose s={s} v={v} ko={ko} />
    ) : (
      <Quiet s={s} v={v} ko={ko} />
    ),
);
