"use client";

// 정책 (NET-020): 구름은 네트워크 하나다. 초록은 고른 길, 주황은 알리는 소식, 파랑은 나가는 패킷, 보라는 돌아오는 답, 빨강은 끊긴 길과 새는 패킷이다.
import {
  Block,
  Card,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  scene,
  type Point,
  type StageView,
} from "@/components/stage";
import { LINKS } from "../path-vector/frames";
import { ring } from "../path-vector/ring";
import {
  KINDS,
  MINE,
  ROUTES,
  THEIRS,
  choose,
  describe,
  scenarios,
  type Kind,
  type PolicyState,
} from "./frames";

type Props = { s: PolicyState; v: StageView; ko: boolean };

const NET = "203.0.113.0/24";
const ROLE: Record<Kind, { ko: string; en: string }> = {
  provider: { ko: "상위", en: "provider" },
  peer: { ko: "피어", en: "peer" },
  customer: { ko: "고객", en: "customer" },
};
const MONEY: Record<Kind, { ko: string; en: string }> = {
  provider: { ko: "내가 낸다", en: "I pay" },
  peer: { ko: "서로 안 낸다", en: "free" },
  customer: { ko: "나에게 낸다", en: "pays me" },
};
const packet = (v: StageView) => ({
  w: v.pick(92, 54),
  h: v.pick(36, 26),
  size: v.pick(18, 12),
  mono: false,
});

function Lanes({ s, v, ko }: Props) {
  const me: Point = v.pick({ x: 110, y: 262 }, { x: 200, y: 396 });
  const goal: Point = v.pick({ x: 850, y: 262 }, { x: 200, y: 66 });
  const size = v.pick(80, 44);
  const foot = v.pick(70, 44);
  /** 이웃 하나를 지나는 줄: 넓은 화면은 가로, 좁은 화면은 세로 */
  const lane = (k: Kind) => {
    const i = KINDS.indexOf(k);
    const track = v.pick([118, 262, 402], [66, 200, 334])[i];
    const stops = ROUTES[k].path.slice(0, -1);
    const clouds = stops.map((n, j) => ({
      n,
      ...v.pick(
        { x: stops.length > 1 ? 440 + j * 210 : 545, y: track },
        { x: track, y: stops.length > 1 ? 256 - j * 100 : 206 },
      ),
    }));
    const first = clouds[0];
    const last = clouds[clouds.length - 1];
    const down = !v.narrow && i === 2 ? foot : 0;
    const legs = [
      {
        from: { x: me.x, y: me.y + down },
        bend: i === 1 ? [] : [v.pick({ x: me.x, y: track }, { x: track, y: me.y })],
        to: v.narrow ? { x: first.x, y: first.y + foot } : first,
      },
      ...clouds.slice(1).map((c, j) => ({
        from: clouds[j],
        bend: [],
        to: v.narrow ? { x: c.x, y: c.y + foot } : c,
      })),
      {
        from: last,
        bend: i === 1 ? [] : [v.pick({ x: goal.x, y: track }, { x: track, y: goal.y })],
        to: v.narrow && i === 1 ? { x: goal.x, y: goal.y + foot } : { x: goal.x, y: goal.y + down },
      },
    ];
    return { clouds, legs, note: v.pick({ x: 240, y: track }, { x: track, y: 336 }) };
  };
  const note = (k: Kind) => {
    if (s.note === "count")
      return ko ? `번호 ${ROUTES[k].path.length}` : `${ROUTES[k].path.length} numbers`;
    if (s.note === "money") return ko ? MONEY[k].ko : MONEY[k].en;
    return ko ? `값 ${ROUTES[k].value}` : `value ${ROUTES[k].value}`;
  };
  return (
    <>
      {KINDS.flatMap((k) =>
        lane(k).legs.map((leg, j, all) => {
          const cut = s.cut.includes(k) && j === all.length - 1;
          return (
            <Wire
              key={`${k}-${j}`}
              {...leg}
              tone={cut ? "danger" : "done"}
              active={!cut && s.picked === k}
              arrow={s.picked === k && j === all.length - 1}
              broken={cut}
            />
          );
        }),
      )}
      {KINDS.flatMap((k) =>
        lane(k).clouds.map((c, j) => (
          <Device
            key={c.n}
            kind="cloud"
            x={c.x}
            y={c.y}
            size={size}
            label={j ? String(c.n) : `${c.n} ${ko ? ROLE[k].ko : ROLE[k].en}`}
            labelSize={v.pick(18, 12)}
            tone="idle"
            lift={s.picked === k && !j}
          />
        )),
      )}
      {s.cut.map((k) => {
        const { legs } = lane(k);
        const { from } = legs[legs.length - 1];
        return (
          <Cross
            key={`cut-${k}`}
            {...v.pick({ x: from.x + 100, y: from.y }, { x: from.x, y: from.y - 44 })}
            r={v.pick(16, 10)}
          />
        );
      })}
      <Device
        key="me"
        kind="cloud"
        {...me}
        size={size}
        label={ko ? "64501 나" : "64501 me"}
        labelSize={v.pick(18, 12)}
        tone="idle"
      />
      <Device
        key="goal"
        kind="cloud"
        {...goal}
        size={size}
        label="64505"
        labelSize={v.pick(18, 12)}
        tone="idle"
      />
      <Pill
        key="net"
        x={v.pick(716, 200)}
        y={v.pick(326, 26)}
        size={v.pick(17, 12)}
        mono
        text={NET}
        tone="teal"
      />
      {s.note === "none"
        ? null
        : KINDS.map((k) => (
            <Pill
              key={`note-${k}-${s.note}`}
              {...lane(k).note}
              size={v.pick(18, 12.5)}
              text={note(k)}
              tone={s.picked === k ? "done" : "idle"}
            />
          ))}
      {s.picked ? (
        <Block
          key={`packet-${s.picked}`}
          {...packet(v)}
          {...v.pick(
            { x: lane(s.picked).clouds[0].x - 88, y: lane(s.picked).clouds[0].y },
            { x: lane(s.picked).clouds[0].x, y: 366 },
          )}
          label={ko ? "패킷" : "packet"}
          tone="active"
          from={me}
        />
      ) : null}
    </>
  );
}

