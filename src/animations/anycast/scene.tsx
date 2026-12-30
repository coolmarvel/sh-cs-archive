"use client";

// 같은 주소가 여러 곳에 (NET-021): 주황은 손님의 물음, 보라는 라우터끼리의 소식, 초록은 고른 길과 답한 곳, 빨강은 끊긴 선과 멈춘 서버다.
import {
  Block,
  Board,
  Cross,
  Device,
  Pill,
  Wire,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  ADDRESS,
  NETS,
  SITE,
  describe,
  scenarios,
  type AnycastState,
  type Net,
  type Site,
} from "./frames";

type Spot = Site | Net | "a" | "b";
const SITES: readonly Site[] = ["seoul", "london"];

function draw(s: AnycastState, v: StageView, ko: boolean) {
  const top = v.pick(96, 66);
  const low = v.pick(282, 196);
  const at: Record<Spot, Point> = {
    seoul: { x: v.pick(110, 54), y: top },
    64502: { x: v.pick(356, 150), y: top },
    64505: { x: v.pick(604, 250), y: top },
    london: { x: v.pick(850, 346), y: top },
    a: { x: v.pick(356, 150), y: low },
    b: { x: v.pick(604, 250), y: low },
  };
  const size = v.pick(80, 42);
  const text = v.pick(17, 12.5);
  const foot = (p: Point, extra = 0): Point => ({ x: p.x, y: p.y + v.pick(74, 48) + extra });
  const links: readonly (readonly [Spot, Spot])[] = [
    ["seoul", 64502],
    [64502, 64505],
    [64505, "london"],
    [64502, "a"],
    [64505, "b"],
  ];
  /** 손님이 보낸 것이 지나는 곳들 */
  const way = (from: Net, to: Site): Spot[] => {
    const start: Spot = from === 64502 ? "a" : "b";
    const near = from === 64502 ? "seoul" : "london";
    return to === near ? [start, from, to] : [start, from, from === 64502 ? 64505 : 64502, to];
  };
  const steps = s.asks.map((ask) => ({ ...ask, way: way(ask.from, ask.to) }));
  const over = (a: Spot, b: Spot) =>
    steps.find(({ way: w }) =>
      w.some((n, i) => (n === a && w[i + 1] === b) || (n === b && w[i + 1] === a)),
    );
  const mid = (a: Spot, b: Spot): Point =>
    at[a].x === at[b].x
      ? { x: at[a].x, y: (foot(at[a]).y + at[b].y - size * 0.42) / 2 }
      : { x: (at[a].x + at[b].x) / 2, y: at[a].y };
  const news: { from: Spot; to: Spot; path: string }[] =
    s.news === "sites"
      ? [
          { from: "seoul", to: 64502, path: String(SITE) },
          { from: "london", to: 64505, path: String(SITE) },
        ]
      : s.news === "nets"
        ? [
            { from: 64502, to: 64505, path: `64502 ${SITE}` },
            { from: 64505, to: 64502, path: `64505 ${SITE}` },
          ]
        : [];
  const replies = {
    answer: { text: ko ? "답" : "answer", tone: "done" as Tone },
    reset: { text: "RST", tone: "danger" as Tone },
    refused: { text: ko ? "거절" : "refused", tone: "danger" as Tone },
  };
  const place = { seoul: ko ? "서울" : "Seoul", london: ko ? "런던" : "London" };
  const chip = { w: v.pick(94, 52), h: v.pick(36, 25), size: v.pick(17, 12) };
  const lies = (n: Net) => s.tables[n];
  return (
    <>
      {links.map(([a, b]) => {
        const cut = a === "seoul" && !s.linked;
        const told = news.find((m) => (m.from === a && m.to === b) || (m.from === b && m.to === a));
        const ask = over(a, b);
        const down = at[a].x === at[b].x;
        return (
          <Wire
            key={`${a}-${b}`}
            from={down ? foot(at[a]) : at[a]}
            to={at[b]}
            tone={cut ? "danger" : told ? "violet" : "focus"}
            broken={cut}
            active={!cut && Boolean(told || ask)}
          />
        );
      })}
      {SITES.map((site) => (
        <Device
          key={site}
          kind="server"
          {...at[site]}
          size={size}
          label={place[site]}
          labelSize={v.pick(18, 14.3)}
          sub={ADDRESS}
          tone={
            s.dead === site
              ? "danger"
              : steps.some((a) => a.to === site && a.reply === "answer")
                ? "done"
                : "idle"
          }
          lift={steps.some((a) => a.to === site)}
        />
      ))}
      {NETS.map((n) => (
        <Device
          key={n}
          kind="cloud"
          {...at[n]}
          size={size}
          label={String(n)}
          labelSize={text}
          tone="idle"
        />
      ))}
      {(["a", "b"] as const).map((who) => (
        <Device
          key={who}
          kind="pc"
          {...at[who]}
          size={size}
          label={ko ? `손님 ${who === "a" ? "가" : "나"}` : `customer ${who.toUpperCase()}`}
          labelSize={text}
          tone="idle"
        />
      ))}
      {!s.linked ? <Cross key="cut" {...mid("seoul", 64502)} r={v.pick(15, 9)} /> : null}
      {s.dead ? (
        <Cross
          key="dead"
          x={at[s.dead].x + size * 0.44}
          y={at[s.dead].y - size * 0.3}
          r={v.pick(14, 9)}
        />
      ) : null}
      {news.map(({ from, to, path }) => {
        const c = mid(from, to);
        // 서로에게 전하는 둘은 선의 위아래로 나눈다. 좁은 화면에서는 구름과 이름을 비켜 간다
        const shift = s.news === "nets" ? (from === 64502 ? v.pick(-24, -37) : v.pick(24, 63)) : 0;
        return (
          <Block
            key={`news-${from}`}
            x={c.x}
            y={c.y + shift}
            w={v.pick(s.news === "nets" ? 146 : 90, s.news === "nets" ? 94 : 52)}
            h={v.pick(36, 25)}
            size={v.pick(17, 12)}
            label={path}
            tone="violet"
            from={at[from]}
          />
        );
      })}
      {steps.map(({ from, to, reply, way: w }) => {
        const a = w[0];
        const c = mid(from, a);
        return (
          <Block
            key={`ask-${from}-${to}-${reply}`}
            {...c}
            {...chip}
            w={reply === "refused" ? v.pick(110, 68) : chip.w}
            mono={false}
            label={reply ? replies[reply].text : ""}
            tone={reply ? replies[reply].tone : "focus"}
            from={at[a]}
            via={[
              ...w.slice(1).map((n) => at[n]),
              ...w
                .slice(1, -1)
                .reverse()
                .map((n) => at[n]),
              c,
            ]}
          />
        );
      })}
      {s.open ? (
        <Pill
          key="open"
          x={at[s.open].x}
          y={foot(at[s.open], v.pick(56, 30)).y}
          size={v.pick(16, 12)}
          text={ko ? "가의 연결" : "A's TCP"}
          tone="teal"
        />
      ) : null}
      {NETS.map((n, i) => (
        <Board
          key={`table-${n}`}
          x={v.pick(v.cx + (i ? 214 : -214), v.cx)}
          y={v.pick(442, i ? 399 : 295)}
          size={v.pick(17, 12.5)}
          slots={2}
          title={ko ? `${n} 이 아는 길` : `Paths ${n} knows`}
          cols={[
            { label: ko ? "번호 목록" : "numbers", w: v.pick(200, 150) },
            { label: ko ? "닿는 곳" : "leads to", w: v.pick(150, 110) },
          ]}
          rows={lies(n).map(({ path, site }, r) => ({
            key: path.join(" "),
            cells: [path.join(" "), place[site]],
            tone: s.chosen && r === 0 ? ("done" as const) : ("idle" as const),
            lift: s.chosen && r === 0 && steps.some((a) => a.from === n),
          }))}
        />
      ))}
    </>
  );
}

export default scene(
  { ko: "같은 주소가 여러 곳에", en: "One address in many places" },
  { scenarios, describe },
  draw,
);
