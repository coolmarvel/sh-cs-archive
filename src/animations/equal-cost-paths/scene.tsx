"use client";

// 비용이 같은 길 둘 (NET-021): 파랑은 A 로, 보라는 B 로, 청록은 C 로 가는 연결이다. 흰 테는 지금 보는 것이나 길이 바뀐 연결이다.
import {
  Block,
  Board,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  NET,
  describe,
  flowKey,
  movers,
  pathOf,
  scenarios,
  tally,
  type ForkState,
  type RegionState,
  type Road,
} from "./frames";
import { SPACE, regions, roadFor } from "./key";

const COLOR: Record<Road, Exclude<Tone, "ghost" | "dark">> = {
  A: "active",
  B: "violet",
  C: "teal",
};

function Fork({ s, v, ko }: { s: ForkState; v: StageView; ko: boolean }) {
  const at: Record<"pc" | "r" | "A" | "B" | "server", Point> = v.pick(
    {
      pc: { x: 84, y: 262 },
      r: { x: 232, y: 262 },
      A: { x: 392, y: 118 },
      B: { x: 392, y: 406 },
      server: { x: 556, y: 262 },
    },
    {
      pc: { x: 36, y: 100 },
      r: { x: 122, y: 100 },
      A: { x: 218, y: 40 },
      B: { x: 218, y: 180 },
      server: { x: 338, y: 100 },
    },
  );
  const size = v.pick(84, 46);
  const foot = (p: Point): Point => ({ x: p.x, y: p.y + v.pick(74, 46) });
  // 길마다 R 에서 나가는 쪽과 서버로 들어가는 쪽
  const roads = (["A", "B"] as const).map((id) => {
    const y = at[id].y;
    const start = id === "A" ? at.r : foot(at.r);
    const end = id === "A" ? at.server : foot(at.server);
    return {
      id,
      out: [start, { x: at.r.x, y }, at[id]],
      back: [at[id], { x: at.server.x, y }, end],
      first: { x: (at.r.x + at[id].x - size / 2) / 2 + v.pick(4, 2), y },
      last: { x: (at.server.x + at[id].x + size / 2) / 2 - v.pick(4, 2), y },
    };
  });
  const using = (id: Road) =>
    s.packet
      ? pathOf(s, s.packet.port) === id
      : s.many > 0 || (s.hops.length > 0 && s.flows.some((p) => pathOf(s, p) === id));
  const text = v.pick(17, 12.5);
  const chip = { w: v.pick(72, 42), h: v.pick(40, 26), size: v.pick(19, 13) };
  const word = (n: number) => (ko ? `${n}번째` : `no. ${n}`);
  const seen = tally(s.many, ["A", "B"]);
  const counted = (id: Road) =>
    s.many ? (seen[id] ?? 0) : s.flows.filter((p) => pathOf(s, p) === id).length;
  const showCount = s.many > 0 || (s.flows.length > 1 && !s.packet && !s.single);
  const table = !s.many && s.ports && s.flows.length < 3 && !s.single;
  const boardX = v.pick(780, 200);
  // 지금 지나가는 연결. PC 에서 R 까지의 선도 그 연결의 색이다
  const running = s.packet ? s.packet.port : s.single ? s.flows[0] : null;
  return (
    <>
      <Wire
        key="pc-r"
        from={at.pc}
        to={at.r}
        tone={running === null ? "idle" : COLOR[pathOf(s, running)]}
        active={running !== null}
      />
      {roads.map((r) => (
        <Wire
          key={`out-${r.id}`}
          from={r.out[0]}
          bend={[r.out[1]]}
          to={r.out[2]}
          tone={COLOR[r.id]}
          active={using(r.id)}
        />
      ))}
      {roads.map((r) => (
        <Wire
          key={`back-${r.id}`}
          from={r.back[0]}
          bend={[r.back[1]]}
          to={r.back[2]}
          tone={COLOR[r.id]}
          active={using(r.id)}
          arrow={using(r.id)}
        />
      ))}
      <Device key="pc" kind="pc" {...at.pc} size={size} label="PC" labelSize={text} tone="idle" />
      <Device key="r" kind="router" {...at.r} size={size} label="R" labelSize={text} tone="idle" />
      {roads.map((r) => (
        <Device
          key={r.id}
          kind="router"
          {...at[r.id]}
          size={size}
          label={r.id}
          labelSize={text}
          tone={using(r.id) ? COLOR[r.id] : "idle"}
          dim={(s.flows.length > 0 || s.many > 0) && !using(r.id)}
        />
      ))}
      <Device
        key="server"
        kind="server"
        {...at.server}
        size={size}
        label={ko ? "서버" : "server"}
        labelSize={text}
        tone="idle"
      />
      {s.flows.length === 0 && !s.many && s.ports
        ? roads.map((r) => (
            <Pill
              key={`cost-${r.id}`}
              {...r.last}
              size={v.pick(16, 12)}
              text={ko ? "비용 20" : "cost 20"}
              tone="focus"
            />
          ))
        : null}
      {showCount
        ? roads.map((r) => (
            <Pill
              key={`count-${r.id}`}
              {...r.last}
              size={v.pick(17, 12.5)}
              text={ko ? `${counted(r.id)}개` : String(counted(r.id))}
              tone={counted(r.id) ? COLOR[r.id] : "idle"}
            />
          ))
        : null}
      {s.packet
        ? roads
            .filter((r) => r.id === pathOf(s, s.packet!.port))
            .map((r) => (
              <Block
                key={`packet-${s.packet!.port}-${s.packet!.nth}`}
                {...r.last}
                {...chip}
                mono={false}
                label={word(s.packet!.nth)}
                tone={COLOR[r.id]}
                lift
                from={at.pc}
                via={[at.r, r.out[1], at[r.id], r.last]}
              />
            ))
        : null}
      {s.single
        ? roads
            .filter((r) => r.id === pathOf(s, s.flows[0]))
            .flatMap((r) =>
              [r.last, r.first].map((p, i) => (
                <Block
                  key={`one-${i}`}
                  {...p}
                  {...chip}
                  mono={false}
                  label={word(i + 1)}
                  lift
                  tone={COLOR[r.id]}
                  from={at.r}
                />
              )),
            )
        : null}
      {table ? (
        <Board
          key="table"
          x={boardX}
          y={v.pick(178, 278)}
          size={text}
          title={ko ? "R 의 표" : "R's table"}
          slots={2}
          cols={[
            { label: ko ? "목적지" : "destination", w: v.pick(136, 130) },
            { label: ko ? "다음 홉" : "next hop", w: v.pick(80, 82) },
            { label: ko ? "비용" : "cost", w: v.pick(64, 60) },
          ]}
          rows={s.hops.map((h) => ({ key: h, cells: [NET, h, "20"], tone: "idle" as const }))}
        />
      ) : null}
      {s.many ? (
        <Board
          key="counts"
          x={boardX}
          y={v.pick(262, 332)}
          size={text}
          title={ko ? `연결 ${s.many}개` : `${s.many} connections`}
          slots={2}
          cols={[
            { label: ko ? "길" : "path", w: v.pick(110, 100) },
            { label: ko ? "맡은 연결" : "connections", w: v.pick(150, 140) },
          ]}
          rows={(["A", "B"] as const).map((id) => ({
            key: id,
            cells: [id, String(seen[id])],
            tone: COLOR[id],
          }))}
        />
      ) : (
        <Board
          key="flows"
          x={boardX}
          y={table ? v.pick(346, 390) : v.pick(262, 334)}
          size={text}
          title={
            table
              ? undefined
              : s.ports
                ? ko
                  ? "주소와 포트로 셈하면"
                  : "From addresses and ports"
                : ko
                  ? "주소 둘로만 셈하면"
                  : "From the two addresses"
          }
          slots={table ? 2 : 6}
          cols={[
            { label: ko ? "보낸 포트" : "from port", w: v.pick(104, 96) },
            { label: ko ? "셈한 값" : "value", w: v.pick(96, 92) },
            { label: ko ? "길" : "path", w: v.pick(80, 84) },
          ]}
          rows={s.flows.map((p) => ({
            key: String(p),
            cells: [String(p), String(flowKey(p, s.ports)), pathOf(s, p)],
            tone: COLOR[pathOf(s, p)],
            lift: running === p,
          }))}
        />
      )}
    </>
  );
}