function Star({ s, v, ko }: Props) {
  const me: Point = v.pick({ x: 508, y: 262 }, { x: 62, y: 166 });
  const at = (k: Kind): Point => ({
    x: v.pick(850, 334),
    y: v.pick([112, 262, 402], [56, 166, 276])[KINDS.indexOf(k)],
  });
  const size = v.pick(80, 44);
  /** 나와 이웃 사이. 아래로 나가는 선은 이름 밑에서 시작한다 */
  const dots = (k: Kind): Point[] => {
    const to = at(k);
    if (k === "peer") return [me, to];
    const foot = k === "customer" ? v.pick(70, 44) : 0;
    return [{ x: me.x, y: me.y + foot }, { x: me.x, y: to.y }, to];
  };
  const rest = (k: Kind): Point => ({ x: v.pick(666, 190), y: at(k).y });
  const rows = [
    {
      name: ko ? "내 것, 고객 것" : "mine, customers'",
      value: ko ? "모두에게" : "tell everyone",
      on: s.learned === "customer",
    },
    {
      name: ko ? "피어, 상위 것" : "peers', provider's",
      value: ko ? "고객에게만" : "customers only",
      on: s.learned === "provider" || s.learned === "peer",
    },
  ];
  const news = { ...packet(v), label: ko ? "소식" : "news" };
  return (
    <>
      {KINDS.map((k) => {
        const leak = s.leak && k !== "customer";
        const told = s.told.includes(k);
        // 배운 쪽은 나에게, 알린 쪽은 이웃에게. 새는 패킷은 피어에서 나를 지나 상위로 간다
        const toMe = s.leak ? k === "peer" : s.learned === k;
        const line = toMe ? dots(k).reverse() : dots(k);
        const on = leak || told || (!s.leak && s.learned === k);
        return (
          <Wire
            key={k}
            from={line[0]}
            to={line[line.length - 1]}
            bend={line.slice(1, -1)}
            tone={leak || s.wrong === k ? "danger" : "focus"}
            active={on}
            arrow={on}
          />
        );
      })}
      {KINDS.map((k) => (
        <Device
          key={k}
          kind="cloud"
          {...at(k)}
          size={size}
          label={`${ROUTES[k].path[0]} ${ko ? ROLE[k].ko : ROLE[k].en}`}
          labelSize={v.pick(18, 12)}
          tone="idle"
          lift={!s.leak && s.learned === k}
        />
      ))}
      <Device
        key="me"
        kind="cloud"
        {...me}
        size={size}
        label={ko ? "64501 나" : "64501 me"}
        labelSize={v.pick(18, 12)}
        tone="idle"
      />
      <Card
        key="rules"
        x={v.pick(218, 200)}
        y={v.pick(262, 384)}
        w={v.pick(356, 320)}
        size={v.pick(18, 13)}
        title={ko ? "배운 곳에 따라 알리는 곳" : "Learned from, told to"}
        rows={rows.map(({ name, value, on }) => ({
          name,
          value,
          tone: on ? (s.wrong || s.leak ? ("danger" as const) : ("done" as const)) : undefined,
          mono: false,
        }))}
      />
      {s.learned && !s.leak
        ? [s.learned, ...s.told].map((k) => (
            <Block
              key={`news-${s.learned}-${k}`}
              {...news}
              {...rest(k)}
              tone={s.wrong === k ? "danger" : "focus"}
              from={k === s.learned ? at(k) : me}
              via={k === s.learned ? undefined : [...dots(k).slice(0, -1), rest(k)]}
            />
          ))
        : null}
      {s.leak ? (
        <Block
          key="leaked"
          {...packet(v)}
          {...rest("provider")}
          label={ko ? "패킷" : "packet"}
          tone="danger"
          from={at("peer")}
          via={[me, ...dots("provider").slice(1, -1), rest("provider")]}
        />
      ) : null}
    </>
  );
}

