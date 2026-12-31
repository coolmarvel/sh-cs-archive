"use client";

// 함께 다니는 조건 (DB-011). 주황이 어림한 줄 수, 파랑이 실제 줄 수, 보라가 두 열을 함께 본 통계, 초록이 맞게 된 어림, 빨강이 크게 틀린 어림, 남색이 물음, 회색이 나머지, 점선이 아직 빈 칸이다.
import {
  Block,
  Board,
  Cross,
  Say,
  lay,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  CASES,
  CITIES,
  CITY,
  DISTRICT,
  KINDS_FIXED,
  LINKED,
  SEEN,
  describe,
  product,
  scenarios,
  type LimitState,
  type LinkState,
  type ProductState,
} from "./frames";

const num = (n: number) => n.toLocaleString("en-US");

function drawProduct(s: ProductState, v: StageView, ko: boolean) {
  const step = ["table", "apart", "both", "real"].indexOf(s.at);
  const side = 10;
  const cell = v.pick(34, 19);
  const gap = v.pick(6, 4);
  const pitch = cell + gap;
  const grid = v.pick({ x: 256, y: v.cy + 8 }, { x: v.cx, y: 132 });
  const at = (i: number) => ({
    x: grid.x + ((i % side) - (side - 1) / 2) * pitch,
    y: grid.y + (Math.floor(i / side) - (side - 1) / 2) * pitch,
  });
  const tone = (i: number): Tone => {
    const here = i === CITY.id - 1;
    if (step === 2) return "focus";
    return here && step > 0 ? (step === 3 ? "active" : "focus") : "idle";
  };
  const card = { w: v.pick(330, 182), h: v.pick(82, 56), size: v.pick(24, 16) };
  const spot = (i: number) =>
    v.pick(
      { x: 706, y: v.cy + 8 + (i - 1.5) * 102 },
      { x: v.cx + ((i % 2) - 0.5) * 192, y: 304 + Math.floor(i / 2) * 72 },
    );
  const facts = [
    {
      id: "city",
      sub: ko ? `${CITY.id}번 도시` : `city ${CITY.id}`,
      n: step >= 1 ? CITY.guess : undefined,
      tone: "focus" as const,
    },
    {
      id: "district",
      sub: ko ? `${DISTRICT.id}번 구` : `district ${DISTRICT.id}`,
      n: step >= 1 ? DISTRICT.guess : undefined,
      tone: "focus" as const,
    },
    {
      id: "both",
      sub: ko ? "둘 다, 곱한 어림" : v.pick("both, multiplied", "multiplied"),
      n: step >= 2 ? Math.round(product) : undefined,
      tone: step === 3 ? ("danger" as const) : ("focus" as const),
    },
    {
      id: "real",
      sub: ko ? "둘 다, 실제" : v.pick("both, for real", "for real"),
      n: step >= 3 ? DISTRICT.real : undefined,
      tone: "active" as const,
    },
  ];
  return (
    <>
      {Array.from({ length: CITIES }, (_, i) => (
        <Block
          key={`city-${i}`}
          {...at(i)}
          w={cell}
          h={cell}
          size={v.pick(17, 12)}
          label={i === CITY.id - 1 ? String(CITY.id) : undefined}
          mono={false}
          tone={tone(i)}
          dim={step === 3 && i !== CITY.id - 1}
          lift={i === CITY.id - 1 && step > 0}
        />
      ))}
      {facts.map((f, i) => (
        <Block
          key={`fact-${f.id}`}
          {...spot(i)}
          {...card}
          label={f.n === undefined ? "" : ko ? `${num(f.n)}줄` : `${num(f.n)} rows`}
          sub={f.n === undefined ? undefined : f.sub}
          mono={false}
          tone={f.n === undefined ? "ghost" : f.tone}
          lift={i === step && step >= 2}
        />
      ))}
    </>
  );
}

