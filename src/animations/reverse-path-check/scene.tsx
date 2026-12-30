"use client";

// 온 길을 거꾸로 따져 보기 (NET-021): 주황은 봉투에 적은 대로 가는 것, 파랑은 라우터가 표에서 찾은 줄, 초록은 들여보낸 것, 빨강은 남의 주소와 버린 것이다.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Say,
  Wire,
  lay,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  ONE,
  SOURCES,
  TRIALS,
  TWO,
  VICTIM,
  describe,
  passes,
  scenarios,
  type Line,
  type ReverseState,
} from "./frames";

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** 보낸 주소 셋과 검사 넷 */
function grid(s: ReverseState, v: StageView, ko: boolean) {
  const names = [
    ko ? "안 따짐" : "no check",
    ko ? "엄격" : "strict",
    ko ? "느슨" : "loose",
    ko ? "느슨, 기본 길" : "loose, default",
  ];
  const whose = [
    ko ? "제 주소" : "its own",
    ko ? "남의 주소" : "someone else's",
    ko ? "표에 없는 주소" : "not in the table",
  ];
  const text = v.pick(18, 12);
  const box = { w: v.pick(140, 60), h: v.pick(62, 44) };
  const left = v.pick(142, 60);
  const row = (center: number, n: number, size: number, gap: number) =>
    lay(center, Array<number>(n).fill(size), gap).map(({ x }) => x);
  const cols = row(v.pick(594, 256), 4, box.w, v.pick(14, 6));
  const rows = row(v.pick(296, 236), 3, box.h, v.pick(22, 26));
  const head = rows[0] - v.pick(68, 46);
  return (
    <>
      {names.map((name, i) => {
        const [one, two] = v.narrow && name.includes(",") ? name.split(", ") : [name, ""];
        return [
          <Say
            key={`head-${i}`}
            x={cols[i]}
            y={head - (two ? 8 : 0)}
            size={text}
            text={one}
            dim={i >= s.shown}
          />,
          two ? (
            <Say
              key={`head2-${i}`}
              x={cols[i]}
              y={head + 8}
              size={text}
              text={two}
              dim={i >= s.shown}
            />
          ) : null,
        ];
      })}
      {SOURCES.map((source, r) => [
        <Say
          key={`who-${source}`}
          x={left}
          y={rows[r] - v.pick(13, 9)}
          size={text}
          text={whose[r]}
        />,
        <Say
          key={`addr-${source}`}
          x={left}
          y={rows[r] + v.pick(14, 10)}
          size={text}
          mono
          dim
          text={source}
        />,
      ])}
      {TRIALS.flatMap(({ key, mode, routes }, c) =>
        SOURCES.map((source, r) => {
          const ok = passes(mode, routes, source, "customer");
          const open = c < s.shown;
          return (
            <Block
              key={`${key}-${source}`}
              x={cols[c]}
              y={rows[r]}
              {...box}
              size={text}
              mono={false}
              label={open ? (ok ? (ko ? "닿음" : "arrives") : ko ? "버림" : "dropped") : ""}
              tone={open ? (ok ? "done" : "danger") : "ghost"}
              lift={c === s.shown - 1}
              after={open && c === s.shown - 1 ? r * 0.25 : 0}
            />
          );
        }),
      )}
    </>
  );
}

