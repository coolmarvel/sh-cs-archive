"use client";

// 앞에 선 서버 (NET-019): 브라우저, 앞의 서버, 그 뒤의 디스크와 앱. 초록은 암호로 싼 말, 파랑은 싸지 않은 말이다.
// 아래 표는 앱이 받은 요청의 머리(하는 일)나 브라우저가 받은 답(앱이 멈추면)이다. 느린 손님은 시간 막대로 본다.
import {
  Block,
  Card,
  Cross,
  Device,
  Pill,
  Say,
  Waterfall,
  Wire,
  Zone,
  pillSize,
  scene,
  waterfallHeight,
  type CardRow,
  type Point,
  type Tone,
} from "@/components/stage";
import { SLOW, describe, scenarios, type Stop } from "./frames";

export default scene(
  { ko: "앱 앞에 선 서버", en: "The server in front of the app" },
  { scenarios, describe },
  (s, v, ko) => {
    if (s.view === "slow") {
      const seconds = (n: number) => (ko ? `${n}초` : `${n} s`);
      const held = s.keeps === null ? null : s.keeps ? SLOW.keeping : SLOW.passing;
      const rows = [
        {
          id: "guest",
          name: ko ? "손님" : "visitor",
          bars: [
            {
              id: "get",
              from: 0,
              until: SLOW.guest,
              tone: "active" as const,
              label: ko ? "20 MB 를 받는 중" : "downloading 20 MB",
            },
          ],
          note: seconds(SLOW.guest),
        },
        {
          id: "app",
          name: ko ? "앱" : "app",
          bars:
            held === null
              ? []
              : [
                  {
                    id: "held",
                    from: 0,
                    until: held,
                    tone: s.keeps ? ("done" as const) : ("danger" as const),
                    label: ko ? "붙들림" : "tied up",
                    lift: !s.sum,
                  },
                  ...(s.sum
                    ? [
                        {
                          id: "others",
                          from: 0.12,
                          until: SLOW.guest,
                          tone: "teal" as const,
                          label: ko ? "다른 손님을 맡음" : "serving others",
                          lift: true,
                        },
                      ]
                    : []),
                ],
          note: held === null ? undefined : seconds(held),
        },
      ];
      const head = v.pick(44, 28);
      const gap = v.pick(44, 30);
      const top = v.cy - (head + gap + waterfallHeight(v, rows.length, { now: false })) / 2;
      return (
        <>
          <Pill
            key="how"
            x={v.cx}
            y={top + head / 2}
            size={v.pick(19, 13.5)}
            mono={false}
            tone="dark"
            text={
              s.keeps === null
                ? ko
                  ? "초당 5 MB 로 받는 손님"
                  : "a visitor at 5 MB a second"
                : s.keeps
                  ? ko
                    ? "앞의 서버가 먼저 다 받아 둔다"
                    : "the front server takes it all in first"
                  : ko
                    ? "받는 대로 흘려보낸다"
                    : "passed along as it comes"
            }
          />
          <Waterfall
            top={top + head + gap}
            rows={rows}
            end={4}
            ticks={[0, 1, 2, 3, 4].map((at) => ({ at, text: seconds(at) }))}
            room={v.pick(86, 52)}
          />
        </>
      );
    }

    const spot: Record<Stop, Point> = v.pick(
      {
        browser: { x: 116, y: 176 },
        front: { x: 500, y: 176 },
        disk: { x: 812, y: 98 },
        app: { x: 812, y: 254 },
      },
      {
        browser: { x: 200, y: 40 },
        front: { x: 200, y: 146 },
        disk: { x: 112, y: 252 },
        app: { x: 288, y: 252 },
      },
    );
    /** 앞의 서버에서 갈라지는 길 */
    const bend = (to: "disk" | "app"): Point[] =>
      v.pick(
        [
          { x: 604, y: spot.front.y },
          { x: 604, y: spot[to].y },
        ],
        [
          { x: spot.front.x, y: 192 },
          { x: spot[to].x, y: 192 },
        ],
      );
    const middle: Record<"browser" | "disk" | "app", Point> = v.pick(
      {
        browser: { x: 308, y: 176 },
        disk: { x: 688, y: spot.disk.y },
        app: { x: 688, y: spot.app.y },
      },
      {
        browser: { x: 200, y: 93 },
        disk: { x: spot.disk.x, y: 212 },
        app: { x: spot.app.x, y: 212 },
      },
    );
    const { word } = s;
    /** 말이 지나는 길에서 앞의 서버의 건너편 */
    const far = word && (word.from === "front" ? word.to : word.from);
    const bad = word && ["refused", "502", "504"].includes(word.text);
    const tone: Tone = bad ? "danger" : word?.locked ? "done" : "active";
    const says = word && {
      css: "GET /static/site.css",
      page: "GET /",
      file: "site.css",
      html: ko ? "페이지" : "the page",
      refused: ko ? "거절" : "refused",
      wait: "GET /",
      "502": "502",
      "504": "504",
    };
    const mono = !(word?.text === "html" || word?.text === "refused");
    const size = v.pick(18, 12);
    const name = v.pick(18, 12.5);
    const device = v.pick(84, 42);
    const names = {
      browser: ko ? "브라우저" : "browser",
      front: ko ? "앞의 서버" : "front server",
      disk: "/static/",
      app: s.app === "busy" ? (ko ? "일하는 중인 앱" : "busy app") : ko ? "앱" : "app",
    };
    const got = (value: string | undefined): Pick<CardRow, "value" | "tone"> => ({
      value: value ?? "-",
      tone: value ? (value === "200" ? "done" : "danger") : undefined,
    });
    return (
      <>
        <Zone
          key="site"
          {...v.pick({ x: 656, y: 187, w: 470, h: 310 }, { x: 200, y: 209, w: 344, h: 194 })}
          label={v.narrow ? undefined : "www.example.com"}
          size={name}
        />
        <Wire key="near" from={spot.browser} to={spot.front} />
        {(["disk", "app"] as const).map((to) => (
          <Wire key={`lane-${to}`} from={spot.front} to={spot[to]} bend={bend(to)} />
        ))}
        {word && far ? (
          <Wire
            key={`lit-${word.from}-${word.to}-${word.text}`}
            from={spot[word.from]}
            to={spot[word.to]}
            bend={
              far === "disk" || far === "app"
                ? word.from === "front"
                  ? bend(far)
                  : bend(far).reverse()
                : undefined
            }
            tone={tone}
            active
          />
        ) : null}
        <Device
          key="browser"
          kind="pc"
          {...spot.browser}
          size={device}
          label={v.narrow ? undefined : names.browser}
          labelSize={name}
        />
        <Device
          key="front"
          kind="server"
          {...spot.front}
          size={device}
          tone={s.sum ? "done" : undefined}
          label={v.narrow ? undefined : names.front}
          labelSize={name}
        />
        {v.narrow
          ? (["browser", "front"] as const).map((id) => (
              <Say
                key={`${id}-name`}
                x={spot[id].x + 32}
                y={spot[id].y}
                text={names[id]}
                size={name}
                anchor="start"
              />
            ))
          : null}
        <Device
          key="disk"
          kind="folder"
          {...spot.disk}
          size={device}
          label={names.disk}
          labelSize={name}
          tone={s.sum ? "done" : undefined}
        />
        <Device
          key="app"
          kind="gear"
          {...spot.app}
          size={device}
          label={names.app}
          labelSize={name}
          tone={s.app === "down" ? "idle" : s.app === "busy" ? "focus" : s.sum ? "done" : undefined}
        />
        {s.app === "down" ? (
          <Cross
            key="stopped"
            x={spot.app.x + device * 0.46}
            y={spot.app.y - device * 0.4}
            r={v.pick(15, 9)}
          />
        ) : null}
        {word && far && says ? (
          <Block
            key={`word-${word.from}-${word.to}-${word.text}`}
            {...middle[far as "browser" | "disk" | "app"]}
            from={spot[word.from]}
            w={pillSize(says[word.text], size, mono).w + v.pick(2, 4)}
            h={v.pick(42, 26)}
            size={size}
            label={says[word.text]}
            mono={mono}
            tone={tone}
          />
        ) : null}
        {s.view === "work" ? (
          <Card
            key="told"
            x={v.cx}
            y={v.pick(434, 388)}
            w={v.pick(560, 344)}
            size={v.pick(18, 12.5)}
            title={ko ? "앱이 받은 요청의 머리" : "Headers the app receives"}
            rows={[
              { name: "Host", value: s.told ? "www.example.com" : "-" },
              { name: "X-Forwarded-For", value: s.told ? "2001:db8:1::10" : "-" },
              { name: "X-Forwarded-Proto", value: s.told ? "https" : "-" },
            ].map((row) => ({
              ...row,
              tone: word?.text === "page" && word.from === "front" ? ("focus" as const) : undefined,
            }))}
          />
        ) : (
          <Card
            key="screen"
            x={v.cx}
            y={v.pick(434, 388)}
            w={v.pick(560, 344)}
            size={v.pick(18, 12.5)}
            title={ko ? "브라우저가 받은 답" : "Answers the browser got"}
            rows={[
              { name: "/", ...got(s.got.page) },
              { name: "/static/site.css", ...got(s.got.file) },
            ]}
          />
        )}
      </>
    );
  },
);
