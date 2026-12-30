"use client";

// HSTS (NET-018): 위에 주소창, 가운데에 브라우저와 공유기와 문이 둘인 웹 서버, 아래에 브라우저의 기록과 화면.
// 넓은 화면은 가로로, 좁은 화면은 세로로 선다. 빨강은 암호화하지 않은 것, 초록은 암호화한 것이다.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Say,
  Wire,
  Zone,
  pillSize,
  scene,
  type Point,
} from "@/components/stage";
import { HOST, MEASURED, describe, isAnswer, plan, scenarios, type Scheme } from "./frames";

const PORT = { http: "80", https: "443" } as const;
const TONE = { http: "danger", https: "done" } as const;
const SCHEMES = ["http", "https"] as const;

export default scene(
  { ko: "http 를 https 로 바꾸는 기록", en: "The record that turns http into https" },
  { scenarios, describe },
  (s, v, ko) => {
    const name = v.pick(18, 12.5);
    const bar = { y: v.pick(76, 34), h: v.pick(50, 30), size: v.pick(22, 13.5) };
    const scheme = v.pick(118, 66);
    const host = v.pick(238, 134);
    const gap = v.pick(6, 4);
    const left = v.cx - (scheme + gap + host) / 2;
    const address = (
      <>
        <Say
          key="bar"
          x={left - v.pick(16, 8)}
          y={bar.y}
          text={ko ? "주소창" : "address"}
          size={name}
          anchor="end"
        />
        <Block
          key="scheme"
          {...bar}
          x={left + scheme / 2}
          w={scheme}
          label={`${s.scheme}://`}
          tone={TONE[s.scheme]}
          lift={s.turned}
        />
        <Block key="host" {...bar} x={left + scheme + gap + host / 2} w={host} label={HOST} />
      </>
    );

    if (s.table) {
      const size = v.pick(20, 12.5);
      const times = (n: number) => (ko ? `${n}번` : String(n));
      return (
        <>
          {address}
          {s.table === "cost" ? (
            <Board
              key="cost"
              x={v.cx}
              y={v.pick(300, 240)}
              size={size}
              mono={false}
              cols={[
                { label: ko ? "바꾸는 쪽" : "Changed by", w: v.pick(250, 112) },
                { label: ko ? "평문 요청" : "Plain requests", w: v.pick(180, 92) },
                { label: ko ? "연결" : "Connections", w: v.pick(150, 76) },
                { label: ko ? "다 받기까지" : "Page done in", w: v.pick(170, 84) },
              ]}
              rows={(["redirect", "record"] as const).map((path) => ({
                key: path,
                cells: [
                  path === "redirect"
                    ? ko
                      ? "서버의 301"
                      : "the server's 301"
                    : ko
                      ? "HSTS 기록"
                      : "the record",
                  times(MEASURED[path].plain),
                  times(MEASURED[path].connections),
                  `${MEASURED[path].ms} ms`,
                ],
                tone: MEASURED[path].plain ? "danger" : "done",
              }))}
            />
          ) : (
            <Board
              key="known"
              x={v.cx}
              y={v.pick(300, 240)}
              size={size}
              mono={false}
              cols={[
                { label: ko ? "이름" : "Name", w: v.pick(230, 108) },
                { label: ko ? "https 만 쓰는 때" : "https only", w: v.pick(230, 112) },
                { label: ko ? "443번이 막히면" : "If 443 is blocked", w: v.pick(250, 128) },
              ]}
              rows={(["nothing", "record", "preload"] as const).map((known) => {
                const { retreat } = plan(known, true);
                return {
                  key: known,
                  cells: [
                    ...{
                      nothing: ko ? ["모르는 이름", "-"] : ["unknown", "-"],
                      record: ko ? ["다녀온 이름", "다녀온 뒤"] : ["visited", "after a visit"],
                      preload: ko ? ["미리 실은 이름", "첫날부터"] : ["preloaded", "from day one"],
                    }[known],
                    retreat
                      ? ko
                        ? `${retreat} 로 갈 수 있음`
                        : `may use ${retreat}`
                      : ko
                        ? "오류를 보이고 멈춤"
                        : "shows an error",
                  ],
                  tone: retreat ? "danger" : "done",
                };
              })}
            />
          )}
        </>
      );
    }

    const me: Point = v.pick({ x: 120, y: 254 }, { x: 200, y: 92 });
    const mid: Point = v.pick({ x: 404, y: 254 }, { x: 200, y: 190 });
    const web: Point = v.pick({ x: 854, y: 254 }, { x: 200, y: 298 });
    const door: Record<Scheme, Point> = {
      http: v.pick({ x: 744, y: 190 }, { x: 122, y: 298 }),
      https: v.pick({ x: 744, y: 318 }, { x: 278, y: 298 }),
    };
    /** 공유기에서 문까지: 갈라지는 자리와 문 앞의 길 */
    const bend = (to: Scheme) =>
      v.pick(
        [
          { x: 494, y: mid.y },
          { x: 494, y: door[to].y },
        ],
        [
          { x: mid.x, y: 226 },
          { x: door[to].x, y: 226 },
        ],
      );
    const near: Point = v.pick({ x: 266, y: me.y }, { x: 200, y: 141 });
    const lane = (to: Scheme): Point =>
      v.pick({ x: 598, y: door[to].y }, { x: door[to].x, y: 248 });

    const { talk } = s;
    const words = {
      knock: ko ? "연결 요청" : "connect?",
      get: "GET /",
      moved: "301 https",
      page: ko ? "페이지 + HSTS" : "page + HSTS",
      forged: ko ? "고친 페이지" : "altered page",
    };
    const mono = talk?.what === "get" || talk?.what === "moved";
    const size = v.pick(18, 12);
    const answer = talk && isAnswer(talk);
    /** 웹 서버의 문까지 이어지는 말인가. 막힌 연결 요청과 고친 페이지는 공유기까지다 */
    const through = talk && talk.what !== "knock" && talk.what !== "forged";
    const spot = talk && (talk.what === "get" ? lane(talk.over) : near);
    const route = talk && [me, mid, ...bend(talk.over), door[talk.over]];
    const device = v.pick(88, 44);
    const seen =
      !talk || talk.what === "knock"
        ? null
        : talk.over === "http"
          ? ko
            ? "다 보인다"
            : "sees it all"
          : ko
            ? "내용은 안 보인다"
            : "cannot read it";
    const titles = {
      me: ko ? "브라우저" : "browser",
      mid: s.hijacked ? (ko ? "남이 쥔 공유기" : "hijacked router") : ko ? "공유기" : "router",
    };
    const card = {
      y: v.pick(450, 404),
      w: v.pick(392, 184),
      size: v.pick(20, 12.5),
    };

    return (
      <>
        {address}
        <Zone
          key="web"
          {...v.pick({ x: 806, y: 254, w: 228, h: 236 }, { x: 200, y: 306, w: 262, h: 78 })}
          label={ko ? "웹 서버" : "web server"}
          under={v.narrow}
          size={name}
        />
        <Wire key="near" from={me} to={mid} />
        {SCHEMES.map((to) => (
          <Wire
            key={`lane-${to}`}
            from={mid}
            to={door[to]}
            bend={bend(to)}
            tone={s.hijacked && to === "https" ? "danger" : "idle"}
            broken={s.hijacked && to === "https"}
          />
        ))}
        {talk ? (
          <Wire
            key={`lit-near-${talk.what}-${talk.over}`}
            from={answer ? mid : me}
            to={answer ? me : mid}
            tone={TONE[talk.over]}
            active
          />
        ) : null}
        {through ? (
          <Wire
            key={`lit-lane-${talk.what}-${talk.over}`}
            from={answer ? door[talk.over] : mid}
            to={answer ? mid : door[talk.over]}
            bend={answer ? bend(talk.over).reverse() : bend(talk.over)}
            tone={TONE[talk.over]}
            active
          />
        ) : null}
        <Device
          key="me"
          kind="pc"
          {...me}
          size={device}
          label={v.narrow ? undefined : titles.me}
          labelSize={name}
        />
        <Device
          key="mid"
          kind="router"
          {...mid}
          size={device}
          tone={s.hijacked ? "danger" : "idle"}
          label={v.narrow ? undefined : titles.mid}
          labelSize={name}
        />
        {v.narrow ? (
          <>
            <Say key="me-name" x={234} y={me.y} text={titles.me} size={name} anchor="start" />
            <Say
              key="mid-name"
              x={234}
              y={mid.y - (seen ? 8 : 0)}
              text={titles.mid}
              size={name}
              anchor="start"
            />
          </>
        ) : null}
        {seen ? (
          <Say
            key="seen"
            {...v.pick({ x: mid.x, y: mid.y + 92 }, { x: 234, y: mid.y + 9 })}
            text={seen}
            size={v.pick(16, 12)}
            anchor={v.pick("middle", "start")}
          />
        ) : null}
        <Device key="server" kind="server" {...web} size={v.pick(88, 36)} />
        {SCHEMES.map((to) => (
          <Block
            key={`door-${to}`}
            {...door[to]}
            w={v.pick(72, 54)}
            h={v.pick(46, 28)}
            size={v.pick(20, 13)}
            label={PORT[to]}
            tone={through && talk.over === to ? TONE[to] : "idle"}
          />
        ))}
        {s.hijacked ? <Cross key="blocked" {...lane("https")} r={v.pick(15, 10)} /> : null}
        {talk && spot && route ? (
          <Block
            key={`talk-${talk.what}-${talk.over}-${s.days ?? "none"}`}
            {...spot}
            w={pillSize(words[talk.what], size, mono).w + v.pick(2, 4)}
            h={v.pick(42, 26)}
            size={size}
            label={words[talk.what]}
            mono={mono}
            tone={TONE[talk.over]}
            via={
              !through
                ? [answer ? mid : me, spot]
                : answer
                  ? [...[...route].reverse().slice(0, 4), spot]
                  : [...route.slice(0, 4), spot]
            }
          />
        ) : null}
        <Card
          key="record"
          {...card}
          x={v.pick(256, 104)}
          title={ko ? "HSTS 기록" : "HSTS record"}
          lift={s.noted}
          rows={[
            {
              name: HOST,
              value:
                s.days === null ? (ko ? "없음" : "none") : ko ? `${s.days}일` : `${s.days} days`,
              tone: s.noted ? "focus" : undefined,
              mono: false,
            },
          ]}
        />
        <Card
          key="screen"
          {...card}
          x={v.pick(704, 296)}
          title={ko ? "화면" : "On screen"}
          rows={[
            {
              value: {
                page: ko ? "페이지" : "the page",
                forged: ko ? "고친 페이지" : "an altered page",
                error: ko ? "오류" : "an error",
                none: "-",
              }[s.screen ?? "none"],
              tone: s.screen
                ? ({ page: "done", forged: "danger", error: "focus" } as const)[s.screen]
                : undefined,
              mono: false,
            },
          ]}
        />
      </>
    );
  },
);