function drawLink(s: LinkState, v: StageView, ko: boolean) {
  const step = ["made", "seen", "drop", "guess"].indexOf(s.at);
  const y = v.pick({ list: 170, ask: 356, pair: 460 }, { list: 122, ask: 276, pair: 378 });
  const cols = v.pick([190, 190], [130, 130]);
  const ask = lay(v.cx, v.pick([230, 230], [170, 170]), v.pick(40, 20));
  const askH = v.pick(66, 48);
  const dropped = step >= 2;
  const pair = lay(v.cx, v.pick([230, 230], [170, 170]), v.pick(40, 20));
  const pairH = v.pick(78, 56);
  return (
    <>
      <Say
        key="name"
        x={v.cx}
        y={y.list - v.pick(124, 84)}
        size={v.pick(20, 14)}
        text={ko ? "두 열을 함께 본 통계" : "Statistic on both columns"}
        tone="violet"
      />
      <Board
        key="list"
        x={v.cx}
        y={y.list}
        size={v.pick(20, 13.5)}
        cols={[
          { label: ko ? "구" : "district", w: cols[0] },
          { label: ko ? "도시" : "city", w: cols[1] },
        ]}
        slots={4}
        rows={
          step >= 1
            ? SEEN.map((r) => ({
                key: String(r.district),
                cells: [String(r.district), String(r.city)],
                tone: "violet" as const,
                lift: step >= 2 && r.district === DISTRICT.id,
                dim: step >= 2 && r.district !== DISTRICT.id,
              }))
            : []
        }
      />
      <Block
        key="ask-city"
        {...ask[0]}
        y={y.ask}
        h={askH}
        size={v.pick(21, 14)}
        label={`city = ${CITY.id}`}
        tone={dropped ? "idle" : "focus"}
        dim={dropped}
      />
      <Block
        key="ask-district"
        {...ask[1]}
        y={y.ask}
        h={askH}
        size={v.pick(21, 14)}
        label={`district = ${DISTRICT.id}`}
        tone="focus"
        lift={dropped}
      />
      {dropped ? (
        <Cross
          key="out"
          x={ask[0].x - ask[0].w / 2 + 2}
          y={y.ask - askH / 2 + 2}
          r={v.pick(15, 11)}
        />
      ) : null}
      {(
        [
          [
            "guess",
            ko ? "어림한 줄 수" : "guessed rows",
            step === 3 ? LINKED : step === 0 ? Math.round(product) : undefined,
          ],
          ["real", ko ? "실제 줄 수" : "real rows", step === 3 ? DISTRICT.real : undefined],
        ] as const
      ).map(([id, name, n], i) => (
        <Block
          key={`pair-${id}`}
          {...pair[i]}
          y={y.pair}
          h={pairH}
          size={v.pick(26, 18)}
          label={n === undefined ? "" : num(n)}
          sub={n === undefined ? undefined : name}
          mono={false}
          tone={n === undefined ? "ghost" : i ? "active" : step === 3 ? "done" : "focus"}
        />
      ))}
    </>
  );
}

function drawLimits(s: LimitState, v: StageView, ko: boolean) {
  const asks: Record<(typeof CASES)[number]["id"], string> = ko
    ? {
        match: "7번 도시, 127번 구",
        mismatch: "8번 도시, 127번 구",
        range: v.pick("7번 이하, 127번 이하", "7 이하, 127 이하"),
        kinds: v.pick("도시와 구의 가짓수", "짝의 가짓수"),
      }
    : {
        match: "city 7, district 127",
        mismatch: "city 8, district 127",
        range: v.pick("up to 7, up to 127", "to 7, to 127"),
        kinds: v.pick("city, district pairs", "kinds of pairs"),
      };
  const cols = v.pick([330, 210, 210], [164, 98, 98]);
  const [ask, guess, real] = lay(v.cx, cols, v.pick(18, 6));
  const h = v.pick(66, 48);
  const y = (i: number) => v.pick(136, 112) + i * (h + v.pick(20, 18));
  const size = v.pick(22, 13.5);
  const heads = ko ? ["물음", "어림", "실제"] : ["question", "guess", "real"];
  return (
    <>
      {[ask, guess, real].map((c, i) => (
        <Say
          key={`head-${i}`}
          x={c.x}
          y={y(0) - h / 2 - v.pick(24, 18)}
          size={v.pick(18, 13)}
          text={heads[i]}
          dim
        />
      ))}
      {CASES.map((c, i) => {
        const seen = i < s.shown;
        const fixed = s.fixed && c.id === "kinds";
        const n = fixed ? KINDS_FIXED : c.guess;
        const good = c.id === "match" || fixed;
        const box = { y: y(i), h, size, mono: false };
        return [
          <Block
            key={`ask-${c.id}`}
            {...ask}
            {...box}
            label={seen ? asks[c.id] : ""}
            tone={seen ? "dark" : "ghost"}
          />,
          <Block
            key={`guess-${c.id}`}
            {...guess}
            {...box}
            label={seen ? num(n) : ""}
            tone={seen ? (good ? "done" : "danger") : "ghost"}
            lift={i === s.shown - 1}
          />,
          <Block
            key={`real-${c.id}`}
            {...real}
            {...box}
            label={seen ? num(c.real) : ""}
            tone={seen ? "active" : "ghost"}
          />,
        ];
      })}
    </>
  );
}

export default scene(
  { ko: "함께 다니는 조건", en: "Conditions that go together" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "product"
      ? drawProduct(s, v, ko)
      : s.kind === "link"
        ? drawLink(s, v, ko)
        : drawLimits(s, v, ko),
);