function Ring({ s, v, ko }: Props) {
  const { at, size, road, journey, text } = ring(v);
  const go = [64501, ...choose(MINE).path] as const;
  const back = [64504, ...choose(THEIRS).path] as const;
  const uses = (path: readonly number[], a: number, b: number) =>
    path.some((n, i) => (n === a && path[i + 1] === b) || (n === b && path[i + 1] === a));
  const list = (id: string, routes: typeof MINE, x: number, y: number, side: number) => {
    const best = choose(routes);
    return routes.flatMap((r, i) => [
      <Pill
        key={`${id}-${i}`}
        x={x}
        y={y + i * v.pick(42, 28)}
        size={text}
        mono
        text={r.path.join(" ")}
        tone={r === best ? "done" : "idle"}
      />,
      <Say
        key={`${id}-value-${i}`}
        x={x + side}
        y={y + i * v.pick(42, 28)}
        size={v.pick(17, 12)}
        text={ko ? `값 ${r.value}` : `value ${r.value}`}
      />,
    ]);
  };
  const way = (
    key: string,
    path: typeof go | typeof back,
    tone: "active" | "violet",
    label: string,
  ) => {
    const dots = journey([...path]);
    return (
      <Block
        key={key}
        {...packet(v)}
        {...dots[dots.length - 1]}
        label={label}
        tone={tone}
        from={at[path[0]]}
        via={dots}
      />
    );
  };
  return (
    <>
      {LINKS.map(([a, b]) => {
        const out = s.go && uses(go, a, b);
        const home = s.back && uses(back, a, b);
        const path: readonly number[] = home ? back : go;
        const flip = path.indexOf(b) >= 0 && path.indexOf(b) < path.indexOf(a);
        const { dots } = flip ? road(b, a) : road(a, b);
        return (
          <Wire
            key={`${a}-${b}`}
            from={dots[0]}
            to={dots[dots.length - 1]}
            bend={dots.slice(1, -1)}
            tone={home ? "violet" : "active"}
            active={out || home}
            arrow={out || home}
          />
        );
      })}
      {([64501, 64502, 64503, 64504, 64505] as const).map((n) => (
        <Device
          key={n}
          kind="cloud"
          {...at[n]}
          size={size}
          label={
            n === 64501
              ? ko
                ? "64501 나"
                : "64501 me"
              : n === 64504
                ? ko
                  ? "64504 주인"
                  : "64504 owner"
                : String(n)
          }
          labelSize={v.pick(19, 13)}
          tone="idle"
        />
      ))}
      {list("mine", MINE, v.pick(278, 174), v.pick(241, 404), v.pick(148, 102))}
      {list("theirs", THEIRS, v.pick(690, 174), v.pick(241, 118), v.pick(-148, 102))}
      {s.go ? way("go", go, "active", ko ? "패킷" : "packet") : null}
      {s.back ? way("back", back, "violet", ko ? "답" : "answer") : null}
    </>
  );
}

export default scene(
  { ko: "정책: 번호 수보다 먼저 보는 값", en: "Policy: the value looked at before the count" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "lanes" ? (
      <Lanes s={s} v={v} ko={ko} />
    ) : s.view === "star" ? (
      <Star s={s} v={v} ko={ko} />
    ) : (
      <Ring s={s} v={v} ko={ko} />
    ),
);