function Regions({ s, v, ko }: { s: RegionState; v: StageView; ko: boolean }) {
  const left = v.pick(60, 14);
  const unit = (v.w - left * 2) / SPACE;
  const line = v.pick(
    { title: 66, chip: 122, bar: 212, road: 346, foot: 474 },
    {
      title: 58,
      chip: 104,
      bar: 164,
      road: 278,
      foot: 386,
    },
  );
  const barH = v.pick(74, 54);
  const parts = regions(s.hops);
  const middle = (p: { from: number; to: number }) => left + ((p.from + p.to + 1) / 2) * unit;
  const spot: Record<Road, Point> = {
    A: { x: left + SPACE * unit * (1 / 6), y: line.road },
    B: { x: v.cx, y: line.road },
    C: { x: left + SPACE * unit * (5 / 6), y: line.road },
  };
  const gone = (["A", "B", "C"] as const).filter((id) => !s.hops.includes(id));
  const moved = movers(s);
  const size = v.pick(84, 48);
  return (
    <>
      {parts.map((p) => (
        <Wire
          key={`to-${p.road}`}
          from={{ x: middle(p), y: line.bar }}
          to={spot[p.road]}
          tone={COLOR[p.road]}
          active
          arrow
        />
      ))}
      <Say
        key="title"
        x={v.cx}
        y={line.title}
        size={v.pick(19, 13.5)}
        text={ko ? "연결마다 셈한 값" : "The value of each connection"}
      />
      {parts.map((p) => (
        <Block
          key={`part-${p.road}`}
          x={middle(p)}
          y={line.bar}
          w={(p.to - p.from + 1) * unit - v.pick(6, 4)}
          h={barH}
          size={v.pick(26, 17)}
          label={p.road}
          sub={`${p.from} ~ ${p.to}`}
          tone={COLOR[p.road]}
        />
      ))}
      {s.keys.map((k) => (
        <Block
          key={`key-${k}`}
          x={left + (k + 0.5) * unit}
          y={line.chip}
          w={v.pick(54, 29)}
          h={v.pick(42, 28)}
          size={v.pick(20, 12.5)}
          label={String(k)}
          tone={COLOR[roadFor(k, s.hops) as Road]}
          lift={moved.includes(k)}
        />
      ))}
      {(["A", "B", "C"] as const).map((id) => (
        <Device
          key={id}
          kind="router"
          {...spot[id]}
          size={size}
          label={id}
          labelSize={v.pick(20, 14)}
          tone={gone.includes(id) ? "idle" : COLOR[id]}
          dim={gone.includes(id)}
        />
      ))}
      {gone.map((id) => (
        <Cross
          key={`gone-${id}`}
          x={spot[id].x + size * 0.46}
          y={spot[id].y - size * 0.4}
          r={v.pick(14, 9)}
        />
      ))}
      {s.keys.length ? (
        <Pill
          key="moved"
          x={v.cx}
          y={line.foot}
          size={v.pick(18, 13)}
          text={
            s.done
              ? ko
                ? "끊긴 연결 0개"
                : "0 connections cut off"
              : ko
                ? `옮겨 간 연결 ${moved.length}개`
                : `${moved.length} connections moved`
          }
          tone={s.done ? "done" : moved.length ? "focus" : "idle"}
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "비용이 같은 길 둘에 나눠 보내기", en: "Sharing two equal paths" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "fork" ? <Fork s={s} v={v} ko={ko} /> : <Regions s={s} v={v} ko={ko} />,
);