function network(s: ReverseState, v: StageView, ko: boolean) {
  const two = s.view === "two";
  const top = v.pick(92, 56);
  const low = v.pick(268, 196);
  const mid = (top + low) / 2;
  const at = {
    customer: { x: v.pick(84, 32), y: mid },
    router: { x: v.pick(352, 150), y: mid },
    net: { x: v.pick(616, 262), y: mid },
    server: { x: v.pick(870, 366), y: two ? mid : top },
    victim: { x: v.pick(870, 366), y: low },
  };
  const size = v.pick(80, 42);
  const text = v.pick(17, 12.5);
  const foot = (p: Point): Point => ({ x: p.x, y: p.y + v.pick(74, 42) });
  /** 선마다 지나는 자리들. 언제나 고객 쪽에서 바깥으로 적는다 */
  const lines: Record<string, Point[]> = two
    ? {
        customer: [at.customer, at.router],
        line1: [at.router, { x: at.router.x, y: top }, { x: at.net.x, y: top }, at.net],
        line2: [foot(at.router), { x: at.router.x, y: low }, { x: at.net.x, y: low }, foot(at.net)],
        server: [at.net, at.server],
      }
    : {
        customer: [at.customer, at.router],
        outside: [at.router, at.net],
        server: [at.net, { x: at.net.x, y: top }, at.server],
        victim: [foot(at.net), { x: at.net.x, y: low }, at.victim],
      };
  const routes = two ? TWO : ONE;
  const fake = s.packet?.from === VICTIM;
  const back =
    s.packet !== null && s.packet.from !== VICTIM && s.at !== "customer" && s.at !== "line1";
  /** 이 단계에 봉투가 지나온 선들 */
  const trail: Record<string, readonly string[]> = {
    customer: ["customer"],
    server: ["customer", "outside", "server"],
    victim: ["server", "victim"],
    line1: ["customer", "line1", "server"],
    line2: ["server", "line2"],
    home: ["server", "line2", "customer"],
  };
  const passed = s.at ? trail[s.at] : [];
  const tone: Tone = s.verdict === "pass" ? "done" : fake || s.at === "victim" ? "danger" : "focus";
  const between = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const spot: Record<string, Point> = {
    customer: between(at.customer, at.router),
    line1: { x: (at.router.x + at.net.x) / 2, y: top },
    line2: { x: (at.router.x + at.net.x) / 2, y: low },
    // 좁은 화면에서는 화살촉이 보이게 떠난 쪽으로 당긴다
    home: { x: v.pick(between(at.customer, at.router).x, at.router.x - 46), y: mid },
    server: { x: v.pick(between(at.net, at.server).x, at.net.x + 31), y: at.server.y },
    victim: { x: v.pick(between(at.net, at.victim).x, at.net.x + 31), y: at.victim.y },
  };
  /** 봉투가 날아온 자리들 */
  const via: Record<string, Point[]> = {
    customer: [],
    line1: [at.router, lines.line1?.[1] ?? at.router],
    line2: [at.net, lines.line2?.[2] ?? at.net],
    home: [at.net, ...(lines.line2 ?? []).slice(1, 3).reverse(), foot(at.router), at.router],
    server: [at.router, at.net, { x: at.net.x, y: top }],
    victim: [{ x: at.net.x, y: top }, at.net, { x: at.net.x, y: low }],
  };
  const word: Record<Line, string> = {
    customer: ko ? "고객 쪽" : "customer",
    outside: ko ? "바깥쪽" : "outside",
    line1: ko ? "선 1" : "link 1",
    line2: ko ? "선 2" : "link 2",
  };
  const start = back ? at.server : at.customer;
  const cardAt = { x: v.pick(212, v.cx), y: v.pick(424, 296) };
  return (
    <>
      {Object.entries(lines).map(([name, dots]) => {
        // 답이 지나는 선은 거꾸로 잇는다. 피해자에게 가는 마지막 선은 바깥으로 간다
        const turn = back && name !== "victim";
        const line = turn ? [...dots].reverse() : dots;
        const on = passed.includes(name);
        const last = passed[passed.length - 1] === name;
        const arrives =
          s.at === "server" || s.at === "victim" || s.at === "line1" || s.at === "home";
        const end = s.at === "line1" ? "server" : passed[passed.length - 1];
        return (
          <Wire
            key={name}
            from={line[0]}
            bend={line.slice(1, -1)}
            to={line[line.length - 1]}
            tone={tone}
            active={on}
            arrow={on && arrives && (last || name === end) && name === end}
          />
        );
      })}
      <Device
        key="pc"
        kind="pc"
        {...at.customer}
        size={size}
        label={ko ? "고객" : "customer"}
        labelSize={text}
        tone="idle"
      />
      <Device
        key="router"
        kind="router"
        {...at.router}
        size={size}
        label={ko ? "라우터" : "router"}
        labelSize={text}
        tone={
          s.verdict === "drop"
            ? "danger"
            : s.verdict === "pass"
              ? "done"
              : s.found
                ? "active"
                : "idle"
        }
        lift={s.found !== null}
      />
      <Device
        key="net"
        kind="cloud"
        {...at.net}
        size={size}
        label={ko ? "바깥" : "outside"}
        labelSize={text}
        tone="idle"
      />
      <Device
        key="server-d"
        kind="server"
        {...at.server}
        size={size}
        label={ko ? "서버" : "server"}
        labelSize={text}
        tone="idle"
      />
      {two ? null : (
        <Device
          key="victim-d"
          kind="pc"
          {...at.victim}
          size={size}
          label={ko ? "남의 PC" : v.pick("someone else", "other")}
          labelSize={text}
          tone={s.at === "victim" ? "danger" : "idle"}
          lift={s.at === "victim"}
        />
      )}
      {two
        ? (["line1", "line2"] as const).map((name) => (
            <Say
              key={`name-${name}`}
              x={at.router.x + v.pick(20, 8)}
              y={name === "line1" ? top - 20 : low + v.pick(24, 21)}
              anchor="start"
              size={text}
              text={word[name]}
            />
          ))
        : null}
      {s.verdict === "drop" ? (
        <Cross
          key="no"
          x={at.router.x + size * 0.46}
          y={at.router.y - size * 0.36}
          r={v.pick(14, 9)}
        />
      ) : null}
      {s.packet && s.at ? (
        <Block
          key={`packet-${s.packet.from}-${s.at === "home" ? "in" : s.at === "line2" ? "back" : s.at}`}
          {...spot[s.at]}
          w={v.pick(92, 44)}
          h={v.pick(38, 25)}
          size={v.pick(17, 12)}
          mono={false}
          label={back ? (ko ? "답" : "reply") : ko ? "패킷" : "packet"}
          tone={tone}
          from={start}
          via={[...via[s.at], spot[s.at]].filter((p, i, all) => !i || !same(p, all[i - 1]))}
        />
      ) : null}
      {s.packet ? (
        <Card
          key="envelope"
          {...cardAt}
          w={v.pick(300, 236)}
          size={v.pick(17, 12.5)}
          title={ko ? "패킷에 적힌 것" : "Written on the packet"}
          rows={[
            {
              name: ko ? "보낸 주소" : "from",
              value: s.packet.from,
              tone: s.found ? "active" : undefined,
            },
            { name: ko ? "받는 주소" : "to", value: s.packet.to },
          ]}
          tone={fake ? "danger" : "idle"}
        />
      ) : null}
      <Board
        key="routes"
        x={v.pick(660, v.cx)}
        y={v.pick(424, 396)}
        size={v.pick(17, 12.5)}
        slots={routes.length}
        cols={[
          { label: ko ? "목적지" : "destination", w: v.pick(220, 150) },
          { label: ko ? "나가는 선" : "leaves on", w: v.pick(170, 110) },
        ]}
        rows={routes.map(({ net, bits, line }) => ({
          key: net,
          cells: [`${net}/${bits}`, word[line]],
          tone: s.found === net ? ("active" as const) : ("idle" as const),
          lift: s.found === net,
        }))}
      />
    </>
  );
}

const draw = (s: ReverseState, v: StageView, ko: boolean) =>
  s.view === "grid" ? grid(s, v, ko) : network(s, v, ko);

export default scene(
  { ko: "온 길을 거꾸로 따져 보기", en: "Checking the way back" },
  { scenarios, describe },
  draw,
);
